/* ==========================================================================
   Seerah Explorer — Pro Exam & Public Quiz Engine (js/quiz.js)
   Features: Practice vs Exam mode, optional per-question timer, keyboard
   shortcuts, duplicate attempt tracking, verification code, weak-area
   breakdown, wrong-MCQs re-test, 30-from-60 mixed pool, proctor lock,
   history export (CSV/JSON) & PDF/Print paper.
   ========================================================================== */

(function () {
  'use strict';

  const HISTORY_KEY = 'seerah_quiz_history_v1';
  const SEEN_KEY = 'seerah_quiz_seen_by_user_v1';
  const MAX_WARNINGS = 3;
  const PART_SIZE = 12;

  const ERA_PARTS = [
    { id: 0, range: '1–12', en: 'Part 1: Lineage, Birth & Core Milestones', ur: 'حصہ 1: نسب، ولادت اور بنیادی واقعات' },
    { id: 1, range: '13–24', en: 'Part 2: Arabia, Qusayy, Zamzam & Elephant', ur: 'حصہ 2: عرب، قصی، زمزم اور عام الفیل' },
    { id: 2, range: '25–36', en: 'Part 3: Banu Sa\'d, Shaq al-Sadr & Loss', ur: 'حصہ 3: بنو سعد، شقِ صدر اور وفات' },
    { id: 3, range: '37–48', en: 'Part 4: Abu Talib, Busra, Fijar & Fudul', ur: 'حصہ 4: ابو طالب، بصریٰ، فجار و فضول' },
    { id: 4, range: '49–60', en: 'Part 5: Tricky Mix, Dates & Isnad Notes', ur: 'حصہ 5: مشکل سوالات، تاریخیں اور اسناد' }
  ];

  let baseQuestions = [];
  let session = null;
  let proctorGraceUntil = 0;
  let questionTimerId = null;
  let remainingSeconds = 0;

  function isUrdu() {
    return Boolean(window.SeerahApp && window.SeerahApp.isUrdu && window.SeerahApp.isUrdu());
  }

  function esc(v) {
    return window.SeerahApp.escapeHTML(String(v || ''));
  }

  function clearQuestionTimer() {
    if (questionTimerId) {
      clearInterval(questionTimerId);
      questionTimerId = null;
    }
  }

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || 'guest').trim().toLowerCase();
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededShuffle(arr, seedStr) {
    let state = hashSeed(seedStr) || 1;
    const nextRand = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(nextRand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function shuffleQuestionOptions(q, seedStr) {
    const opts = Array.isArray(q.options) ? q.options : [];
    const uOpts = Array.isArray(q.urduOptions) && q.urduOptions.length === opts.length ? q.urduOptions : null;
    const indices = seededShuffle(opts.map((_, i) => i), seedStr);
    return {
      ...q,
      options: indices.map((i) => opts[i]),
      urduOptions: uOpts ? indices.map((i) => uOpts[i]) : undefined,
      correctIndex: indices.indexOf(Number(q.correctIndex))
    };
  }

  function getPartIndexForQuestion(q) {
    const idx = baseQuestions.findIndex((item) => item.id === q.id);
    if (idx < 0) return 0;
    return Math.min(ERA_PARTS.length - 1, Math.floor(idx / PART_SIZE));
  }

  function loadHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function saveAttempt(record) {
    const list = loadHistory();
    list.unshift(record);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 150)));
  }

  function getUserKey(profile) {
    return `${profile.name}|${profile.rollOrOrg}|${profile.uni}`.trim().toLowerCase();
  }

  function getNextAttemptNumber(profile) {
    const key = getUserKey(profile);
    const count = loadHistory().filter((h) => h.userKey === key).length;
    return count + 1;
  }

  function makeVerificationCode(record) {
    const seed = `${record.attemptCodeBase}|${record.score}/${record.total}|${record.warnings}|${record.status}`;
    const hex = hashSeed(seed).toString(16).toUpperCase().padStart(8, '0');
    return `SRH-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
  }

  function loadSeenIds(userKey) {
    try {
      const map = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');
      return Array.isArray(map[userKey]) ? map[userKey] : [];
    } catch (_) {
      return [];
    }
  }

  function markSeenIds(userKey, ids) {
    try {
      const map = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');
      const merged = Array.from(new Set([...(map[userKey] || []), ...ids]));
      map[userKey] = merged.length >= baseQuestions.length ? ids : merged;
      localStorage.setItem(SEEN_KEY, JSON.stringify(map));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportHistoryJSON() {
    downloadFile('seerah-quiz-history.json', JSON.stringify(loadHistory(), null, 2), 'application/json');
  }

  function exportHistoryCSV() {
    const rows = loadHistory();
    const headers = ['Attempt', 'VerifyCode', 'Mode', 'Name', 'UserType', 'RollOrOrg', 'Scope', 'Score', 'Total', 'Status', 'Warnings', 'Date'];
    const csvEscape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.map(csvEscape).join(','),
      ...rows.map((h) =>
        [
          `#${h.attemptNo || 1}`,
          h.verifyCode || '',
          h.examMode || 'exam',
          h.name,
          h.userType,
          h.rollOrOrg,
          h.scopeLabel,
          h.score,
          h.total,
          h.status,
          h.warnings,
          h.date
        ]
          .map(csvEscape)
          .join(',')
      )
    ];
    downloadFile('seerah-quiz-history.csv', lines.join('\n'), 'text/csv;charset=utf-8;');
  }

  function buildQuestionPool(config, profile) {
    const total = baseQuestions.length;
    const baseSeed = getUserKey(profile);
    const attemptSeed = `${baseSeed}|${Date.now()}|${Math.random()}`;
    const poolSeed = config.uniquePerUser ? attemptSeed : baseSeed;

    let pool = [];

    if (config.mode === 'mixed30') {
      const seen = config.avoidRepeat ? new Set(loadSeenIds(baseSeed)) : new Set();
      let candidates = baseQuestions.filter((q) => !seen.has(q.id));
      if (candidates.length < 30) candidates = baseQuestions.slice();
      pool = seededShuffle(candidates, poolSeed).slice(0, Math.min(30, candidates.length));
    } else if (config.mode === 'mixedN') {
      const take = Math.min(total, Number(config.mixedCount) || 30);
      pool = seededShuffle(baseQuestions, poolSeed).slice(0, take);
    } else if (config.mode === 'parts') {
      const selected = config.selectedParts.length ? config.selectedParts : [0];
      selected.forEach((pIdx) => {
        const start = pIdx * PART_SIZE;
        pool = pool.concat(baseQuestions.slice(start, start + PART_SIZE));
      });
      if (config.shuffle) pool = seededShuffle(pool, poolSeed);
    } else if (config.mode === 'custom') {
      const start = Math.max(0, Math.min(total - 1, (config.startQ || 1) - 1));
      const end = Math.max(start + 1, Math.min(total, config.endQ || 12));
      pool = baseQuestions.slice(start, end);
      if (config.shuffle) pool = seededShuffle(pool, poolSeed);
    } else {
      const count = Math.min(total, Number(config.count) || 30);
      pool = seededShuffle(baseQuestions, poolSeed).slice(0, count);
    }

    return pool.map((q, i) => shuffleQuestionOptions(q, `${poolSeed}|${q.id}|${i}`));
  }

  function showWarningBanner(message, isFail = false) {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;
    let bar = document.getElementById('quiz-proctor-banner');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'quiz-proctor-banner';
      stage.prepend(bar);
    }
    bar.classList.toggle('is-fail', Boolean(isFail));
    bar.textContent = message;
  }

  function updateBars() {
    const pText = document.getElementById('quiz-progress-text');
    const sText = document.getElementById('quiz-score-text');
    const pFill = document.getElementById('quiz-progress-fill');
    const ur = isUrdu();

    if (!session) {
      if (pText) pText.textContent = ur ? 'تیاری / رجسٹریشن' : 'Setup & Registration';
      if (sText) sText.textContent = ur ? `کل سوالات: ${baseQuestions.length}` : `Pool: ${baseQuestions.length} MCQs`;
      if (pFill) pFill.style.width = '0%';
      return;
    }

    const total = session.questions.length;
    const idx = Math.min(session.index + 1, total);
    const pct = session.finished ? 100 : Math.round((idx / Math.max(1, total)) * 100);
    const score = session.answers.filter((a) => a && a.isCorrect).length;
    const isExam = session.examMode === 'exam';
    const timerPart = session.secondsPerQuestion > 0 && !session.finished ? ` • ${remainingSeconds}s` : '';
    const warnPart = isExam
      ? (ur ? ` • وارننگز: ${session.warnings}/${MAX_WARNINGS}` : ` • Warns: ${session.warnings}/${MAX_WARNINGS}`)
      : (ur ? ' • پریکٹس' : ' • Practice');

    if (pText) {
      pText.textContent = session.finished
        ? (ur ? `کوشش #${session.attemptNo} مکمل` : `Attempt #${session.attemptNo} Completed`)
        : (ur ? `سوال ${idx} از ${total}${warnPart}${timerPart}` : `Q ${idx}/${total}${warnPart}${timerPart}`);
    }
    if (sText) {
      sText.textContent = ur ? `اسکور: ${score}/${total}` : `Score: ${score}/${total}`;
    }
    if (pFill) {
      pFill.style.width = `${pct}%`;
    }
  }

  function renderSetupScreen() {
    clearQuestionTimer();
    session = null;
    proctorGraceUntil = 0;
    updateBars();
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;
    const ur = isUrdu();
    const history = loadHistory();

    const partCheckboxes = ERA_PARTS.map(
      (p) => `
      <label style="display:flex; gap:6px; align-items:center; font-size:0.86rem; padding:6px 8px; border:1px solid rgba(15,45,62,0.18); border-radius:8px; cursor:pointer;">
        <input type="checkbox" class="quiz-part-cb" value="${p.id}" ${p.id === 0 ? 'checked' : ''} />
        <span><strong>${esc(p.range)}:</strong> ${esc(ur ? p.ur : p.en)}</span>
      </label>
    `
    ).join('');

    const historyRows = history.length
      ? history.slice(0, 12).map(
          (h) => `
          <tr>
            <td>#${esc(String(h.attemptNo || 1))} ${esc(h.name)} (${esc(h.userType)})</td>
            <td>${esc(h.rollOrOrg || '-')}</td>
            <td>${esc(h.scopeLabel)}</td>
            <td><strong>${esc(String(h.score))}/${esc(String(h.total))}</strong></td>
            <td>${esc(h.status)}</td>
            <td>${esc(h.verifyCode || '-')}</td>
          </tr>
        `
        ).join('')
      : `<tr><td colspan="6">${ur ? 'ابھی تک کوئی ریکارڈ محفوظ نہیں ہے۔' : 'No saved attempts yet.'}</td></tr>`;

    stage.innerHTML = `
      <div class="quiz-setup-box">
        <h3>${ur ? 'امتحان شروع کرنے سے پہلے تفصیل درج کریں' : 'Candidate Setup & Exam Mode'}</h3>
        <p style="font-size:0.9rem; color:var(--ink-700);">
          ${ur
            ? 'ایگزام موڈ میں ٹیب تبدیل کرنے پر 3 وارننگز ملیں گی؛ پریکٹس موڈ میں کوئی لاک نہیں۔ شارٹ کٹ: A–D / 1–4 جواب، Enter اگلا سوال۔'
            : 'Exam Mode enforces 3 tab-switch warnings before auto-fail; Practice Mode is unlocked. Shortcuts: A–D / 1–4 to answer, Enter for next.'}
        </p>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; margin:12px 0;">
          <div>
            <label style="display:block; font-size:0.82rem; font-weight:600;">${ur ? 'موڈ' : 'Session Mode'}</label>
            <select id="q-exam-mode" style="width:100%; padding:8px; border-radius:8px;">
              <option value="exam">${ur ? 'ایگزام موڈ (3 وارننگ لاک)' : 'Proctored Exam (3-Warning Lock)'}</option>
              <option value="practice">${ur ? 'پریکٹس موڈ (بغیر لاک)' : 'Practice Mode (Unlocked)'}</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:0.82rem; font-weight:600;">${ur ? 'فی سوال ٹائمر' : 'Per-Question Timer'}</label>
            <select id="q-timer-sec" style="width:100%; padding:8px; border-radius:8px;">
              <option value="0" selected>${ur ? 'بند (No Timer)' : 'Off (No Timer)'}</option>
              <option value="45">45s</option>
              <option value="60">60s</option>
              <option value="90">90s</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:0.82rem; font-weight:600;">${ur ? 'آپ کون ہیں؟' : 'User Type'}</label>
            <select id="q-user-type" style="width:100%; padding:8px; border-radius:8px;">
              <option value="student">${ur ? 'طالب علم (Student)' : 'Student'}</option>
              <option value="other">${ur ? 'استاد / محقق / عام صارف' : 'Teacher / Researcher / Public'}</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:0.82rem; font-weight:600;">${ur ? 'پورا نام *' : 'Full Name *'}</label>
            <input id="q-name" type="text" placeholder="${ur ? 'مثلاً عبد العالی' : 'e.g. Abdul Aali'}" required style="width:100%; padding:8px; border-radius:8px;" />
          </div>
        </div>

        <div id="q-student-fields" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; margin-bottom:12px;">
          <input id="q-uni" type="text" placeholder="${ur ? 'یونیورسٹی / ادارہ' : 'University / Institute'}" style="padding:8px; border-radius:8px;" />
          <input id="q-dept" type="text" placeholder="${ur ? 'شعبہ (Department)' : 'Department (e.g. CS)'}" style="padding:8px; border-radius:8px;" />
          <input id="q-section" type="text" placeholder="${ur ? 'کلاس / سیکشن' : 'Class / Section'}" style="padding:8px; border-radius:8px;" />
          <input id="q-roll" type="text" placeholder="${ur ? 'رول نمبر' : 'Roll Number'}" style="padding:8px; border-radius:8px;" />
        </div>

        <div id="q-other-fields" style="display:none; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:12px;">
          <input id="q-org" type="text" placeholder="${ur ? 'ادارہ / عہدہ' : 'Organization / Role'}" style="padding:8px; border-radius:8px;" />
          <input id="q-goal" type="text" placeholder="${ur ? 'مقصد (مثلاً تدریس یا مطالعہ)' : 'Purpose (Teaching / Self-Study)'}" style="padding:8px; border-radius:8px;" />
        </div>

        <h4 style="margin:12px 0 6px;">${ur ? 'سوالات کا انتخاب' : 'Select Exam Mode'}</h4>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px; align-items:center;">
          <button type="button" class="btn btn-gold btn-sm q-preset active" data-mode="mixed30">
            ${ur ? '60 میں سے 30 مکسڈ MCQs' : '30 Mixed (from 60)'}
          </button>
          <button type="button" class="btn btn-outline-dark btn-sm q-preset" data-mode="mixedN">
            ${ur ? 'مکسڈ پول سے منتخب تعداد' : 'Mixed Pool Count'}
          </button>
          <select id="q-mixed-count" style="padding:6px 8px; border-radius:8px;">
            <option value="12">12 MCQs</option>
            <option value="24">24 MCQs</option>
            <option value="30" selected>30 MCQs</option>
            <option value="36">36 MCQs</option>
            <option value="48">48 MCQs</option>
            <option value="60">60 MCQs</option>
          </select>
          <button type="button" class="btn btn-outline-dark btn-sm q-preset" data-mode="parts">
            ${ur ? 'منتخب حصے (Parts)' : 'Choose Parts'}
          </button>
          <button type="button" class="btn btn-outline-dark btn-sm q-preset" data-mode="custom">
            ${ur ? 'شروع تا آخر رینج' : 'Custom Range'}
          </button>
        </div>

        <div id="q-parts-box" style="display:none; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:8px; margin-bottom:10px;">
          ${partCheckboxes}
        </div>

        <div id="q-custom-box" style="display:none; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:10px;">
          <label>${ur ? 'سے:' : 'From:'} <input id="q-range-start" type="number" min="1" max="60" value="13" style="width:72px; padding:6px;" /></label>
          <label>${ur ? 'تک:' : 'To:'} <input id="q-range-end" type="number" min="1" max="60" value="24" style="width:72px; padding:6px;" /></label>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:14px; margin:10px 0 14px; font-size:0.88rem;">
          <label style="display:flex; gap:6px; align-items:center;">
            <input id="q-unique" type="checkbox" checked />
            <span>${ur ? 'ہر صارف / کوشش کے لیے نیا شفل شدہ سیٹ' : 'Unique shuffled set per user/attempt'}</span>
          </label>
          <label style="display:flex; gap:6px; align-items:center;">
            <input id="q-avoid-repeat" type="checkbox" checked />
            <span>${ur ? 'پچھلے سوالات دہرانے سے بچیں' : 'Avoid previously seen questions (30-Mixed)'}</span>
          </label>
          <label style="display:flex; gap:6px; align-items:center;">
            <input id="q-shuffle" type="checkbox" checked />
            <span>${ur ? 'حصے/رینج کے سوالات شفل کریں' : 'Shuffle Parts/Range order'}</span>
          </label>
        </div>

        <button type="button" class="btn btn-gold" id="btn-start-pro-quiz">
          ${ur ? 'ٹیسٹ شروع کریں' : 'Start Quiz'}
        </button>

        <h4 style="margin:20px 0 8px;">${ur ? 'محفوظ شدہ نتائج (Attempt History)' : 'Saved Attempt History'}</h4>
        <div style="overflow-x:auto;">
          <table class="handout-table" style="width:100%; font-size:0.84rem;">
            <thead>
              <tr>
                <th>${ur ? 'کوشش و نام' : 'Attempt / Candidate'}</th>
                <th>${ur ? 'رول / ادارہ' : 'Roll / Org'}</th>
                <th>${ur ? 'حصہ' : 'Scope'}</th>
                <th>${ur ? 'اسکور' : 'Score'}</th>
                <th>${ur ? 'حیثیت' : 'Status'}</th>
                <th>${ur ? 'کوڈ' : 'Verify ID'}</th>
              </tr>
            </thead>
            <tbody>${historyRows}</tbody>
          </table>
        </div>
      </div>
    `;

    let selectedMode = 'mixed30';
    const userTypeEl = document.getElementById('q-user-type');
    const studentFields = document.getElementById('q-student-fields');
    const otherFields = document.getElementById('q-other-fields');
    const partsBox = document.getElementById('q-parts-box');
    const customBox = document.getElementById('q-custom-box');

    userTypeEl.addEventListener('change', () => {
      const isStudent = userTypeEl.value === 'student';
      studentFields.style.display = isStudent ? 'grid' : 'none';
      otherFields.style.display = isStudent ? 'none' : 'grid';
    });

    stage.querySelectorAll('.q-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        stage.querySelectorAll('.q-preset').forEach((b) => {
          b.classList.remove('active', 'btn-gold');
          b.classList.add('btn-outline-dark');
        });
        btn.classList.remove('btn-outline-dark');
        btn.classList.add('active', 'btn-gold');

        selectedMode = btn.dataset.mode;
        partsBox.style.display = selectedMode === 'parts' ? 'grid' : 'none';
        customBox.style.display = selectedMode === 'custom' ? 'flex' : 'none';
      });
    });

    const historyActions = document.createElement('div');
    historyActions.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;';
    historyActions.innerHTML = `
      <button type="button" class="btn btn-outline-dark btn-sm" id="btn-export-csv">${ur ? 'CSV ڈاؤن لوڈ کریں' : 'Export CSV'}</button>
      <button type="button" class="btn btn-outline-dark btn-sm" id="btn-export-json">${ur ? 'JSON ڈاؤن لوڈ کریں' : 'Export JSON'}</button>
      <button type="button" class="btn btn-outline-dark btn-sm" id="btn-clear-history">${ur ? 'ہسٹری صاف کریں' : 'Clear History'}</button>
    `;
    stage.querySelector('.quiz-setup-box').appendChild(historyActions);
    document.getElementById('btn-export-csv').addEventListener('click', exportHistoryCSV);
    document.getElementById('btn-export-json').addEventListener('click', exportHistoryJSON);
    document.getElementById('btn-clear-history').addEventListener('click', () => {
      localStorage.removeItem(HISTORY_KEY);
      renderSetupScreen();
    });

    document.getElementById('btn-start-pro-quiz').addEventListener('click', () => {
      const nameInput = document.getElementById('q-name');
      const name = nameInput ? nameInput.value.trim() : '';
      if (!name) {
        if (nameInput) {
          nameInput.classList.add('quiz-input-error');
          nameInput.focus();
          nameInput.addEventListener('input', () => nameInput.classList.remove('quiz-input-error'), { once: true });
        }
        showWarningBanner(
          ur ? 'امتحان شروع کرنے سے پہلے اپنا پورا نام درج کریں۔' : 'Please enter your full name before starting the quiz.',
          false
        );
        return;
      }

      const userType = userTypeEl.value;
      const profile = userType === 'student'
        ? {
            userType: 'Student',
            name,
            uni: document.getElementById('q-uni').value.trim(),
            dept: document.getElementById('q-dept').value.trim(),
            section: document.getElementById('q-section').value.trim(),
            rollOrOrg: document.getElementById('q-roll').value.trim()
          }
        : {
            userType: 'Public / Educator',
            name,
            uni: '',
            dept: '',
            section: '',
            rollOrOrg: `${document.getElementById('q-org').value.trim()} ${document.getElementById('q-goal').value.trim()}`.trim()
          };

      const examMode = document.getElementById('q-exam-mode').value;
      const secondsPerQuestion = Number(document.getElementById('q-timer-sec').value) || 0;
      const mixedCount = Number(document.getElementById('q-mixed-count').value) || 30;
      const selectedParts = Array.from(stage.querySelectorAll('.quiz-part-cb:checked')).map((c) => Number(c.value));
      const startQ = Number(document.getElementById('q-range-start').value) || 1;
      const endQ = Number(document.getElementById('q-range-end').value) || 12;

      const config = {
        mode: selectedMode,
        mixedCount,
        selectedParts,
        startQ,
        endQ,
        uniquePerUser: document.getElementById('q-unique').checked,
        avoidRepeat: document.getElementById('q-avoid-repeat').checked,
        shuffle: document.getElementById('q-shuffle').checked
      };

      const questions = buildQuestionPool(config, profile);
      if (!questions.length) return;

      markSeenIds(getUserKey(profile), questions.map((q) => q.id));

      const scopeLabel = selectedMode === 'mixed30'
        ? '30 Mixed (from 60)'
        : selectedMode === 'mixedN'
          ? `${questions.length} Mixed (from 60)`
          : selectedMode === 'parts'
            ? `Parts [${selectedParts.map((i) => ERA_PARTS[i].range).join(', ')}]`
            : `Range ${startQ}–${endQ}`;

      const attemptNo = getNextAttemptNumber(profile);
      proctorGraceUntil = Date.now() + 1500;

      session = {
        profile,
        examMode,
        secondsPerQuestion,
        attemptNo,
        scopeLabel,
        questions,
        answers: new Array(questions.length).fill(null),
        index: 0,
        warnings: 0,
        lastWarningAt: 0,
        finished: false,
        failedBySecurity: false,
        recorded: false,
        verifyCode: '',
        startedAt: new Date().toLocaleString()
      };

      renderQuestion();
    });
  }

  function finishSession(failedBySecurity = false) {
    if (!session || session.finished) return;
    clearQuestionTimer();
    session.finished = true;
    session.failedBySecurity = failedBySecurity;

    const score = session.answers.filter((a) => a && a.isCorrect).length;
    const total = session.questions.length;
    const status = failedBySecurity ? 'AUTO-FAILED' : (session.examMode === 'practice' ? 'PRACTICE' : 'COMPLETED');

    if (!session.recorded) {
      session.recorded = true;
      const attemptCodeBase = `${getUserKey(session.profile)}|#${session.attemptNo}|${session.startedAt}`;
      session.verifyCode = makeVerificationCode({ attemptCodeBase, score, total, warnings: session.warnings, status });

      saveAttempt({
        userKey: getUserKey(session.profile),
        attemptNo: session.attemptNo,
        verifyCode: session.verifyCode,
        examMode: session.examMode,
        name: session.profile.name,
        userType: session.profile.userType,
        rollOrOrg: session.profile.rollOrOrg,
        scopeLabel: session.scopeLabel,
        score,
        total,
        warnings: session.warnings,
        status,
        date: session.startedAt
      });
    }

    updateBars();
    renderSummary();
  }

  function triggerSecurityViolation() {
    if (!session || session.finished || session.examMode !== 'exam') return;
    const now = Date.now();
    if (now < proctorGraceUntil) return;
    if (now - session.lastWarningAt < 2500) return;

    session.lastWarningAt = now;
    session.warnings += 1;
    const ur = isUrdu();

    if (session.warnings > MAX_WARNINGS) {
      finishSession(true);
      showWarningBanner(
        ur
          ? '3 وارننگز پوری ہو چکیں! سیکیورٹی خلاف ورزی پر آپ کا ٹیسٹ فیل کر دیا گیا ہے۔'
          : '3 warnings exceeded! Auto-failed due to repeated screen switching.',
        true
      );
      return;
    }

    showWarningBanner(
      ur
        ? `سیکیورٹی وارننگ ${session.warnings}/${MAX_WARNINGS}: اسکرین یا ٹیب تبدیل نہ کریں، ورنہ ٹیسٹ فیل ہو جائے گا۔`
        : `Security Warning ${session.warnings}/${MAX_WARNINGS}: Do not switch tabs or leave the exam window.`,
      false
    );
    updateBars();
  }

  function computeWeakAreas() {
    const stats = ERA_PARTS.map((p) => ({ part: p, total: 0, wrong: 0 }));
    session.questions.forEach((q, i) => {
      const pIdx = getPartIndexForQuestion(q);
      stats[pIdx].total += 1;
      const ans = session.answers[i];
      if (!ans || !ans.isCorrect) stats[pIdx].wrong += 1;
    });
    return stats.filter((s) => s.total > 0);
  }

  function startWrongRetest() {
    if (!session) return;
    const wrongQuestions = session.questions.filter((_, i) => !session.answers[i] || !session.answers[i].isCorrect);
    if (!wrongQuestions.length) return;

    const attemptNo = getNextAttemptNumber(session.profile);
    proctorGraceUntil = Date.now() + 1500;
    session = {
      ...session,
      attemptNo,
      scopeLabel: `Wrong-MCQs Re-Test (${wrongQuestions.length})`,
      questions: wrongQuestions,
      answers: new Array(wrongQuestions.length).fill(null),
      index: 0,
      warnings: 0,
      lastWarningAt: 0,
      finished: false,
      failedBySecurity: false,
      recorded: false,
      verifyCode: '',
      startedAt: new Date().toLocaleString()
    };
    renderQuestion();
  }

  function buildPrintablePaperHTML() {
    const ur = isUrdu();
    const p = session.profile;
    const score = session.answers.filter((a) => a && a.isCorrect).length;
    const total = session.questions.length;

    const rows = session.questions.map((q, i) => {
      const ans = session.answers[i];
      const qText = ur && q.urduQuestion ? q.urduQuestion : q.question;
      const opts = ur && q.urduOptions ? q.urduOptions : q.options;
      const exp = ur && q.urduExplanation ? q.urduExplanation : q.explanation;
      const chosenText = ans ? opts[ans.chosenIdx] : (ur ? 'جواب نہیں دیا گیا' : 'Unanswered');
      const correctText = opts[q.correctIndex];
      const state = ans ? (ans.isCorrect ? (ur ? 'درست' : 'CORRECT') : (ur ? 'غلط' : 'WRONG')) : (ur ? 'چھوڑ دیا' : 'SKIPPED');

      return `
        <div style="border:1px solid #bbb; border-radius:6px; padding:10px; margin-bottom:10px; page-break-inside:avoid;">
          <p style="margin:0 0 4px;"><strong>Q${i + 1}.</strong> ${esc(qText)} <span style="float:inline-end;"><strong>[${esc(state)}]</strong></span></p>
          <p style="margin:2px 0; font-size:0.92rem;"><strong>${ur ? 'آپ کا جواب:' : 'Your Answer:'}</strong> ${esc(chosenText)}</p>
          <p style="margin:2px 0; font-size:0.92rem;"><strong>${ur ? 'درست جواب:' : 'Correct Answer:'}</strong> ${esc(correctText)}</p>
          <p style="margin:2px 0; font-size:0.86rem; color:#444;">${esc(exp)} <em>(${esc(q.reference)})</em></p>
        </div>
      `;
    }).join('');

    return `
      <div class="handout-header">
        <h1>${ur ? 'سیرت ایکسپلورر — مکمل MCQs پرچہ و نتیجہ' : 'Seerah Explorer — Official MCQ Exam Paper & Report'}</h1>
        <p>
          <strong>${ur ? 'کوشش:' : 'Attempt:'}</strong> #${session.attemptNo} |
          <strong>${ur ? 'تصدیقی کوڈ:' : 'Verify ID:'}</strong> ${esc(session.verifyCode)} |
          <strong>${ur ? 'نام:' : 'Name:'}</strong> ${esc(p.name)} (${esc(p.userType)}) |
          <strong>${ur ? 'رول / ادارہ:' : 'Roll / Org:'}</strong> ${esc(p.rollOrOrg || '-')}
        </p>
        <p>
          <strong>${ur ? 'حصہ:' : 'Scope:'}</strong> ${esc(session.scopeLabel)} |
          <strong>${ur ? 'اسکور:' : 'Score:'}</strong> ${score}/${total} |
          <strong>${ur ? 'حیثیت:' : 'Status:'}</strong> ${session.failedBySecurity ? 'AUTO-FAILED (Security)' : (session.examMode === 'practice' ? 'PRACTICE' : 'COMPLETED')} |
          <strong>${ur ? 'وارننگز:' : 'Warnings:'}</strong> ${session.warnings}/${MAX_WARNINGS}
        </p>
      </div>
      ${rows}
    `;
  }

  function printExamPDF() {
    let sheet = document.getElementById('print-handout-sheet');
    if (!sheet) {
      sheet = document.createElement('section');
      sheet.id = 'print-handout-sheet';
      document.body.appendChild(sheet);
    }
    sheet.dir = isUrdu() ? 'rtl' : 'ltr';
    sheet.innerHTML = buildPrintablePaperHTML();
    document.body.classList.add('printing-handout');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-handout'), 1000);
  }

  function renderSummary() {
    clearQuestionTimer();
    const stage = document.getElementById('quiz-stage');
    if (!stage || !session) return;
    const ur = isUrdu();
    const score = session.answers.filter((a) => a && a.isCorrect).length;
    const total = session.questions.length;

    const wrongItems = session.questions
      .map((q, i) => ({ q, ans: session.answers[i], i }))
      .filter(({ ans }) => !ans || !ans.isCorrect);

    const weakAreas = computeWeakAreas();
    const weakHTML = weakAreas.length
      ? `<ul class="missed-list">${weakAreas.map((w) => `<li><strong>${esc(ur ? w.part.ur : w.part.en)}:</strong> ${w.total - w.wrong}/${w.total} ${ur ? 'درست' : 'correct'} (${w.wrong} ${ur ? 'غلط' : 'wrong'})</li>`).join('')}</ul>`
      : '';

    const wrongHTML = wrongItems.length
      ? `<ul class="missed-list">${wrongItems.map(({ q, ans, i }) => {
          const qText = ur && q.urduQuestion ? q.urduQuestion : q.question;
          const opts = ur && q.urduOptions ? q.urduOptions : q.options;
          return `<li><strong>Q${i + 1}:</strong> ${esc(qText)}<br/>${ur ? 'درست:' : 'Correct:'} <strong>${esc(opts[q.correctIndex])}</strong> (${ur ? 'آپ کا:' : 'Yours:'} ${esc(ans ? opts[ans.chosenIdx] : '-')})</li>`;
        }).join('')}</ul>`
      : `<p style="color:var(--success-text); font-weight:600;">${ur ? 'کوئی سوال غلط نہیں ہوا!' : 'Zero wrong answers!'}</p>`;

    stage.innerHTML = `
      <div class="quiz-summary-box">
        <span class="age-pill">${session.failedBySecurity ? (ur ? 'سیکیورٹی فیل' : 'AUTO-FAILED') : (ur ? `کوشش #${session.attemptNo}` : `Attempt #${session.attemptNo}`)}</span>
        <p class="quiz-score-big">${score} / ${total}</p>
        <p style="font-size:0.9rem;">${esc(session.profile.name)} • ${esc(session.scopeLabel)} • <strong>${esc(session.verifyCode)}</strong></p>
        <h4 style="margin:14px 0 6px;">${ur ? 'حصہ وار کارکردگی' : 'Topic / Part Breakdown'}</h4>
        ${weakHTML}
        <h4 style="margin:14px 0 6px;">${ur ? 'غلط / رہ جانے والے سوالات' : 'Wrong / Unanswered Review'}</h4>
        ${wrongHTML}
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:14px;">
          ${wrongItems.length ? `<button type="button" class="btn btn-gold" id="btn-retry-wrong">${ur ? `صرف غلط (${wrongItems.length}) دوبارہ کریں` : `Retry Wrong MCQs (${wrongItems.length})`}</button>` : ''}
          <button type="button" class="btn btn-gold" id="btn-print-exam-pdf">${ur ? 'مکمل پیپر PDF / پرنٹ کریں' : 'Download / Print Full Paper PDF'}</button>
          <button type="button" class="btn btn-outline-dark" id="btn-back-setup">${ur ? 'نیا ٹیسٹ / ہوم' : 'New Attempt / History'}</button>
        </div>
      </div>
    `;

    document.getElementById('btn-retry-wrong')?.addEventListener('click', startWrongRetest);
    document.getElementById('btn-print-exam-pdf').addEventListener('click', printExamPDF);
    document.getElementById('btn-back-setup').addEventListener('click', renderSetupScreen);
  }

  function renderQuestion() {
    clearQuestionTimer();
    if (!session) return renderSetupScreen();
    if (session.finished) return renderSummary();

    const stage = document.getElementById('quiz-stage');
    const ur = isUrdu();
    const q = session.questions[session.index];
    const existing = session.answers[session.index];
    const qText = ur && q.urduQuestion ? q.urduQuestion : q.question;
    const opts = ur && q.urduOptions ? q.urduOptions : q.options;
    const exp = ur && q.urduExplanation ? q.urduExplanation : q.explanation;
    const letters = ur ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

    remainingSeconds = session.secondsPerQuestion || 0;
    updateBars();

    stage.innerHTML = `
      <h3 class="quiz-question">${esc(qText)}</h3>
      <div class="quiz-options">
        ${opts.map((o, idx) => `<button type="button" class="quiz-option-btn" data-idx="${idx}"><strong>${letters[idx]}.</strong> ${esc(o)}</button>`).join('')}
      </div>
      <div id="q-fb"></div>
      <div class="quiz-actions-row">
        <button type="button" class="btn btn-outline-dark btn-sm" id="btn-q-submit-early">${ur ? 'ٹیسٹ جمع کروائیں' : 'Submit Early'}</button>
        <button type="button" class="btn btn-gold btn-sm" id="btn-q-next" ${existing ? '' : 'disabled'}>
          ${session.index === session.questions.length - 1 ? (ur ? 'نتیجہ دیکھیں' : 'Finish & View Paper') : (ur ? 'اگلا سوال →' : 'Next Question →')}
        </button>
      </div>
    `;

    const btns = Array.from(stage.querySelectorAll('.quiz-option-btn'));
    const fb = document.getElementById('q-fb');
    const nextBtn = document.getElementById('btn-q-next');

    function showFeedback(chosenIdx) {
      clearQuestionTimer();
      const ok = chosenIdx === q.correctIndex;
      btns.forEach((b, i) => {
        b.disabled = true;
        if (i === q.correctIndex) b.classList.add('correct');
        else if (i === chosenIdx && !ok) b.classList.add('incorrect');
      });
      fb.innerHTML = `<div class="quiz-feedback ${ok ? 'correct' : 'incorrect'}"><strong>${ok ? (ur ? 'درست!' : 'Correct!') : (ur ? 'غلط!' : 'Wrong!')}</strong> ${esc(exp)}</div>`;
      nextBtn.disabled = false;
    }

    if (existing) {
      showFeedback(existing.chosenIdx);
    } else if (session.secondsPerQuestion > 0) {
      questionTimerId = setInterval(() => {
        if (!session || session.finished || session.answers[session.index]) {
          clearQuestionTimer();
          return;
        }
        remainingSeconds -= 1;
        updateBars();
        if (remainingSeconds <= 0) {
          clearQuestionTimer();
          session.answers[session.index] = { chosenIdx: -1, isCorrect: false, timedOut: true };
          btns.forEach((b, i) => {
            b.disabled = true;
            if (i === q.correctIndex) b.classList.add('correct');
          });
          fb.innerHTML = `<div class="quiz-feedback incorrect"><strong>${ur ? 'وقت ختم!' : 'Time Up!'}</strong> ${esc(exp)}</div>`;
          nextBtn.disabled = false;
        }
      }, 1000);
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (session.answers[session.index]) return;
        const chosenIdx = Number(btn.dataset.idx);
        session.answers[session.index] = { chosenIdx, isCorrect: chosenIdx === q.correctIndex };
        showFeedback(chosenIdx);
        updateBars();
      });
    });

    nextBtn.addEventListener('click', () => {
      if (session.index < session.questions.length - 1) {
        session.index += 1;
        renderQuestion();
      } else {
        finishSession(false);
      }
    });

    document.getElementById('btn-q-submit-early').addEventListener('click', () => finishSession(false));
  }

  function bindProctorAndKeys() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && session && !session.finished) {
        triggerSecurityViolation();
      } else if (!document.hidden && session && !session.finished) {
        proctorGraceUntil = Date.now() + 1200;
      }
    });

    window.addEventListener('blur', () => {
      if (session && !session.finished && document.hidden) {
        triggerSecurityViolation();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!session || session.finished) return;
      const stage = document.getElementById('quiz-stage');
      if (!stage) return;

      const key = e.key.toLowerCase();
      const map = { a: 0, '1': 0, b: 1, '2': 1, c: 2, '3': 2, d: 3, '4': 3 };
      if (Object.prototype.hasOwnProperty.call(map, key) && !session.answers[session.index]) {
        const btn = stage.querySelector(`.quiz-option-btn[data-idx="${map[key]}"]`);
        if (btn && !btn.disabled) btn.click();
      } else if (e.key === 'Enter') {
        const nextBtn = document.getElementById('btn-q-next');
        if (nextBtn && !nextBtn.disabled) nextBtn.click();
      }
    });
  }

  async function initQuiz() {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;

    bindProctorAndKeys();

    const shuffleBtn = document.getElementById('btn-shuffle-quiz');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        if (!session || session.finished) renderSetupScreen();
        else showWarningBanner(isUrdu() ? 'جاری امتحان میں شفل بند ہے۔' : 'Shuffle is locked during an active exam.', false);
      });
    }

    document.addEventListener('seerah:langchange', () => {
      if (!session) renderSetupScreen();
      else if (session.finished) renderSummary();
      else renderQuestion();
    });

    try {
      const data = await window.SeerahApp.loadJSON('data/questions.json');
      baseQuestions = Array.isArray(data) ? data : [];
      renderSetupScreen();
    } catch (err) {
      stage.innerHTML = `<p>Unable to load quiz questions. (${esc(err.message)})</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', initQuiz);
})();