/* ==========================================================================
   Seerah Explorer — Interactive Timeline Engine (js/timeline.js)
   Renders chronological events from data/events.json with filters & modal view.
   ========================================================================== */

(function () {
  'use strict';

  let allEvents = [];
  let activeFilter = 'all';

  function getFilteredEvents() {
    if (activeFilter === 'all') return allEvents;
    if (activeFilter === 'disputed') {
      return allEvents.filter((ev) => Boolean(ev.disputed));
    }
    return allEvents.filter((ev) => ev.phase === activeFilter);
  }

  function renderTimeline() {
    const container = document.getElementById('timeline-container');
    if (!container) return;

    const { escapeHTML, openModal } = window.SeerahApp;
    const filtered = getFilteredEvents();

    if (!filtered.length) {
      container.innerHTML = '<p>No timeline milestones match this filter.</p>';
      return;
    }

    container.innerHTML = filtered
      .map((ev) => {
        const disputeBadge = ev.disputed
          ? `<span class="dispute-badge">Scholarly Note / Variant Report</span>`
          : '';

        const disputeBox = ev.disputed && ev.disputeNote
          ? `<div class="dispute-box"><strong>Scholarly Verification Note:</strong> ${escapeHTML(ev.disputeNote)}</div>`
          : '';

        return `
          <article class="timeline-item" data-event-id="${escapeHTML(ev.id)}">
            <div class="timeline-top-meta">
              <span class="age-pill">${escapeHTML(ev.ageLabel)}</span>
              <span class="date-pill">${escapeHTML(ev.approxDate)}</span>
              <span class="date-pill">${escapeHTML(ev.location)}</span>
              ${disputeBadge}
            </div>
            <h3 class="timeline-title">${escapeHTML(ev.title)}</h3>
            <p class="timeline-arabic" lang="ar" dir="rtl">${escapeHTML(ev.arabicTitle)}</p>
            <p class="timeline-summary">${escapeHTML(ev.summary)}</p>
            ${disputeBox}
            <div class="timeline-footer">
              <span><strong>Source:</strong> ${escapeHTML(ev.reference)}</span>
              <button type="button" class="btn btn-outline-dark btn-sm btn-read-more" data-id="${escapeHTML(ev.id)}">
                Full Historical Note
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('.btn-read-more').forEach((btn) => {
      btn.addEventListener('click', () => {
        const eventObj = allEvents.find((item) => item.id === btn.dataset.id);
        if (!eventObj) return;

        const extraNote = eventObj.disputed && eventObj.disputeNote
          ? `<div class="dispute-box"><strong>Scholarly Verification Note:</strong> ${escapeHTML(eventObj.disputeNote)}</div>`
          : '';

        const modalHTML = `
          <div class="timeline-top-meta" style="margin-bottom:12px;">
            <span class="age-pill">${escapeHTML(eventObj.ageLabel)}</span>
            <span class="date-pill">${escapeHTML(eventObj.approxDate)}</span>
            <span class="date-pill">${escapeHTML(eventObj.location)}</span>
          </div>
          <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(eventObj.arabicTitle)}</p>
          <p style="margin-top:0;"><strong>Summary:</strong> ${escapeHTML(eventObj.summary)}</p>
          <p><strong>Detailed Account:</strong> ${escapeHTML(eventObj.details)}</p>
          ${extraNote}
          <p class="person-footer"><strong>Reference:</strong> ${escapeHTML(eventObj.reference)}</p>
        `;

        openModal(eventObj.title, modalHTML);
      });
    });
  }

  function initFilterButtons() {
    const buttons = Array.from(document.querySelectorAll('.filter-btn'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter || 'all';
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderTimeline();
      });
    });
  }

  async function initTimeline() {
    const container = document.getElementById('timeline-container');
    if (!container) return;

    const { escapeHTML, loadJSON } = window.SeerahApp;
    initFilterButtons();

    try {
      const data = await loadJSON('data/events.json');
      allEvents = Array.isArray(data) ? data.sort((a, b) => a.order - b.order) : [];
      renderTimeline();
    } catch (err) {
      container.innerHTML = `<p>Unable to load timeline events. (${escapeHTML(err.message)})</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', initTimeline);
})();