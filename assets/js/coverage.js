/* Instant coverage checker: a few taps, an answer on the spot. No form, nothing is sent anywhere.
   It reflects the plans the practice lists (Anthem, Cigna, UnitedHealthcare, Medicare, Medicaid).
   Exact copays still need a benefits check by the office; the result says so plainly. */
(function () {
  var PHONE = '(703) 589-3024', TEL = 'tel:+17035893024';
  var ACCEPTED = { anthem: 'Anthem', cigna: 'Cigna', uhc: 'UnitedHealthcare' };

  var box = document.createElement('div');
  box.className = 'modal';
  box.id = 'coverage';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'cv-title');
  box.innerHTML = '<div class="box cv-box"><button class="x" aria-label="Close">&times;</button>' +
    '<div class="cv-top"><span class="cv-eyebrow">Instant coverage check</span><div class="cv-bar"><span></span></div></div>' +
    '<h2 id="cv-title"></h2><p class="note cv-note"></p><div class="cv-body"></div></div>';
  document.body.appendChild(box);
  var title = box.querySelector('#cv-title'), note = box.querySelector('.cv-note'), body = box.querySelector('.cv-body'), bar = box.querySelector('.cv-bar span');
  var ans = {}, history = [];

  function open() { ans = {}; history = []; step('state'); box.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function close() { box.classList.remove('open'); document.body.style.overflow = ''; }
  box.querySelector('.x').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
  window.tcOpenCoverage = open;

  function ask(t, n, options, pct) {
    title.textContent = t; note.textContent = n || ''; note.hidden = !n; bar.style.width = pct + '%';
    body.innerHTML = '<div class="cv-opts"></div>' + (history.length ? '<button class="cv-back" type="button">&larr; Back</button>' : '');
    var wrap = body.querySelector('.cv-opts');
    options.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cv-opt';
      b.innerHTML = '<strong>' + o.label + '</strong>' + (o.sub ? '<span>' + o.sub + '</span>' : '');
      b.addEventListener('click', o.go); wrap.appendChild(b);
    });
    var back = body.querySelector('.cv-back');
    if (back) back.addEventListener('click', function () { var prev = history.pop(); history.pop(); step(prev); });
    var first = wrap.querySelector('button'); if (first) setTimeout(function () { first.focus(); }, 30);
  }
  function go(name, set) { return function () { if (set) for (var k in set) ans[k] = set[k]; step(name); }; }

  function step(name) {
    history.push(name);
    if (name === 'state') return ask('Will you be in Virginia during your visits?', 'Our providers are licensed to care for people located in Virginia.', [
      { label: 'Yes, I\'m in Virginia', go: go('carrier') },
      { label: 'No, I\'m outside Virginia', go: go('result', { outside: true }) }
    ], 15);
    if (name === 'carrier') return ask('Who is your health insurance with?', 'Check the front of your insurance card.', [
      { label: 'Anthem', sub: 'Including Blue Cross Blue Shield and HealthKeepers', go: go('source', { carrier: 'anthem' }) },
      { label: 'Cigna', go: go('source', { carrier: 'cigna' }) },
      { label: 'UnitedHealthcare', sub: 'Including UHC and Optum', go: go('source', { carrier: 'uhc' }) },
      { label: 'Medicare', go: go('medicare', { carrier: 'medicare' }) },
      { label: 'Medicaid', sub: 'Virginia Cardinal Care', go: go('medicaid', { carrier: 'medicaid' }) },
      { label: 'Another insurance', sub: 'Aetna, Humana, Tricare, Kaiser, Sentara and others', go: go('result', { carrier: 'other' }) },
      { label: 'I don\'t have insurance', go: go('result', { carrier: 'none' }) }
    ], 40);
    if (name === 'source') return ask('How do you get this plan?', 'This helps the office check the right benefits.', [
      { label: 'Through my job or a family member\'s job', go: go('result', { source: 'employer' }) },
      { label: 'I bought it myself', sub: 'Including HealthCare.gov plans', go: go('result', { source: 'marketplace' }) },
      { label: 'Not sure', go: go('result', { source: 'unsure' }) }
    ], 70);
    if (name === 'medicare') return ask('Which kind of Medicare do you have?', 'If your card is red, white and blue, it is Original Medicare.', [
      { label: 'Original Medicare', sub: 'Red, white and blue card', go: go('result', { mtype: 'original' }) },
      { label: 'Medicare Advantage through Anthem, UnitedHealthcare or Cigna', go: go('result', { mtype: 'adv-listed' }) },
      { label: 'Medicare Advantage through another company', sub: 'For example Humana or Aetna', go: go('result', { mtype: 'adv-other' }) },
      { label: 'Not sure', go: go('result', { mtype: 'unsure' }) }
    ], 70);
    if (name === 'medicaid') return ask('Which Cardinal Care health plan is on your card?', 'Most Virginia Medicaid members are in one of these plans.', [
      { label: 'Anthem HealthKeepers Plus', go: go('result', { mco: 'Anthem HealthKeepers Plus' }) },
      { label: 'UnitedHealthcare Community Plan', go: go('result', { mco: 'UnitedHealthcare Community Plan' }) },
      { label: 'Aetna Better Health', go: go('result', { mco: 'Aetna Better Health' }) },
      { label: 'Humana Healthy Horizons', go: go('result', { mco: 'Humana Healthy Horizons' }) },
      { label: 'Sentara Community Plan', go: go('result', { mco: 'Sentara Community Plan' }) },
      { label: 'Not sure', go: go('result', { mco: '' }) }
    ], 70);
    if (name === 'result') return result();
  }

  function result() {
    var r = { tone: 'good', badge: 'Accepted', head: '', text: '', ins: 'Other or not sure' };
    if (ans.outside) {
      r = { tone: 'stop', badge: 'Outside Virginia', head: 'We can only see patients located in Virginia', text: 'Our providers are licensed in Virginia, so you need to be in the state at the time of each visit. If you\'ll be in Virginia, start the check again. If you\'re not sure, call us and we\'ll help you find the right next step.', ins: '' };
    } else if (ACCEPTED[ans.carrier]) {
      r.head = 'Good news, we accept ' + ACCEPTED[ans.carrier];
      r.text = 'Most ' + ACCEPTED[ans.carrier] + ' plans cover visits with us. Before your first appointment our team checks your exact benefits, including any copay or deductible, so there are no surprises.';
      r.ins = ACCEPTED[ans.carrier];
    } else if (ans.carrier === 'medicare') {
      r.ins = 'Medicare';
      if (ans.mtype === 'original') { r.head = 'Good news, we accept Original Medicare'; r.text = 'Original Medicare Part B covers outpatient mental health visits, including telehealth. Our team confirms your coinsurance and any supplemental plan before your first visit.'; }
      else if (ans.mtype === 'adv-listed') { r.tone = 'likely'; r.badge = 'Likely covered'; r.head = 'Your Medicare Advantage plan is likely covered'; r.text = 'We accept Medicare and work with Anthem, UnitedHealthcare and Cigna. Advantage plans have their own networks, so our team confirms your specific plan before your first visit.'; }
      else { r.tone = 'check'; r.badge = 'We\'ll check for you'; r.head = 'We\'ll confirm your Medicare plan'; r.text = 'We accept Medicare, but some Advantage plans have their own networks. Our team checks your exact plan for you before you book, at no cost.'; }
    } else if (ans.carrier === 'medicaid') {
      r.ins = 'Medicaid';
      r.tone = 'likely'; r.badge = 'Medicaid accepted';
      r.head = 'We accept Virginia Medicaid';
      r.text = (ans.mco ? 'Your plan, ' + ans.mco + ', ' : 'Your Cardinal Care plan ') + 'will be confirmed by our team before your first visit. Medicaid members usually pay little or nothing for covered mental health visits.';
    } else if (ans.carrier === 'other') {
      r.tone = 'check'; r.badge = 'Not on our list yet'; r.head = 'We\'ll check your plan for you';
      r.text = 'Your insurance isn\'t on our current list (Anthem, Cigna, UnitedHealthcare, Medicare and Medicaid), but networks change, so we\'re happy to check. Self pay is always an option, and we share fees before you book.';
    } else if (ans.carrier === 'none') {
      r.tone = 'good'; r.badge = 'Self pay welcome'; r.head = 'You can still get care with us';
      r.text = 'Self payers are welcome. Our team explains your options and the exact fee before you book, so you know the cost up front.'; r.ins = 'Self pay';
    }
    title.textContent = 'Your result'; note.hidden = true; bar.style.width = '100%';
    var icon = { good: '&#10003;', likely: '&#10003;', check: '?', stop: '!' }[r.tone];
    body.innerHTML = '<div class="cv-result ' + r.tone + '"><span class="cv-badge"><i>' + icon + '</i>' + r.badge + '</span><h3>' + r.head + '</h3><p>' + r.text + '</p>' +
      (r.ins && r.ins !== 'Self pay' && !ans.outside ? '<p class="cv-tip">Have your insurance card handy when we call. That\'s all we need to check your benefits.</p>' : '') + '</div>' +
      '<div class="cv-actions">' + (ans.outside ? '' : '<button class="btn btn-brand cv-book" type="button">Request a Session</button>') +
      '<a class="btn cv-call" href="' + TEL + '">Call ' + PHONE + '</a></div><button class="cv-back cv-again" type="button">&larr; Check a different plan</button>';
    var bk = body.querySelector('.cv-book');
    if (bk) bk.addEventListener('click', function () {
      close();
      if (window.tcOpenRequest) window.tcOpenRequest('Check my coverage');
      var sel = document.getElementById('f-ins'); if (sel && r.ins) sel.value = r.ins;
    });
    body.querySelector('.cv-again').addEventListener('click', function () { ans = {}; history = []; step('state'); });
  }

  // every "Check my coverage" button on the page opens the checker instead of the form
  document.querySelectorAll('[data-coverage]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); open(); });
  });
})();
