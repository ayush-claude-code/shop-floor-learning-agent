/*
 * Stakeholder report (English) + local record store.
 */
(function () {
  const KEY = 'lumax-learning-records-v1';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = ms => { const s = Math.round((ms || 0) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const LEVEL = {
    first: 'First-time learner (self-reported)',
    occasional: 'Occasional — has done the task before',
    regular: 'Regular — performs the task daily'
  };

  const Store = {
    all() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } },
    save(rec) {
      const list = Store.all().filter(r => r.id !== rec.id);
      list.unshift(rec);
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, 200)));
    },
    get(id) { return Store.all().find(r => r.id === id); },
    clear() { localStorage.removeItem(KEY); }
  };

  function status(rec) {
    const pct = rec.total ? rec.score / rec.total : 0;
    const crit = rec.quiz.filter(q => q.critical && !q.correct);
    if (pct < 0.6) return { cls: 'bad', en: 'Repeat module', desc: 'Score below 60%. Repeat the learning module before any floor practice.' };
    if (crit.length) return { cls: 'warn', en: 'Revise safety-critical step(s)', desc: 'Missed ' + crit.length + ' safety-critical question' + (crit.length > 1 ? 's' : '') + '. The supervisor should re-explain and demonstrate in person before floor practice.' };
    return { cls: 'good', en: 'Ready for supervised practice', desc: 'Understanding confirmed. Proceed to on-the-job practice under supervision. Final sign-off remains with the supervisor.' };
  }

  function observations(rec) {
    const o = [];
    o.push('Learner profile: ' + (LEVEL[rec.level] || 'n/a') + '. Content was adapted to this level.');
    if (rec.concern) o.push('Operator’s own words when asked about difficulties (Hindi, verbatim): “' + esc(rec.concern) + '”. Worth discussing in the next toolbox talk.');
    rec.slides.forEach((s, i) => {
      if (s.replays > 0) o.push('Replayed Step ' + (i + 1) + ' (' + esc(s.titleEn) + ') ' + s.replays + '× — possible difficulty with this step.');
      if (s.revisits > 0) o.push('Revisited Step ' + (i + 1) + ' after the quiz (' + s.revisits + '×) — positive self-correction.');
    });
    rec.quiz.filter(q => !q.correct).forEach(q => o.push((q.critical ? '<b>Safety-critical gap.</b> ' : 'Gap: ') + esc(q.gap)));
    const voice = rec.quiz.filter(q => q.mode === 'voice').length;
    const tap = rec.quiz.length - voice;
    const retries = rec.quiz.filter(q => q.attempts > 1).length;
    o.push(voice + ' of ' + rec.quiz.length + ' answers were spoken in Hindi' + (tap ? '; ' + tap + ' were tapped because speech input was unclear or unavailable' : '') + '.');
    if (retries) o.push('Speech had to be repeated on ' + retries + ' question' + (retries > 1 ? 's' : '') + ' — a quieter spot or a headset may help.');
    if (rec.score === rec.total && rec.level === 'regular') o.push('Strong, consistent understanding — could be considered as a buddy for new joiners on this task.');
    return o;
  }

  function nextSteps(rec) {
    const st = status(rec);
    const n = [];
    const missedSteps = [...new Set(rec.quiz.filter(q => !q.correct).map(q => q.slide))].sort();
    if (st.cls === 'bad') n.push('Repeat the full module within 2 working days, then re-assess.');
    missedSteps.forEach(i => n.push('Revisit Step ' + (i + 1) + ' — ' + esc(rec.slides[i] ? rec.slides[i].titleEn : '') + ' (available in the app).'));
    if (rec.quiz.some(q => q.critical && !q.correct)) n.push('Supervisor to demonstrate the safety-critical step(s) on the machine before the operator works independently.');
    if (st.cls === 'good') n.push('Supervised on-the-job practice: at least 3 complete cycles under observation.');
    n.push('Supervisor sign-off on the floor (this report supports, but does not replace, sign-off).');
    n.push('Refresher check in 30 days.');
    return n;
  }

  function html(rec) {
    const st = status(rec);
    const pct = rec.total ? Math.round((rec.score / rec.total) * 100) : 0;
    const crit = rec.quiz.filter(q => q.critical);
    const critOk = crit.filter(q => q.correct).length;
    const dur = new Date(rec.endedAt || Date.now()) - new Date(rec.startedAt);
    const d = new Date(rec.startedAt);
    return '' +
      '<article class="report-doc" id="report-' + esc(rec.id) + '">' +
        '<header class="rd-head">' +
          '<div><p class="rd-eyebrow">LUMAX AI ACADEMY · OPERATOR LEARNING</p><h2>Learning Assessment Report</h2>' +
          '<p class="rd-sub">Vernacular shop-floor learning agent · learning delivered in Hindi (voice)</p></div>' +
          '<div class="rd-id">' + esc(rec.id) + '</div>' +
        '</header>' +
        '<dl class="rd-meta">' +
          '<div><dt>Operator</dt><dd>' + esc(rec.operator || 'Not given') + '</dd></div>' +
          '<div><dt>Date</dt><dd>' + d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</dd></div>' +
          '<div><dt>Procedure</dt><dd>' + esc(rec.procedureEn) + '</dd></div>' +
          '<div><dt>SOP reference</dt><dd>' + esc(rec.sop) + '</dd></div>' +
          '<div><dt>Learner profile</dt><dd>' + esc(LEVEL[rec.level] || '') + '</dd></div>' +
          '<div><dt>Session duration</dt><dd>' + mmss(dur) + ' min</dd></div>' +
        '</dl>' +
        '<section class="rd-outcome ' + st.cls + '">' +
          '<div class="rd-score"><strong>' + rec.score + '<span>/' + rec.total + '</span></strong><small>' + pct + '% correct</small></div>' +
          '<div><span class="rd-pill ' + st.cls + '">' + st.en + '</span><p>' + st.desc + '</p>' +
          '<p class="rd-muted">Safety-critical questions answered correctly: <b>' + critOk + ' of ' + crit.length + '</b></p></div>' +
        '</section>' +
        '<h3>1 · Learning engagement</h3>' +
        '<table class="rd-table"><thead><tr><th>Step</th><th>Time on step</th><th>Replays</th><th>Revisits</th></tr></thead><tbody>' +
          rec.slides.map((s, i) => '<tr><td><b>' + (i + 1) + '.</b> ' + esc(s.titleEn) + '</td><td>' + mmss(s.ms) + '</td><td>' + (s.replays || 0) + '</td><td>' + (s.revisits || 0) + '</td></tr>').join('') +
        '</tbody></table>' +
        '<h3>2 · Understanding check</h3>' +
        '<table class="rd-table"><thead><tr><th>#</th><th>Question</th><th>Result</th><th>Operator’s answer</th><th>Input</th></tr></thead><tbody>' +
          rec.quiz.map((q, i) => '<tr class="' + (q.correct ? 'ok' : 'no') + '"><td>' + (i + 1) + '</td><td>' + esc(q.qEn) + (q.critical ? ' <span class="rd-crit">safety-critical</span>' : '') + '<div class="rd-muted">Step ' + (q.slide + 1) + '</div></td>' +
            '<td>' + (q.correct ? '✓ Correct' : '✗ Incorrect') + '</td>' +
            '<td>' + esc(q.chosenEn) + (q.correct ? '' : '<div class="rd-muted">Expected: ' + esc(q.correctEn) + '</div>') + '</td>' +
            '<td>' + (q.mode === 'voice' ? 'Voice' : 'Tap') + (q.heard ? '<div class="rd-heard" lang="hi">“' + esc(q.heard) + '”</div>' : '') + '</td></tr>').join('') +
        '</tbody></table>' +
        '<h3>3 · Observations</h3><ul class="rd-list">' + observations(rec).map(x => '<li>' + x + '</li>').join('') + '</ul>' +
        '<h3>4 · Recommended next steps</h3><ol class="rd-list">' + nextSteps(rec).map(x => '<li>' + x + '</li>').join('') + '</ol>' +
        '<footer class="rd-foot">Generated automatically from an AI-guided learning session on ' + d.toLocaleDateString('en-GB') + '. ' +
          'Spoken answers were transcribed by the browser’s speech recognition and may contain errors. ' +
          'Sample SOP content — replace with the Lumax-approved SOP before operational use.</footer>' +
      '</article>';
  }

  function csv(list) {
    const head = ['report_id', 'date', 'operator', 'procedure', 'sop', 'learner_profile', 'score', 'total', 'status', 'critical_missed', 'duration_sec', 'voice_answers', 'tap_answers', 'replays', 'gaps'];
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = list.map(r => [
      r.id, r.startedAt, r.operator, r.procedureEn, r.sop, LEVEL[r.level] || '', r.score, r.total, status(r).en,
      r.quiz.filter(x => x.critical && !x.correct).length,
      Math.round((new Date(r.endedAt || r.startedAt) - new Date(r.startedAt)) / 1000),
      r.quiz.filter(x => x.mode === 'voice').length, r.quiz.filter(x => x.mode !== 'voice').length,
      r.slides.reduce((a, s) => a + (s.replays || 0), 0),
      r.quiz.filter(x => !x.correct).map(x => x.gap).join(' | ')
    ].map(q).join(','));
    return [head.join(',')].concat(rows).join('\n');
  }

  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  window.Report = { html, csv, status, download, Store, LEVEL, mmss };
})();
