/* ==========================================================================
   Seerah Explorer — Interactive Timeline Engine (js/timeline.js)
   Renders chronological events from data/events.json with filters, modal view,
   and live English/Urdu switching.
   ========================================================================== */

(function () {
  'use strict';

  let allEvents = [];
  let activeFilter = 'all';

  const FILTER_LABELS = {
    en: {
      all: 'All Events',
      'pre-birth': 'Pre-Birth',
      infancy: 'Infancy',
      childhood: 'Childhood',
      guardianship: 'Guardianship',
      youth: 'Youth',
      disputed: 'Scholarly Notes'
    },
    ur: {
      all: 'تمام واقعات',
      'pre-birth': 'ولادت سے قبل',
      infancy: 'رضاعت و پیدائش',
      childhood: 'بچپن',
      guardianship: 'کفالت',
      youth: 'نوجوانی',
      disputed: 'علمی تنبیہات'
    }
  };

  function isUrdu() {
    return Boolean(window.SeerahApp && window.SeerahApp.isUrdu && window.SeerahApp.isUrdu());
  }

  function updateFilterLabels() {
    const ur = isUrdu();
    const map = FILTER_LABELS[ur ? 'ur' : 'en'];
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const key = btn.dataset.filter || 'all';
      if (map[key]) btn.textContent = map[key];
    });
  }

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
    const ur = isUrdu();
    const filtered = getFilteredEvents();

    updateFilterLabels();

    if (!filtered.length) {
      container.innerHTML = ur
        ? '<p>اس فلٹر کے تحت کوئی واقعہ موجود نہیں ہے۔</p>'
        : '<p>No timeline milestones match this filter.</p>';
      return;
    }

    container.innerHTML = filtered
      .map((ev) => {
        const ageLabel = ur && ev.urduAgeLabel ? ev.urduAgeLabel : ev.ageLabel;
        const location = ur && ev.urduLocation ? ev.urduLocation : ev.location;
        const title = ur && ev.urduTitle ? ev.urduTitle : ev.title;
        const summary = ur && ev.urduSummary ? ev.urduSummary : ev.summary;
        const disputeNote = ur && ev.urduDisputeNote ? ev.urduDisputeNote : ev.disputeNote;

        const disputeBadge = ev.disputed
          ? `<span class="dispute-badge">${ur ? 'علمی تنبیہ / مختلف قول' : 'Scholarly Note / Variant Report'}</span>`
          : '';

        const disputeBox = ev.disputed && disputeNote
          ? `<div class="dispute-box"><strong>${ur ? 'علمی تحقیق:' : 'Scholarly Verification Note:'}</strong> ${escapeHTML(disputeNote)}</div>`
          : '';

        return `
          <article class="timeline-item" data-event-id="${escapeHTML(ev.id)}">
            <div class="timeline-top-meta">
              <span class="age-pill">${escapeHTML(ageLabel)}</span>
              <span class="date-pill">${escapeHTML(ev.approxDate)}</span>
              <span class="date-pill">${escapeHTML(location)}</span>
              ${disputeBadge}
            </div>
            <h3 class="timeline-title">${escapeHTML(title)}</h3>
            <p class="timeline-arabic" lang="ar" dir="rtl">${escapeHTML(ev.arabicTitle)}</p>
            <p class="timeline-summary">${escapeHTML(summary)}</p>
            ${disputeBox}
            <div class="timeline-footer">
              <span><strong>${ur ? 'ماخذ:' : 'Source:'}</strong> ${escapeHTML(ev.reference)}</span>
              <button type="button" class="btn btn-outline-dark btn-sm btn-read-more" data-id="${escapeHTML(ev.id)}">
                ${ur ? 'مکمل تاریخی تفصیل' : 'Full Historical Note'}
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

        const ageLabel = ur && eventObj.urduAgeLabel ? eventObj.urduAgeLabel : eventObj.ageLabel;
        const location = ur && eventObj.urduLocation ? eventObj.urduLocation : eventObj.location;
        const title = ur && eventObj.urduTitle ? eventObj.urduTitle : eventObj.title;
        const summary = ur && eventObj.urduSummary ? eventObj.urduSummary : eventObj.summary;
        const details = ur && eventObj.urduDetails ? eventObj.urduDetails : eventObj.details;
        const disputeNote = ur && eventObj.urduDisputeNote ? eventObj.urduDisputeNote : eventObj.disputeNote;

        const extraNote = eventObj.disputed && disputeNote
          ? `<div class="dispute-box"><strong>${ur ? 'علمی تحقیق:' : 'Scholarly Verification Note:'}</strong> ${escapeHTML(disputeNote)}</div>`
          : '';

        const modalHTML = `
          <div class="timeline-top-meta" style="margin-bottom:12px;">
            <span class="age-pill">${escapeHTML(ageLabel)}</span>
            <span class="date-pill">${escapeHTML(eventObj.approxDate)}</span>
            <span class="date-pill">${escapeHTML(location)}</span>
          </div>
          <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(eventObj.arabicTitle)}</p>
          <p style="margin-top:0;"><strong>${ur ? 'خلاصہ:' : 'Summary:'}</strong> ${escapeHTML(summary)}</p>
          <p><strong>${ur ? 'تفصیلی واقعہ:' : 'Detailed Account:'}</strong> ${escapeHTML(details)}</p>
          ${extraNote}
          <p class="person-footer"><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(eventObj.reference)}</p>
        `;

        openModal(title, modalHTML);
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
    document.addEventListener('seerah:langchange', renderTimeline);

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