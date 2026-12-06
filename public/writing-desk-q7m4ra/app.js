/* Telar Writing Desk: guides academic writing step by step. Nothing is written for the user; all text stays on this device. */
(function () {
  'use strict';
  var KEY = 'telar-writing-desk', T = WD.T;
  var navOpen = false, S = load(), view = 'home', P = null, SEC = null, tab = 'think', htab = 'moves', focus = false, sprint = null, lastTotal = null;

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s) }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }
  function wc(s) { s = String(s || '').trim(); return s ? s.split(/\s+/).length : 0 }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function fmt(n) { return Number(n || 0).toLocaleString() }
  function toast(m) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove() }, 2200) }
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY)) } catch (e) { } s = s || {}; s.projects = s.projects || []; s.log = s.log || {}; s.goal = s.goal || 300; return s }
  var saveT = 0;
  function save(now) { clearTimeout(saveT); var go = function () { track(); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { toast('This device is out of space. Download a backup.') } }; if (now) go(); else saveT = setTimeout(go, 500) }
  function totalAll() { return S.projects.reduce(function (a, p) { return a + pWords(p) }, 0) }
  function track() { var t = totalAll(); if (lastTotal == null) lastTotal = S.lastTotal != null ? S.lastTotal : t; var d = t - lastTotal; if (d > 0) S.log[today()] = (S.log[today()] || 0) + d; lastTotal = t; S.lastTotal = t; if (sprint) sprint.now = t }
  function streak() { var n = 0, d = new Date(); if (!(S.log[today()] > 0)) d.setDate(d.getDate() - 1); for (;;) { var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); if (S.log[k] > 0) { n++; d.setDate(d.getDate() - 1) } else return n } }
  function baseOf(p, s) { return T[p.type].sections.filter(function (x) { return x.id === s.base })[0] }
  function sWords(s) { return wc(s.draft) }
  /* word target of a section: follows the piece's total target, shared by the default proportions; a section can have its own */
  function tw(p, s) {
    var b = baseOf(p, s); if (b.plan) return b.w; if (s.w) return s.w;
    var fixed = 0, share = 0; p.secs.forEach(function (x) { var bx = baseOf(p, x); if (bx.plan) return; if (x.w) fixed += x.w; else share += bx.w });
    var k = Math.max(0, p.target - fixed) / Math.max(1, share); return Math.max(20, Math.round(b.w * k / 10) * 10);
  }
  function size(n) { n = Math.round(n / 10) * 10; if (n < 70) return 'two or three sentences'; if (n < 190) return 'one paragraph (about ' + n + ' words)'; var k = Math.max(2, Math.round(n / 160)); return 'about ' + k + ' paragraphs (around ' + n + ' words)' }
  function moveW(p, s) { return tw(p, s) / Math.max(1, baseOf(p, s).moves.length) }
  function pWords(p) { return p.secs.reduce(function (a, s) { var b = T[p.type].sections.filter(function (x) { return x.id === s.base })[0]; return a + (b && b.plan ? 0 : sWords(s)) }, 0) }
  function state(p, s) { if (s.done) return 'done'; var b = baseOf(p, s); if (sWords(s) || Object.keys(s.notes).some(function (k) { return s.notes[k] }) || s.outline) return 'half'; return '' }
  function dlFile(name, data, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove() }
  function safeName(s) { return (s || 'writing').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'writing' }

  /* ---------- projects ---------- */
  function newProject(type, title, target, deadline) {
    var t = T[type], secs = [];
    t.sections.forEach(function (b) {
      var n = b.rep ? (type === 'essay' ? 3 : type === 'book' ? 3 : 2) : 1;
      for (var i = 1; i <= n; i++) secs.push({ key: uid(), base: b.id, label: b.rep ? b.t + ' ' + i : b.t, notes: {}, outline: '', draft: '', ticks: {}, done: false });
    });
    var p = { id: uid(), type: type, title: title || 'Untitled ' + t.name.toLowerCase(), target: +target || t.words, deadline: deadline || '', created: Date.now(), updated: Date.now(), secs: secs };
    S.projects.unshift(p); save(true); return p;
  }
  function addRep(p, base) {
    var b = T[p.type].sections.filter(function (x) { return x.id === base })[0], idx = -1, n = 0;
    p.secs.forEach(function (s, i) { if (s.base === base) { idx = i; n++ } });
    var s = { key: uid(), base: base, label: b.t + ' ' + (n + 1), notes: {}, outline: '', draft: '', ticks: {}, done: false };
    p.secs.splice(idx + 1, 0, s); save(); return s;
  }

  /* ---------- next step ---------- */
  function nextStep(p, s) {
    var b = baseOf(p, s), w = sWords(s), ans = b.q.filter(function (_, i) { return (s.notes[i] || '').trim() }).length, tgt = tw(p, s);
    if (b.last) { var others = p.secs.filter(function (x) { return x !== s && !baseOf(p, x).plan && !baseOf(p, x).last }); var undone = others.filter(function (x) { return sWords(x) < tw(p, x) * .5 }).length;
      if (undone && !w) return { k: '⏳', h: 'Write this one last', t: 'The title and abstract summarize the finished piece. ' + undone + ' section' + (undone === 1 ? ' still needs' : 's still need') + ' drafting first. You can jot ideas in Think meanwhile.', go: firstUndone(p, s) } }
    if (s.done) { var nx = nextAfter(p, s); return nx ? { k: '✅', h: 'This section is done', t: 'Next up: ' + nx.label + '.', go: nx } : { k: '🎉', h: 'Every section is marked done', t: 'Read the whole piece from start to finish, then export it from the top bar.' } }
    if (ans < Math.min(2, b.q.length)) return { k: '1', h: 'Think first', t: 'Answer the first two questions in Think. A few rough words each is enough. Thinking on paper makes drafting much easier.', tab: 'think' };
    if (!s.outline.trim() && tgt >= 400 && !w) return { k: '2', h: 'Outline your points', t: 'List the points of this section in order, one per line. Tap “Fill from my answers” to start from your notes.', tab: 'outline' };
    if (!w) return { k: '3', h: 'Start the draft', t: 'Tap “Start from my outline” to lay out your points, then write a sentence or two under each. Stuck on the first line? Pick an opening from Moves on the right.', tab: 'draft' };
    if (w < tgt * .7) { var m = b.moves[Math.min(b.moves.length - 1, Math.floor(w / tgt * b.moves.length))]; return { k: '✍️', h: 'Keep drafting: about ' + fmt(tgt - w) + ' words to go', t: 'Next move: ' + m.n + ', in ' + size(moveW(p, s)) + '. ' + m.tip, tab: 'draft', move: m.n } }
    var ticks = b.check.filter(function (_, i) { return s.ticks[i] }).length;
    if (ticks < b.check.length) return { k: '4', h: 'Check and revise', t: 'Go through the checklist and run “Check my writing” to tighten the wording.', tab: 'check' };
    return { k: '🏁', h: 'Ready to mark as done', t: 'Everything is checked. Mark this section done and move on.', tab: 'check' };
  }
  function nextAfter(p, s) { var i = p.secs.indexOf(s); for (var j = i + 1; j < p.secs.length; j++) if (!p.secs[j].done) return p.secs[j]; for (j = 0; j < i; j++) if (!p.secs[j].done) return p.secs[j]; return null }
  function firstUndone(p, not) { return p.secs.filter(function (x) { return x !== not && !x.done && !baseOf(p, x).last })[0] }

  /* ---------- check my writing ---------- */
  function analyze(text) {
    var out = [], marks = [];
    if (!text.trim()) return { out: [{ c: 'info', m: 'Write something in Draft first, then check it here.' }], html: '' };
    var lower = text.toLowerCase();
    WD.WORDY.forEach(function (w) { var re = new RegExp('\\b' + w[0].replace(/ /g, '\\s+') + '\\b', 'gi'), m, n = 0; while ((m = re.exec(text))) { n++; marks.push([m.index, m.index + m[0].length, 'w']) } if (n) out.push({ c: 'warn', m: '“' + w[0] + '” (' + n + '×): try “' + w[1] + '”.' }) });
    var vag = {}; text.replace(/\b[a-z]+(?:\s+lot)?\b/gi, function (x, i) { var k = x.toLowerCase(); if (WD.VAGUE[k]) { vag[k] = (vag[k] || 0) + 1; marks.push([i, i + x.length, 'v']) } return x });
    Object.keys(vag).forEach(function (k) { var alt = WD.WORDS[k] || WD.WORDS[k === 'a lot' ? 'a lot of' : k]; out.push({ c: 'warn', m: '“' + k + '” (' + vag[k] + '×) is vague in academic writing.' + (alt ? ' Try: ' + alt.slice(0, 4).join(', ') + '.' : ' Be more specific, or cut it.') }) });
    var weak = ['shows', 'says', 'talks about', 'deals with', 'looks at', 'gets', 'got'], wk = {};
    weak.forEach(function (w) { var re = new RegExp('\\b' + w + '\\b', 'gi'), m; while ((m = re.exec(text))) { wk[w] = (wk[w] || 0) + 1; marks.push([m.index, m.index + m[0].length, 'v']) } });
    Object.keys(wk).forEach(function (w) { var k = w.replace(/s$/, '') === 'get' || w === 'got' ? 'get' : w; var alt = WD.WORDS[w] || WD.WORDS[k]; out.push({ c: 'warn', m: '“' + w + '” (' + wk[w] + '×): a more precise verb may help' + (alt ? ', e.g. ' + alt.slice(0, 4).join(', ') : '') + '.' }) });
    var bst = {}; WD.BOOST.forEach(function (w) { var re = new RegExp('\\b' + w + '\\b', 'gi'), m; while ((m = re.exec(text))) { bst[w] = (bst[w] || 0) + 1; marks.push([m.index, m.index + m[0].length, 'v']) } });
    if (Object.keys(bst).length) out.push({ c: 'warn', m: 'Strong claims (' + Object.keys(bst).join(', ') + '): make sure the evidence supports them, or soften: suggests, indicates, in most cases, rarely.' });
    var contr = text.match(/\b\w+'(t|re|ve|ll|d|s)\b/gi) || []; contr = contr.filter(function (c) { return /n't|'re|'ve|'ll|'d|it's|that's|there's|what's/i.test(c) });
    if (contr.length) out.push({ c: 'warn', m: 'Contractions (' + contr.slice(0, 4).join(', ') + (contr.length > 4 ? '…' : '') + '): formal writing usually spells them out (do not, it is).' });
    var sents = text.match(/[^.!?\n]+[.!?]*/g) || [], pos = 0, longs = 0, starts = {};
    sents.forEach(function (s) { var i = text.indexOf(s, pos); pos = i + s.length; var n = wc(s); if (n > 38) { longs++; marks.push([i, i + s.length, 'long']) } var f = (s.trim().split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, ''); if (f) starts[f] = (starts[f] || 0) + 1 });
    if (longs) out.push({ c: 'warn', m: longs + ' sentence' + (longs > 1 ? 's are' : ' is') + ' longer than 38 words (underlined). Consider splitting.' });
    Object.keys(starts).forEach(function (f) { if (starts[f] >= 4 && ['the', 'a'].indexOf(f) < 0) out.push({ c: 'info', m: starts[f] + ' sentences start with “' + f + '”. Vary your openings.' }) });
    var pas = text.match(/\b(is|are|was|were|be|been|being)\s+(\w+ly\s+)?\w+(ed|en)\b/gi) || [];
    if (sents.length >= 5 && pas.length / sents.length > .35) out.push({ c: 'info', m: 'About ' + Math.round(pas.length / sents.length * 100) + '% of sentences look passive. Fine in methods; elsewhere, active verbs are often clearer.' });
    var cite = text.match(/\b(studies|research|scholars|experts|evidence|literature)\s+(show|shows|suggest|suggests|argue|argues|indicate|indicates|has shown|have shown)\b[^.]*\./gi) || [];
    var unc = cite.filter(function (c) { return !/\(|\[|\d{4}/.test(c) });
    if (unc.length) out.push({ c: 'warn', m: unc.length + ' claim' + (unc.length > 1 ? 's' : '') + ' about “studies” or “research” without a citation. Add the source.' });
    var paras = text.split(/\n\s*\n/).filter(function (x) { return x.trim() });
    paras.forEach(function (x, i) { var n = wc(x); if (n > 260) out.push({ c: 'info', m: 'Paragraph ' + (i + 1) + ' has ' + n + ' words. Consider splitting it.' }); else if (n < 35 && paras.length > 1 && !/^\[/.test(x.trim())) out.push({ c: 'info', m: 'Paragraph ' + (i + 1) + ' is short (' + n + ' words). Develop it, or join it to a neighbor.' }) });
    var freq = {}; (lower.match(/\b[a-z]{6,}\b/g) || []).forEach(function (w) { freq[w] = (freq[w] || 0) + 1 });
    var rep = Object.keys(freq).filter(function (w) { return freq[w] >= Math.max(5, wc(text) / 120) && ['however', 'between', 'through', 'within', 'should', 'research', 'article', 'because'].indexOf(w) < 0 }).sort(function (a, b) { return freq[b] - freq[a] }).slice(0, 4);
    if (rep.length) out.push({ c: 'info', m: 'Often repeated: ' + rep.map(function (w) { return w + ' (' + freq[w] + '×)' }).join(', ') + '. Check whether a synonym or pronoun would read better.' });
    /* copy editing */
    var ce = [];
    var dbl = text.match(/\b(\w+)\s+\1\b/gi) || []; dbl = dbl.filter(function (x) { return !/^(that that|had had)$/i.test(x) });
    if (dbl.length) { ce.push('Repeated word: ' + dbl.slice(0, 3).map(function (x) { return '“' + x + '”' }).join(', ') + '.'); var re1 = /\b(\w+)\s+\1\b/gi, m1; while ((m1 = re1.exec(text))) marks.push([m1.index, m1.index + m1[0].length, 'v']) }
    if (/[^\n.] {2,}\S/.test(text)) ce.push('Double spaces between words. Use a single space.');
    var sp = text.match(/\w\s+[,.;:?!](?!\.)/g) || []; if (sp.length) ce.push('A space before punctuation (' + sp.length + '×), e.g. “' + sp[0].trim() + '”.');
    var ns = text.match(/[a-z][,;:][A-Za-z]|[a-z]{2}\.[A-Z][a-z]/g) || []; ns = ns.filter(function (x) { return !/e\.g|i\.e|e\.t|U\.S/.test(x) }); if (ns.length) ce.push('Missing space after punctuation (' + ns.length + '×), e.g. “' + ns[0] + '”.');
    var lc = text.match(/[.!?]\s+[a-z]\w*/g) || []; lc = lc.filter(function (x) { return !/(e\.g|i\.e|cf|et al|vs|pp|p)\.\s/i.test(text.slice(Math.max(0, text.indexOf(x) - 6), text.indexOf(x) + 2)) }); if (lc.length) ce.push('A sentence may start with a small letter (' + lc.length + '×), e.g. “' + lc[0].trim() + '”.');
    var US = /\b\w+(iz(e|es|ed|ing|ation))\b|\b(color|center|behavior|favor|honor|labor|analyze|program|defense|license|traveled|modeling)\b/gi, UK = /\b\w+(is(e|es|ed|ing|ation))\b|\b(colour|centre|behaviour|favour|honour|labour|analyse|programme|defence|licence|travelled|modelling)\b/gi;
    var us = (text.match(US) || []).filter(function (w) { return !/^(size|seize|prize|capsize)/i.test(w) }), uk = (text.match(UK) || []).filter(function (w) { return !/^(rise|wise|noise|raise|praise|promise|premise|exercise|advise|surprise|otherwise|precise|concise|expertise|franchise|compromise|despise|devise|revise|supervise|televise|merchandise|enterprise|paradise|arise|chaise|poise|treatise|disguise|cruise|bruise|reprise|demise|apprise|comprise|excise|incise|circumcise)/i.test(w) });
    if (us.length && uk.length) ce.push('Mixed American and British spelling, e.g. “' + us[0] + '” and “' + uk[0] + '”. Pick one and use it throughout (check what your journal wants).');
    var sq = /["']/.test(text), cq = /[“”‘’]/.test(text); if (sq && cq) ce.push('Both straight (" \') and curly (“ ”) quotation marks. Use one style.');
    if (/\bet al\b(?!\.)/.test(text)) ce.push('Write “et al.” with a full stop.');
    if (/\bper cent\b/i.test(text) && /\bpercent\b|%/i.test(text)) ce.push('Both “per cent” and “percent” or “%”. Use one form.');
    if (/\b(e\.g|i\.e)\.?(?!,)\s/.test(text)) ce.push('“e.g.” and “i.e.” are usually followed by a comma in American style.');
    var unb = (text.match(/\(/g) || []).length - (text.match(/\)/g) || []).length; if (unb) ce.push('Brackets do not match: ' + Math.abs(unb) + ' “' + (unb > 0 ? '(' : ')') + '” without a partner.');
    if (/\[CHECK\]|\[cite\]|\[\?\]|XXX/i.test(text)) ce.push('Placeholders like [CHECK] or XXX are still in the text.');
    ce.forEach(function (m) { out.push({ c: 'warn', g: 'Copy editing', m: m }) });
    if (!out.length) out.push({ c: 'good', m: 'No common problems found. Read it aloud once: your ear catches what checks miss.' });
    marks.sort(function (a, b) { return a[0] - b[0] }); var h = '', p = 0;
    marks.forEach(function (m) { if (m[0] < p) return; h += esc(text.slice(p, m[0])) + '<mark tabindex="0" role="button" data-ms="' + m[0] + '" data-me="' + m[1] + '" data-mk="' + m[2] + '"' + (m[2] === 'long' ? ' class="long"' : '') + '>' + esc(text.slice(m[0], m[1])) + '</mark>'; p = m[1] }); h += esc(text.slice(p));
    return { out: out, html: h };
  }

  /* tap a highlight: what it is, words to use instead, and a jump to that spot in the draft */
  function tipFor(txt, kind) {
    var t = txt.toLowerCase().replace(/\s+/g, ' ').trim(), alts = [], msg = '';
    if (kind === 'long') { var n = wc(txt); return { msg: 'This sentence has ' + n + ' words. Long sentences are harder to follow. Try splitting it where you see “and”, “which”, “because” or a semicolon, or move part of it into the next sentence.', alts: [] } }
    var dbl = t.match(/^(\w+) \1$/); if (dbl) return { msg: 'The word “' + dbl[1] + '” is repeated. Delete one.', alts: [txt.split(/\s+/)[0]] };
    var wd = WD.WORDY.filter(function (w) { return w[0] === t })[0];
    if (wd) { msg = 'Wordy phrase. A shorter form usually reads better.'; alts = /^\(/.test(wd[1]) ? [] : wd[1].split(' / '); if (/^\(/.test(wd[1])) msg += ' ' + wd[1].replace(/[()]/g, '').replace(/^./, function (c) { return c.toUpperCase() }) + '.'; return { msg: msg, alts: alts, cut: /cut/.test(wd[1]) } }
    if (WD.BOOST.indexOf(t) >= 0) return { msg: '“' + txt + '” makes a very strong claim. Keep it only if your evidence fully supports it. Otherwise soften it.', alts: ({ prove: ['show', 'suggest', 'indicate'], proves: ['shows', 'suggests', 'indicates'], proved: ['showed', 'suggested', 'indicated'], always: ['usually', 'often', 'in most cases'], never: ['rarely', 'seldom', 'hardly ever'], clearly: ['(cut it)', 'evidently'], obviously: ['(cut it)', 'evidently'], undoubtedly: ['(cut it)', 'very likely'], certainly: ['(cut it)', 'very likely'], definitely: ['(cut it)', 'very likely'], everyone: ['most people', 'many'], nobody: ['few people', 'hardly anyone'], 'all people': ['most people', 'many people'] })[t] || [] };
    var key = t === 'a lot' ? 'a lot of' : t, w = WD.WORDS[key] || WD.WORDS[t.replace(/s$/, '')];
    if (WD.VAGUE[t]) msg = '“' + txt + '” is vague in academic writing. Say exactly what you mean, or cut it.';
    else msg = '“' + txt + '” is a general verb. A more precise one may say more.';
    return { msg: msg, alts: (w || []).map(function (x) { return /^\(/.test(x) ? '(cut it)' : x.replace(/\s*\(.*\)$/, '') }) };
  }
  function showTip(m) {
    var a = +m.dataset.ms, e = +m.dataset.me, txt = SEC.draft.slice(a, e), T2 = tipFor(txt, m.dataset.mk), box = $('#tipBox');
    $$('#marked mark').forEach(function (x) { x.style.outline = x === m ? '2px solid var(--accent2)' : '' });
    box.hidden = false; box.className = 'why'; box.style.marginTop = '10px';
    box.innerHTML = '<div class="row between"><b>“' + esc(txt.length > 60 ? txt.slice(0, 57) + '…' : txt) + '”</b><button class="btn sm ghost" data-a="tipX" aria-label="Close">✕</button></div><div style="margin:4px 0 8px">' + esc(T2.msg) + '</div>'
      + (T2.alts.length ? '<div class="note">Replace with:</div><div>' + T2.alts.map(function (x) { return '<button class="wchip" data-rep="' + esc(x) + '" data-ra="' + a + '" data-re="' + e + '">' + esc(x) + '</button>' }).join('') + '</div>' : '')
      + '<div class="row" style="margin-top:8px"><button class="btn sm pri" data-goto-s="' + a + '" data-goto-e="' + e + '">Go to this spot in my draft</button></div>';
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function matchCase(orig, rep) { if (/^[A-Z]/.test(orig) && rep) return rep.charAt(0).toUpperCase() + rep.slice(1); return rep }

  /* ---------- rendering ---------- */
  var app = $('#app');
  function render() { if (view === 'home') home(); else project(); }

  function home() {
    document.body.classList.remove('focus');
    var tw = S.log[today()] || 0, st = streak();
    var h = '<div class="wrap"><div class="top"><div class="logo"><span>🖋️</span>Writing Desk</div><div class="row"><button class="btn sm" data-a="block">🧩 Stuck?</button><button class="btn sm" data-a="backup">💾 Backup</button></div></div>';
    if (!S.projects.length) h += '<div class="welcome stack"><h2>Welcome to your writing desk</h2><p style="margin:0">This desk guides you through a paper from the first idea to the last sentence. It never writes for you. It asks the right questions, shows the next step, and helps you find the words.</p><ol><li><b>Think:</b> answer a few questions about each section.</li><li><b>Outline:</b> put your points in order.</li><li><b>Draft:</b> write with sentence starters and word help beside you.</li><li><b>Check:</b> tighten your wording and tick off each section.</li></ol><p class="note" style="margin:0">Everything stays on this device. Download a backup now and then.</p></div>';
    h += '<div class="stats" style="margin-top:16px"><div class="card stat"><span class="note">Words today</span><b>' + fmt(tw) + '</b><div class="bar"><i style="width:' + Math.min(100, tw / S.goal * 100) + '%"></i></div><span class="note">Goal ' + fmt(S.goal) + ' · <a href="#" data-a="goal">change</a></span></div>'
      + '<div class="card stat"><span class="note">Writing streak</span><b>' + st + ' day' + (st === 1 ? '' : 's') + '</b><span class="note">' + (st ? 'Keep it going.' : 'Write a little today to start one.') + '</span></div>'
      + '<div class="card stat"><span class="note">Total words drafted</span><b>' + fmt(totalAll()) + '</b><span class="note">' + S.projects.length + ' piece' + (S.projects.length === 1 ? '' : 's') + '</span></div></div>';
    if (S.projects.length) {
      h += '<h2 style="margin:26px 0 10px">Your writing</h2><div class="grid">' + S.projects.map(function (p) {
        var w = pWords(p), done = p.secs.filter(function (s) { return s.done }).length, t = T[p.type];
        return '<button class="pcard" data-open="' + p.id + '"><div class="row between"><span class="ic">' + t.icon + '</span><span class="pill">' + esc(t.name) + '</span></div><h3 style="margin:8px 0 6px;font-size:18px">' + esc(p.title) + '</h3><div class="bar"><i style="width:' + Math.min(100, w / p.target * 100) + '%"></i></div><div class="row between note" style="margin-top:6px"><span>' + fmt(w) + ' / ' + fmt(p.target) + ' words</span><span>' + done + '/' + p.secs.length + ' sections</span></div>' + (p.deadline ? '<div class="note">Due ' + esc(p.deadline) + '</div>' : '') + '</button>';
      }).join('') + '</div>';
    }
    h += '<h2 style="margin:26px 0 10px">Start a new piece</h2><div class="grid">' + Object.keys(T).map(function (k) { var t = T[k]; return '<button class="tcard" data-new="' + k + '"><span style="font-size:24px">' + t.icon + '</span><b style="font-size:16px">' + esc(t.name) + '</b><span class="note">' + esc(t.desc) + '</span></button>' }).join('') + '</div>';
    h += '<p class="note" style="margin-top:28px">Writing Desk by Telar Labs · Your work is saved only in this browser on this device. Use Backup to keep a copy or move to another device. <a href="#" data-a="theme">Light / dark</a></p></div>';
    app.innerHTML = h;
  }

  function project() {
    var t = T[P.type], s = SEC || P.secs[0]; SEC = s;
    var b = baseOf(P, s), w = pWords(P), ns = nextStep(P, s);
    document.body.classList.toggle('focus', focus);
    var dl = '';
    if (P.deadline) { var days = Math.ceil((new Date(P.deadline + 'T23:59') - new Date()) / 864e5); var left = Math.max(0, P.target - w); dl = days >= 0 ? '<span class="note">' + days + ' day' + (days === 1 ? '' : 's') + ' left' + (left ? ' · ~' + fmt(Math.ceil(left / Math.max(1, days))) + ' words/day' : '') + '</span>' : '<span class="pill warn">Past the deadline</span>' }
    var h = '<div class="ptop"><div class="in"><button class="btn sm" data-a="desk">← Desk</button><input class="ptitle" id="ptitle" value="' + esc(P.title) + '" aria-label="Title">'
      + '<div style="min-width:150px"><div class="note" id="pw">' + fmt(w) + ' / ' + fmt(P.target) + ' words</div><div class="bar"><i id="pbar" style="width:' + Math.min(100, w / P.target * 100) + '%"></i></div></div>' + dl
      + '<button class="btn sm" data-a="sprint">🏃 Sprint</button><button class="btn sm pri" data-a="stuck">😣 I’m stuck</button><button class="btn sm" data-a="block">🧩 Tools</button><button class="btn sm" data-a="focus">' + (focus ? '↔ Show panels' : '🎯 Focus') + '</button><button class="btn sm mob" data-a="help">💡 Help</button><button class="btn sm" data-a="export">⬇ Export</button><button class="btn sm ghost" data-a="pset" aria-label="Settings">⚙</button></div></div>';
    h += '<div class="layout"><aside class="card nav' + (navOpen ? '' : ' collapsed') + '" id="nav"><div class="row between" style="padding:2px 6px 8px"><b>' + t.icon + ' ' + esc(t.name) + '</b><button class="btn sm ghost mobnav" data-a="navT">' + (navOpen ? 'Hide sections ▴' : 'All sections ▾') + '</button></div><div class="secs">';
    var shown = {};
    P.secs.forEach(function (x) { var bb = baseOf(P, x), stt = state(P, x);
      h += '<button class="sec" data-sec="' + x.key + '" aria-current="' + (x === s) + '"><span class="dot ' + stt + '"></span><span style="flex:1;min-width:0"><span style="display:block;font-weight:600">' + esc(x.label) + '</span><span class="sw">' + (bb.plan ? 'Planning' : fmt(sWords(x)) + ' / ~' + fmt(tw(P, x))) + (bb.last ? ' · write last' : '') + '</span></span></button>';
      var nxt = P.secs[P.secs.indexOf(x) + 1]; if (bb.rep && (!nxt || nxt.base !== x.base)) h += '<button class="btn sm ghost" style="margin:0 0 6px 30px" data-addrep="' + bb.id + '">+ Add ' + esc(bb.t.toLowerCase()) + '</button>';
    });
    h += '</div></aside><main class="main"><div class="card pad stack"><div class="row between"><h1 style="font-size:26px">' + esc(s.label) + '</h1>' + (b.rep ? '<span class="row"><button class="btn sm ghost" data-a="rename">Rename</button><button class="btn sm ghost" data-a="rmsec">Remove</button></span>' : '') + '</div>'
      + '<div class="why"><b>What this section does.</b> ' + esc(b.why) + (b.plan ? '' : ' <span class="note">Aim for about ' + fmt(tw(P, s)) + ' words' + (s.w ? ' (your setting)' : '') + '. <a href="#" data-a="setw">Change</a></span>') + '</div>'
      + '<div class="next"><span class="k">' + ns.k + '</span><div style="flex:1"><b>Next step: ' + esc(ns.h) + '</b><div>' + esc(ns.t) + '</div></div>' + (ns.go ? '<button class="btn sm pri" data-sec="' + ns.go.key + '">Go</button>' : ns.tab && ns.tab !== tab ? '<button class="btn sm pri" data-tab="' + ns.tab + '">Open</button>' : '') + '</div>'
      + '<div class="tabs" role="tablist">' + [['think', '1 · Think'], ['sources', '2 · Sources' + ((SEC.snips || []).length ? ' (' + SEC.snips.length + ')' : '')], ['outline', '3 · Outline'], ['draft', '4 · Draft'], ['check', '5 · Check']].map(function (x) { return '<button role="tab" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '">' + x[1] + '</button>' }).join('') + '</div><div id="tabBody">' + tabBody(s, b) + '</div></div></main>';
    h += '<aside class="card help" id="help"><div class="htabs">' + [['moves', 'Moves'], ['phrases', 'Phrases'], ['words', 'Words'], ['stuck', 'Stuck']].map(function (x) { return '<button data-htab="' + x[0] + '" aria-selected="' + (htab === x[0]) + '">' + x[1] + '</button>' }).join('') + '<button class="mob btn ghost sm" data-a="help" style="flex:0">✕</button></div><div class="hb" id="hb">' + helpBody(b, ns) + '</div></aside></div>';
    app.innerHTML = h;
  }

  function tabBody(s, b) {
    if (tab === 'think') return '<p class="note" style="margin:12px 0 4px">Answer in rough notes: phrases, lists, half-sentences. Nobody else sees this.</p><div class="stack qa">' + b.q.map(function (q, i) { return '<div><label for="q' + i + '">' + esc(q) + '</label><textarea id="q' + i + '" data-note="' + i + '" rows="2">' + esc(s.notes[i] || '') + '</textarea></div>' }).join('') + '</div>';
    if (tab === 'sources') return sourcesTab(s, b);
    if (tab === 'outline') return '<p class="note" style="margin:12px 0 6px">List the points of this section in the order you will make them, one per line. Short phrases are fine.</p><textarea id="outline" class="draft" style="min-height:280px;font-size:16px" placeholder="• First point&#10;• Evidence for it&#10;• Second point&#10;• …">' + esc(s.outline) + '</textarea><div class="row" style="margin-top:8px"><button class="btn sm" data-a="fillOutline">Fill from my answers</button><span class="note">' + b.moves.length + ' typical moves for this section: ' + esc(b.moves.map(function (m) { return m.n }).join(' → ')) + '</span></div>';
    if (tab === 'draft') { var w = sWords(s); return '<div class="row between" style="margin:12px 0 6px"><div style="flex:1;min-width:160px"><div class="note">' + fmt(w) + ' / ~' + fmt(tw(P, s)) + ' words</div><div class="bar"><i id="dbar" style="width:' + Math.min(100, w / tw(P, s) * 100) + '%"></i></div></div><div class="row">' + (!s.draft.trim() && (s.outline.trim() || Object.keys(s.notes).length) ? '<button class="btn sm" data-a="scaffold">Start from my outline</button>' : '') + '<button class="btn sm" data-a="notesPeek">👁 My notes</button><button class="btn sm pri" data-a="stuck">😣 I’m stuck</button></div></div><div id="peek" hidden></div>' + promptCard(s, b) + '<textarea id="draft" class="draft" placeholder="Start writing here. Tap a sentence starter on the right to insert it where your cursor is.">' + esc(s.draft) + '</textarea><p class="note">Lines in [square brackets] are your own outline points. Write under them, then delete the brackets.</p>' }
    var r = analyze(s.draft);
    return '<div class="stack" style="margin-top:12px"><h3 style="font-size:18px">Before you move on</h3><div class="chk">' + b.check.map(function (c, i) { return '<label><input type="checkbox" data-tick="' + i + '"' + (s.ticks[i] ? ' checked' : '') + '>' + esc(c) + '</label>' }).join('') + '</div>'
      + ((s.snips || []).filter(function (x) { return !x.used }).length ? '<div class="issue info">' + s.snips.filter(function (x) { return !x.used }).length + ' saved snippet(s) in Sources are not used yet. Use them, move them to another section, or let them go.</div>' : '') + '<h3 style="font-size:18px">Check my writing</h3><p class="note" style="margin:0">Suggestions, not rules. You decide what to change. Highlights show the words concerned; wavy lines mark long sentences.</p>' + [['Style and clarity', r.out.filter(function (x) { return !x.g })], ['Copy editing', r.out.filter(function (x) { return x.g })]].map(function (g) { return g[1].length ? '<h4 style="margin:10px 0 0">' + g[0] + '</h4>' + g[1].map(function (x) { return '<div class="issue ' + (x.c === 'warn' ? '' : x.c) + '">' + esc(x.m) + '</div>' }).join('') : '' }).join('') + (r.html ? '<details open><summary>My draft with highlights <span class="note" style="font-weight:400">· tap a highlight for a tip</span></summary><div class="marked" id="marked">' + r.html + '</div><div id="tipBox" hidden></div></details>' : '')
      + '<div class="row"><button class="btn ' + (s.done ? '' : 'pri') + '" data-a="done">' + (s.done ? 'Mark as not done' : '✓ Mark this section done') + '</button><button class="btn" data-tab="draft">Back to the draft</button></div></div>';
  }

  /* ---------- sources and snippets: what to do with this information ---------- */
  var KINDS = { primary: 'Primary source (document, interview, text you analyze, original data)', secondary: 'Secondary source (scholarly book or article)', data: 'Data or statistic', note: 'My own note or observation' };
  function guessKind(t) { if (/\d+(\.\d+)?\s?%|\b\d{2,}\b.*\b(percent|respondents|participants|cases|households|students)\b/i.test(t)) return 'data'; return '' }
  function advice(sn, b) {
    var t = sn.text.trim(), n = wc(t), k = sn.kind, sec = b.id, A = { what: [], how: [], ask: [], where: '', tpl: [] };
    var long = n > 40, hasNum = /\d/.test(t);
    if (k === 'primary') {
      A.what.push(long ? 'It is long. Quote only the most revealing phrase (under 25 words), and describe the rest in your own words.' : 'Quote it, because the exact wording is your evidence. Then analyze it closely.');
      A.ask = ['Who wrote or said this, when, to whom, and why?', 'Which words or phrases are most revealing? Why those words?', 'What does it show that supports (or complicates) your claim?', 'What does it leave out, or take for granted?', 'How does it compare with your other sources?'];
      A.tpl = ['In ___ (year), ___ wrote that “' + short(t) + '” (' + cite(sn) + '). The phrase “___” suggests ___.', 'Consider ___’s description of ___: “' + short(t) + '” (' + cite(sn) + '). Here, ___.'];
    } else if (k === 'secondary') {
      A.what.push(long ? 'Summarize or paraphrase it. Scholars rarely quote long passages from other scholars.' : 'Usually paraphrase it in your own words with a citation. Quote only if the wording is distinctive or you will analyze it.');
      A.what.push('Use it to show the conversation: do you agree, extend it, or disagree?');
      A.ask = ['What is this author’s main claim?', 'Do you agree, partly agree, or disagree? Why?', 'Does it support your argument, or is it a view you will answer?', 'What does it not explain that your work does?'];
      A.tpl = ['___ (' + cite(sn) + ') argues that ___. This helps to explain ___, but it does not account for ___.', 'Building on ___’s (' + cite(sn) + ') observation that ___, this study ___.', 'While ___ (' + cite(sn) + ') suggests that ___, the evidence here points to ___.'];
    } else if (k === 'data') {
      A.what.push('Report the figure clearly with its source and date, then say what it means. A number never speaks for itself.');
      if (n > 30) A.what.push('If there are many figures, put them in a table and mention only the key ones in the text.');
      A.ask = ['What exactly was measured, where, when, and how many?', 'Is it large or small compared with what? Give a comparison.', 'What does it suggest for your argument?', 'Are there limits to what this number can show?'];
      A.tpl = ['According to ___ (' + cite(sn) + '), ___ of ___ ___. This suggests that ___.', 'The figure of ___ is striking when compared with ___, which ___.', 'As Table ___ shows, ___. This pattern indicates ___.'];
    } else {
      A.what.push('Develop it into a claim. Ask what it shows, then find evidence that supports it.');
      A.ask = ['What claim could you make from this?', 'What evidence would support it?', 'Is it your idea, or did it come from a source? If from a source, add the citation.'];
      A.tpl = ['One possible explanation is that ___.', 'This raises the question of ___.'];
    }
    if (hasNum && k !== 'data') A.what.push('It contains figures or dates: check them against the original before using them.');
    if (!sn.src && k !== 'note') A.how.push('Add the source (author, year, page) now, while you still have it. It saves hours later.');
    else if (sn.src && !/\d/.test(sn.page || '') && (k === 'primary' || (k === 'secondary' && !long))) A.how.push('Add the page or folio number if you quote it.');
    A.how.push('Introduce it, cite it, then explain it. The explanation should be longer than the quotation.');
    var W = { intro: 'Fits best where you set the scene or point out the gap.', lit: 'Fits where you group earlier work and compare views.', context: 'Fits in the context, or where you discuss earlier interpretations.', methods: 'Fits where you describe your material or procedure.', results: 'Fits where you present the finding it supports.', discussion: 'Fits where you compare your findings with earlier work.', arg: 'Fits as evidence for this section’s claim: claim → quotation → close reading.', body: 'Fits as the evidence for this paragraph’s point.', main: 'Fits as evidence for this section’s claim.', summary: 'Fits where you summarize the book’s key points.', strengths: 'Use it as an example of what the book does well.', limits: 'Use it as an example of a weaker point, quoted fairly.', conclusion: 'Usually no new evidence in a conclusion: use this earlier, or only as a brief reminder.', counter: 'Fits where you present the opposing view fairly.' };
    A.where = W[sec] || '';
    if (k === 'secondary' && /^(arg|body|main)$/.test(sec)) A.where = 'Use it to position your reading: agree with it, build on it, or show what it misses, then return to your own evidence.';
    if (k === 'note') A.where = 'Wherever the claim it leads to belongs.';
    if (sec === 'conclusion' || sec === 'abstract') A.what.unshift('Conclusions and abstracts rarely introduce new quotes or data. Consider moving this to an earlier section.');
    return A;
  }
  function short(t) { t = t.trim().replace(/\s+/g, ' '); var w = t.split(' '); return w.length > 25 ? w.slice(0, 12).join(' ') + ' … ' + w.slice(-6).join(' ') : t }
  function cite(sn) { var c = (sn.src || '___').trim(); return c + (sn.page ? ', ' + sn.page : '') }
  function sourcesTab(s, b) {
    var L = s.snips || [];
    var h = '<p class="note" style="margin:12px 0 6px">Paste quotes, data or notes you might use in this section. For each one, the desk suggests what to do with it.</p>'
      + '<div class="card pad stack" style="box-shadow:none"><label>Quote, data or note<textarea id="snT" rows="4" style="font-family:var(--f-write);font-size:16px" placeholder="Paste or type the words exactly as in the source"></textarea></label>'
      + '<div class="row" style="align-items:flex-start"><label style="flex:2;min-width:200px">Source (author, year)<input id="snS" placeholder="e.g. Garcia 2021, or Letter of J. Smith, 1902"></label><label style="flex:1;min-width:110px">Page or folio<input id="snP" placeholder="e.g. p. 45"></label></div>'
      + '<label>What kind is it?<select id="snK">' + Object.keys(KINDS).map(function (k) { return '<option value="' + k + '">' + KINDS[k] + '</option>' }).join('') + '</select></label>'
      + '<label>Why did you save it? <span class="note" style="font-weight:400">(optional)</span><input id="snW" placeholder="e.g. shows teachers already used phones before the pandemic"></label>'
      + '<div class="row"><button class="btn pri" data-a="snAdd">Add and get advice</button></div></div>';
    if (L.length) h += '<h3 style="font-size:18px;margin-top:16px">Your snippets (' + L.length + ')</h3>' + L.map(function (sn) {
      var A = advice(sn, b);
      return '<div class="card pad stack" style="box-shadow:none;margin-top:10px' + (sn.used ? ';opacity:.75' : '') + '"><div class="row between"><span class="pill' + (sn.used ? ' ok' : '') + '">' + (sn.used ? '✓ Used · ' : '') + esc(KINDS[sn.kind].split(' (')[0]) + '</span><span class="row"><button class="btn sm ghost" data-snu="' + sn.id + '">' + (sn.used ? 'Mark unused' : 'Mark used') + '</button><button class="btn sm ghost" data-snd="' + sn.id + '">Delete</button></span></div>'
        + '<blockquote style="margin:0;padding:6px 12px;border-left:3px solid var(--accent2);font-family:var(--f-write);font-size:16px">' + esc(sn.text).replace(/\n/g, '<br>') + '<div class="note" style="font-family:var(--f-ui)">' + (sn.src ? esc(cite(sn)) : '<span style="color:var(--bad)">No source yet</span>') + (sn.why ? ' · ' + esc(sn.why) : '') + ' · ' + wc(sn.text) + ' words</div></blockquote>'
        + '<details open><summary>What to do with this</summary><ul style="margin:4px 0;padding-left:20px">' + A.what.concat(A.how).map(function (x) { return '<li>' + esc(x) + '</li>' }).join('') + (A.where ? '<li><b>Where:</b> ' + esc(A.where) + '</li>' : '') + '</ul></details>'
        + '<details><summary>Questions to ask about it</summary><ul style="margin:4px 0;padding-left:20px">' + A.ask.map(function (x) { return '<li>' + esc(x) + '</li>' }).join('') + '</ul></details>'
        + '<details><summary>Ways to work it into your writing</summary>' + A.tpl.map(function (x) { return '<button class="starter" data-ins="' + esc(x) + '">' + esc(x) + '</button>' }).join('') + '</details>'
        + '<div class="row"><button class="btn sm pri" data-snuse="' + sn.id + '">Use in my draft</button>' + (sn.kind === 'secondary' || wc(sn.text) > 40 ? '<button class="btn sm" data-snpara="' + sn.id + '">Paraphrase it</button>' : '') + '</div></div>';
    }).join('');
    return h;
  }
  function ngrams(t, n) { var w = t.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean), o = {}; for (var i = 0; i + n <= w.length; i++) o[w.slice(i, i + n).join(' ')] = 1; return o }
  function closeness(orig, mine) { var a = ngrams(orig, 4), b = ngrams(mine, 4), k = Object.keys(b); if (!k.length) return { pct: 0, hits: [] }; var hits = k.filter(function (x) { return a[x] }); return { pct: Math.round(hits.length / k.length * 100), hits: hits } }
  function paraphrase(sn) {
    var o = dlg('<h2>Paraphrase it</h2><ol style="margin:0 0 10px;padding-left:20px"><li>Read the passage until you understand it.</li><li>Tap <b>Hide it</b>, then write the idea in your own words, from memory.</li><li>Tap <b>Compare</b>. Keep the citation: a paraphrase still needs one.</li></ol><blockquote id="ppO" style="margin:0;padding:8px 12px;border-left:3px solid var(--accent2);font-family:var(--f-write);font-size:16px">' + esc(sn.text) + '</blockquote><div class="row" style="margin:8px 0"><button class="btn sm" id="ppH">Hide it</button></div><textarea id="ppT" class="draft" style="min-height:140px;font-size:17px" placeholder="In your own words…"></textarea><div id="ppR"></div><div class="row" style="margin-top:10px"><button class="btn" id="ppC">Compare</button><button class="btn pri" id="ppU">Add to my draft with the citation</button><button class="btn" data-x>Close</button></div>');
    $('#ppH', o).onclick = function () { var q = $('#ppO', o); q.hidden = !q.hidden; this.textContent = q.hidden ? 'Show it again' : 'Hide it'; $('#ppT', o).focus() };
    var cmp = function () { var c = closeness(sn.text, $('#ppT', o).value), r = $('#ppR', o); if (!$('#ppT', o).value.trim()) return false;
      r.innerHTML = '<div class="issue ' + (c.pct > 25 ? '' : 'good') + '">' + (c.pct > 25 ? 'This is still close to the original: ' + c.pct + '% of your phrases match it word for word (e.g. “' + esc(c.hits.slice(0, 2).join('”, “')) + '”). Change the wording and sentence structure, or quote it with quotation marks.' : 'Good: your wording is your own (' + c.pct + '% matching phrases). Check that the meaning is still accurate.') + '</div>'; return c.pct <= 25 };
    $('#ppC', o).onclick = cmp;
    $('#ppU', o).onclick = function () { var v = $('#ppT', o).value.trim(); if (!v) return; if (!cmp() && !confirm('Your paraphrase is still close to the original. Add it anyway?')) return; o.remove(); insertBlock(v.replace(/[.\s]+$/, '') + ' (' + cite(sn) + ').'); sn.used = true; save(true) };
  }
  function insertBlock(txt) { tab = 'draft'; render(); var d = $('#draft'); var a = lastCaret != null ? lastCaret : d.value.length, v = d.value, nx = v.indexOf('\n\n', a); a = nx < 0 ? v.length : nx; var pre = v.slice(0, a).replace(/[ \t]+$/, ''), post = v.slice(a); var sep = pre ? (/\n$/.test(pre) ? '' : '\n\n') : ''; d.value = pre + sep + txt + '\n\n' + post.replace(/^\s+/, ''); SEC.draft = d.value; save(true); var pos = (pre + sep + txt).length; var bl = txt.indexOf('[Explain'); d.focus(); if (bl >= 0) d.setSelectionRange(pre.length + sep.length + bl, pre.length + sep.length + txt.indexOf(']', bl) + 1); else d.setSelectionRange(pos, pos); lastCaret = pos; updDraftBar() }
  var PI = 0;
  function prompts(s, b) {
    var L = [];
    b.moves.forEach(function (m) { L.push({ h: m.n, t: 'In ' + size(moveW(P, s)) + ', ' + m.n.charAt(0).toLowerCase() + m.n.slice(1) + '. ' + m.tip, s: m.s[0] }) });
    b.q.forEach(function (q, i) { if ((s.notes[i] || '').trim()) L.push({ h: 'From your notes', t: 'Turn your answer to “' + q + '” into one clear sentence, then add a second that explains or supports it.', note: s.notes[i] }) });
    L.push({ h: 'Say it plainly', t: 'Write the main point of this section as if explaining it to a first-year student. You can make it more formal later.' });
    L.push({ h: 'Evidence', t: 'Write one sentence that introduces your strongest piece of evidence, and one that explains what it shows.' });
    return L;
  }
  function promptCard(s, b) {
    var L = prompts(s, b), w = sWords(s), start = Math.min(b.moves.length - 1, Math.floor(w / tw(P, s) * b.moves.length)), p = L[(start + PI) % L.length];
    return '<div class="why" style="margin:0 0 10px;border-left:4px solid var(--accent2)"><div class="row between"><b>✍️ Writing prompt · ' + esc(p.h) + '</b><button class="btn sm ghost" data-a="nextPrompt">Another prompt →</button></div><div>' + esc(p.t) + '</div>' + (p.note ? '<div class="note" style="margin-top:4px">Your note: ' + esc(p.note.slice(0, 200)) + '</div>' : '') + (p.s ? '<button class="starter" data-ins="' + esc(p.s) + '">' + esc(p.s) + '</button>' : '') + '</div>';
  }
  function helpBody(b, ns) {
    if (htab === 'moves') return '<p class="note" style="margin:0 0 10px">The usual “moves” in this section, in order. Tap a starter to insert it into your draft, then fill in the blanks with your own ideas.</p>' + b.moves.map(function (m) { return '<div class="move"' + (ns.move === m.n ? ' style="border-color:var(--accent2)"' : '') + '><h4>' + esc(m.n) + (ns.move === m.n ? ' <span class="pill warn">next</span>' : '') + (b.plan ? '' : ' <span class="note" style="font-weight:400">· ' + size(moveW(P, SEC)) + '</span>') + '</h4><p>' + esc(m.tip) + '</p>' + m.s.map(function (x) { return '<button class="starter" data-ins="' + esc(x) + '">' + esc(x) + '</button>' }).join('') + '</div>' }).join('');
    if (htab === 'phrases') return '<p class="note" style="margin:0 0 6px">Useful academic phrases by what you want to do. Tap to insert.</p>' + Object.keys(WD.PHRASES).map(function (k, i) { return '<details' + (i < 1 ? ' open' : '') + '><summary>' + esc(k) + '</summary>' + WD.PHRASES[k].map(function (x) { return '<button class="starter" data-ins="' + esc(x) + '">' + esc(x) + '</button>' }).join('') + '</details>' }).join('');
    if (htab === 'words') return '<label class="note" for="wq">Find a better word</label><input id="wq" placeholder="e.g. shows, important, a lot of" autocomplete="off"><div id="wres" style="margin:6px 0 12px"></div>'
      + '<details open><summary>Reporting verbs (what a source does)</summary>' + Object.keys(WD.VERBS).map(function (k) { return '<div class="note" style="margin-top:6px">' + esc(k) + '</div>' + WD.VERBS[k].map(function (v) { return '<button class="wchip" data-ins="' + esc(v) + '">' + esc(v) + '</button>' }).join('') }).join('') + '</details>'
      + '<details><summary>Linking words</summary>' + Object.keys(WD.LINKS).map(function (k) { return '<div class="note" style="margin-top:6px">' + esc(k) + '</div>' + WD.LINKS[k].map(function (v) { return '<button class="wchip" data-ins="' + esc(v) + '">' + esc(v) + '</button>' }).join('') }).join('') + '</details>';
    return '<p class="note" style="margin:0 0 8px">Feeling blocked? That is normal. Pick one of these.</p>' + WD.BLOCK.map(function (x) { return '<button class="move" style="display:block;width:100%;text-align:left;background:var(--panel)" data-blk="' + x.id + '"><h4>' + x.icon + ' ' + esc(x.n) + '</h4><p style="margin:0">' + esc(x.d) + '</p></button>' }).join('');
  }
  function wordResults(q) {
    q = q.trim().toLowerCase(); if (!q) return '';
    var keys = Object.keys(WD.WORDS).filter(function (k) { return k === q || k.indexOf(q) === 0 || q.indexOf(k) === 0 }).slice(0, 4);
    if (!keys.length) return '<p class="note">No suggestions for “' + esc(q) + '”. Try a simpler form of the word, e.g. “show” instead of “showing”.</p>';
    return keys.map(function (k) { return '<div style="margin-top:6px"><b>' + esc(k) + '</b> → ' + WD.WORDS[k].map(function (v) { var plain = v.replace(/\s*\(.*\)$/, ''); return /^\(/.test(v) ? '<span class="wchip">' + esc(v) + '</span>' : '<button class="wchip" data-ins="' + esc(plain) + '" title="' + esc(v) + '">' + esc(v) + '</button>' }).join('') + '</div>' }).join('');
  }

  /* ---------- insert into the draft at the cursor ---------- */
  var lastCaret = null;
  function insert(txt) {
    if (view !== 'project') return;
    if (tab !== 'draft') { tab = 'draft'; render() }
    var d = $('#draft'); if (!d) return;
    var a = lastCaret != null ? lastCaret : d.value.length, v = d.value;
    var pre = v.slice(0, a), post = v.slice(a);
    var sep = pre && !/[\s(]$/.test(pre) ? ' ' : '';
    d.value = pre + sep + txt + post; SEC.draft = d.value; save();
    var blank = txt.indexOf('___'), pos = pre.length + sep.length + (blank >= 0 ? blank : txt.length);
    d.focus(); d.setSelectionRange(pos, blank >= 0 ? pos + 3 : pos); lastCaret = pos; updDraftBar();
    if (innerWidth <= 1100) { var hp = $('#help'); if (hp) hp.classList.remove('open') }
  }
  function updDraftBar() { var b = baseOf(P, SEC), w = sWords(SEC), e = $('#dbar'); if (e) { e.style.width = Math.min(100, w / tw(P, SEC) * 100) + '%'; e.parentNode.previousSibling.textContent = fmt(w) + ' / ~' + fmt(tw(P, SEC)) + ' words' } var pw = pWords(P), a = $('#pw'), c = $('#pbar'); if (a) a.textContent = fmt(pw) + ' / ' + fmt(P.target) + ' words'; if (c) c.style.width = Math.min(100, pw / P.target * 100) + '%'; var sw = $('[data-sec="' + SEC.key + '"] .sw'); if (sw && !b.plan) sw.textContent = fmt(w) + ' / ~' + fmt(tw(P, SEC)) + (b.last ? ' · write last' : '') }

  /* ---------- dialogs ---------- */
  function dlg(h, onClose) { var o = document.createElement('div'); o.className = 'ov'; o.innerHTML = '<div class="dlg" role="dialog" aria-modal="true">' + h + '</div>'; document.body.appendChild(o); o.onclick = function (e) { if (e.target === o || e.target.closest('[data-x]')) { o.remove(); onClose && onClose() } }; return o }
  function newDialog(type) {
    var t = T[type];
    var o = dlg('<h2>' + t.icon + ' New ' + esc(t.name.toLowerCase()) + '</h2><p class="note">' + esc(t.desc) + '</p><div class="stack"><label>Working title<input id="nT" placeholder="You can change it any time"></label><div class="row" style="align-items:flex-start"><label style="flex:1">Target length (words)<input id="nW" type="number" min="100" step="100" value="' + t.words + '"><span class="note" style="font-weight:400">Each section’s length and the size of the prompts are worked out from this. You can change it later.</span></label><label style="flex:1">Deadline (optional)<input id="nD" type="date"></label></div><div class="row"><button class="btn pri" id="nGo">Start writing</button><button class="btn" data-x>Cancel</button></div></div>');
    $('#nT', o).focus();
    $('#nGo', o).onclick = function () { P = newProject(type, $('#nT', o).value.trim(), $('#nW', o).value, $('#nD', o).value); SEC = P.secs[0]; tab = 'think'; view = 'project'; o.remove(); render(); scrollTo(0, 0) };
  }
  function exportDialog() {
    var o = dlg('<h2>Export</h2><p class="note">Puts your drafts together in order. Planning notes are left out unless you include them.</p><div class="stack"><label class="row" style="font-weight:500"><input type="checkbox" id="eH" checked style="width:auto"> Include section headings</label><label class="row" style="font-weight:500"><input type="checkbox" id="eN" style="width:auto"> Include my notes and outlines (as an appendix)</label><div class="row"><button class="btn pri" data-e="doc">Word document (.doc)</button><button class="btn" data-e="txt">Plain text (.txt)</button><button class="btn" data-e="print">Print or save as PDF</button><button class="btn" data-e="copy">Copy all</button></div><button class="btn" data-x>Close</button></div>');
    o.addEventListener('click', function (e) { var k = e.target.dataset && e.target.dataset.e; if (!k) return; var H = $('#eH', o).checked, N = $('#eN', o).checked;
      var parts = P.secs.filter(function (s) { var b = baseOf(P, s); return !b.plan || P.type === 'review' }), order = parts.slice();
      var ab = order.filter(function (s) { return baseOf(P, s).last }); order = ab.concat(order.filter(function (s) { return !baseOf(P, s).last }));
      if (k === 'txt' || k === 'copy') { var tx = P.title + '\n\n' + order.map(function (s) { return (H ? s.label.toUpperCase() + '\n\n' : '') + s.draft.trim() }).filter(function (x) { return x.trim() }).join('\n\n\n') + (N ? '\n\n\n--- NOTES ---\n\n' + notesText() : '');
        if (k === 'copy') { navigator.clipboard.writeText(tx).then(function () { toast('Copied') }) } else dlFile(safeName(P.title) + '.txt', tx, 'text/plain'); return }
      var body = '<h1>' + esc(P.title) + '</h1>' + order.map(function (s) { if (!s.draft.trim()) return ''; return (H ? '<h2>' + esc(s.label) + '</h2>' : '') + s.draft.trim().split(/\n\s*\n/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>' }).join('') }).join('') + (N ? '<h2>Notes and outlines</h2><pre style="white-space:pre-wrap;font-family:inherit">' + esc(notesText()) + '</pre>' : '');
      if (k === 'doc') dlFile(safeName(P.title) + '.doc', '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>' + esc(P.title) + '</title><style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:2}h1{font-size:16pt;text-align:center}h2{font-size:13pt}p{margin:0 0 12pt;text-indent:0}</style></head><body>' + body + '</body></html>', 'application/msword');
      if (k === 'print') { var po = $('#printOut'); po.innerHTML = body; po.style.display = 'block'; print(); po.style.display = 'none' } });
  }
  function notesText() { return P.secs.map(function (s) { var b = baseOf(P, s); var q = b.q.map(function (x, i) { return s.notes[i] ? '• ' + x + '\n  ' + s.notes[i] : '' }).filter(Boolean).join('\n'); var sn = (s.snips || []).map(function (x) { return '“' + x.text.trim() + '” (' + cite(x) + ')' + (x.why ? ' — ' + x.why : '') }).join('\n'); return q || s.outline || sn ? s.label.toUpperCase() + '\n' + q + (s.outline ? '\nOutline:\n' + s.outline : '') + (sn ? '\nSources and snippets:\n' + sn : '') : '' }).filter(Boolean).join('\n\n') }
  function settingsDialog() {
    var o = dlg('<h2>Settings for this piece</h2><div class="stack"><div class="row" style="align-items:flex-start"><label style="flex:1">Target length (words)<input id="sW" type="number" min="100" step="100" value="' + P.target + '"></label><label style="flex:1">Deadline<input id="sD" type="date" value="' + esc(P.deadline) + '"></label></div><div class="row"><button class="btn pri" id="sGo">Save</button><button class="btn" data-x>Cancel</button></div><hr style="border:0;border-top:1px solid var(--line)"><button class="btn" id="sDel" style="color:var(--bad)">Delete this piece</button></div>');
    $('#sGo', o).onclick = function () { P.target = Math.max(100, +$('#sW', o).value || P.target); P.deadline = $('#sD', o).value; save(true); o.remove(); render() };
    $('#sDel', o).onclick = function () { if (!confirm('Delete “' + P.title + '” and everything in it? This cannot be undone. Download a backup first if you are not sure.')) return; S.projects = S.projects.filter(function (x) { return x !== P }); save(true); o.remove(); view = 'home'; P = null; render() };
  }
  function backupDialog() {
    var o = dlg('<h2>Backup and restore</h2><p>Your writing is saved only in this browser. Download a backup regularly, and keep it in Google Drive, OneDrive or on a USB drive. Restore it here on any device to continue.</p><div class="row"><button class="btn pri" id="bD">💾 Download backup</button><label class="btn">⬆ Restore a backup<input type="file" id="bR" accept=".json" hidden></label><button class="btn" data-x>Close</button></div>');
    $('#bD', o).onclick = function () { save(true); dlFile('writing-desk-backup-' + today() + '.json', JSON.stringify({ app: 'Telar Writing Desk', v: 1, data: S }), 'application/json') };
    $('#bR', o).onchange = function (e) { var f = e.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var d = JSON.parse(r.result); if (d.app !== 'Telar Writing Desk' || !d.data || !d.data.projects) throw 0;
      var keep = S.projects.length && confirm('Add the backup’s pieces to the ones already here?\n\nOK = add them. Cancel = replace everything here with the backup.');
      if (keep) { var ids = {}; S.projects.forEach(function (p) { ids[p.id] = 1 }); d.data.projects.forEach(function (p) { if (!ids[p.id]) S.projects.push(p) }) } else S = d.data;
      S.projects = S.projects || []; S.log = S.log || {}; S.goal = S.goal || 300; lastTotal = null; save(true); o.remove(); view = 'home'; render(); toast('Backup restored') } catch (x) { alert('That file is not a Writing Desk backup.') } }; r.readAsText(f) };
  }

  /* ---------- writer's block tools ---------- */
  function blockTool(id) {
    var b = SEC && P ? baseOf(P, SEC) : null;
    if (id === 'free' || id === 'worst') { var mins = id === 'free' ? 10 : 15;
      var o = dlg('<h2>' + (id === 'free' ? '⏱ Freewrite' : '🗑 The worst version') + '</h2><p class="note">' + (id === 'free' ? 'Keep typing until the timer ends. Do not stop, delete or fix anything. If you get stuck, type “what I really mean is…” and keep going.' : 'Write the roughest, clumsiest version of this section. Nobody will read it. The goal is just to get ideas out.') + (b ? ' Topic: <b>' + esc(SEC.label) + '</b>.' : '') + '</p><div class="row between"><div class="row">' + [5, 10, 15].map(function (m) { return '<button class="btn sm" data-m="' + m + '"' + (m === mins ? ' style="border-color:var(--accent2)"' : '') + '>' + m + ' min</button>' }).join('') + '</div><div class="timer" id="fT">' + mins + ':00</div></div><textarea id="fX" class="draft" style="min-height:300px" placeholder="Start typing. The timer starts with your first word."></textarea><div class="row" style="margin-top:10px">' + (P ? '<button class="btn pri" id="fS">' + (id === 'free' ? 'Save to this section’s notes' : 'Add to this section’s draft') + '</button>' : '') + '<button class="btn" id="fC">Copy</button><button class="btn" data-x>Close</button><span class="note" id="fW">0 words</span></div>', function () { clearInterval(iv) });
      var left = mins * 60, iv = 0, on = false, x = $('#fX', o);
      o.addEventListener('click', function (e) { if (e.target.dataset.m && !on) { mins = +e.target.dataset.m; left = mins * 60; $('#fT', o).textContent = mins + ':00' } });
      x.addEventListener('keydown', function (e) { if (id === 'free' && on && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault() } });
      x.addEventListener('input', function () { $('#fW', o).textContent = wc(x.value) + ' words'; if (!on) { on = true; iv = setInterval(function () { left--; $('#fT', o).textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); if (left <= 0) { clearInterval(iv); $('#fT', o).textContent = 'Done!'; x.blur(); toast(WD.CHEERS[Math.floor(Math.random() * WD.CHEERS.length)]) } }, 1000) } });
      x.focus();
      $('#fC', o).onclick = function () { navigator.clipboard.writeText(x.value).then(function () { toast('Copied') }) };
      if ($('#fS', o)) $('#fS', o).onclick = function () { if (!x.value.trim()) return; if (id === 'free') { var i = b.q.length - 1; SEC.notes.free = (SEC.notes.free ? SEC.notes.free + '\n\n' : '') + x.value.trim(); SEC.outline = SEC.outline } else { SEC.draft = (SEC.draft.trim() ? SEC.draft.trim() + '\n\n' : '') + x.value.trim(); tab = 'draft' } save(true); clearInterval(iv); o.remove(); render(); toast(id === 'free' ? 'Saved. Find it under “My notes” in Draft.' : 'Added to your draft') };
      return }
    if (id === 'friend') {
      var qs = ['In plain words, what are you trying to say?', 'Why does it matter? Who should care?', 'What is your best example or piece of evidence?'];
      var o2 = dlg('<h2>💬 Explain it to a friend</h2><p class="note">Imagine a smart friend outside your field asked you about ' + (SEC ? '“' + esc(SEC.label.toLowerCase()) + '”' : 'your work') + '. Answer as you would speak.</p><div class="stack qa">' + qs.map(function (q, i) { return '<div><label>' + q + '</label><textarea data-fq="' + i + '" rows="3"></textarea></div>' }).join('') + '</div><div class="row" style="margin-top:10px">' + (P ? '<button class="btn pri" id="frS">Save to notes and draft a first sentence</button>' : '') + '<button class="btn" data-x>Close</button></div>');
      if ($('#frS', o2)) $('#frS', o2).onclick = function () { var a = $$('[data-fq]', o2).map(function (t) { return t.value.trim() }); if (!a[0]) return; SEC.notes.friend = qs.map(function (q, i) { return a[i] ? q + ' ' + a[i] : '' }).filter(Boolean).join('\n'); if (!SEC.draft.trim()) SEC.draft = '[' + a[0] + ']\n\n'; save(true); o2.remove(); tab = 'draft'; render(); toast('Saved. Your own answer is at the top of the draft: polish it into an opening sentence.') };
      return }
    if (id === 'easy') { if (!P) return toast('Open a piece first');
      var easy = P.secs.filter(function (s) { var bb = baseOf(P, s); return !s.done && !bb.last && /methods|results|summary|context|body|bg|main|biblio|strengths/.test(bb.id) }).slice(0, 4);
      var o3 = dlg('<h2>🧭 Start somewhere easier</h2><p>You do not have to write in order. Good places to start:</p><div class="stack">' + (easy.length ? easy.map(function (s) { return '<button class="move" style="display:block;width:100%;text-align:left" data-goto="' + s.key + '"><h4>' + esc(s.label) + '</h4><p style="margin:0">' + esc(baseOf(P, s).why) + '</p></button>' }).join('') : '<p class="note">Pick any section in the list on the left that feels most familiar.</p>') + '</div><p class="note">Tip: the introduction is often easier to write after the rest, once you know what you argue.</p><button class="btn" data-x>Close</button>');
      o3.addEventListener('click', function (e) { var g = e.target.closest('[data-goto]'); if (g) { SEC = P.secs.filter(function (s) { return s.key === g.dataset.goto })[0]; tab = 'think'; o3.remove(); render() } });
      return }
    if (id === 'shrink') { if (!P) return toast('Open a piece first');
      var tasks = b.q.filter(function (_, i) { return !(SEC.notes[i] || '').trim() }).slice(0, 2).map(function (q) { return 'Answer: ' + q }).concat(b.moves.slice(0, 3).map(function (m) { return 'Write 2 sentences for “' + m.n + '”' }), ['Find one quote or data point you will use', 'Write the first sentence of the next paragraph', 'Reread your last paragraph and fix one sentence']);
      var o4 = dlg('<h2>✂️ Shrink the task</h2><p>Choose one small task. Set 15 minutes. That is all you have to do right now.</p><div class="chk">' + tasks.map(function (t, i) { return '<label><input type="radio" name="tk" value="' + i + '"' + (i ? '' : ' checked') + '>' + esc(t) + '</label>' }).join('') + '</div><div class="row" style="margin-top:12px"><button class="btn pri" id="tkGo">Start 15 minutes</button><button class="btn" data-x>Close</button></div>');
      $('#tkGo', o4).onclick = function () { var i = +($('input[name=tk]:checked', o4) || {}).value || 0; o4.remove(); tab = /^Answer/.test(tasks[i]) ? 'think' : 'draft'; render(); startSprint(15, tasks[i]) };
      return }
    if (id === 'questions') { var q = function () { return WD.UNSTICK[Math.floor(Math.random() * WD.UNSTICK.length)] };
      var o5 = dlg('<h2>❓ A question to unstick you</h2><div class="welcome" style="font-family:var(--f-write);font-size:21px;line-height:1.5" id="qQ">' + esc(q()) + '</div><textarea id="qA" rows="5" style="margin-top:12px;font-family:var(--f-write);font-size:16px" placeholder="Answer here, in any words."></textarea><div class="row" style="margin-top:10px"><button class="btn" id="qN">Another question</button>' + (P ? '<button class="btn pri" id="qS">Save to this section’s notes</button>' : '') + '<button class="btn" data-x>Close</button></div>');
      $('#qN', o5).onclick = function () { $('#qQ', o5).textContent = q() };
      if ($('#qS', o5)) $('#qS', o5).onclick = function () { var a = $('#qA', o5).value.trim(); if (!a) return; SEC.notes.free = (SEC.notes.free ? SEC.notes.free + '\n\n' : '') + $('#qQ', o5).textContent + '\n' + a; save(true); $('#qA', o5).value = ''; toast('Saved to your notes') };
      return }
    if (id === 'reverse') { if (!P) return toast('Open a piece first');
      var rows = P.secs.filter(function (s) { return s.draft.trim() }).map(function (s) { var ps = s.draft.split(/\n\s*\n/).filter(function (x) { return x.trim() && !/^\[.*\]$/.test(x.trim()) }); return '<h4 style="margin:12px 0 4px">' + esc(s.label) + '</h4><ol style="margin:0;padding-left:20px">' + ps.map(function (p) { var f = (p.trim().match(/^[^.!?]+[.!?]?/) || [p])[0]; return '<li style="margin:3px 0">' + esc(f.slice(0, 220)) + ' <span class="note">(' + wc(p) + ' words)</span></li>' }).join('') + '</ol>' }).join('');
      dlg('<h2>🔁 Reverse outline</h2><p class="note">The first sentence of every paragraph. Read them in order: does each one make one clear point, and do they build an argument? Look for gaps, repeats and paragraphs in the wrong place.</p>' + (rows || '<p>Nothing drafted yet.</p>') + '<div class="row" style="margin-top:12px"><button class="btn" data-x>Close</button></div>');
      return }
    if (id === 'sprint') { var o6 = dlg('<h2>🏃 Writing sprint</h2><p>Focus on writing only. No email, no checking sources: mark gaps with [CHECK] and keep going. The desk counts the words you add.</p><div class="row">' + [15, 25, 45].map(function (m) { return '<button class="btn' + (m === 25 ? ' pri' : '') + '" data-sm="' + m + '">' + m + ' minutes</button>' }).join('') + '<button class="btn" data-x>Cancel</button></div>');
      o6.addEventListener('click', function (e) { var m = e.target.dataset.sm; if (m) { o6.remove(); if (P) { tab = 'draft'; render() } startSprint(+m) } }); return }
  }
  /* "I'm stuck": one prompt, chosen from where the writer is right now */
  function stuckPrompts() {
    var b = baseOf(P, SEC), d = SEC.draft.trim(), w = sWords(SEC), L = [];
    var unans = b.q.filter(function (_, i) { return !(SEC.notes[i] || '').trim() });
    var m = b.moves[Math.min(b.moves.length - 1, Math.floor(w / tw(P, SEC) * b.moves.length))];
    var sents = d.replace(/\[[^\]]*\]/g, '').match(/[^.!?\n]+[.!?]/g) || [], last = (sents[sents.length - 1] || '').trim().replace(/[.!?]$/, '');
    if (!d) {
      L.push({ t: 'Finish this sentence with your own idea. Do not worry about style.', s: m.s[0] });
      if (unans[0]) L.push({ t: 'Answer this in one plain sentence, as if speaking: ' + unans[0] });
      L.push({ t: 'Write the one thing you most want the reader to understand from “' + SEC.label + '”. Start with “The point is…”, then delete those words later.', s: 'The point is that ___.' });
    } else {
      if (last) {
        L.push({ t: 'Your last sentence: “' + last.slice(0, 160) + '”. What is the next logical step? Write one sentence that gives an example of it.', s: 'For example, ___.' });
        L.push({ t: 'Your last sentence: “' + last.slice(0, 160) + '”. Why does it matter? Write one sentence that explains.', s: 'This matters because ___.' });
        L.push({ t: 'Would a skeptical reader accept your last sentence? Write one sentence that answers their objection.', s: 'One might object that ___. However, ___.' });
      }
      L.push({ t: 'Next move in this section: ' + m.n + '. ' + m.tip + ' Write ' + size(moveW(P, SEC)) + '.', s: m.s[Math.floor(Math.random() * m.s.length)] });
      var outl = SEC.outline.split(/\n/).map(function (x) { return x.replace(/^[\s•\-*\d.)]+/, '').trim() }).filter(Boolean), todo = outl.filter(function (x) { return d.toLowerCase().indexOf(x.toLowerCase().slice(0, 25)) < 0 });
      if (todo.length) L.push({ t: 'A point from your outline you have not written yet: “' + todo[0] + '”. Write two sentences about it.' });
    }
    L.push({ t: WD.UNSTICK[Math.floor(Math.random() * WD.UNSTICK.length)] + ' Answer in three sentences, then keep the best one.' });
    return L;
  }
  var SI = 0;
  function stuck() {
    if (!P) return;
    var L = stuckPrompts(), o = dlg('<h2>😣 Stuck? Try this</h2><div class="welcome" id="stP" style="font-family:var(--f-write);font-size:19px;line-height:1.55"></div><textarea id="stA" class="draft" style="min-height:150px;margin-top:12px;font-size:17px" placeholder="Write here. Rough is fine. It goes into your draft when you tap Add."></textarea><div class="row" style="margin-top:10px"><button class="btn pri" id="stAdd">Add to my draft</button><button class="btn" id="stN">Another prompt</button><button class="btn" id="stT">More tools</button><button class="btn" data-x>Close</button><span class="note" id="stW"></span></div>');
    var show = function () { var p = L[SI % L.length]; $('#stP', o).innerHTML = esc(p.t); var a = $('#stA', o); if (p.s && !a.value.trim()) { a.value = p.s; var i = p.s.indexOf('___'); a.focus(); if (i >= 0) a.setSelectionRange(i, i + 3) } else a.focus() };
    show();
    $('#stA', o).oninput = function () { $('#stW', o).textContent = wc(this.value) + ' words' };
    $('#stN', o).onclick = function () { var a = $('#stA', o); if (L.some(function (p) { return p.s === a.value })) a.value = ''; SI++; show() };
    $('#stT', o).onclick = function () { o.remove(); htab = 'stuck'; if (innerWidth <= 1100) { $('#help').classList.add('open'); $('#hb').innerHTML = helpBody(baseOf(P, SEC), nextStep(P, SEC)) } else render() };
    $('#stAdd', o).onclick = function () { var v = $('#stA', o).value.trim(); if (!v || L.some(function (p) { return p.s === v })) return $('#stA', o).focus(); var cur = SEC.draft.replace(/\s+$/, ''); SEC.draft = (cur ? cur + (/\n$/.test(SEC.draft) ? '\n' : ' ') : '') + v + ' '; save(true); o.remove(); tab = 'draft'; render(); var dd = $('#draft'); if (dd) { dd.focus(); dd.setSelectionRange(dd.value.length, dd.value.length); lastCaret = dd.value.length } toast('Added. Keep going!'); SI++ };
  }
  function startSprint(mins, task) {
    if (sprint) clearInterval(sprint.iv);
    save(true); sprint = { end: Date.now() + mins * 6e4, start: totalAll(), now: totalAll(), task: task };
    var el = $('.sprint') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'sprint' }));
    var tick = function () { var l = Math.max(0, Math.round((sprint.end - Date.now()) / 1000)), added = Math.max(0, totalAll() - sprint.start);
      el.innerHTML = '<div><b>' + Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2) + '</b><div style="font-size:12px">' + (sprint.task ? esc(sprint.task.slice(0, 48)) + ' · ' : '') + added + ' words</div></div><button data-a="sprintStop">Stop</button>';
      if (!l) { clearInterval(sprint.iv); el.remove(); var a = added; sprint = null; dlg('<div style="text-align:center"><div style="font-size:48px">🎉</div><h2>Sprint finished</h2><p style="font-size:18px">You added <b>' + a + '</b> word' + (a === 1 ? '' : 's') + '.</p><p class="note">' + WD.CHEERS[Math.floor(Math.random() * WD.CHEERS.length)] + ' Stand up, stretch, drink some water.</p><button class="btn pri" data-x>Close</button></div>') } };
    sprint.iv = setInterval(tick, 1000); tick();
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var mk = e.target.closest('#marked mark'); if (mk) { showTip(mk); return }
    var t = e.target.closest('button,a,[data-open],[data-new]'); if (!t) return;
    if (t.dataset.rep != null) { var ra = +t.dataset.ra, re = +t.dataset.re, old = SEC.draft.slice(ra, re), nw = t.dataset.rep === '(cut it)' || t.dataset.rep === '(cut)' ? '' : matchCase(old, t.dataset.rep), pre = SEC.draft.slice(0, ra), post = SEC.draft.slice(re);
      if (!nw) { pre = pre.replace(/[ \t]+$/, ''); if (/^[,.;:]/.test(post) === false && pre && post && !/^\s/.test(post)) post = ' ' + post; if (/^[a-z]/.test(post.trim()) && /[.!?]\s*$/.test(pre + ' ')) post = post.replace(/^(\s*)([a-z])/, function (_, sp, c) { return sp + c.toUpperCase() }) }
      SEC.draft = pre + nw + post; save(true); render(); toast(nw ? 'Changed to “' + nw + '”' : 'Removed'); return }
    if (t.dataset.gotoS != null) { var gs = +t.dataset.gotoS, ge = +t.dataset.gotoE; tab = 'draft'; render(); var dd = $('#draft'); dd.focus(); dd.setSelectionRange(gs, ge); lastCaret = gs; var lh = parseFloat(getComputedStyle(dd).lineHeight) || 30, lines = dd.value.slice(0, gs).split('\n').reduce(function (n, l) { return n + Math.max(1, Math.ceil(l.length / 70)) }, 0); dd.scrollTop = Math.max(0, (lines - 3) * lh); dd.scrollIntoView({ block: 'center' }); return }
    var d = t.dataset;
    if (d.open) { P = S.projects.filter(function (p) { return p.id === d.open })[0]; SEC = P.secs.filter(function (s) { return !s.done && !baseOf(P, s).last })[0] || P.secs[0]; tab = nextStep(P, SEC).tab || 'think'; view = 'project'; render(); scrollTo(0, 0); return }
    if (d.new) return newDialog(d.new);
    if (d.sec) { navOpen = false; SEC = P.secs.filter(function (s) { return s.key === d.sec })[0]; var n = nextStep(P, SEC); tab = n.tab || (SEC.done ? 'check' : 'think'); lastCaret = null; render(); if (innerWidth <= 760) scrollTo(0, $('.main').offsetTop - 60); return }
    if (d.tab) { tab = d.tab; render(); return }
    if (d.htab) { htab = d.htab; $$('.htabs [data-htab]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.htab === htab) }); $('#hb').innerHTML = helpBody(baseOf(P, SEC), nextStep(P, SEC)); return }
    if (d.ins != null) { e.preventDefault(); insert(d.ins); return }
    if (d.addrep) { SEC = addRep(P, d.addrep); tab = 'think'; render(); return }
    if (d.blk) { blockTool(d.blk); return }
    if (d.snu) { var su = (SEC.snips || []).filter(function (x) { return x.id === d.snu })[0]; su.used = !su.used; save(true); render(); return }
    if (d.snd) { if (!confirm('Delete this snippet?')) return; SEC.snips = SEC.snips.filter(function (x) { return x.id !== d.snd }); save(true); render(); return }
    if (d.snpara) { paraphrase(SEC.snips.filter(function (x) { return x.id === d.snpara })[0]); return }
    if (d.snuse) { var sn = SEC.snips.filter(function (x) { return x.id === d.snuse })[0], q = short(sn.text);
      var block = sn.kind === 'note' ? '[My note: ' + sn.text.trim() + ']\n[Claim: what does this show?]' : sn.kind === 'data' ? '[Introduce: what was measured, by whom] ' + sn.text.trim() + ' (' + cite(sn) + '). [Explain: what does this figure mean? Compare it with something.]' : (sn.kind === 'secondary' && wc(sn.text) > 40 ? '[Summarize in your own words: ' + q + '] (' + cite(sn) + '). [Explain: do you agree, extend or disagree?]' : '[Introduce: who, when, in what context] “' + (wc(sn.text) > 40 ? q : sn.text.trim()) + '” (' + cite(sn) + '). [Explain: what do these words show? Why does it matter for your point?]');
      sn.used = true; insertBlock(block); toast('Added. Replace the [bracketed] parts with your own words.'); return }
    var a = d.a; if (!a) return; if (t.tagName === 'A') e.preventDefault();
    if (a === 'desk') { save(true); view = 'home'; render(); scrollTo(0, 0) }
    else if (a === 'block') { if (view === 'project') { htab = 'stuck'; if (innerWidth <= 1100) { $('#help').classList.add('open'); $('#hb').innerHTML = helpBody(baseOf(P, SEC), nextStep(P, SEC)) } else render() } else dlg('<h2>🧩 Stuck?</h2><p class="note">Pick one of these.</p>' + WD.BLOCK.filter(function (x) { return ['free', 'friend', 'questions', 'sprint', 'worst'].indexOf(x.id) >= 0 }).map(function (x) { return '<button class="move" style="display:block;width:100%;text-align:left" data-blk="' + x.id + '" data-x><h4>' + x.icon + ' ' + esc(x.n) + '</h4><p style="margin:0">' + esc(x.d) + '</p></button>' }).join('') + '<button class="btn" data-x>Close</button>') }
    else if (a === 'snAdd') { var tx = $('#snT').value.trim(); if (!tx) return $('#snT').focus(); var kd = $('#snK').value; if (kd === 'primary' && guessKind(tx) === 'data' && confirm('This looks like a figure or statistic. Save it as “Data or statistic”?')) kd = 'data';
      SEC.snips = SEC.snips || []; SEC.snips.unshift({ id: uid(), text: tx, src: $('#snS').value.trim(), page: $('#snP').value.trim(), kind: kd, why: $('#snW').value.trim(), used: false }); save(true); render() }
    else if (a === 'tipX') { $('#tipBox').hidden = true; $$('#marked mark').forEach(function (x) { x.style.outline = '' }) }
    else if (a === 'stuck') stuck();
    else if (a === 'backup') backupDialog();
    else if (a === 'goal') { var g = prompt('How many words do you want to write each day?', S.goal); if (g && +g > 0) { S.goal = Math.round(+g); save(true); render() } }
    else if (a === 'theme') { var r = document.documentElement, cur = r.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); r.dataset.theme = cur === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY + '-theme', r.dataset.theme) } catch (x) { } }
    else if (a === 'nextPrompt') { PI++; render(); var dd2 = $('#draft'); if (dd2 && lastCaret != null) { dd2.focus(); dd2.setSelectionRange(lastCaret, lastCaret) } }
    else if (a === 'setw') { var cur = tw(P, SEC), v = prompt('About how many words should “' + SEC.label + '” be?\n\nNow: ' + cur + ' words. Leave empty to go back to an automatic share of the ' + fmt(P.target) + '-word total.', SEC.w || ''); if (v === null) return; v = v.trim(); SEC.w = v && +v > 0 ? Math.round(+v) : 0; if (!SEC.w) delete SEC.w; save(true); render() }
    else if (a === 'navT') { navOpen = !navOpen; render() }
    else if (a === 'focus') { focus = !focus; render() }
    else if (a === 'help') { $('#help').classList.toggle('open') }
    else if (a === 'export') exportDialog();
    else if (a === 'pset') settingsDialog();
    else if (a === 'sprint') blockTool('sprint');
    else if (a === 'sprintStop') { clearInterval(sprint.iv); $('.sprint').remove(); sprint = null }
    else if (a === 'fillOutline') { var b = baseOf(P, SEC), lines = b.q.map(function (q, i) { return (SEC.notes[i] || '').trim() }).filter(Boolean).map(function (x) { return '• ' + x.replace(/\n+/g, ' ') }); if (!lines.length) return toast('Answer some questions in Think first'); SEC.outline = (SEC.outline.trim() ? SEC.outline.trim() + '\n' : '') + lines.join('\n'); save(); render() }
    else if (a === 'scaffold') { var src = SEC.outline.trim() ? SEC.outline.split(/\n/) : baseOf(P, SEC).q.map(function (q, i) { return SEC.notes[i] || '' }); var pts = src.map(function (x) { return x.replace(/^[\s•\-*\d.)]+/, '').trim() }).filter(Boolean); SEC.draft = pts.map(function (x) { return '[' + x + ']\n' }).join('\n') + '\n'; save(); render(); var dd = $('#draft'); if (dd) { var pos = SEC.draft.indexOf(']\n') + 2; dd.focus(); dd.setSelectionRange(pos, pos); lastCaret = pos } }
    else if (a === 'notesPeek') { var pk = $('#peek'), b2 = baseOf(P, SEC); if (!pk.hidden) { pk.hidden = true; return } pk.hidden = false; pk.className = 'why'; pk.style.margin = '0 0 10px'; pk.innerHTML = (b2.q.map(function (q, i) { return SEC.notes[i] ? '<div style="margin-bottom:6px"><b>' + esc(q) + '</b><br>' + esc(SEC.notes[i]).replace(/\n/g, '<br>') + '</div>' : '' }).join('') + (SEC.notes.friend ? '<div><b>Explained to a friend</b><br>' + esc(SEC.notes.friend).replace(/\n/g, '<br>') + '</div>' : '') + (SEC.notes.free ? '<div><b>Freewriting</b><br>' + esc(SEC.notes.free).replace(/\n/g, '<br>') + '</div>' : '') + (SEC.outline ? '<div><b>Outline</b><br>' + esc(SEC.outline).replace(/\n/g, '<br>') + '</div>' : '')) || 'No notes yet. Answer the questions in Think.' }
    else if (a === 'done') { SEC.done = !SEC.done; save(true); if (SEC.done) { var nx = nextAfter(P, SEC); toast(nx ? 'Section done. On to ' + nx.label + '.' : 'Every section done!'); if (nx) { SEC = nx; tab = nextStep(P, SEC).tab || 'think' } } render() }
    else if (a === 'rename') { var nm = prompt('Name this section', SEC.label); if (nm && nm.trim()) { SEC.label = nm.trim().slice(0, 80); save(true); render() } }
    else if (a === 'rmsec') { if (P.secs.filter(function (s) { return s.base === SEC.base }).length < 2) return toast('Keep at least one'); if ((SEC.draft.trim() || Object.keys(SEC.notes).length) && !confirm('Remove “' + SEC.label + '” and its text?')) return; var i = P.secs.indexOf(SEC); P.secs.splice(i, 1); SEC = P.secs[Math.max(0, i - 1)]; save(true); render() }
  });
  document.addEventListener('input', function (e) {
    var t = e.target, d = t.dataset; if (view !== 'project' || !SEC) return;
    if (d.note != null) { SEC.notes[d.note] = t.value; P.updated = Date.now(); save() }
    else if (t.id === 'outline') { SEC.outline = t.value; save() }
    else if (t.id === 'draft') { SEC.draft = t.value; P.updated = Date.now(); lastCaret = t.selectionStart; save(); updDraftBar() }
    else if (t.id === 'ptitle') { P.title = t.value.slice(0, 160) || 'Untitled'; save() }
    else if (t.id === 'wq') { $('#wres').innerHTML = wordResults(t.value) }
  });
  document.addEventListener('change', function (e) { var d = e.target.dataset; if (d.tick != null) { SEC.ticks[d.tick] = e.target.checked; save(true); var ns = nextStep(P, SEC), nx = $('.next'); if (nx) { /* refresh the next-step banner only */ render() } } });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#marked mark')) { e.preventDefault(); showTip(e.target) } });
  document.addEventListener('keyup', function (e) { if (e.target.id === 'draft') lastCaret = e.target.selectionStart });
  document.addEventListener('mouseup', function (e) { if (e.target.id === 'draft') lastCaret = e.target.selectionStart });
  document.addEventListener('focusout', function (e) { if (e.target.id === 'draft') lastCaret = e.target.selectionStart });
  addEventListener('beforeunload', function () { save(true) });
  try { var th = localStorage.getItem(KEY + '-theme'); if (th) document.documentElement.dataset.theme = th } catch (x) { }
  render();
})();
