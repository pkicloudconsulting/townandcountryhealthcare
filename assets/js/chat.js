/* Town and Country virtual assistant.
   Runs entirely in the browser: no data leaves the page. It understands questions by
   scoring them against topics (with typo tolerance), picks out insurance plans and
   conditions it hears, remembers what it just offered so "yes" works, and always
   puts crisis help first. */
(function () {
  var PHONE = '(703) 589-3024', TEL = 'tel:+17035893024';
  var NAME = 'Maya';
  var AVATAR = 'assets/img/assistant.jpg';
  var STORE = 'tc-chat-v1';

  // ---------- knowledge ----------
  var PLANS = {
    anthem: { name: 'Anthem', words: ['anthem', 'blue cross', 'bcbs', 'bluecross', 'healthkeepers'] },
    cigna: { name: 'Cigna', words: ['cigna'] },
    united: { name: 'UnitedHealthcare', words: ['united', 'uhc', 'unitedhealthcare', 'optum'] },
    medicare: { name: 'Medicare', words: ['medicare'] },
    medicaid: { name: 'Medicaid', words: ['medicaid', 'cardinal care', 'medallion'] }
  };
  var OTHER_PLANS = ['aetna', 'kaiser', 'humana', 'tricare', 'sentara', 'optima', 'carefirst', 'ambetter', 'oscar', 'molina', 'magellan', 'tufts'];

  var CONDITIONS = {
    anxiety: { label: 'anxiety', reason: 'Stress and Anxiety', quiz: 'anxiety', words: ['anxiety', 'anxious', 'panic', 'worry', 'worried', 'nervous', 'overthinking'] },
    stress: { label: 'stress', reason: 'Stress and Anxiety', quiz: 'stress', words: ['stress', 'stressed', 'overwhelmed', 'burnout', 'burned out', 'burnt out', 'pressure'] },
    depression: { label: 'depression', reason: 'Depression', quiz: 'depression', words: ['depression', 'depressed', 'sad', 'hopeless', 'empty', 'down', 'no motivation', 'unmotivated'] },
    ocd: { label: 'OCD', reason: 'OCD', quiz: 'ocd', words: ['ocd', 'obsessive', 'compulsive', 'intrusive', 'checking', 'rituals'] },
    bipolar: { label: 'bipolar disorder', reason: 'Bipolar Disorders', quiz: 'mood', words: ['bipolar', 'mania', 'manic', 'mood swings', 'mood swing'] },
    schizophrenia: { label: 'schizophrenia', reason: 'Schizophrenia', quiz: null, words: ['schizophrenia', 'psychosis', 'hearing voices', 'voices', 'hallucinat', 'paranoid'] },
    adhd: { label: 'ADHD', reason: 'Something else', quiz: null, other: true, words: ['adhd', 'add', 'focus', 'attention', 'concentrat'] },
    sleep: { label: 'sleep problems', reason: 'Something else', quiz: null, other: true, words: ['sleep', 'insomnia', 'cant sleep', 'nightmares'] },
    ptsd: { label: 'trauma or PTSD', reason: 'Something else', quiz: null, other: true, words: ['ptsd', 'trauma', 'flashback'] },
    meds: { label: 'medication management', reason: 'Medication Management', quiz: null, words: ['medication', 'medicine', 'meds', 'prescription', 'refill', 'antidepressant', 'ssri', 'dose', 'side effect'] }
  };

  var CRISIS = ['suicid', 'dont want to live', 'do not want to live', 'dont want to be here', 'not want to wake up', 'cant go on', 'can not go on', 'give up on life', 'kill myself', 'end my life', 'want to die', 'wanna die', 'take my life', 'self harm', 'self-harm', 'hurt myself', 'cut myself', 'cutting myself', 'overdose', 'no reason to live', 'better off dead', 'hurt someone', 'kill someone'];

  var TOPICS = [
    { id: 'greet', words: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy'] },
    { id: 'thanks', words: ['thanks', 'thank you', 'thx', 'appreciate'] },
    { id: 'bye', words: ['bye', 'goodbye', 'see you', 'that is all', 'thats all', 'nothing else'] },
    { id: 'book', words: ['book', 'appointment', 'schedule', 'session', 'sign up', 'get started', 'start', 'new patient', 'see someone', 'see a provider', 'make an appointment', 'request', 'available', 'availability', 'soon', 'opening'] },
    { id: 'insurance', words: ['insurance', 'covered', 'coverage', 'accept', 'take my', 'plan', 'in network', 'copay', 'co-pay', 'benefits'] },
    { id: 'cost', words: ['cost', 'price', 'pay', 'fee', 'fees', 'expensive', 'afford', 'self pay', 'cash', 'how much', 'out of pocket', 'no insurance', 'uninsured', 'sliding'] },
    { id: 'hours', words: ['hours', 'open', 'close', 'closed', 'when', 'time', 'evening', 'weekend', 'saturday', 'sunday', 'today', 'tonight', 'tomorrow', 'night'] },
    { id: 'telehealth', words: ['telehealth', 'video', 'online', 'virtual', 'zoom', 'link', 'how does it work', 'how it works', 'camera', 'laptop', 'phone visit', 'in person', 'office', 'location', 'address', 'where are you'] },
    { id: 'location', words: ['virginia', 'state', 'live in', 'located', 'maryland', 'dc', 'north carolina', 'out of state'] },
    { id: 'services', words: ['treat', 'services', 'help with', 'conditions', 'what do you do', 'offer', 'specialize', 'diagnos', 'therapy', 'therapist', 'counseling', 'psychiatrist', 'psychiatry', 'nurse practitioner', 'provider'] },
    { id: 'privacy', words: ['confidential', 'private', 'privacy', 'hipaa', 'secure', 'safe', 'who will know', 'employer', 'tell anyone'] },
    { id: 'quiz', words: ['quiz', 'test', 'assessment', 'screening', 'self check', 'check myself', 'do i have', 'am i'] },
    { id: 'contact', words: ['call', 'phone', 'number', 'email', 'contact', 'talk to a person', 'human', 'real person', 'speak to', 'reach'] },
    { id: 'wait', words: ['how long', 'wait', 'waitlist', 'wait list', 'how fast', 'how quickly', 'respond', 'call back', 'hear back'] },
    { id: 'age', words: ['child', 'kid', 'teen', 'teenager', 'son', 'daughter', 'minor', 'age', 'adolescent', 'adult'] },
    { id: 'who', words: ['who are you', 'are you a bot', 'are you real', 'are you human', 'your name', 'robot', 'ai'] }
  ];

  // ---------- text helpers ----------
  function norm(t) { return ' ' + t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 2;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // phrase match: exact phrase for multi word, word match with one typo allowed for longer single words, prefix for stems
  function has(text, w) {
    if (w.indexOf(' ') > -1) return text.indexOf(' ' + w + ' ') > -1 || text.indexOf(' ' + w) > -1 && w.length > 6;
    var words = text.trim().split(' ');
    for (var k = 0; k < words.length; k++) {
      var x = words[k];
      if (x === w) return true;
      if (w.length >= 5 && x.indexOf(w) === 0) return true;      // stems like "hallucinat"
      if (w.length >= 6 && x.length >= 5 && lev(x, w) <= 1) return true; // one typo
    }
    return false;
  }
  function find(text, dict) { var out = []; for (var k in dict) if (dict[k].words.some(function (w) { return has(text, w); })) out.push(k); return out; }

  // ---------- site knowledge: read the page itself so answers stay in sync with the website ----------
  var STOP = ' a an the and or of to in on for with is are be can i you we my me our your it this that do does how what when where who why will would at by from as if about so not have has am was were any there their them they he she its into out up more most just than then also very get got need want '.split(' ');
  var STOPSET = {}; STOP.forEach(function (w) { if (w) STOPSET[w] = 1; });
  function toks(t) { return norm(t).trim().split(' ').filter(function (w) { return w.length > 2 && !STOPSET[w]; }).map(function (w) { return w.replace(/(ing|ed|es|s)$/, ''); }); }
  var DOCS = [];
  function addDoc(title, body, anchor, kind) {
    body = (body || '').replace(/\s+/g, ' ').trim(); title = (title || '').replace(/\s+/g, ' ').trim();
    if (!body && !title) return;
    var tt = toks(title), bt = toks(body), tf = {};
    tt.forEach(function (w) { tf[w] = (tf[w] || 0) + 3; }); bt.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
    DOCS.push({ title: title, body: body, anchor: anchor, kind: kind, tf: tf, len: tt.length * 3 + bt.length });
  }
  function nearestId(el) { while (el && el !== document.body) { if (el.id && el.tagName !== 'UL' && el.tagName !== 'DIV' || el.tagName === 'SECTION' && el.id) return el.id; el = el.parentElement; } return ''; }
  function buildIndex() {
    document.querySelectorAll('details').forEach(function (d) {
      var q = d.querySelector('summary'); var a = d.cloneNode(true); a.querySelector('summary').remove();
      addDoc(q ? q.textContent : '', a.textContent, nearestId(d) || 'faq', 'faq');
    });
    document.querySelectorAll('main section, body > section').forEach(function (sec) {
      if (sec.closest('.tcc')) return;
      var id = sec.id || nearestId(sec);
      sec.querySelectorAll('h2, h3').forEach(function (h) {
        if (h.closest('.blog-card')) return;
        var parts = [], n = h.nextElementSibling, guard = 0;
        var txt = function (el) { var c = el.cloneNode(true); c.querySelectorAll('a.btn, button, .btn-u, svg, script').forEach(function (x) { x.remove(); }); return c.textContent; };
        while (n && guard++ < 4 && !/^H[23]$/.test(n.tagName)) { if (n.tagName !== 'DETAILS') parts.push(txt(n)); n = n.nextElementSibling; }
        if (!parts.length && h.parentElement) parts.push(h.parentElement.textContent.replace(h.textContent, ''));
        var link = h.closest('a') || (h.parentElement && h.parentElement.querySelector('a[href]:not([data-open])'));
        addDoc(h.textContent, parts.join(' ').slice(0, 600), id, link && /^(https?:|\/|[a-z0-9-]+\.html)/.test(link.getAttribute('href') || '') ? link.getAttribute('href') : null);
      });
    });
    document.querySelectorAll('.blog-card h3').forEach(function (h) { addDoc(h.textContent, (h.parentElement.querySelector('.blog-tag') || {}).textContent || '', 'resources', 'faq'); });
    document.querySelectorAll('.sr-only li').forEach(function (li) { addDoc('How it works', li.textContent, 'how', 'step'); });
  }
  var DF = null;
  function search(q) {
    if (!DOCS.length) buildIndex();
    if (!DF) { DF = {}; DOCS.forEach(function (d) { for (var w in d.tf) DF[w] = (DF[w] || 0) + 1; }); }
    var qt = toks(q); if (!qt.length) return [];
    var N = DOCS.length, avg = DOCS.reduce(function (a, d) { return a + d.len; }, 0) / N;
    return DOCS.map(function (d) {
      var sc = 0, hit = 0;
      qt.forEach(function (w) {
        var f = d.tf[w] || 0;
        if (!f) { for (var k in d.tf) if (k.length > 5 && w.length > 5 && lev(k, w) <= 1) { f = d.tf[k] * 0.7; break; } }
        if (f) { hit++; var idf = Math.log(1 + (N - (DF[w] || 1) + .5) / ((DF[w] || 1) + .5)); sc += idf * (f * 2.2) / (f + 1.2 * (.25 + .75 * d.len / avg)); }
      });
      return { d: d, s: sc * (hit / qt.length) };
    }).filter(function (r) { return r.s > 0.9; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 2);
  }
  function snippet(text, q) {
    var sents = text.match(/[^.!?]+[.!?]*/g) || [text], qt = toks(q);
    var best = sents.map(function (s, i) { var st = toks(s); return { i: i, s: qt.filter(function (w) { return st.indexOf(w) > -1; }).length }; }).sort(function (a, b) { return b.s - a.s; })[0];
    var i = best ? best.i : 0; return sents.slice(i, i + 2).join(' ').trim();
  }
  // Short, general summaries for the article titles shown on the page (the full articles are not published yet)
  var ARTICLES = {
    'your first telehealth psychiatry visit': 'Your first visit is a relaxed conversation by secure video. Your provider asks about what you\'re experiencing, your history and your goals, then talks through options with you, which may include medication. Find a quiet private spot, test your camera, and jot down questions beforehand. It usually takes about an hour.',
    'calming an anxious mind': 'Small daily habits help: slow breathing (in for 4, out for 6), short walks, regular sleep, less caffeine, and writing worries down so they feel smaller. If anxiety keeps getting in the way of work, sleep or relationships, that\'s a good time to talk with a provider.',
    'when sadness wont lift': 'Sadness that lasts more than two weeks, with low energy, poor sleep, losing interest in things you used to enjoy or feeling hopeless, can be a sign of depression. It is common and treatable. A first step can be our free self check or a conversation with a provider.',
    'understanding intrusive thoughts': 'Intrusive thoughts are unwanted thoughts that pop up and feel distressing. Having them does not mean you want them. When they come with urges to check, repeat or seek reassurance, it may be OCD, which responds well to treatment and, when helpful, medication.',
    'starting psychiatric medication': 'Good questions to ask: what is this medication for, how long until it helps, what side effects are common, what should I do if I miss a dose, and how will we know it\'s working? Never stop a medication suddenly without talking to your provider.',
    'recognizing early mood shifts': 'Early signs can include sleeping much more or less, racing thoughts, unusual irritability, or pulling away from people. Tracking mood and sleep each day helps you and your provider spot patterns early and adjust care before things grow.'
  };
  function articleNote(title) { var t = norm(title); for (var k in ARTICLES) if (t.indexOf(' ' + k) > -1) return ARTICLES[k]; return null; }
  function answerFromSite(q) {
    var res = search(q); if (!res.length) return null;
    var d = res[0].d, more = '';
    var an = articleNote(d.title);
    if (an) return 'We have a guide on this, <b>' + esc(d.title) + '</b>. In short: ' + esc(an) + ' <a href="#resources" data-tcc-jump>See our guides</a>';
    if (d.kind && d.kind !== 'faq' && d.kind !== 'step') more = ' <a href="' + esc(d.kind) + '">Read the article</a>';
    else if (d.anchor) more = ' <a href="#' + esc(d.anchor) + '" data-tcc-jump>See it on the page</a>';
    var lead = d.kind === 'faq' ? '' : '<b>' + esc(d.title) + '</b>: ';
    return 'Here\'s what I found on our site. ' + lead + esc(snippet(d.body || d.title, q)) + more;
  }

  // ---------- live hours (Eastern) ----------
  function hoursNow() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = parseInt(p.hour, 10);
    var wk = day >= 1 && day <= 5, open = wk && h >= 8 && h < 20;
    var next = open ? '' : (wk && h < 8 ? 'today at 8 AM' : (day >= 1 && day <= 4 ? 'tomorrow at 8 AM' : 'Monday at 8 AM'));
    return { open: open, next: next };
  }

  // ---------- state ----------
  var state = { open: false, msgs: [], offer: null, teased: false };
  try { var saved = JSON.parse(sessionStorage.getItem(STORE)); if (saved && saved.msgs) state = Object.assign(state, saved, { open: false }); } catch (e) {}
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify({ msgs: state.msgs.slice(-40), offer: state.offer, teased: state.teased })); } catch (e) {} }

  // ---------- UI ----------
  var root = document.createElement('div');
  root.className = 'tcc';
  root.innerHTML =
    '<div class="tcc-tease" hidden><button class="tcc-tease-x" aria-label="Dismiss">&times;</button><p>Hi, I\'m ' + NAME + '. Questions about insurance or booking? I can help.</p></div>' +
    '<button class="tcc-label" type="button" tabindex="-1" aria-hidden="true"><span>Questions?</span> Chat with ' + NAME + '</button>' +
    '<button class="tcc-launch" aria-label="Chat with ' + NAME + ', our virtual assistant" aria-expanded="false"><img src="' + AVATAR + '" alt="" width="64" height="64"><span class="tcc-dot"></span></button>' +
    '<section class="tcc-panel" role="dialog" aria-label="Chat with ' + NAME + '" hidden>' +
      '<header class="tcc-head"><img src="' + AVATAR + '" alt="" width="44" height="44"><div><strong>' + NAME + '</strong><span>Virtual assistant &middot; Town and Country</span></div>' +
      '<button class="tcc-x" aria-label="Close chat">&times;</button></header>' +
      '<div class="tcc-log" role="log" aria-live="polite"></div>' +
      '<div class="tcc-chips"></div>' +
      '<form class="tcc-form"><label class="sr-only" for="tcc-in">Type your message</label><input id="tcc-in" autocomplete="off" placeholder="Ask about insurance, booking, hours..." maxlength="400">' +
      '<button aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
      '<p class="tcc-fine">Automated help, not medical advice. In crisis? Call or text <a href="tel:988">988</a>.</p>' +
    '</section>';
  document.body.appendChild(root);

  var launch = root.querySelector('.tcc-launch'), panel = root.querySelector('.tcc-panel'), log = root.querySelector('.tcc-log'),
      chips = root.querySelector('.tcc-chips'), form = root.querySelector('.tcc-form'), input = root.querySelector('#tcc-in'),
      tease = root.querySelector('.tcc-tease');

  function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bubble(m) {
    var d = document.createElement('div');
    d.className = 'tcc-msg ' + (m.me ? 'me' : 'bot') + (m.alert ? ' alert' : '');
    d.innerHTML = m.me ? esc(m.text) : m.html;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function render() { log.innerHTML = ''; state.msgs.forEach(bubble); }
  function setChips(list) {
    chips.innerHTML = '';
    (list || []).forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = c;
      b.addEventListener('click', function () { send(c); }); chips.appendChild(b);
    });
  }
  function botSay(html, opts) {
    opts = opts || {};
    var typing = document.createElement('div'); typing.className = 'tcc-msg bot typing'; typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setChips([]);
    var delay = opts.now ? 0 : Math.min(1400, 450 + html.length * 4);
    setTimeout(function () {
      typing.remove();
      var m = { html: html, alert: !!opts.alert }; state.msgs.push(m); bubble(m);
      setChips(opts.chips); state.offer = opts.offer || null; save();
      if (opts.then) opts.then();
    }, delay);
  }

  // actions the assistant can take on the page
  function openRequest(reason) { if (window.tcOpenRequest) { closeChat(); window.tcOpenRequest(reason); } }
  function openCoverage() { if (window.tcOpenCoverage) { closeChat(); window.tcOpenCoverage(); } else openRequest('Check my coverage'); }
  function openQuiz(id) { var c = document.querySelector('.quiz-card[data-quiz="' + id + '"]'); if (c) { closeChat(); c.click(); } }

  // ---------- guided intake: asks a few questions, then fills the request form ----------
  var INTAKE = [
    { key: 'reason', q: 'Happy to help you find the right care. First, what\'s bringing you in? Pick the closest one.', chips: ['Stress and anxiety', 'Depression', 'OCD', 'Mood swings or bipolar', 'Medication management', 'Something else'] },
    { key: 'who', q: 'Is this care for you, or for someone else?', chips: ['For me', 'For someone I care about'] },
    { key: 'ins', q: 'How would you like to pay for visits?', chips: ['Anthem', 'Cigna', 'UnitedHealthcare', 'Medicare', 'Medicaid', 'Self pay', 'Not sure'] },
    { key: 'when', q: 'Last one: when is the best time for our team to reach you?', chips: ['Weekday mornings', 'Weekday afternoons', 'Weekday evenings', 'Any time'] }
  ];
  var REASON_MAP = { 'stress and anxiety': 'Stress and Anxiety', 'depression': 'Depression', 'ocd': 'OCD', 'mood swings or bipolar': 'Bipolar Disorders', 'medication management': 'Medication Management', 'something else': 'Something else' };
  var INS_MAP = { anthem: 'Anthem', cigna: 'Cigna', unitedhealthcare: 'UnitedHealthcare', medicare: 'Medicare', medicaid: 'Medicaid', 'self pay': 'Self pay', 'not sure': 'Other or not sure' };
  function startIntake() { state.intake = { step: 0, a: {} }; askIntake(); }
  function askIntake() { var st = INTAKE[state.intake.step]; botSay(st.q, { chips: st.chips.concat(['Stop']) }); }
  function intakeAnswer(raw) {
    var t = norm(raw).trim(), st = INTAKE[state.intake.step];
    if (t === 'stop' || t === 'cancel') { state.intake = null; return botSay('No problem, we can stop here. What else can I help with?', { chips: ['Insurance', 'Hours', 'What do you treat?'] }); }
    if (st.key === 'reason') { var c = find(norm(raw), CONDITIONS); state.intake.a.reason = REASON_MAP[t] || (c.length ? CONDITIONS[c[0]].reason : 'Something else'); }
    if (st.key === 'who') state.intake.a.who = /someone|other|child|son|daughter|wife|husband|partner|mom|dad|friend/.test(t) ? 'someone else' : 'me';
    if (st.key === 'ins') { var pl = find(norm(raw), PLANS); state.intake.a.ins = INS_MAP[t] || (pl.length ? PLANS[pl[0]].name : (/self|cash|no insurance/.test(t) ? 'Self pay' : 'Other or not sure')); }
    if (st.key === 'when') state.intake.a.when = raw.trim();
    state.intake.step++;
    if (state.intake.step < INTAKE.length) {
      var note = '';
      if (st.key === 'ins') note = /Other or not sure/.test(state.intake.a.ins) ? 'That\'s fine, we\'ll check your coverage for you. ' : (state.intake.a.ins === 'Self pay' ? 'Self pay is welcome, and we share fees before you book. ' : 'Good news, we accept ' + state.intake.a.ins + '. ');
      if (st.key === 'who' && state.intake.a.who !== 'me') note = 'That\'s kind of you to look into this for them. ';
      var nx = INTAKE[state.intake.step];
      return botSay(note + nx.q, { chips: nx.chips.concat(['Stop']) });
    }
    var a = state.intake.a; state.intake = null;
    var summary = 'Thanks, here\'s what I have:<br>&bull; Looking for help with: <b>' + esc(a.reason) + '</b><br>&bull; Care for: <b>' + (a.who === 'me' ? 'you' : 'someone you care about') + '</b><br>&bull; Payment: <b>' + esc(a.ins) + '</b><br>&bull; Best time to reach you: <b>' + esc(a.when) + '</b><br>I\'ll fill these into the request form. You just add your name and contact details.';
    state.pending = a;
    return botSay(summary, { chips: ['Open the form', 'Start over'], offer: { type: 'intake' } });
  }
  function openFilled(a) {
    closeChat();
    if (window.tcOpenRequest) window.tcOpenRequest(a.reason);
    var ins = document.getElementById('f-ins'), msg = document.getElementById('f-msg');
    if (ins) ins.value = a.ins;
    if (msg) msg.value = 'Best time to reach me: ' + a.when + (a.who === 'me' ? '' : '. This request is for someone I care about.');
  }

  // ---------- brain ----------
  function reply(raw) {
    var t = norm(raw);

    // 1. Safety first
    if (CRISIS.some(function (w) { return t.indexOf(w) > -1; })) {
      return botSay('I\'m really glad you told me, and I\'m sorry you\'re going through this. <b>Please reach out right now:</b> call or text <a href="tel:988"><b>988</b></a> (Suicide and Crisis Lifeline, 24/7), or call <a href="tel:911"><b>911</b></a> if you are in immediate danger. You don\'t have to face this alone.', { alert: true, chips: ['I\'m safe, I want to book care', 'Call the office'] });
    }

    // 1b. In the middle of the guided questions
    if (state.intake) return intakeAnswer(raw);
    if (/^ (open the form) $/.test(t) && state.pending) { var pa = state.pending; return botSay('Opening it now with your answers filled in.', { now: true, then: function () { openFilled(pa); } }); }
    if (/^ (start over|help me choose|help me find care|find the right care|not sure where to start|where do i start|guide me) $/.test(t)) return startIntake();

    // 2. Short answers to what I just offered
    var yes = /^ (yes|yeah|yep|yup|sure|ok|okay|please|yes please|sounds good|lets do it|go ahead|definitely|of course) $/.test(t);
    var no = /^ (no|nope|not now|no thanks|maybe later|nah) $/.test(t);
    if (state.offer && yes) {
      var o = state.offer; state.offer = null;
      if (o.type === 'book' && o.reason === 'Check my coverage') { botSay('Opening the instant coverage check.', { now: true, then: openCoverage }); return; }
      if (o.type === 'book') { botSay('Opening the request form for you now.', { now: true, then: function () { openRequest(o.reason); } }); return; }
      if (o.type === 'intake' && state.pending) { var pb = state.pending; botSay('Opening it now with your answers filled in.', { now: true, then: function () { openFilled(pb); } }); return; }
      if (o.type === 'guide') return startIntake();
      if (o.type === 'quiz') { botSay('Starting the quiz now. It is private and stays on your device.', { now: true, then: function () { openQuiz(o.quiz); } }); return; }
    }
    if (state.offer && no) { state.offer = null; return botSay('No problem. What else can I help with?', { chips: ['Insurance', 'Hours', 'How telehealth works'] }); }

    // 3. Pull out what they mentioned
    var plans = find(t, PLANS);
    var other = OTHER_PLANS.filter(function (p) { return has(t, p); });
    var conds = find(t, CONDITIONS);
    var scores = TOPICS.map(function (tp) {
      var s = 0; tp.words.forEach(function (w) { if (has(t, w)) s += w.indexOf(' ') > -1 ? 2 : 1; }); return { id: tp.id, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    var top = scores.length ? scores[0].id : null;
    var mentions = function (id) { return scores.some(function (x) { return x.id === id; }); };

    // chips shortcuts
    if (/i m safe, i want to book care|book a session|request a session/.test(t)) top = 'book';
    if (/call the office/.test(t)) top = 'contact';

    // 4. Insurance with a named plan beats everything else
    if (plans.length || other.length) {
      var parts = [];
      if (plans.length) parts.push('Yes, we accept <b>' + plans.map(function (p) { return PLANS[p].name; }).join(' and ') + '</b>.');
      if (other.length) parts.push((plans.length ? 'For ' : '') + '<b>' + other.map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1); }).join(', ') + '</b> ' + (other.length > 1 ? 'are' : 'is') + ' not on our current list (Anthem, Cigna, UnitedHealthcare, Medicare, Medicaid), but plans change, so we\'re happy to check. Self pay is also welcome.');
      parts.push('Coverage varies by plan, so we verify your benefits before your first visit. Want me to start a coverage check?');
      return botSay(parts.join(' '), { chips: ['Yes, check my coverage', 'What does self pay cost?', 'Call the office'], offer: { type: 'book', reason: 'Check my coverage' } });
    }
    if (/yes, check my coverage|check my coverage|coverage check/.test(t)) return botSay('Opening the instant coverage check. It takes about 20 seconds.', { now: true, then: function () { openCoverage(); } });

    // 4b. Learning questions ("what to expect", "tips", "signs") are answered from the site's own pages and articles
    if (/ (expect|tips|ways to|ways of|signs|article|articles|blog|read|learn|explain|what is|what are|difference|ease|calm|calming|cope|coping|questions to ask|intrusive thoughts|recogniz|early) /.test(t)) {
      var info = answerFromSite(raw);
      if (info) { var cc = conds.length ? CONDITIONS[conds[0]] : null;
        return botSay(info + (cc && cc.quiz ? ' Would you also like the free ' + cc.label + ' self check?' : ' Anything else you\'d like to know?'), { chips: cc && cc.quiz ? ['Take the self check', 'Book a session'] : ['Book a session', 'Help me find care'], offer: cc && cc.quiz ? { type: 'quiz', quiz: cc.quiz } : null, then: function () { if (cc) { state.lastReason = cc.reason; state.lastQuiz = cc.quiz; } } }); }
    }

    // 5. A condition they mentioned (unless it's clearly a different question like insurance or hours)
    if (conds.length && !(top && ['hours', 'cost', 'insurance', 'privacy', 'contact'].indexOf(top) > -1 && scores[0].s >= 2)) {
      var c = CONDITIONS[conds[0]];
      if (c.other) {
        return botSay('Thanks for sharing. Our core services are medication management and care for anxiety, stress, depression, OCD, bipolar disorder and schizophrenia. For <b>' + c.label + '</b>, the best next step is to tell us a little in a request so the team can confirm it\'s a good fit. Shall I open it?', { chips: ['Yes', 'What do you treat?', 'Call the office'], offer: { type: 'book', reason: 'Something else' } });
      }
      var msg = 'I\'m sorry you\'re dealing with ' + c.label + '. You\'re not alone, and it is very treatable. Our providers offer care for ' + c.label + ' through secure video visits, including medication management when it helps.';
      if (c.quiz) {
        msg += ' If you\'d like, a 2 minute private self check can help you put words to what you\'re feeling. Or I can open a session request.';
        return botSay(msg, { chips: ['Take the self check', 'Request a session', 'Does insurance cover it?'], offer: { type: 'quiz', quiz: c.quiz }, then: function () { state.lastReason = c.reason; state.lastQuiz = c.quiz; } });
      }
      msg += ' Would you like me to open a session request?';
      return botSay(msg, { chips: ['Yes', 'Does insurance cover it?', 'How telehealth works'], offer: { type: 'book', reason: c.reason } });
    }
    if (/take the self check/.test(t)) { var q = state.lastQuiz || 'anxiety'; return botSay('Starting the self check now.', { now: true, then: function () { openQuiz(q); } }); }

    // 6. Topics
    var h;
    switch (top) {
      case 'greet':
        return botSay('Hi there! I\'m ' + NAME + ', the virtual assistant for Town and Country Healthcare. I can answer questions about insurance, booking, hours or how telehealth works. What\'s on your mind?', { chips: ['Book a session', 'Do you take my insurance?', 'What do you treat?'] });
      case 'thanks':
        return botSay('You\'re very welcome. Taking this step matters. Anything else I can help with?', { chips: ['Book a session', 'Hours', 'No, that\'s all'] });
      case 'bye':
        return botSay('Take good care of yourself. We\'re here whenever you\'re ready.', {});
      case 'book':
        return botSay('Wonderful, let\'s get you started. I can ask you 4 quick questions and fill in the request for you, and our team reaches out within one business day. Shall we?', { chips: ['Yes', 'Just open the form', 'Do you take my insurance?'], offer: { type: 'guide' } });
      case 'insurance':
        return botSay('We accept <b>Anthem, Cigna, UnitedHealthcare, Medicare and Medicaid</b>, and self pay is welcome. Which plan do you have? I can tell you right away.', { chips: ['Anthem', 'Medicaid', 'Aetna', 'I don\'t have insurance'] });
      case 'cost':
        if (!/self|cash|no insurance|uninsured|without insurance|dont have/.test(t)) return botSay('Happy to help with cost. Will you be using insurance, or paying yourself?', { chips: ['Using insurance', 'Paying myself (self pay)'] });
        return botSay('Self payers are welcome. Fees depend on the type of visit, so our team explains your options and the exact cost <b>before</b> you book, with no surprises. With insurance, we verify your benefits first. Want me to open a request so they can walk you through it?', { chips: ['Yes', 'Do you take my insurance?', 'Call the office'], offer: { type: 'book', reason: 'Check my coverage' } });
      case 'hours':
        h = hoursNow();
        if (/ (saturday|sunday|weekend|weekends) /.test(t)) return botSay('We\'re <b>not open on weekends</b>. Appointments are <b>Monday to Friday, 8 AM to 8 PM</b> Eastern, including evenings. You can send a request over the weekend and we\'ll reach out on the next business day.', { chips: ['Book a session', 'How telehealth works'] });
        return botSay('Appointments are <b>Monday to Friday, 8 AM to 8 PM</b> Eastern, so evenings after work are an option. ' + (h.open ? 'We\'re <b>open right now</b>.' : 'We\'re closed at the moment and reopen <b>' + h.next + '</b>, but you can send a request any time.'), { chips: ['Book a session', 'How telehealth works'] });
      case 'telehealth':
        return botSay('All visits are <b>secure video visits</b>, so there\'s no office to travel to. After you book, you get a private link. At your appointment time, open it on your phone, tablet or computer from anywhere private and you\'re connected with your provider. A quiet room and a good connection are all you need.', { chips: ['Book a session', 'Is it confidential?', 'Hours'] });
      case 'location':
        return botSay('We provide online care to people located in <b>Virginia</b>. You need to be in Virginia at the time of each visit. If you\'re outside Virginia, call us and we\'ll point you in the right direction.', { chips: ['Book a session', 'Call the office'] });
      case 'services':
        return botSay('We offer psychiatric care and <b>medication management</b> for:<br>&bull; Stress and anxiety<br>&bull; Depression<br>&bull; OCD<br>&bull; Bipolar disorder<br>&bull; Schizophrenia<br>Is there something specific you\'re hoping to get help with?', { chips: ['Anxiety', 'Depression', 'Medication questions', 'Book a session'] });
      case 'privacy':
        return botSay('Yes. Your care is <b>confidential</b> and protected by privacy laws, and visits happen on a secure video platform. We don\'t share your information with your employer or anyone else without your permission. The only exceptions involve an immediate risk of harm.', { chips: ['Book a session', 'How telehealth works'] });
      case 'quiz':
        return botSay('We have free, private self checks that take about 2 minutes. Which one would you like?', { chips: ['Anxiety check', 'Depression check', 'Stress check', 'OCD check', 'Mood swings check'] });
      case 'contact':
        return botSay('You can call us at <a href="' + TEL + '"><b>' + PHONE + '</b></a> (Monday to Friday, 8 AM to 8 PM Eastern), or send a request and we\'ll reach out within one business day.', { chips: ['Book a session', 'Hours'] });
      case 'wait':
        return botSay('After you send a request, our team reaches out <b>within one business day</b> to check your insurance and book a time that fits your week. Want me to open the request?', { chips: ['Yes', 'Hours'], offer: { type: 'book', reason: state.lastReason } });
      case 'age':
        return botSay('Our team can tell you which ages we currently see. The quickest way is to call <a href="' + TEL + '"><b>' + PHONE + '</b></a> or send a request and mention the age of the person who needs care.', { chips: ['Book a session', 'Call the office'], offer: { type: 'book', reason: 'Something else' } });
      case 'who':
        return botSay('I\'m ' + NAME + ', an automated assistant for Town and Country Healthcare. I can answer common questions and help you book. For anything personal or medical, our team is a call away at <a href="' + TEL + '"><b>' + PHONE + '</b></a>.', { chips: ['Book a session', 'Talk to a person'] });
    }

    if (/just open the form/.test(t)) return botSay('Opening the request form.', { now: true, then: function () { openRequest(state.lastReason); } });
    // quiz chips
    var qmap = { 'anxiety check': 'anxiety', 'depression check': 'depression', 'stress check': 'stress', 'ocd check': 'ocd', 'mood swings check': 'mood' };
    for (var k in qmap) if (t.indexOf(k) > -1) { var qq = qmap[k]; return botSay('Starting it now.', { now: true, then: function () { openQuiz(qq); } }); }
    if (/i don t have insurance|dont have insurance|paying myself/.test(t)) return reply('self pay cost');
    if (/using insurance/.test(t)) return reply('insurance');

    // 7. Not a known topic: search the whole website for an answer
    var found = answerFromSite(raw);
    if (found) return botSay(found + ' Did that answer your question?', { chips: ['Yes, thanks', 'Not quite', 'Book a session'] });
    if (/not quite/.test(t)) return botSay('Sorry about that. Could you tell me a bit more about what you\'re looking for? Or our team can answer directly at <a href="' + TEL + '"><b>' + PHONE + '</b></a>.', { chips: ['Help me find care', 'Talk to a person'] });

    // 8. Didn't understand
    return botSay('I want to make sure I get this right. I can help with <b>booking</b>, <b>insurance</b>, <b>hours</b>, <b>what we treat</b> and <b>how telehealth works</b>. Or you can reach a person at <a href="' + TEL + '"><b>' + PHONE + '</b></a>.', { chips: ['Help me find care', 'Insurance', 'What do you treat?', 'Talk to a person'] });
  }

  function send(text) {
    text = (text || '').trim(); if (!text) return;
    var m = { me: true, text: text }; state.msgs.push(m); bubble(m); save();
    input.value = '';
    reply(text);
  }

  function openChat() {
    state.open = true; panel.hidden = false; root.classList.add('on'); root.classList.remove('tcc-new'); tease.hidden = true; state.teased = true;
    launch.setAttribute('aria-expanded', 'true');
    if (!state.msgs.length) {
      botSay('Hi, I\'m ' + NAME + ' &#128075; I can help you book a session, check your insurance or answer questions about our telehealth care. What can I help you with today?', { now: true, chips: ['Help me find care', 'Do you take my insurance?', 'What do you treat?', 'Hours'] });
    } else { render(); setChips(['Book a session', 'Insurance', 'Hours']); }
    setTimeout(function () { input.focus(); }, 60);
    save();
  }
  function closeChat() { state.open = false; panel.hidden = true; root.classList.remove('on'); launch.setAttribute('aria-expanded', 'false'); launch.focus(); }

  log.addEventListener('click', function (e) { var a = e.target.closest('a[data-tcc-jump]'); if (a) { closeChat(); } });
  launch.addEventListener('click', function () { state.open ? closeChat() : openChat(); });
  root.querySelector('.tcc-label').addEventListener('click', openChat);
  if (!state.msgs.length) root.classList.add('tcc-new');
  root.querySelector('.tcc-x').addEventListener('click', closeChat);
  form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.open) closeChat(); });
  tease.querySelector('.tcc-tease-x').addEventListener('click', function () { tease.hidden = true; state.teased = true; state.dismissed = true; root.classList.add('tcc-quiet'); save(); });
  tease.querySelector('p').addEventListener('click', openChat);

  // Peek: the hello bubble and the "Questions? Chat with Maya" pill show for 3 seconds, then hide,
  // and come back every 60 seconds. Stops once the chat is opened or the hello is dismissed.
  var SHOW_MS = 3000, EVERY_MS = 60000;
  root.classList.add('tcc-quiet');
  function peek() {
    if (state.open || state.dismissed) return;
    tease.classList.remove('out'); tease.hidden = false; root.classList.remove('tcc-quiet');
    setTimeout(function () {
      if (state.open) return;
      tease.classList.add('out'); root.classList.add('tcc-quiet');
      setTimeout(function () { tease.hidden = true; tease.classList.remove('out'); }, 350);
    }, SHOW_MS);
  }
  if (!state.dismissed) setTimeout(function () { peek(); setInterval(peek, EVERY_MS); }, 4000);
})();
