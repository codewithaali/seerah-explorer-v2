/* ==========================================================================
   Seerah Explorer — Interactive Multi-Round Quiz Engine (js/quiz.js)
   Serves 12 questions per round (up to 5 rounds = 60 MCQs), instant feedback,
   shuffle mode, live English/Urdu switching & missed-question review.
   ========================================================================== */

(function () {
  'use strict';

  const ROUND_SIZE = 12;

  let baseQuestions = [];
  let deck = [];
  let currentRound = 0;
  let roundQuestions = [];
  let currentIndex = 0;
  let score = 0;
  let answeredCurrent = false;
  let missedItems = [];
  let chosenOptionIdx = null;

  function isUrdu() {
    return Boolean(window.SeerahApp && window.SeerahApp.isUrdu && window.SeerahApp.isUrdu());
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function totalRounds() {
    return Math.max(1, Math.ceil(deck.length / ROUND_SIZE));
  }

  function startDeck(shouldShuffle = false) {
    deck = shouldShuffle ? shuffleArray(baseQuestions) : baseQuestions.slice();
    startRound(0);
  }

  function startRound(roundIdx) {
    currentRound = roundIdx;
    const start = currentRound * ROUND_SIZE;
    roundQuestions = deck.slice(start, start + ROUND_SIZE);
    currentIndex = 0;
    score = 0;
    answeredCurrent = false;
    chosenOptionIdx = null;
    missedItems = [];
    renderQuestion();
  }

  function updateProgressBar() {
    const progressText = document.getElementById('quiz-progress-text');
    const scoreText = document.getElementById('quiz-score-text');
    const progressFill = document.getElementById('quiz-progress-fill');
    const ur = isUrdu();

    const total = roundQuestions.length || ROUND_SIZE;
    const displayNum = Math.min(currentIndex + 1, total);
    const pct = currentIndex >= total ? 100 : Math.round((displayNum / total) * 100);
    const roundNum = currentRound + 1;
    const rounds = totalRounds();

    if (progressText) {
      if (currentIndex >= total) {
        progressText.textContent = ur
          ? `راؤنڈ ${roundNum}/${rounds} مکمل`
          : `Round ${roundNum}/${rounds} Completed`;
      } else {
        progressText.textContent = ur
          ? `راؤنڈ ${roundNum}/${rounds} • سوال ${displayNum} از ${total}`
          : `Round ${roundNum}/${rounds} • Question ${displayNum} of ${total}`;
      }
    }
    if (scoreText) {
      scoreText.textContent = ur
        ? `اسکور: ${score} / ${total}`
        : `Score: ${score} / ${total}`;
    }
    if (progressFill) {
      progressFill.style.width = `${pct}%`;
    }
  }

  function renderSummary() {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;

    const { escapeHTML } = window.SeerahApp;
    const ur = isUrdu();
    const total = roundQuestions.length;
    const ratio = total > 0 ? score / total : 0;
    const hasNextRound = currentRound + 1 < totalRounds();

    let remark = ur
      ? 'اچھا آغاز ہے—واقعات، تاریخوں اور عمر کو مزید پختہ کرنے کے لیے ٹائم لائن اور ابواب دہرائیں۔'
      : 'Good start—review the timeline and chapters to reinforce Events, Dates, Age, and History.';
    if (ratio >= 0.85) {
      remark = ur
        ? 'شاندار! ابتدائی سیرت، تاریخوں، عمروں اور حوالوں پر بہترین گرفت۔'
        : 'Excellent mastery of the early Seerah milestones, dates, ages, and citations.';
    } else if (ratio >= 0.6) {
      remark = ur
        ? 'بہت عمدہ کوشش—غلط ہونے والے سوالات نیچے دیکھیں۔'
        : 'Solid grasp of the first twenty years; check any missed questions below.';
    }

    const missedHTML = missedItems.length
      ? `
        <h4 style="margin:14px 0 6px; color:var(--emerald-900);">
          ${ur ? `غلط سوالات کا جائزہ (${missedItems.length})` : `Missed Questions Review (${missedItems.length})`}
        </h4>
        <ul class="missed-list">
          ${missedItems
            .map(
              (m) => `
            <li style="margin-bottom:8px;">
              <strong>${escapeHTML(ur && m.urduQuestion ? m.urduQuestion : m.question)}</strong><br />
              <span>${ur ? 'درست جواب:' : 'Correct Answer:'} <strong>${escapeHTML(ur && m.urduCorrectAnswer ? m.urduCorrectAnswer : m.correctAnswer)}</strong> — ${escapeHTML(ur && m.urduExplanation ? m.urduExplanation : m.explanation)}</span>
            </li>
          `
            )
            .join('')}
        </ul>
      `
      : `<p style="color:var(--success-text); font-weight:600;">${ur ? 'ما شاء اللہ! اس راؤنڈ میں ایک بھی سوال غلط نہیں ہوا۔' : 'Perfect recall — zero missed questions in this round!'}</p>`;

    const nextRoundBtnHTML = hasNextRound
      ? `<button type="button" class="btn btn-gold" id="btn-next-round">${ur ? `اگلا راؤنڈ (${currentRound + 2}/${totalRounds()}) →` : `Next Round (${currentRound + 2}/${totalRounds()}) →`}</button>`
      : '';

    stage.innerHTML = `
      <div class="quiz-summary-box">
        <span class="age-pill">${ur ? `راؤنڈ ${currentRound + 1} مکمل` : `Round ${currentRound + 1} Complete`}</span>
        <p class="quiz-score-big">${escapeHTML(String(score))} / ${escapeHTML(String(total))}</p>
        <p style="margin:0 auto 14px; max-width:54ch; color:var(--ink-700);">${escapeHTML(remark)}</p>
        ${missedHTML}
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          ${nextRoundBtnHTML}
          <button type="button" class="btn btn-outline-dark" id="btn-restart-round">${ur ? 'یہی راؤنڈ دہرائیں' : 'Retry This Round'}</button>
          <button type="button" class="btn btn-outline-dark" id="btn-shuffle-summary">${ur ? 'شفل کر کے نئے سرے سے شروع کریں' : 'Shuffle All & Restart'}</button>
        </div>
      </div>
    `;

    const nextRoundBtn = document.getElementById('btn-next-round');
    const restartRoundBtn = document.getElementById('btn-restart-round');
    const shuffleAgainBtn = document.getElementById('btn-shuffle-summary');
    if (nextRoundBtn) nextRoundBtn.addEventListener('click', () => startRound(currentRound + 1));
    if (restartRoundBtn) restartRoundBtn.addEventListener('click', () => startRound(currentRound));
    if (shuffleAgainBtn) shuffleAgainBtn.addEventListener('click', () => startDeck(true));
  }

  function renderQuestion() {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;

    if (currentIndex >= roundQuestions.length) {
      updateProgressBar();
      renderSummary();
      return;
    }

    updateProgressBar();

    const { escapeHTML } = window.SeerahApp;
    const ur = isUrdu();
    const q = roundQuestions[currentIndex];
    const letters = ur ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
    const questionText = ur && q.urduQuestion ? q.urduQuestion : q.question;
    const optionsList = ur && Array.isArray(q.urduOptions) && q.urduOptions.length
      ? q.urduOptions
      : (q.options || []);
    const explanationText = ur && q.urduExplanation ? q.urduExplanation : q.explanation;

    const optionsHTML = optionsList
      .map(
        (opt, idx) => `
        <button type="button" class="quiz-option-btn" data-opt-index="${idx}">
          <strong>${letters[idx] || idx + 1}.</strong> ${escapeHTML(opt)}
        </button>
      `
      )
      .join('');

    const isLast = currentIndex === roundQuestions.length - 1;

    stage.innerHTML = `
      <h3 class="quiz-question">${escapeHTML(questionText)}</h3>
      <div class="quiz-options" role="group" aria-label="Answer choices">${optionsHTML}</div>
      <div id="quiz-feedback-area"></div>
      <div class="quiz-actions-row">
        <span style="font-size:0.82rem; color:var(--ink-500);">
          ${ur ? 'اپنا جواب جانچنے کے لیے ایک آپشن منتخب کریں۔' : 'Select an option to check your answer.'}
        </span>
        <button type="button" class="btn btn-outline-dark btn-sm" id="btn-next-question" disabled>
          ${isLast
            ? (ur ? 'راؤنڈ کا نتیجہ دیکھیں' : 'View Round Score')
            : (ur ? 'اگلا سوال →' : 'Next Question →')}
        </button>
      </div>
    `;

    const optionButtons = Array.from(stage.querySelectorAll('.quiz-option-btn'));
    const feedbackArea = document.getElementById('quiz-feedback-area');
    const nextBtn = document.getElementById('btn-next-question');
    const correctIdx = Number(q.correctIndex);

    function applyAnsweredUI(chosenIdx) {
      const isCorrect = chosenIdx === correctIdx;
      optionButtons.forEach((b, i) => {
        b.disabled = true;
        if (i === correctIdx) b.classList.add('correct');
        else if (i === chosenIdx && !isCorrect) b.classList.add('incorrect');
      });

      if (feedbackArea) {
        feedbackArea.innerHTML = `
          <div class="quiz-feedback ${isCorrect ? 'correct' : 'incorrect'}">
            <strong>${isCorrect ? (ur ? 'درست!' : 'Correct!') : (ur ? 'غلط!' : 'Not Quite.')}</strong> ${escapeHTML(explanationText)}
            <div style="margin-top:6px; font-size:0.82rem; opacity:0.9;">
              <strong>${ur ? 'ماخذ:' : 'Source:'}</strong> ${escapeHTML(q.reference)}
            </div>
          </div>
        `;
      }
      if (nextBtn) nextBtn.disabled = false;
    }

    if (answeredCurrent && chosenOptionIdx !== null) {
      applyAnsweredUI(chosenOptionIdx);
    }

    optionButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answeredCurrent) return;
        answeredCurrent = true;
        chosenOptionIdx = Number(btn.dataset.optIndex);
        const isCorrect = chosenOptionIdx === correctIdx;

        if (isCorrect) {
          score += 1;
        } else {
          missedItems.push({
            question: q.question,
            urduQuestion: q.urduQuestion,
            correctAnswer: (q.options && q.options[correctIdx]) || '',
            urduCorrectAnswer: (q.urduOptions && q.urduOptions[correctIdx]) || '',
            explanation: q.explanation || '',
            urduExplanation: q.urduExplanation || ''
          });
        }

        applyAnsweredUI(chosenOptionIdx);
        updateProgressBar();
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        answeredCurrent = false;
        chosenOptionIdx = null;
        currentIndex += 1;
        renderQuestion();
      });
    }
  }

  async function initQuiz() {
    const stage = document.getElementById('quiz-stage');
    const shuffleHeaderBtn = document.getElementById('btn-shuffle-quiz');
    if (!stage) return;

    if (shuffleHeaderBtn) {
      shuffleHeaderBtn.addEventListener('click', () => startDeck(true));
    }

    document.addEventListener('seerah:langchange', () => {
      if (shuffleHeaderBtn) {
        shuffleHeaderBtn.textContent = isUrdu() ? 'شفل کریں' : 'Shuffle Quiz';
      }
      if (!roundQuestions.length) return;
      if (currentIndex >= roundQuestions.length) renderSummary();
      else renderQuestion();
    });

    const { escapeHTML, loadJSON } = window.SeerahApp;

    try {
      const data = await loadJSON('data/questions.json');
      baseQuestions = Array.isArray(data) ? data : [];
      if (!baseQuestions.length) {
        stage.innerHTML = '<p>No quiz questions found.</p>';
        return;
      }
      startDeck(false);
    } catch (err) {
      stage.innerHTML = `<p>Unable to load quiz questions. (${escapeHTML(err.message)})</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', initQuiz);
})();