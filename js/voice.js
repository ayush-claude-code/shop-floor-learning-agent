/*
 * Voice layer: calm Hindi text-to-speech (Web Speech API) and Hindi speech recognition.
 *
 * Built to survive real-browser quirks when people navigate back and forth:
 *  - Chrome silently drops an utterance spoken right after cancel(): we wait a beat after
 *    cancelling, and a watchdog re-kicks any sentence that never starts (cancel → resume → speak).
 *  - Voice objects can go stale when Chrome reloads its voice list: the voice is re-resolved
 *    by name for every sentence, and a failing voice falls back to another Hindi voice.
 *  - Chrome pauses speech in background tabs: we resume when the tab becomes visible again.
 *  - Speech recognition can't start while a previous session is still closing: we wait and retry,
 *    and only permission/unsupported errors switch the app to tap answers for good.
 * Nothing here ever blocks the flow: if audio can't play, captions keep a calm pace.
 */
(function () {
  const params = new URLSearchParams(location.search);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const synth = window.speechSynthesis;
  // Errors after which speech input stays off for the session.
  const FATAL = new Set(['not-allowed', 'service-not-allowed', 'unsupported', 'language-not-supported']);

  const Voice = {
    RATES: [
      { v: 0.72, hi: 'बहुत धीमी', en: 'Very slow' },
      { v: 0.85, hi: 'धीमी', en: 'Slow' },
      { v: 0.98, hi: 'सामान्य', en: 'Normal' }
    ],
    rate: parseFloat(localStorage.getItem('saathi-rate') || '0.85'),
    muted: localStorage.getItem('saathi-muted') === '1',
    fast: params.has('fast'),                 // test mode: skip real speech, short pauses
    canListen: !!SR && !params.has('tap'),    // ?tap forces tap answers
    hasTTS: !!synth,
    hasHindi: false,
    voiceName: null,
    badVoices: new Set(),
    voicesLoaded: false,
    token: 0,
    rec: null,
    recClosing: null,
    lastCancel: 0,
    unlocked: false,
    stats: { sentences: 0, played: 0, retries: 0, fallbacks: 0 },
    FATAL,

    init() {
      if (!this.hasTTS) return;
      const pick = () => {
        const vs = synth.getVoices();
        if (!vs.length) return;
        this.voicesLoaded = true;
        const hi = vs.filter(v => /^hi([-_]|$)/i.test(v.lang));
        this.hasHindi = hi.length > 0;
        const ok = hi.filter(v => !this.badVoices.has(v.name));
        // Prefer natural/neural voices (Edge), then Google (Chrome), then any Hindi voice.
        const best = ok.find(v => /natural|neural|online/i.test(v.name)) ||
                     ok.find(v => /google/i.test(v.name)) || ok[0] || null;
        this.voiceName = best ? best.name : null;
        document.dispatchEvent(new CustomEvent('voices-ready'));
      };
      this._pick = pick;
      pick();
      if (synth.addEventListener) synth.addEventListener('voiceschanged', pick);
      else synth.onvoiceschanged = pick;
      // Chrome pauses synthesis in hidden tabs and sometimes never resumes on its own.
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) try { synth.resume(); } catch (e) {}
      });
    },

    // Always look the voice up fresh: stale voice objects make Chrome go silent.
    _voice() {
      if (!this.hasTTS || !this.voiceName) return null;
      return synth.getVoices().find(v => v.name === this.voiceName) || null;
    },

    // Call from a user gesture (iOS / Chrome autoplay rules). Only needed once per page load.
    unlock() {
      if (!this.hasTTS || this.unlocked) return;
      this.unlocked = true;
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'hi-IN'; synth.speak(u); } catch (e) {}
    },

    setRate(v) { this.rate = v; localStorage.setItem('saathi-rate', String(v)); },
    setMuted(m) {
      this.muted = m;
      localStorage.setItem('saathi-muted', m ? '1' : '0');
      if (m) this._cancel();
    },

    _cancel() {
      if (!this.hasTTS) return;
      this._u = null;                 // ignore events from whatever was playing
      try {
        if (synth.speaking || synth.pending || synth.paused) { synth.cancel(); this.lastCancel = Date.now(); }
        if (synth.paused) synth.resume();
      } catch (e) {}
    },

    stop() {
      this.token++;
      this._cancel();
    },

    split(text) {
      return String(text).split(/(?<=[।?!])\s+/).map(s => s.trim()).filter(Boolean);
    },

    // Speak calmly, sentence by sentence, with a short breath between sentences.
    // Resolves true when finished, false when interrupted by a newer request.
    async say(text, opts) {
      opts = opts || {};
      this.stop();
      const tok = this.token;
      for (const s of this.split(text)) {
        if (tok !== this.token) return false;
        opts.onSentence && opts.onSentence(s);
        await this._utter(s, tok);
        if (tok !== this.token) return false;
        await sleep(this.fast ? 40 : 380);
      }
      return tok === this.token;
    },

    _estimate(s) {
      if (this.fast) return 120;
      return Math.max(1400, s.length * 78 / this.rate);
    },

    _utter(s, tok) {
      return new Promise(resolve => {
        const est = this._estimate(s);
        const t0 = Date.now();
        let done = false, iv = null;
        const end = () => { if (done) return; done = true; clearInterval(iv); resolve(); };
        this.stats.sentences++;

        // Silent mode (muted / no TTS / test): keep the same calm pacing for captions.
        if (this.muted || this.fast || !this.hasTTS) {
          iv = setInterval(() => { if (tok !== this.token || Date.now() - t0 >= est) end(); }, 80);
          return;
        }

        let attempt = 0, started = false, startAt = 0, kickAt = 0, pendingKick = false;
        const speakNow = useVoice => {
          if (done || tok !== this.token) return;
          attempt++;
          kickAt = Date.now();
          const u = new SpeechSynthesisUtterance(s);
          const v = useVoice ? this._voice() : null;
          u.lang = v ? v.lang : 'hi-IN';
          if (v) u.voice = v;
          u.rate = this.rate;
          u.pitch = 1.02;
          u.volume = 1;
          u.onstart = () => { if (u !== this._u) return; started = true; startAt = Date.now(); this.stats.played++; };
          u.onend = () => { if (u === this._u) { this._u = null; end(); } };
          u.onerror = e => {
            if (u !== this._u || done) return;
            this._u = null;
            if (tok !== this.token) return end();
            const err = e && e.error;
            this.stats.lastError = err || 'unknown';
            if (started && err !== 'synthesis-failed') return end();
            // The engine rejected it: if a specific voice failed, avoid it from now on.
            if (v && (err === 'synthesis-failed' || err === 'voice-unavailable' || err === 'network' || err === 'language-unavailable')) {
              this.badVoices.add(v.name); this.stats.fallbacks++; this._pick && this._pick();
            }
            if (attempt < 3) kick(attempt < 2); else end();
          };
          this._u = u;            // strong reference: Chrome drops events of garbage-collected utterances
          try {
            if (synth.paused) synth.resume();
            synth.speak(u);
          } catch (e) { end(); }
        };
        // Re-kick: cancel whatever is stuck, give the engine a breath, then speak again.
        const kick = useVoice => {
          if (pendingKick) return;
          pendingKick = true;
          this.stats.retries++;
          this._cancel();
          setTimeout(() => { pendingKick = false; speakNow(useVoice); }, 160);
        };

        // Chrome drops speech queued right after cancel(): wait a beat if we just cancelled.
        const sinceCancel = Date.now() - this.lastCancel;
        if (sinceCancel < 150) setTimeout(() => speakNow(true), 150 - sinceCancel);
        else speakNow(true);

        // Watchdog. Online voices (Google हिन्दी, Edge "Natural") can take seconds to fetch audio
        // before onstart fires, and some engines never fire onstart at all. So: while the engine
        // reports it is busy, never interrupt. Only when it sits idle with our sentence unplayed
        // (Chrome's silent-drop bug) do we re-kick.
        let idleSince = 0;
        iv = setInterval(() => {
          if (tok !== this.token) return end();
          const now = Date.now();
          if (!started) {
            if (pendingKick || !kickAt) return;
            if (synth.speaking) {                                   // loading or playing: leave it alone
              idleSince = 0;
              if (now - kickAt > est * 3 + 12000) end();            // safety net only
            } else {
              idleSince = idleSince || now;
              if (now - idleSince > 3000) {
                idleSince = 0;
                if (attempt < 3) kick(attempt < 2);                 // dropped: retry (last try with the default voice)
                else end();                                         // give up on audio for this sentence; keep pace
              }
            }
          } else {
            if (synth.paused && !document.hidden) try { synth.resume(); } catch (e) {}
            if (now - startAt > est * 3 + 8000) end();              // safety net
          }
        }, 150);
      });
    },

    // Listen once. Resolves { alts: [transcripts], error }.
    async listen(opts) {
      opts = opts || {};
      if (!SR || !this.canListen) return { alts: [], error: 'unsupported' };
      if (this.fast && window.__fakeHeard) {               // test hook
        await sleep(300);
        const t = window.__fakeHeard.shift();
        return { alts: t ? [t] : [], error: t ? null : 'no-speech' };
      }
      // A previous recognition must be fully closed before a new one can start.
      this.stopListening();
      if (this.recClosing) await Promise.race([this.recClosing, sleep(1200)]);
      let res = await this._listenOnce(opts);
      if (res.error === 'start-failed' || res.error === 'aborted') {
        await sleep(450);
        res = await this._listenOnce(opts);
      }
      return res;
    },

    _listenOnce(opts) {
      return new Promise(resolve => {
        let r;
        try { r = new SR(); } catch (e) { return resolve({ alts: [], error: 'unsupported' }); }
        r.lang = 'hi-IN';
        r.interimResults = true;
        r.maxAlternatives = 5;
        r.continuous = false;
        let alts = [], err = null, finished = false, closed;
        this.recClosing = new Promise(c => { closed = c; });
        const finish = () => {
          if (finished) return; finished = true;
          clearTimeout(timer);
          if (this.rec === r) this.rec = null;
          closed();
          resolve({ alts, error: alts.length ? null : (err || 'no-speech') });
        };
        r.onresult = e => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            if (res.isFinal) alts = Array.from(res).map(a => a.transcript.trim()).filter(Boolean);
            else opts.onInterim && opts.onInterim(res[0].transcript);
          }
        };
        r.onerror = e => { err = e.error; };
        r.onend = finish;
        const timer = setTimeout(() => {
          try { r.stop(); } catch (e) {}
          setTimeout(finish, 1500);                      // some engines never fire onend
        }, opts.timeout || 9000);
        this.rec = r;
        try { r.start(); } catch (e) { err = 'start-failed'; finish(); }
      });
    },

    stopListening() {
      const r = this.rec;
      this.rec = null;
      if (r) try { r.abort(); } catch (e) {}
    }
  };

  /* ---------- Matching spoken answers ---------- */
  function norm(s) {
    return ' ' + String(s).toLowerCase().normalize('NFD').replace(/़/g, '').normalize('NFC')
      .replace(/ँ/g, 'ं')                // chandrabindu -> anusvara
      .replace(/[।॥,.!?;:"'“”‘’()\-–—]/g, ' ')
      .replace(/\s+/g, ' ').trim() + ' ';
  }
  function has(t, w) {
    const n = norm(w).trim();
    if (!n) return false;
    return n.length <= 3 ? t.includes(' ' + n + ' ') : t.includes(n);   // short words must be whole tokens
  }
  const NUMS = [
    ['1', 'एक', 'one', 'पहला', 'पहले', 'पहली', 'ek', 'वन', 'नंबर वन'],
    ['2', 'दो', 'two', 'दूसरा', 'दूसरे', 'दूसरी', 'do', 'टू', 'नंबर टू'],
    ['3', 'तीन', 'three', 'तीसरा', 'तीसरे', 'तीसरी', 'teen', 'थ्री', 'tin']
  ];

  /**
   * choices: [{ id, words: [], num: 0|1|2 (optional) }]
   * mode 'score' (most keyword hits wins) or 'first' (first choice with a hit wins).
   */
  Voice.match = function (alts, choices, mode) {
    for (const alt of alts) {
      const t = norm(alt);
      const numHits = choices.filter(c => c.num != null && NUMS[c.num].some(w => {
        const n = norm(w).trim(); return t.includes(' ' + n + ' ');
      }));
      if (numHits.length === 1) return numHits[0].id;
      if (mode === 'first') {
        for (const c of choices) if (c.words.some(w => has(t, w))) return c.id;
      } else {
        const sc = choices.map(c => c.words.filter(w => has(t, w)).length);
        const max = Math.max.apply(null, sc);
        if (max > 0 && sc.filter(x => x === max).length === 1) return choices[sc.indexOf(max)].id;
      }
    }
    return null;
  };

  Voice.parseName = function (heard) {
    const stop = ['मेरा', 'मेरी', 'नाम', 'है', 'हैं', 'हूं', 'हूँ', 'मैं', 'जी', 'my', 'name', 'is', 'i', 'am', 'का', 'मुझे', 'कहते', 'सब', 'लोग'];
    const words = norm(heard).trim().split(' ').filter(w => w && !stop.includes(w));
    const name = words.slice(0, 3).join(' ');
    return name.replace(/\b[a-z]/g, c => c.toUpperCase());
  };
  Voice.isNo = function (heard) {
    const t = norm(heard);
    return ['नहीं', 'नही', 'no', 'नो', 'nahi', 'कुछ नहीं', 'कोई नहीं'].some(w => has(t, w)) && t.trim().split(' ').length <= 4;
  };

  Voice.init();
  window.Voice = Voice;
})();
