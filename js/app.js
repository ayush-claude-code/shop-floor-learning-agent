/*
 * Flow: welcome → choose procedure → spoken intake (3–4 questions) → personalised plan
 *       → 3 narrated, gated slides → spoken quiz (5 questions) → Hindi summary + English report.
 */
(function () {
  const P = window.PROCEDURES;
  const { Store } = window.Report;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $('#app');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HN = ['एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह'];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const S = { run: 0, proc: null, level: null, name: '', rec: null, slide: 0, done: new Set(), revisit: false, greeted: false };

  /* ---------------- helpers ---------------- */
  function newRun() {
    S.run++;
    leaveSlide();
    Voice.stop();
    Voice.stopListening();
    Agent.setState('idle');
    Caption.clear();
    $$('.spark').forEach(x => x.remove());
    return S.run;
  }
  const live = r => r === S.run;

  /* ---------- history: browser back / forward move between screens safely ---------- */
  let popping = false;
  function route(v, data, replace) {
    if (popping) return;
    const st = Object.assign({ v: v }, data || {});
    const cur = history.state;
    if (cur && JSON.stringify(cur) === JSON.stringify(st)) return;
    const hash = '#' + v + (data && data.i != null ? '-' + (data.i + 1) : '');
    try { history[replace ? 'replaceState' : 'pushState'](st, '', hash); } catch (e) {}
  }
  const canOpenSlide = i => !!(S.proc && S.rec && i >= 0 && i < S.proc.slides.length && (i === 0 || S.done.has(i) || S.done.has(i - 1)));
  function goState(st) {
    const v = st && st.v;
    if (!S.started && v !== 'records') return welcome();
    switch (v) {
      case 'home': return home(false);
      case 'intake': {
        const p = P.find(x => x.id === st.p);
        return p ? intake(p) : home(false);
      }
      case 'plan':
        return (S.proc && S.level && S.proc.id === st.p) ? plan(newRun()) : home(false);
      case 'learn':
        if (S.proc && S.proc.id === st.p && canOpenSlide(st.i)) { S.revisit = !!st.r && !!(S.rec && S.rec.endedAt); return learn(st.i); }
        return (S.proc && S.rec) ? learn(0) : home(false);
      case 'quiz':
        return (S.proc && S.proc.id === st.p && S.done.size === S.proc.slides.length) ? quizIntro() : home(false);
      case 'results':
        return (S.rec && S.rec.endedAt) ? results(false) : home(false);
      case 'records': return records();
      default: return welcome();
    }
  }
  addEventListener('popstate', e => {
    popping = true;
    try { goState(e.state); } catch (err) { console.error(err); home(false); }
    finally { popping = false; }
  });

  const Caption = {
    el: $('#caption'), text: $('#captionText'),
    set(t) { this.text.textContent = t; this.el.classList.add('show'); Agent.refresh(); },
    clear() { this.el.classList.remove('show'); this.text.textContent = ''; Agent.refresh(); }
  };

  async function speak(text, run, target) {
    if (!live(run)) return false;
    if (target) Agent.goTo(target);
    Agent.setState('speaking');
    const ok = await Voice.say(text, { onSentence: s => Caption.set(s) });
    if (live(run) && Agent.state === 'speaking') Agent.setState('idle');
    return ok && live(run);
  }

  function setView(html, cls) {
    app.innerHTML = '<section class="view ' + (cls || '') + '">' + html + '</section>';
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  const name = () => (S.name ? S.name + ' जी' : '');
  const nameComma = () => (S.name ? ', ' + S.name + ' जी' : '');

  /* ------------- answer by voice (tap only as fallback) ------------- */
  /**
   * opts: { run, choices, mode, free, root, tappables:[el], always:[el] }
   * Resolves { id, heard, mode: 'voice'|'tap', attempts }
   */
  function waitAnswer(opts) {
    const { run, root } = opts;
    const micBtn = $('.mic', root), statusEl = $('.mic-status', root), heardEl = $('.mic-heard', root), note = $('.tap-note', root);
    return new Promise(resolve => {
      let done = false, listening = false, fails = 0, attempts = 0;
      const setStatus = st => {
        root.dataset.mic = st;
        statusEl.textContent = st === 'listening' ? 'सुन रही हूँ… अब बोलिए' :
          st === 'off' ? 'माइक उपलब्ध नहीं — जवाब छूकर चुनिए' : 'बोलने के लिए माइक दबाइए';
      };
      const finish = r => {
        if (done) return; done = true;
        Voice.stopListening();
        (opts.tappables || []).concat(opts.always || []).forEach(t => { t.onclick = null; });
        micBtn.onclick = null; micBtn.disabled = true;
        root.dataset.mic = 'done';
        statusEl.textContent = r.mode === 'tap' ? 'आपने चुना' : 'आपने कहा';
        Agent.setState('thinking');
        setTimeout(() => { if (Agent.state === 'thinking') Agent.setState('idle'); }, 700);
        resolve(r);
      };
      const enableTap = () => {
        (opts.tappables || []).forEach(t => {
          t.classList.remove('locked');
          t.onclick = () => finish({ id: t.dataset.id, heard: '', mode: 'tap', attempts });
        });
        if (note) note.hidden = false;
      };
      (opts.always || []).forEach(t => { t.onclick = () => finish({ id: t.dataset.id, heard: '', mode: 'tap', attempts }); });

      async function tryVoice() {
        if (done || listening || !live(run)) return;
        if (!Voice.canListen) { setStatus('off'); enableTap(); return; }
        Voice.stop();
        listening = true; attempts++;
        setStatus('listening'); Agent.setState('listening');
        heardEl.textContent = '';
        const res = await Voice.listen({ onInterim: t => { heardEl.textContent = '“' + t + '”'; } });
        listening = false;
        if (done || !live(run)) return;
        Agent.setState('idle');
        if (res.error && Voice.FATAL.has(res.error)) {
          Voice.canListen = false; setStatus('off'); enableTap();
          if (!live(run)) return;
          showToast(res.error === 'not-allowed' || res.error === 'service-not-allowed'
            ? 'माइक की इजाज़त नहीं मिली — जवाब स्क्रीन पर छूकर दीजिए। · Microphone blocked: tap to answer.'
            : 'इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं — जवाब छूकर दीजिए। · Speech input unavailable: tap to answer.');
          await speak('कोई बात नहीं। आप स्क्रीन पर अपने जवाब को छूकर चुन सकते हैं।', run);
          return;
        }
        const heard = res.alts[0] || '';
        if (heard) heardEl.textContent = '“' + heard + '”';
        if (opts.free) {
          if (heard) return finish({ id: 'free', heard, mode: 'voice', attempts });
        } else {
          const id = Voice.match(res.alts, opts.choices, opts.mode);
          if (id != null) return finish({ id: String(id), heard, mode: 'voice', attempts });
        }
        fails++;
        setStatus('idle');
        if (res.error && !['no-speech', 'aborted', 'no-match'].includes(res.error)) fails = Math.max(fails, 2);   // mic trouble: offer tap now
        if (fails === 1) {
          await speak(heard ? 'माफ़ कीजिए, मैं ठीक से समझ नहीं पाई। कृपया एक बार फिर बोलिए।' : 'मुझे आवाज़ नहीं आई। कृपया थोड़ा पास आकर, एक बार फिर बोलिए।', run);
          if (!done && live(run)) tryVoice();
        } else {
          enableTap();
          await speak('कोई बात नहीं। माइक दबाकर फिर से बोलिए, या स्क्रीन पर अपना जवाब छू लीजिए।', run);
        }
      }
      micBtn.onclick = () => tryVoice();
      setStatus(Voice.canListen ? 'idle' : 'off');
      tryVoice();
    });
  }

  function micBlock(extra) {
    return '<div class="mic-zone" data-mic="idle">' +
      '<button class="mic" type="button" aria-label="बोलें / Speak">' + icon('mic') + '<span class="mic-ring"></span><span class="mic-ring r2"></span></button>' +
      '<div class="mic-text"><strong class="mic-status">…</strong><span class="mic-heard" lang="hi"></span></div>' +
      (extra || '') +
      '</div>';
  }

  function showToast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(showToast.t); showToast.t = setTimeout(() => t.classList.remove('show'), 6500);
  }

  /* ---------------- views ---------------- */
  function welcome() {
    newRun(); Caption.clear();
    route('welcome', null, !history.state);
    setView(
      '<div class="welcome">' +
        '<p class="eyebrow">LUMAX AI ACADEMY · OPERATOR LEARNING</p>' +
        '<div class="agent-spot xl" id="spot"></div>' +
        '<h1>अपनी भाषा में,<br>अपनी रफ़्तार से सीखिए</h1>' +
        '<p class="lead">मैं <b>साथी</b> हूँ। मैं काम का तरीका दिखाऊँगी, आराम से समझाऊँगी, और आपकी बात सुनूँगी।</p>' +
        '<p class="en lead-en">A calm, Hindi-speaking companion that explains shop-floor procedures with visuals, listens to spoken answers, and reports progress in English.</p>' +
        '<button class="btn primary xl" id="start">' + icon('play') + ' शुरू करें <span class="en">Start</span></button>' +
        '<ul class="hints">' +
          '<li>' + icon('speaker') + '<span>आवाज़ चालू रखिए<small>Sound on</small></span></li>' +
          '<li>' + icon('mic') + '<span>जवाब बोलकर दीजिए<small>Answer by voice</small></span></li>' +
          '<li>' + icon('people') + '<span>शोर में हेडफ़ोन बेहतर<small>Headset helps in noise</small></span></li>' +
        '</ul>' +
      '</div>', 'v-welcome');
    Agent.goTo($('#spot'), { center: true, size: 150 });
    $('#start').onclick = () => { Voice.unlock(); S.started = true; home(!S.greeted); };
  }

  function home(greet) {
    const run = newRun(); S.revisit = false;
    route('home');
    setView(
      '<div class="home-head">' +
        '<div class="agent-spot" id="homeSpot"></div>' +
        '<div><p class="eyebrow">चरण 1 · Step 1</p><h2>आज कौन-सा काम सीखेंगे?</h2><p class="en">Choose a procedure to learn</p></div>' +
      '</div>' +
      '<div class="proc-grid">' + P.map((p, i) =>
        '<button class="proc-card" data-i="' + i + '">' +
          '<div class="proc-top"><span class="proc-ic">' + icon(p.icon) + '</span><span class="chip">' + esc(p.area) + '<small>' + esc(p.areaEn) + '</small></span></div>' +
          '<h3>' + esc(p.title) + '</h3><p class="en">' + esc(p.titleEn) + '</p>' +
          '<div class="proc-steps">' + p.slides.map((s, k) => '<span><b>' + (k + 1) + '</b>' + esc(s.title) + '</span>').join('') + '</div>' +
          '<div class="proc-foot"><span>⏱ ~' + p.minutes + ' मिनट</span><span>3 स्लाइड · 5 सवाल</span><span class="go">चुनें →</span></div>' +
        '</button>').join('') +
      '</div>' +
      '<p class="note">' + icon('warning') + '<span>ये SOP उदाहरण हैं, आम इंडस्ट्री प्रैक्टिस पर आधारित। इस्तेमाल से पहले Lumax की मंज़ूर SOP से बदलें। <span class="en">Sample SOPs based on common industry practice — replace with Lumax-approved SOPs before use.</span></span></p>',
      'v-home');
    Agent.goTo($('#homeSpot'), { center: true, size: 92 });
    $$('.proc-card').forEach(b => { b.onclick = () => intake(P[+b.dataset.i]); });
    if (greet || !S.greeted) {
      S.greeted = true;
      speak('नमस्ते! मैं साथी हूँ — आपकी सीखने की साथी। आज हम मिलकर एक काम सीखेंगे — आराम से, बिना किसी जल्दी के। नीचे दिए गए कामों में से, कोई एक चुनिए।', run);
    } else {
      speak('आप कौन-सा काम सीखना चाहेंगे?', run);
    }
  }

  /* ---------- intake: a few spoken questions before generating content ---------- */
  async function intake(p) {
    const run = newRun();
    route('intake', { p: p.id });
    S.proc = p; S.name = ''; S.level = null; S.done = new Set(); S.revisit = false;
    S.rec = {
      id: 'LS-' + Date.now().toString(36).toUpperCase(),
      startedAt: new Date().toISOString(),
      procedureId: p.id, procedureEn: p.titleEn, procedureHi: p.title, sop: p.code,
      operator: '', level: null, concern: '',
      slides: p.slides.map(s => ({ titleEn: s.titleEn, ms: 0, replays: 0, revisits: 0 })),
      quiz: [], score: 0, total: p.questions.length,
      device: { speechInput: Voice.canListen, hindiVoice: Voice.hasHindi }
    };
    setView(
      '<div class="intake">' +
        '<div class="intake-head"><span class="proc-ic sm">' + icon(p.icon) + '</span><div><p class="eyebrow">चरण 2 · थोड़ा परिचय · Getting to know you</p><h2>' + esc(p.title) + '</h2></div></div>' +
        '<div class="convo" id="convo" aria-live="polite"></div>' +
        '<div class="answer-zone" id="az"></div>' +
      '</div>', 'v-intake');
    const convo = $('#convo');
    const bubble = (who, text, sub) => {
      const b = document.createElement('div');
      b.className = 'bubble ' + (who === 'agent' ? 'bot' : 'me');
      b.innerHTML = (who === 'agent' ? '<span class="who">साथी</span>' : '<span class="who">' + icon('mic') + ' आप</span>') + '<p>' + esc(text) + '</p>' + (sub ? '<small class="en">' + esc(sub) + '</small>' : '');
      convo.appendChild(b);
      b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return b;
    };
    const say = async (t, sub) => { const b = bubble('agent', t, sub); return speak(t, run, b); };
    const ask = (chips, o) => {
      const az = $('#az');
      az.innerHTML = micBlock() +
        '<div class="chips">' + chips.map(c => '<button class="chip-btn ' + (c.always ? 'always' : 'locked') + '" data-id="' + c.id + '">' + c.label + '</button>').join('') + '</div>' +
        '<p class="tap-note" hidden>आप जवाब छूकर भी चुन सकते हैं · You can also tap an answer</p>';
      az.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return waitAnswer(Object.assign({
        run, root: az,
        tappables: $$('.chip-btn.locked', az), always: $$('.chip-btn.always', az)
      }, o));
    };

    Agent.goTo(convo, { side: 'right' });
    if (!await say('बहुत अच्छा चुनाव। शुरू करने से पहले, मैं आपके बारे में थोड़ा जानना चाहूँगी, ताकि आपको आपके हिसाब से समझा सकूँ।', 'Before we begin, a few quick questions so I can adapt the lesson.')) return;

    // 1. name
    if (!await say('सबसे पहले — आपका नाम क्या है?', 'What is your name?')) return;
    let a = await ask([{ id: 'skip', label: 'नाम नहीं बताना · Skip', always: true }], { free: true });
    if (!live(run)) return;
    if (a.mode === 'voice') { bubble('me', a.heard); S.name = Voice.parseName(a.heard); }
    S.rec.operator = S.name;
    if (!await say(S.name ? S.name + ' जी, आपसे मिलकर बहुत अच्छा लगा।' : 'कोई बात नहीं। चलिए आगे बढ़ते हैं।')) return;

    // 2. done before?
    if (!await say('क्या आपने ' + p.short + ' का काम, पहले कभी किया है? हाँ, या नहीं बोलिए।', 'Have you done this task before? Say yes or no.')) return;
    a = await ask([{ id: 'yes', label: 'हाँ · Yes' }, { id: 'no', label: 'नहीं · No' }], {
      mode: 'first',
      choices: [
        { id: 'no', words: ['नहीं', 'नही', 'no', 'नो', 'nahi', 'पहली बार', 'कभी नहीं'] },
        { id: 'yes', words: ['हां', 'हा', 'हाँ', 'जी', 'yes', 'yeah', 'haan', 'han', 'किया है', 'बिल्कुल', 'बिलकुल', 'हम्म'] }
      ]
    });
    if (!live(run)) return;
    bubble('me', a.heard || (a.id === 'yes' ? 'हाँ' : 'नहीं'));

    if (a.id === 'no') {
      S.level = 'first';
      if (!await say('कोई बात नहीं। हर कोई, कभी न कभी, पहली बार सीखता है। मैं हर बात आराम से, और विस्तार से समझाऊँगी।')) return;
    } else {
      // 3. how often?
      if (!await say('अच्छा! आप यह काम रोज़ करते हैं, या कभी-कभी?', 'Do you do it daily, or only sometimes?')) return;
      a = await ask([{ id: 'regular', label: 'रोज़ · Daily' }, { id: 'occasional', label: 'कभी-कभी · Sometimes' }], {
        mode: 'first',
        choices: [
          { id: 'occasional', words: ['कभी', 'sometimes', 'हफ्ते', 'महीने', 'थोड़ा', 'kabhi'] },
          { id: 'regular', words: ['रोज', 'रोजाना', 'हर दिन', 'daily', 'roz', 'रोज़', 'हमेशा', 'रेगुलर', 'regular'] }
        ]
      });
      if (!live(run)) return;
      bubble('me', a.heard || (a.id === 'regular' ? 'रोज़' : 'कभी-कभी'));
      S.level = a.id;
      if (S.level === 'regular') {
        if (!await say('बहुत बढ़िया, यानी आप अनुभवी हैं। मैं मुख्य बातें दोहराऊँगी, और कुछ ऐसी ग़लतियाँ बताऊँगी, जो अनुभवी लोग भी कर देते हैं।')) return;
      } else {
        if (!await say('ठीक है। तो हम सारे स्टेप एक बार फिर से ताज़ा कर लेते हैं।')) return;
      }
    }
    S.rec.level = S.level;

    // 4. concerns (free speech, reported verbatim to the supervisor)
    if (!await say('आख़िरी सवाल। इस काम में कोई बात आपको मुश्किल लगती है, या किसी बात की चिंता है? अपने शब्दों में बताइए — या बस, नहीं, बोल दीजिए।', 'Anything about this task you find difficult or worry about?')) return;
    a = await ask([{ id: 'skip', label: 'कुछ नहीं · Nothing', always: true }], { free: true });
    if (!live(run)) return;
    if (a.mode === 'voice') {
      bubble('me', a.heard);
      if (!Voice.isNo(a.heard)) {
        S.rec.concern = a.heard;
        if (!await say('धन्यवाद, यह बताने के लिए। मैं इसका ध्यान रखूँगी, और यह बात आपकी रिपोर्ट में भी लिखूँगी।')) return;
      } else if (!await say('बहुत अच्छा।')) return;
    }
    plan(run);
  }

  /* ---------- "generate" a personalised plan ---------- */
  async function plan(run) {
    const p = S.proc;
    route('plan', { p: p.id }, true);
    const L = {
      first: ['पहली बार — हर बात विस्तार से', 'First-time: detailed, step-by-step explanations'],
      occasional: ['कभी-कभी — सारे स्टेप दोबारा ताज़ा', 'Occasional: full refresher of every step'],
      regular: ['अनुभवी — मुख्य बातें + आम ग़लतियाँ', 'Regular: key points plus common mistakes']
    }[S.level];
    setView(
      '<div class="plan">' +
        '<div class="agent-spot" id="planSpot"></div>' +
        '<p class="eyebrow">चरण 3 · आपका प्लान · Your learning plan</p>' +
        '<h2>' + (S.name ? esc(S.name) + ' जी, ' : '') + 'आपके लिए सीखने का प्लान</h2>' +
        '<ul class="gen" id="gen">' +
          '<li>आपका अनुभव समझा <small>Profile understood</small></li>' +
          '<li>' + esc(p.code) + ' से स्टेप चुने <small>Steps selected from the SOP</small></li>' +
          '<li>समझाने का तरीका तय किया <small>Explanation style adapted</small></li>' +
        '</ul>' +
        '<div class="plan-card" id="planCard" hidden>' +
          '<div class="level-badge">' + icon('people') + '<div><b>' + L[0] + '</b><small>' + L[1] + '</small></div></div>' +
          '<ol class="plan-steps">' + p.slides.map((s, k) => '<li><span>' + (k + 1) + '</span><div><b>' + esc(s.title) + '</b><small>' + esc(s.titleEn) + '</small></div></li>').join('') +
            '<li><span>' + icon('mic') + '</span><div><b>5 सवाल — बोलकर जवाब</b><small>5 spoken questions</small></div></li></ol>' +
          '<button class="btn primary lg" id="go">' + icon('play') + ' सीखना शुरू करें <span class="en">Start learning</span></button>' +
        '</div>' +
      '</div>', 'v-plan');
    Agent.goTo($('#planSpot'), { center: true, size: 110 });
    Agent.setState('thinking');
    Caption.set('आपके लिए सीखने का प्लान तैयार कर रही हूँ…');
    for (const li of $$('#gen li')) { await sleep(Voice.fast ? 60 : 750); if (!live(run)) return; li.classList.add('ok'); }
    await sleep(Voice.fast ? 50 : 400);
    if (!live(run)) return;
    Agent.setState('idle');
    $('#planCard').hidden = false;
    $('#go').onclick = () => learn(0);
    await speak('आपका प्लान तैयार है। इसमें तीन छोटी स्लाइड हैं। हर स्लाइड को मैं पूरा समझाऊँगी, उसके बाद ही आप आगे बढ़ पाएँगे। जब तैयार हों, तो सीखना शुरू करें बटन दबाइए।', run, $('#planCard'));
  }

  /* ---------- slides: narrated, revealed item by item, gated ---------- */
  function item(it, kind, k) {
    return '<li class="item" data-key="' + kind + '-' + k + '">' +
      '<span class="item-ic">' + icon(it.icon) + '<i>' + (kind === 'do' ? '✓' : '✕') + '</i></span>' +
      '<span class="item-t"><b>' + esc(it.hi) + '</b><small class="en">' + esc(it.en) + '</small></span></li>';
  }

  function learn(i) {
    if (!S.proc || !S.rec) return home(false);
    if (!canOpenSlide(i)) i = 0;
    const run = newRun();
    const p = S.proc, s = p.slides[i];
    route('learn', { p: p.id, i: i, r: S.revisit ? 1 : 0 });
    S.slide = i;
    S.slideT0 = Date.now();
    if (S.revisit) S.rec.slides[i].revisits++;
    const last = i === p.slides.length - 1;
    setView(
      '<div class="learn-head">' +
        '<div><p class="eyebrow">' + (S.revisit ? 'दोहराव · Revisit' : 'चरण 4 · सीखिए · Learn') + ' — ' + esc(p.titleEn) + '</p><h2>' + esc(p.title) + '</h2></div>' +
        '<ol class="steps">' + p.slides.map((x, k) =>
          '<li class="' + (k === i ? 'on ' : '') + (S.done.has(k) ? 'done' : '') + '"><button data-k="' + k + '" ' + (S.done.has(k) || k === i ? '' : 'disabled') + '><span>' + (S.done.has(k) && k !== i ? '✓' : k + 1) + '</span><em>' + esc(x.title) + '</em></button></li>').join('') +
        '</ol>' +
      '</div>' +
      '<article class="slide">' +
        '<div class="slide-visual">' +
          '<div class="slide-title"><span class="num">' + (i + 1) + '</span><div><h3>' + esc(s.title) + '</h3><p class="en">' + esc(s.titleEn) + '</p></div></div>' +
          '<div class="scene-wrap" id="scene">' + Scenes.render(p.scene) + '</div>' +
        '</div>' +
        '<div class="slide-rules">' +
          '<section class="rules do"><h4><span class="badge ok">✓</span> क्या करें <small>Do</small></h4><ul>' + s.dos.map((d, k) => item(d, 'do', k)).join('') + '</ul></section>' +
          '<section class="rules dont"><h4><span class="badge no">✕</span> क्या न करें <small>Don’t</small></h4><ul>' + s.donts.map((d, k) => item(d, 'dont', k)).join('') + '</ul></section>' +
        '</div>' +
      '</article>' +
      '<div class="slide-nav">' +
        '<button class="btn ghost" id="back" ' + (i === 0 ? 'disabled' : '') + '>← पीछे</button>' +
        '<button class="btn" id="replay">' + icon('replay') + ' फिर से सुनें</button>' +
        '<button class="btn primary" id="next" disabled><span class="lock">🔒</span><span class="lbl">पहले पूरा सुनिए</span></button>' +
      '</div>', 'v-learn');
    Scenes.activate($('#scene'), s.zone);
    $$('.steps button').forEach(b => { b.onclick = () => { leaveSlide(); learn(+b.dataset.k); }; });
    $('#back').onclick = () => { leaveSlide(); learn(i - 1); };
    $('#replay').onclick = () => { S.rec.slides[i].replays++; narrate(i, newRun()); };
    $('#next').onclick = () => {
      leaveSlide();
      if (S.revisit) return results(false);
      if (!last) learn(i + 1); else quizIntro();
    };
    narrate(i, run);
  }

  function leaveSlide() {
    if (S.rec && S.slideT0 && S.rec.slides[S.slide]) S.rec.slides[S.slide].ms += Date.now() - S.slideT0;
    S.slideT0 = 0;
  }

  async function narrate(i, run) {
    const p = S.proc, s = p.slides[i], lv = S.level, last = i === p.slides.length - 1;
    S.slideT0 = S.slideT0 || Date.now();
    $$('.item').forEach(x => x.classList.remove('shown', 'now'));
    const already = S.done.has(i);
    const next = $('#next');
    if (!already) { next.disabled = true; next.classList.remove('pulse'); }
    const segs = [];
    if (i === 0 && !S.revisit) segs.push({ t: p.intro });
    if (lv === 'first') s.beginner.forEach(t => segs.push({ t, el: '#scene' }));
    s.core.forEach(t => segs.push({ t, el: '#scene' }));
    segs.push({ t: 'क्या करना है —', el: '.rules.do h4' });
    s.dos.forEach((d, k) => segs.push({ t: lv === 'regular' ? d.hi + '।' : d.say, key: 'do-' + k }));
    segs.push({ t: 'और अब, क्या नहीं करना है —', el: '.rules.dont h4' });
    s.donts.forEach((d, k) => segs.push({ t: lv === 'regular' ? d.hi + '।' : d.say, key: 'dont-' + k }));
    if (lv === 'regular') s.expert.forEach(t => segs.push({ t, el: '#scene' }));
    segs.push({
      t: S.revisit ? 'यह स्टेप दोबारा पूरा हुआ। रिपोर्ट पर लौटने के लिए नीचे का बटन दबाइए।' :
        last ? 'शाबाश' + nameComma() + '! तीनों स्लाइड पूरी हुईं। अब एक छोटा-सा सवाल-जवाब करते हैं। आगे बढ़ने के लिए नीचे का बटन दबाइए।' :
        'यह स्लाइड पूरी हुई। कोई बात दोबारा सुननी हो, तो फिर से सुनें दबाइए। नहीं तो, आगे बढ़िए।',
      el: '#next'
    });

    for (const g of segs) {
      if (!live(run)) return;
      $$('.item.now').forEach(x => x.classList.remove('now'));
      let target = g.el ? $(g.el) : null;
      if (g.key) {
        target = $('.item[data-key="' + g.key + '"]');
        target.classList.add('shown', 'now');
        target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      if (g.el === '#next') {
        $$('.item').forEach(x => x.classList.add('shown'));
        unlockNext(i);
        $('#next').scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      if (!await speak(g.t, run, target)) return;
    }
    $$('.item.now').forEach(x => x.classList.remove('now'));
  }

  function unlockNext(i) {
    S.done.add(i);
    const next = $('#next'), last = i === S.proc.slides.length - 1;
    if (!next) return;
    next.disabled = false;
    next.classList.add('pulse');
    next.innerHTML = S.revisit ? 'रिपोर्ट पर लौटें <span class="en">Back to report</span> →' :
      last ? 'सवाल-जवाब शुरू करें →' : 'अगली स्लाइड →';
    $$('.steps li').forEach((li, k) => { if (S.done.has(k)) { li.classList.add('done'); $('button', li).disabled = false; } });
  }

  /* ---------- quiz: spoken answers ---------- */
  function quizIntro() {
    if (!S.proc || !S.rec) return home(false);
    const run = newRun();
    route('quiz', { p: S.proc.id });
    S.rec.quiz = [];
    S.rec.endedAt = null;
    const n = S.proc.questions.length;
    setView(
      '<div class="quiz-intro">' +
        '<div class="agent-spot" id="qiSpot"></div>' +
        '<p class="eyebrow">चरण 5 · सवाल-जवाब · Check your understanding</p>' +
        '<h2>अब ' + HN[n - 1] + ' छोटे सवाल</h2>' +
        '<div class="how">' +
          '<div><span class="how-n">1</span><b>सवाल सुनिए</b><small>Listen to the question</small></div>' +
          '<div><span class="how-n">2</span><b>तीन जवाब सुनिए</b><small>Hear the 3 options</small></div>' +
          '<div><span class="how-n">' + icon('mic') + '</span><b>नंबर बोलिए — "एक", "दो" या "तीन"</b><small>Say the number of your answer</small></div>' +
        '</div>' +
        '<p class="hint">' + icon('warning') + ' अगर ब्राउज़र माइक की इजाज़त माँगे, तो <b>Allow</b> दबाइए। <span class="en">Allow microphone access when asked.</span></p>' +
        '<button class="btn primary lg" id="qstart">' + icon('mic') + ' सवाल शुरू करें <span class="en">Start questions</span></button>' +
      '</div>', 'v-quizintro');
    Agent.goTo($('#qiSpot'), { center: true, size: 110 });
    $('#qstart').onclick = () => question(0);
    speak('बहुत बढ़िया' + nameComma() + '! अब ' + HN[n - 1] + ' छोटे सवाल हैं। हर सवाल के तीन जवाब होंगे। आपको बस सही जवाब का नंबर बोलना है — एक, दो, या तीन। कोई जल्दी नहीं है। जब तैयार हों, तो सवाल शुरू करें बटन दबाइए।', run);
  }

  async function question(k) {
    if (!S.proc || !S.rec) return home(false);
    const run = newRun();
    if (k === 0) S.rec.quiz = [];
    route('quiz', { p: S.proc.id }, true);
    const p = S.proc, q = p.questions[k], n = p.questions.length;
    setView(
      '<div class="quiz">' +
        '<div class="quiz-head"><span class="eyebrow">सवाल ' + (k + 1) + ' / ' + n + ' · Question ' + (k + 1) + ' of ' + n + '</span>' +
          '<div class="qbar"><i style="width:' + ((k) / n * 100) + '%"></i></div></div>' +
        '<div class="q-card">' +
          '<p class="q-step">स्टेप ' + (q.slide + 1) + ' · ' + esc(p.slides[q.slide].title) + (q.critical ? ' <span class="crit">सुरक्षा · Safety-critical</span>' : '') + '</p>' +
          '<h2 class="q-text">' + esc(q.q) + '</h2><p class="en">' + esc(q.en) + '</p>' +
          '<div class="opts">' + q.options.map((o, j) =>
            '<button class="opt locked" data-id="' + j + '"><span class="opt-n"><b>' + (j + 1) + '</b><small>' + HN[j] + '</small></span>' +
            '<span class="opt-t">' + esc(o.hi) + '<small class="en">' + esc(o.en) + '</small></span><span class="opt-mark"></span></button>').join('') +
          '</div>' +
          '<div class="answer-zone" id="az">' + micBlock() + '<p class="tap-note" hidden>आप जवाब छूकर भी चुन सकते हैं · You can also tap an answer</p></div>' +
          '<div class="feedback" id="fb" hidden></div>' +
        '</div>' +
      '</div>', 'v-quiz');
    requestAnimationFrame(() => { const bar = $('.qbar i'); if (bar) bar.style.width = ((k + 0.5) / n * 100) + '%'; });
    const opts = $$('.opt');
    $('#az').dataset.mic = 'waiting';
    $('.mic-status').textContent = 'पहले सवाल सुनिए…';
    $('.mic').disabled = true;

    if (!await speak('सवाल ' + HN[k] + '। ' + q.q, run, $('.q-text'))) return;
    for (let j = 0; j < opts.length; j++) {
      opts[j].classList.add('reading');
      const ok = await speak(HN[j] + ' — ' + q.options[j].hi + '।', run, opts[j]);
      opts[j].classList.remove('reading');
      if (!ok) return;
    }
    if (!await speak(k === 0 ? 'आपका जवाब क्या है? बस नंबर बोलिए — एक, दो, या तीन।' : 'आपका जवाब?', run, $('#az'))) return;
    $('.mic').disabled = false;
    Agent.goTo($('#az'));

    const ans = await waitAnswer({
      run, root: $('#az'), tappables: opts, mode: 'score',
      choices: q.options.map((o, j) => ({ id: j, num: j, words: o.words }))
    });
    if (!live(run)) return;
    const chosen = +ans.id, correct = chosen === q.answer;
    S.rec.quiz[k] = ({
      qEn: q.en, slide: q.slide, critical: !!q.critical, correct,
      chosenEn: q.options[chosen].en, correctEn: q.options[q.answer].en,
      gap: q.gap, mode: ans.mode, heard: ans.heard, attempts: ans.attempts
    });
    S.rec.quiz.length = k + 1;
    opts.forEach((o, j) => { o.onclick = null; o.classList.add('locked'); });
    opts[chosen].classList.add(correct ? 'right' : 'wrong', 'chosen');
    if (!correct) opts[q.answer].classList.add('right');
    const fb = $('#fb');
    fb.hidden = false;
    let line;
    if (correct) {
      const praise = pick(['बिल्कुल सही जवाब।', 'आपने ध्यान से सुना था — यही सही तरीका है।', 'एकदम सही। ऐसे ही सुरक्षित काम होता है।', 'सही पकड़ा।']);
      fb.className = 'feedback ok';
      fb.innerHTML = '<div class="fb-ic">' + icon('check') + '</div><div><strong>Great! बहुत बढ़िया!</strong><p>' + praise + '</p></div>';
      line = 'ग्रेट! बहुत बढ़िया' + nameComma() + '! ' + praise;
      burst(opts[chosen]);
    } else {
      fb.className = 'feedback no';
      fb.innerHTML = '<div class="fb-ic">!</div><div><strong>सही जवाब: ' + (q.answer + 1) + ' — ' + esc(q.options[q.answer].hi) + '</strong>' +
        '<p><b>क्या छूट गया:</b> ' + esc(q.why) + '</p><p class="en">Missing: ' + esc(q.gap) + '</p></div>';
      line = 'कोई बात नहीं' + nameComma() + '। यहाँ एक बात छूट गई। सही जवाब है, नंबर ' + HN[q.answer] + ' — ' + q.options[q.answer].hi + '। ' + q.why;
    }
    fb.insertAdjacentHTML('beforeend', '<button class="btn primary sm fb-next" id="qnext">' + (k < n - 1 ? 'अगला सवाल →' : 'नतीजा देखें →') + '</button>');
    const go = () => { if (!live(run)) return; k < n - 1 ? question(k + 1) : finish(); };
    $('#qnext').onclick = go;
    fb.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (!await speak(line, run, fb)) return;
    if (!correct && !await speak('इसे मैंने आपकी रिपोर्ट में नोट कर लिया है, ताकि आप स्टेप ' + HN[q.slide] + ' दोबारा देख सकें।', run, fb)) return;
    await sleep(Voice.fast ? 50 : 1400);
    go();
  }

  function burst(el) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      s.style.left = (r.left + 40 + Math.random() * 60) + 'px';
      s.style.top = (r.top + r.height / 2) + 'px';
      s.style.setProperty('--dx', (Math.random() * 260 - 130) + 'px');
      s.style.setProperty('--dy', (-60 - Math.random() * 120) + 'px');
      s.style.background = pick(['#7AB51D', '#F2B84B', '#34C3A5', '#9FD356']);
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  function finish() {
    const r = S.rec;
    if (!r || r.quiz.length < S.proc.questions.length) return quizIntro();
    r.endedAt = new Date().toISOString();
    r.score = r.quiz.filter(q => q.correct).length;
    r.total = r.quiz.length;
    Store.save(r);
    results(true);
  }

  /* ---------- results: Hindi for the operator, English for stakeholders ---------- */
  function results(spoken) {
    if (!S.rec || !S.rec.endedAt) return home(false);
    const run = newRun();
    const r = S.rec, p = S.proc;
    route('results', { id: r.id });
    S.revisit = false;
    Store.save(r);
    const pct = r.total ? r.score / r.total : 0;
    const missedSteps = [...new Set(r.quiz.filter(q => !q.correct).map(q => q.slide))].sort();
    const st = Report.status(r);
    const msg = pct === 1 ? 'शानदार! सारे जवाब सही।' : pct >= 0.6 ? 'अच्छी कोशिश! बस थोड़ा-सा दोहराना है।' : 'कोई बात नहीं — सीखना एक सफ़र है।';
    const C = 2 * Math.PI * 52;
    setView(
      '<div class="result">' +
        '<section class="res-op">' +
          '<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="ring-bg"/><circle cx="60" cy="60" r="52" class="ring-fg ' + st.cls + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" data-off="' + (C * (1 - pct)) + '"/></svg>' +
            '<div><b>' + r.score + '/' + r.total + '</b><small>सही जवाब</small></div></div>' +
          '<div class="res-text"><p class="eyebrow">चरण 6 · नतीजा · Result</p><h2>' + (S.name ? esc(S.name) + ' जी, ' : '') + msg + '</h2>' +
            '<p class="res-stars">' + r.quiz.map(q => '<span class="' + (q.correct ? 'ok' : 'no') + '">' + (q.correct ? '★' : '☆') + '</span>').join('') + '</p>' +
            (missedSteps.length ? '<p>इन स्टेप को एक बार और देख लीजिए:</p><div class="revisit">' + missedSteps.map(k => '<button class="btn sm" data-k="' + k + '">' + icon('replay') + ' स्टेप ' + (k + 1) + ': ' + esc(p.slides[k].title) + '</button>').join('') + '</div>'
              : '<p>आपने हर स्टेप अच्छे से समझा है। अब सुपरवाइज़र की निगरानी में प्रैक्टिस कीजिए।</p>') +
            '<div class="res-actions"><button class="btn primary" id="another">दूसरा काम सीखें</button><button class="btn" id="again">यही फिर से</button></div>' +
          '</div>' +
        '</section>' +
        '<section class="res-report">' +
          '<div class="report-bar"><div><h3>Report for supervisor &amp; stakeholders</h3><p class="en">Generated in English from the Hindi session · saved on this device</p></div>' +
            '<div class="report-actions"><button class="btn sm" id="print">Print / PDF</button><button class="btn sm" id="json">Download JSON</button><button class="btn sm ghost" id="all">All reports →</button></div></div>' +
          Report.html(r) +
        '</section>' +
      '</div>', 'v-result');
    requestAnimationFrame(() => setTimeout(() => { const fg = $('.ring-fg'); if (fg) fg.style.strokeDashoffset = fg.dataset.off; }, 100));
    $$('.revisit button').forEach(b => { b.onclick = () => { S.revisit = true; learn(+b.dataset.k); }; });
    $('#another').onclick = () => home(false);
    $('#again').onclick = () => intake(p);
    $('#print').onclick = () => window.print();
    $('#json').onclick = () => Report.download(r.id + '.json', JSON.stringify(r, null, 2), 'application/json');
    $('#all').onclick = () => records();
    Agent.dock();
    if (!spoken) return;
    let t = (S.name ? S.name + ' जी, ' : '') + 'आपने ' + HN[r.total - 1] + ' में से ' + (r.score ? HN[r.score - 1] : 'शून्य') + ' सवाल सही किए। ';
    if (pct === 1) t += 'बहुत बढ़िया! आप इस काम की प्रैक्टिस, सुपरवाइज़र की निगरानी में शुरू कर सकते हैं। ';
    else if (pct >= 0.6) t += 'अच्छी कोशिश! बस स्टेप ' + missedSteps.map(k => HN[k]).join(' और ') + ' एक बार और देख लीजिए। स्क्रीन पर उसका बटन है। ';
    else t += 'कोई बात नहीं। सीखना एक सफ़र है। चलिए, इन स्टेप को एक बार फिर देखते हैं। ';
    t += 'आपकी रिपोर्ट, आपके सुपरवाइज़र के लिए अंग्रेज़ी में तैयार है। धन्यवाद, और सुरक्षित रहिए!';
    speak(t, run);
  }

  /* ---------- supervisor view ---------- */
  function records(openId) {
    newRun(); Caption.clear(); Agent.dock();
    route('records');
    const list = Store.all();
    setView(
      '<div class="records">' +
        '<div class="rec-head"><div><p class="eyebrow">SUPERVISOR VIEW</p><h2>Learning reports</h2><p class="en">All sessions completed on this device (stored locally in the browser).</p></div>' +
          '<div class="report-actions"><button class="btn sm" id="csv" ' + (list.length ? '' : 'disabled') + '>Export CSV</button><button class="btn sm ghost" id="clear" ' + (list.length ? '' : 'disabled') + '>Clear all</button><button class="btn sm primary" id="learn">← Back to learning</button></div></div>' +
        (list.length ?
          '<div class="table-wrap"><table class="rec-table"><thead><tr><th>Date</th><th>Operator</th><th>Procedure</th><th>Profile</th><th>Score</th><th>Status</th><th></th></tr></thead><tbody>' +
          list.map(r => { const st = Report.status(r); return '<tr data-id="' + esc(r.id) + '"><td>' + new Date(r.startedAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td>' + esc(r.operator || '—') + '</td><td>' + esc(r.procedureEn) + '</td><td>' + esc((Report.LEVEL[r.level] || '').split(' ')[0]) + '</td><td><b>' + r.score + '/' + r.total + '</b></td><td><span class="rd-pill ' + st.cls + '">' + st.en + '</span></td><td><button class="btn sm">Open</button></td></tr>'; }).join('') +
          '</tbody></table></div>'
          : '<div class="empty">' + icon('report') + '<p>No reports yet. Complete a learning session to see it here.</p></div>') +
        '<div id="recDetail"></div>' +
      '</div>', 'v-records');
    $('#learn').onclick = () => (S.started ? home(false) : welcome());
    if (list.length) {
      $('#csv').onclick = () => Report.download('lumax-learning-reports.csv', Report.csv(list), 'text/csv');
      $('#clear').onclick = () => { if (confirm('Delete all saved learning reports on this device?')) { Store.clear(); records(); } };
      const open = id => {
        const r = Store.get(id); if (!r) return;
        $('#recDetail').innerHTML = '<div class="report-bar"><h3>Report ' + esc(r.id) + '</h3><div class="report-actions"><button class="btn sm" id="print">Print / PDF</button></div></div>' + Report.html(r);
        $('#print').onclick = () => window.print();
        $('#recDetail').scrollIntoView({ behavior: 'smooth' });
      };
      $$('.rec-table tbody tr').forEach(tr => { tr.onclick = () => open(tr.dataset.id); });
      if (openId) open(openId);
    }
  }

  /* ---------- top bar controls ---------- */
  function initBar() {
    const rateBtn = $('#rateBtn'), muteBtn = $('#muteBtn');
    const showRate = () => {
      const r = Voice.RATES.reduce((a, b) => Math.abs(b.v - Voice.rate) < Math.abs(a.v - Voice.rate) ? b : a);
      rateBtn.innerHTML = '<span>गति</span><b>' + r.hi + '</b>';
      rateBtn.title = 'Speaking speed: ' + r.en;
    };
    rateBtn.onclick = () => {
      const i = Voice.RATES.findIndex(r => Math.abs(r.v - Voice.rate) < 0.01);
      Voice.setRate(Voice.RATES[(i + 1) % Voice.RATES.length].v);
      showRate();
    };
    const showMute = () => { muteBtn.innerHTML = icon(Voice.muted ? 'mute' : 'speaker'); muteBtn.setAttribute('aria-label', Voice.muted ? 'Sound off' : 'Sound on'); muteBtn.classList.toggle('off', Voice.muted); };
    // Voice panel: sound on/off, choose a Hindi voice, test it.
    const panel = document.createElement('div');
    panel.className = 'voice-panel';
    panel.hidden = true;
    document.body.appendChild(panel);
    panel.addEventListener('click', e => e.stopPropagation());   // re-renders must not close it
    const isChrome = /Chrome\//.test(navigator.userAgent) && !/Edg\//.test(navigator.userAgent);
    const renderPanel = () => {
      const vs = Voice.hindiVoices();
      const opt = (val, label, sub) => '<label class="vp-opt"><input type="radio" name="vp-voice" value="' + esc(val) + '" ' + ((Voice.chosen || '') === val ? 'checked' : '') + '><span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></label>';
      panel.innerHTML =
        '<div class="vp-head"><b>आवाज़ · Voice</b><button class="vp-x" aria-label="Close">✕</button></div>' +
        '<button class="btn sm vp-mute ' + (Voice.muted ? 'off' : '') + '">' + icon(Voice.muted ? 'mute' : 'speaker') + (Voice.muted ? ' आवाज़ बंद है — चालू करें' : ' आवाज़ चालू है — बंद करें') + '</button>' +
        '<p class="vp-label">हिंदी आवाज़ चुनें · Choose a Hindi voice</p>' +
        '<div class="vp-list">' +
          opt('', 'अपने-आप · Automatic', Voice.chosen ? 'Picks the best voice available' : 'Now: ' + (Voice.voiceName || 'browser default')) +
          vs.map(v => opt(v.name, v.name, v.localService ? 'Built into this device (offline)' : 'Online voice')).join('') +
          (vs.length ? '' : '<p class="vp-none">No Hindi voice found on this device — captions will be shown.</p>') +
        '</div>' +
        '<button class="btn sm primary vp-test">' + icon('play') + ' आवाज़ जाँचें · Test voice</button>' +
        '<p class="vp-tip">' + (isChrome
          ? 'Chrome में आवाज़ न आए, तो “Built into this device” वाली आवाज़ चुनें — या पता-बार में <code>chrome://restart</code> खोलें (सारे टैब वापस खुल जाते हैं)। <span class="en">No sound in Chrome? Pick a built-in voice, or open chrome://restart — your tabs reopen automatically.</span>'
          : 'आवाज़ न आए, तो कोई दूसरी आवाज़ चुनकर जाँचें। <span class="en">No sound? Pick another voice and test it.</span>') + '</p>';
      $('.vp-x', panel).onclick = () => { panel.hidden = true; };
      $('.vp-mute', panel).onclick = () => { Voice.setMuted(!Voice.muted); showMute(); renderPanel(); };
      $$('input[name="vp-voice"]', panel).forEach(r => { r.onchange = () => { Voice.setVoice(r.value); renderPanel(); }; });
      $('.vp-test', panel).onclick = () => {
        if (Voice.muted) { Voice.setMuted(false); showMute(); renderPanel(); }
        Voice.test('नमस्ते! क्या आप मेरी आवाज़ सुन पा रहे हैं?');
      };
    };
    muteBtn.onclick = e => { e.stopPropagation(); panel.hidden = !panel.hidden; if (!panel.hidden) renderPanel(); };
    document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target) && e.target !== muteBtn) panel.hidden = true; });
    document.addEventListener('voices-ready', () => { if (!panel.hidden) renderPanel(); });
    $('#reportsBtn').onclick = () => records();
    $('#brand').onclick = e => { e.preventDefault(); welcome(); };
    showRate(); showMute();
    const warn = () => {
      if (Voice.hasTTS && Voice.voicesLoaded && !Voice.hasHindi && !Voice.muted && !Voice.fast)
        showToast('इस डिवाइस पर हिंदी आवाज़ नहीं मिली — कैप्शन पढ़िए। Chrome या Edge बेहतर हैं। · No Hindi voice found on this device; captions are shown.');
    };
    document.addEventListener('voices-ready', warn, { once: true });
  }

  initBar();
  // Diagnostics: add ?debug to the URL to see what the speech engine is doing.
  if (new URLSearchParams(location.search).has('debug')) {
    const d = document.createElement('pre');
    d.style.cssText = 'position:fixed;right:8px;top:70px;z-index:99;background:#151A12;color:#B9E27A;font:12px/1.4 monospace;padding:8px 10px;border-radius:8px;max-width:340px;white-space:pre-wrap;opacity:.92';
    document.body.appendChild(d);
    setInterval(() => {
      const ss = window.speechSynthesis;
      const hi = ss ? ss.getVoices().filter(v => /^hi/i.test(v.lang)).map(v => v.name + (v.localService ? ' (local)' : ' (online)')) : [];
      d.textContent = 'voice: ' + (Voice.voiceName || '(default hi-IN)') + (Voice.chosen ? ' [chosen]' : ' [auto]') + '\nhindi voices: ' + (hi.join(', ') || 'none') +
        '\nmuted: ' + Voice.muted + '  rate: ' + Voice.rate +
        '\nspeaking: ' + (ss && ss.speaking) + '  pending: ' + (ss && ss.pending) + '  paused: ' + (ss && ss.paused) +
        '\nstats: ' + JSON.stringify(Voice.stats) + '\nspeech input: ' + Voice.canListen;
    }, 500);
  }
  if (new URLSearchParams(location.search).get('view') === 'reports') records();
  else welcome();
})();
