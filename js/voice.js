/*
 * Voice layer: calm Hindi text-to-speech (Web Speech API) and Hindi speech recognition.
 *
 * Playback is deliberately simple (one utterance per sentence, never interrupted unless the
 * screen changes), because aggressive cancel/restart logic can upset Chrome's online voices.
 * Safe extras kept:
 *  - a short breath after cancel() before speaking again (Chrome drops speech queued right after cancel)
 *  - voices are looked up by name per sentence (stale voice objects go silent in Chrome)
 *  - one gentle re-speak, without cancelling, if the engine sits idle and never played a sentence
 *  - the operator can pick a voice (e.g. a built-in offline voice when Chrome's online voice is stuck)
 * Speech recognition:
 *  - Safari often never marks results "final": the last heard words are used instead
 *  - listening stops on its own after a short pause, so answers feel quick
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
    chosen: localStorage.getItem('saathi-voice') || '',   // '' = automatic
    fast: params.has('fast'),                 // test mode: skip real speech, short pauses
    canListen: !!SR && !params.has('tap'),    // ?tap forces tap answers
    hasTTS: !!synth,
    hasHindi: false,
    voiceName: null,
    voicesLoaded: false,
    token: 0,
    rec: null,
    recClosing: null,
    lastCancel: 0,
    unlocked: false,
    stats: { sentences: 0, played: 0, retries: 0 },
    FATAL,

    init() {
      if (!this.hasTTS) return;
      const pick = () => {
        const hi = this.hindiVoices();
        if (!synth.getVoices().length) return;
        this.voicesLoaded = true;
        this.hasHindi = hi.length > 0;
        const chosen = this.chosen && hi.find(v => v.name === this.chosen);
        // Automatic: natural/neural (Edge) → Google (Chrome) → enhanced/premium (Apple) → any Hindi voice.
        const best = chosen ||
          hi.find(v => /natural|neural/i.test(v.name)) ||
          hi.find(v => /google/i.test(v.name)) ||
          hi.find(v => /enhanced|premium/i.test(v.name)) || hi[0] || null;
        this.voiceName = best ? best.name : null;
        document.dispatchEvent(new CustomEvent('voices-ready'));
      };
      this._pick = pick;
      pick();
      if (synth.addEventListener) synth.addEventListener('voiceschanged', pick);
      else synth.onvoiceschanged = pick;
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) try { if (synth.paused) synth.resume(); } catch (e) {}
      });
    },

    hindiVoices() {
      if (!this.hasTTS) return [];
      return synth.getVoices().filter(v => /^hi([-_]|$)/i.test(v.lang));
    },

    setVoice(name) {
      this.chosen = name || '';
      localStorage.setItem('saathi-voice', this.chosen);
      this._pick && this._pick();
    },

    // Look the voice up fresh each time: stale voice objects make Chrome go silent.
    _voice() {
      if (!this.hasTTS || !this.voiceName) return null;
      return synth.getVoices().find(v => v.name === this.voiceName) || null;
    },

    // Call from a user gesture (iOS / Chrome autoplay rules). Only needed once per page load.
    unlock() {
      if (!this.hasTTS || this.unlocked) return;
      this.unlocked = true;
      try { if (synth.paused) synth.resume(); } catch (e) {}
    },

    // Speak a test line right away (queued politely after any current sentence).
    test(text) {
      if (!this.hasTTS) return;
      const u = new SpeechSynthesisUtterance(text);
      const v = this._voice();
      u.lang = v ? v.lang : 'hi-IN';
      if (v) u.voice = v;
      u.rate = this.rate;
      this._test = u;
      try { if (synth.paused) synth.resume(); synth.speak(u); } catch (e) {}
    },

    setRate(v) { this.rate = v; localStorage.setItem('saathi-rate', String(v)); },
    setMuted(m) {
      this.muted = m;
      localStorage.setItem('saathi-muted', m ? '1' : '0');
      if (m) this._cancel();
    },

    _cancel() {
      if (!this.hasTTS) return;
      this._u = null;                 // ignore late events from whatever was playing
      try {
        if (synth.speaking || synth.pending) { synth.cancel(); this.lastCancel = Date.now(); }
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

    // Caption pacing when audio is off or unavailable.
    _estimate(s) {
      if (this.fast) return 120;
      return Math.max(1300, s.length * 64 / this.rate);
    },

    _utter(s, tok) {
      return new Promise(resolve => {
        const est = this._estimate(s);
        const t0 = Date.now();
        let done = false, iv = null;
        const end = () => { if (done) return; done = true; clearInterval(iv); resolve(); };
        this.stats.sentences++;

        if (this.muted || this.fast || !this.hasTTS) {
          iv = setInterval(() => { if (tok !== this.token || Date.now() - t0 >= est) end(); }, 80);
          return;
        }

        let attempt = 0, started = false, startAt = 0, sentAt = 0, idleSince = 0;
        const speakNow = useVoice => {
          if (done || tok !== this.token) return;
          attempt++;
          sentAt = Date.now();
          const u = new SpeechSynthesisUtterance(s);
          const v = useVoice ? this._voice() : null;
          u.lang = v ? v.lang : 'hi-IN';
          if (v) u.voice = v;
          u.rate = this.rate;
          u.pitch = 1.02;
          u.onstart = () => { if (u !== this._u) return; started = true; startAt = Date.now(); this.stats.played++; };
          u.onend = () => { if (u === this._u) { this._u = null; end(); } };
          u.onerror = e => {
            if (u !== this._u || done) return;
            this._u = null;
            this.stats.lastError = (e && e.error) || 'unknown';
            if (tok !== this.token || started || attempt >= 2) return end();
            setTimeout(() => speakNow(false), 250);           // one retry with the default voice, no cancel
          };
          this._u = u;            // strong reference: Chrome drops events of garbage-collected utterances
          try {
            if (synth.paused) synth.resume();
            synth.speak(u);
          } catch (e) { end(); }
        };

        // Chrome drops speech queued right after cancel(): wait a beat if we just cancelled.
        const sinceCancel = Date.now() - this.lastCancel;
        if (sinceCancel < 150) setTimeout(() => speakNow(true), 150 - sinceCancel);
        else speakNow(true);

        // Gentle watchdog: never interrupts. Online voices can take seconds to start, and some
        // engines never fire onstart — so only if the engine sits completely idle with our
        // sentence unplayed do we queue it once more.
        iv = setInterval(() => {
          if (tok !== this.token) return end();
          if (!sentAt) return;
          const now = Date.now();
          if (!started) {
            if (synth.speaking) {                                     // loading or playing: leave it alone
              idleSince = 0;
              if (now - sentAt > est * 3 + 12000) end();             // safety net only
            } else {
              idleSince = idleSince || now;
              if (now - idleSince > 3000) {
                idleSince = 0;
                if (attempt < 2) { this.stats.retries++; speakNow(true); }
                else end();                                          // keep the pace; captions carry on
              }
            }
          } else if (now - startAt > est * 3 + 8000) end();          // safety net
        }, 200);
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
      if (res.error === 'start-failed') {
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
        let alts = [], lastHeard = '', err = null, finished = false, closed, pauseT = null;
        this.recClosing = new Promise(c => { closed = c; });
        const finish = () => {
          if (finished) return; finished = true;
          clearTimeout(timer); clearTimeout(pauseT);
          if (this.rec === r) this.rec = null;
          closed();
          // Safari often never sends a "final" result: use what we heard.
          if (!alts.length && lastHeard.trim()) alts = [lastHeard.trim()];
          resolve({ alts, error: alts.length ? null : (err || 'no-speech') });
        };
        // Stop listening after a short pause once something has been heard.
        const pauseStop = () => {
          clearTimeout(pauseT);
          pauseT = setTimeout(() => { try { r.stop(); } catch (e) {} setTimeout(finish, 1200); }, 1300);
        };
        r.onresult = e => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            const t = res[0] && res[0].transcript;
            if (t) lastHeard = t;
            if (res.isFinal) alts = Array.from(res).map(a => a.transcript.trim()).filter(Boolean);
            else if (t) opts.onInterim && opts.onInterim(t);
          }
          pauseStop();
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
