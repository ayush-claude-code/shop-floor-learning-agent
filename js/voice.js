/*
 * Voice layer: calm Hindi text-to-speech (Web Speech API) and Hindi speech recognition.
 * Everything degrades gracefully: no Hindi voice -> captions keep the pace;
 * no recognition (e.g. Firefox) -> the operator can tap answers instead.
 */
(function () {
  const params = new URLSearchParams(location.search);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const FATAL = new Set(['not-allowed', 'service-not-allowed', 'unsupported', 'audio-capture', 'network', 'language-not-supported', 'start-failed']);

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
    hasTTS: 'speechSynthesis' in window,
    hasHindi: false,
    voice: null,
    voicesLoaded: false,
    token: 0,
    rec: null,
    FATAL,

    init() {
      if (!this.hasTTS) return;
      const pick = () => {
        const vs = speechSynthesis.getVoices();
        if (!vs.length) return;
        this.voicesLoaded = true;
        const hi = vs.filter(v => /^hi([-_]|$)/i.test(v.lang));
        this.hasHindi = hi.length > 0;
        // Prefer natural/neural voices (Edge), then Google (Chrome), then any Hindi voice.
        this.voice = hi.find(v => /natural|neural|online/i.test(v.name)) ||
                     hi.find(v => /google/i.test(v.name)) || hi[0] || null;
        document.dispatchEvent(new CustomEvent('voices-ready'));
      };
      pick();
      speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', pick) : (speechSynthesis.onvoiceschanged = pick);
    },

    // Must be called from a user gesture (iOS/Chrome autoplay rules).
    unlock() {
      if (!this.hasTTS) return;
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
    },

    setRate(v) { this.rate = v; localStorage.setItem('saathi-rate', String(v)); },
    setMuted(m) { this.muted = m; localStorage.setItem('saathi-muted', m ? '1' : '0'); if (m) try { speechSynthesis.cancel(); } catch (e) {} },

    stop() {
      this.token++;
      if (this.hasTTS) try { speechSynthesis.cancel(); } catch (e) {}
    },

    split(text) {
      return String(text).split(/(?<=[।?!])\s+/).map(s => s.trim()).filter(Boolean);
    },

    // Speak calmly, sentence by sentence, with a short breath between sentences.
    // Resolves true when finished, false when interrupted.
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
        let done = false;
        const end = () => { if (done) return; done = true; clearInterval(iv); resolve(); };
        // Silent mode (muted / no TTS / test): keep the same calm pacing for captions.
        if (this.muted || this.fast || !this.hasTTS) {
          var iv = setInterval(() => { if (tok !== this.token || Date.now() - t0 >= est) end(); }, 80);
          return;
        }
        const u = new SpeechSynthesisUtterance(s);
        u.lang = (this.voice && this.voice.lang) || 'hi-IN';
        if (this.voice) u.voice = this.voice;
        u.rate = this.rate;
        u.pitch = 1.02;
        let started = false;
        u.onstart = () => { started = true; };
        u.onend = end;
        u.onerror = end;
        iv = setInterval(() => {
          if (tok !== this.token) return end();
          const el = Date.now() - t0;
          if (!started && el > 2500 && el > est) return end();      // engine never started: fall back to timing
          if (el > est * 3 + 8000) return end();                     // safety net
        }, 100);
        speechSynthesis.speak(u);
      });
    },

    // Listen once. Resolves { alts: [transcripts], error }.
    listen(opts) {
      opts = opts || {};
      return new Promise(resolve => {
        if (!SR || !this.canListen) return resolve({ alts: [], error: 'unsupported' });
        if (this.fast && window.__fakeHeard) {               // test hook
          const t = window.__fakeHeard.shift();
          return setTimeout(() => resolve({ alts: t ? [t] : [], error: t ? null : 'no-speech' }), 300);
        }
        const r = new SR();
        r.lang = 'hi-IN';
        r.interimResults = true;
        r.maxAlternatives = 5;
        r.continuous = false;
        let alts = [], err = null, finished = false;
        r.onresult = e => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            if (res.isFinal) alts = Array.from(res).map(a => a.transcript.trim()).filter(Boolean);
            else opts.onInterim && opts.onInterim(res[0].transcript);
          }
        };
        r.onerror = e => { err = e.error; };
        r.onend = () => {
          if (finished) return; finished = true;
          clearTimeout(timer); this.rec = null;
          resolve({ alts, error: alts.length ? null : (err || 'no-speech') });
        };
        const timer = setTimeout(() => { try { r.stop(); } catch (e) {} }, opts.timeout || 9000);
        this.rec = r;
        try { r.start(); } catch (e) { finished = true; clearTimeout(timer); resolve({ alts: [], error: 'start-failed' }); }
      });
    },

    stopListening() { if (this.rec) try { this.rec.abort(); } catch (e) {} this.rec = null; }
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
    const stop = ['मेरा', 'मेरी', 'नाम', 'है', 'हैं', 'हूं', 'हूँ', 'मैं', 'जी', 'my', 'name', 'is', 'i', 'am', 'का', 'मुझे', 'कहते', 'सब', 'लोग', 'जी।'];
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
