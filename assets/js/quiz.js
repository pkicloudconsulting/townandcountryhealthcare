(function () {
  // GAD-7 and PHQ-9 are public domain screeners (Spitzer, Williams, Kroenke; Pfizer). The other three are informal self checks.
  var FREQ = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'];
  var OWN = [[0, 5, 'Few signs', 'Your answers show few signs right now. Keep doing what helps you stay well, and reach out any time something changes.'],
             [6, 11, 'Some signs', 'Your answers show some signs worth paying attention to. A conversation with a provider can help you understand what is going on.'],
             [12, 99, 'Many signs', 'Your answers show many signs. Talking with a provider soon is a good next step, and we are here to help.']];
  var QUIZZES = {
    anxiety: {
      title: 'Anxiety Check', reason: 'Stress and Anxiety',
      intro: 'Over the last 2 weeks, how often have you been bothered by the following?',
      qs: ['Feeling nervous, anxious, or on edge', 'Not being able to stop or control worrying', 'Worrying too much about different things',
           'Trouble relaxing', 'Being so restless that it is hard to sit still', 'Becoming easily annoyed or irritable',
           'Feeling afraid, as if something awful might happen'],
      bands: [[0, 4, 'Minimal anxiety', 'Your answers suggest minimal anxiety right now.'],
              [5, 9, 'Mild anxiety', 'Your answers suggest mild anxiety. If it is affecting your day, a provider can help.'],
              [10, 14, 'Moderate anxiety', 'Your answers suggest moderate anxiety. Speaking with a provider is recommended.'],
              [15, 21, 'Severe anxiety', 'Your answers suggest severe anxiety. We encourage you to speak with a provider soon.']]
    },
    depression: {
      title: 'Depression Check', reason: 'Depression',
      intro: 'Over the last 2 weeks, how often have you been bothered by the following?',
      qs: ['Little interest or pleasure in doing things', 'Feeling down, depressed, or hopeless',
           'Trouble falling or staying asleep, or sleeping too much', 'Feeling tired or having little energy',
           'Poor appetite or overeating', 'Feeling bad about yourself, or that you are a failure or have let yourself or your family down',
           'Trouble concentrating on things, such as reading or watching television',
           'Moving or speaking so slowly that other people could have noticed, or being so fidgety or restless that you move around a lot more than usual',
           'Thoughts that you would be better off dead, or of hurting yourself in some way'],
      crisisItem: 8,
      bands: [[0, 4, 'Minimal depression', 'Your answers suggest minimal symptoms of depression right now.'],
              [5, 9, 'Mild depression', 'Your answers suggest mild depression. A provider can help you decide on next steps.'],
              [10, 14, 'Moderate depression', 'Your answers suggest moderate depression. Speaking with a provider is recommended.'],
              [15, 19, 'Moderately severe depression', 'Your answers suggest moderately severe depression. We encourage you to speak with a provider soon.'],
              [20, 27, 'Severe depression', 'Your answers suggest severe depression. Please reach out to a provider as soon as you can.']]
    },
    stress: {
      title: 'How Stressed Am I?', reason: 'Stress and Anxiety',
      intro: 'Over the last 2 weeks, how often have you experienced the following?',
      qs: ['Feeling overwhelmed by everything you have to do', 'Trouble switching off from work or worries',
           'Tension in your body, headaches, or a tight jaw', 'Snapping at people more than usual',
           'Sleep disrupted by things on your mind', 'Feeling there is no time left for yourself'],
      bands: OWN
    },
    ocd: {
      title: 'Could It Be OCD?', reason: 'OCD',
      intro: 'Over the last month, how often have you experienced the following?',
      qs: ['Unwanted thoughts or images that keep coming back', 'Feeling you must check things, like locks or the stove, again and again',
           'Washing or cleaning more than you need to', 'Needing things in a certain order or "just right"',
           'Repeating words, counting, or routines to ease anxiety', 'These thoughts or habits taking up more than an hour of your day'],
      bands: OWN
    },
    mood: {
      title: 'Mood Swings Check', reason: 'Bipolar Disorders',
      intro: 'Over the last month, how often have you experienced the following?',
      qs: ['Periods of feeling unusually high, energetic, or "wired"', 'Needing much less sleep without feeling tired',
           'Racing thoughts or talking faster than usual', 'Taking risks you normally would not, such as spending or driving',
           'Swinging from feeling very up to very down', 'People close to you commenting on changes in your mood'],
      bands: OWN
    }
  };

  var modal = document.getElementById('quiz');
  var body = document.getElementById('qz-body');
  var titleEl = document.getElementById('qz-title');
  var introEl = document.getElementById('qz-intro');
  var quiz, answers, idx;

  function open(key) {
    quiz = QUIZZES[key]; answers = []; idx = 0;
    titleEl.textContent = quiz.title;
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
    renderQ();
  }
  function close() { modal.classList.remove('open'); document.body.style.overflow = ''; }

  function renderQ() {
    introEl.textContent = quiz.intro;
    var pct = Math.round(idx / quiz.qs.length * 100);
    var html = '<div class="qz-progress"><span style="width:' + pct + '%"></span></div>' +
      '<p class="qz-count">Question ' + (idx + 1) + ' of ' + quiz.qs.length + '</p>' +
      '<h3 class="qz-q">' + quiz.qs[idx] + '</h3><div class="qz-opts">';
    FREQ.forEach(function (f, i) {
      html += '<button class="qz-opt' + (answers[idx] === i ? ' on' : '') + '" data-v="' + i + '">' + f + '</button>';
    });
    html += '</div>' + (idx > 0 ? '<button class="qz-back">&larr; Back</button>' : '');
    body.innerHTML = html;
    body.querySelector('.qz-opt').focus();
  }

  function renderResult() {
    var score = answers.reduce(function (a, b) { return a + b; }, 0);
    var max = quiz.qs.length * 3;
    var band = quiz.bands.filter(function (b) { return score >= b[0] && score <= b[1]; })[0];
    var crisis = quiz.crisisItem !== undefined && answers[quiz.crisisItem] > 0;
    introEl.textContent = 'Your result';
    body.innerHTML =
      (crisis ? '<div class="qz-crisis"><strong>You mentioned thoughts of being better off dead or hurting yourself.</strong> You deserve support right now. Call or text <a href="tel:988">988</a> to reach the Suicide and Crisis Lifeline any time, day or night, or dial <a href="tel:911">911</a> if you are in danger.</div>' : '') +
      '<div class="qz-result"><div class="qz-score">' + score + '<small> / ' + max + '</small></div>' +
      '<h3>' + band[2] + '</h3><p>' + band[3] + '</p></div>' +
      '<p class="qz-disclaimer">This quiz is a screening tool, not a diagnosis. Only a licensed provider can diagnose a mental health condition.</p>' +
      '<div class="qz-actions"><button class="btn btn-brand qz-req">Request a Session</button><button class="btn btn-outline qz-again">Retake Quiz</button></div>';
  }

  body.addEventListener('click', function (e) {
    var opt = e.target.closest('.qz-opt');
    if (opt) {
      answers[idx] = +opt.getAttribute('data-v');
      opt.classList.add('on');
      setTimeout(function () { idx++; idx < quiz.qs.length ? renderQ() : renderResult(); }, 180);
      return;
    }
    if (e.target.closest('.qz-back')) { idx--; renderQ(); return; }
    if (e.target.closest('.qz-again')) { answers = []; idx = 0; renderQ(); return; }
    if (e.target.closest('.qz-req')) { close(); if (window.tcOpenRequest) window.tcOpenRequest(quiz.reason); }
  });

  document.querySelectorAll('[data-quiz]').forEach(function (c) {
    c.addEventListener('click', function () { open(c.getAttribute('data-quiz')); });
  });
  modal.querySelector('.x').addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });

  // Carousel arrow scrolls the card track
  var track = document.getElementById('qz-track');
  var next = document.querySelector('.qz-next');
  if (track && next) next.addEventListener('click', function () {
    var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + 280, behavior: 'smooth' });
  });
})();
