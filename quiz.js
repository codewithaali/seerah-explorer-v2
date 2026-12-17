/* ==========================================================================
   Seerah Explorer — Interactive Quiz Engine (js/quiz.js)
   Supports instant feedback, shuffle mode, score summary & missed-question review.
   ========================================================================== */

(function () {
  'use strict';

  let baseQuestions = [];
  let questions = [];
  let currentIndex = 0;
  let score = 0;
  let answeredCurrent = false;
  let missedItems = [];

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuiz(shouldShuffle = false) {
    questions = shouldShuffle ? shuffleArray(baseQuestions) : baseQuestions.slice();
    currentIndex = 0;
    score = 0;
    answeredCurrent = false;
    missedItems = [];
    renderQuestion();
  }

  function updateProgressBar() {
    const progressText = document.getElementById('quiz-progress-text');
    const scoreText = document.getElementById('quiz-score-text');
    const progressFill = document.getElementById('quiz-progress-fill');

    const total = questions.length || 12;
    const displayNum = Math.min(currentIndex + 1, total);
    const pct = currentIndex >= total ? 100 : Math.round((displayNum / total) * 100);

    if (progressText) {
      progressText.textContent = currentIndex >= total
        ? 'Assessment Completed'
        : `Question ${displayNum} of ${total}`;
    }
    if (scoreText) {
      scoreText.textContent = `Score: ${score} / ${total}`;
    }
    if (progressFill) {
      progressFill.style.width = `${pct}%`;
    }
  }

  function renderSummary() {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;

    const { escapeHTML } = window.SeerahApp;
    const total = questions.length;
    const ratio = total > 0 ? score / total : 0;

    let remark = 'Good start—review the timeline and chapters to reinforce Events, Dates, Age, and History.';
    if (ratio >= 0.85) {
      remark = 'Excellent mastery of the early Seerah milestones, dates, ages, and citations.';
    } else if (ratio >= 0.6) {
      remark = 'Solid grasp of the first twenty years; check any missed questions below.';
    }

    const missedHTML = missedItems.length
      ? `
        <h4 style="margin:14px 0 6px; color:var(--emerald-900);">Missed Questions Review (${missedItems.length})</h4>
        <ul class="missed-list">
          ${missedItems
            .map(
              (m) => `
            <li style="margin-bottom:8px;">
              <strong>${escapeHTML(m.question)}</strong><br />
              <span>Correct Answer: <strong>${escapeHTML(m.correctAnswer)}</strong> — ${escapeHTML(m.explanation)}</span>
            </li>
          `
            )
            .join('')}
        </ul>
      `
      : '<p style="color:var(--success-text); font-weight:600;">Perfect recall — zero missed questions in this round!</p>';

    stage.innerHTML = `
      <div class="quiz-summary-box">
        <span class="age-pill">Quiz Complete</span>
        <p class="quiz-score-big">${escapeHTML(String(score))} / ${escapeHTML(String(total))}</p>
        <p style="margin:0 auto 14px; max-width:54ch; color:var(--ink-700);">${escapeHTML(remark)}</p>
        ${missedHTML}
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-gold" id="btn-restart-quiz">Restart Quiz</button>
          <button type="button" class="btn btn-outline-dark" id="btn-shuffle-summary">Shuffle &amp; Try Again</button>
        </div>
      </div>
    `;

    const restartBtn = document.getElementById('btn-restart-quiz');
    const shuffleAgainBtn = document.getElementById('btn-shuffle-summary');
    if (restartBtn) restartBtn.addEventListener('click', () => startQuiz(false));
    if (shuffleAgainBtn) shuffleAgainBtn.addEventListener('click', () => startQuiz(true));
  }

  function renderQuestion() {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;

    if (currentIndex >= questions.length) {
      updateProgressBar();
      renderSummary();
      return;
    }

    answeredCurrent = false;
    updateProgressBar();

    const { escapeHTML } = window.SeerahApp;
    const q = questions[currentIndex];
    const letters = ['A', 'B', 'C', 'D'];

    const optionsHTML = (q.options || [])
      .map(
        (opt, idx) => `
        <button type="button" class="quiz-option-btn" data-opt-index="${idx}">
          <strong>${letters[idx] || idx + 1}.</strong> ${escapeHTML(opt)}
        </button>
      `
      )
      .join('');

    const isLast = currentIndex === questions.length - 1;

    stage.innerHTML = `
      <h3 class="quiz-question">${escapeHTML(q.question)}</h3>
      <div class="quiz-options" role="group" aria-label="Answer choices">${optionsHTML}</div>
      <div id="quiz-feedback-area"></div>
      <div class="quiz-actions-row">
        <span style="font-size:0.82rem; color:var(--ink-500);">Select an option to check your answer.</span>
        <button type="button" class="btn btn-outline-dark btn-sm" id="btn-next-question" disabled>
          ${isLast ? 'View Final Score' : 'Next Question →'}
        </button>
      </div>
    `;

    const optionButtons = Array.from(stage.querySelectorAll('.quiz-option-btn'));
    const feedbackArea = document.getElementById('quiz-feedback-area');
    const nextBtn = document.getElementById('btn-next-question');

    optionButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answeredCurrent) return;
        answeredCurrent = true;

        const chosenIdx = Number(btn.dataset.optIndex);
        const correctIdx = Number(q.correctIndex);
        const isCorrect = chosenIdx === correctIdx;

        if (isCorrect) {
          score += 1;
        } else {
          missedItems.push({
            question: q.question,
            correctAnswer: (q.options && q.options[correctIdx]) || '',
            explanation: q.explanation || ''
          });
        }

        optionButtons.forEach((b, i) => {
          b.disabled = true;
          if (i === correctIdx) b.classList.add('correct');
          else if (i === chosenIdx && !isCorrect) b.classList.add('incorrect');
        });

        if (feedbackArea) {
          feedbackArea.innerHTML = `
            <div class="quiz-feedback ${isCorrect ? 'correct' : 'incorrect'}">
              <strong>${isCorrect ? 'Correct!' : 'Not Quite.'}</strong> ${escapeHTML(q.explanation)}
              <div style="margin-top:6px; font-size:0.82rem; opacity:0.9;">
                <strong>Source:</strong> ${escapeHTML(q.reference)}
              </div>
            </div>
          `;
        }

        if (nextBtn) nextBtn.disabled = false;
        updateProgressBar();
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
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
      shuffleHeaderBtn.addEventListener('click', () => startQuiz(true));
    }

    const { escapeHTML, loadJSON } = window.SeerahApp;

    try {
      const data = await loadJSON('data/questions.json');
      baseQuestions = Array.isArray(data) ? data : [];
      if (!baseQuestions.length) {
        stage.innerHTML = '<p>No quiz questions found.</p>';
        return;
      }
      startQuiz(false);
    } catch (err) {
      stage.innerHTML = `<p>Unable to load quiz questions. (${escapeHTML(err.message)})</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', initQuiz);
})();