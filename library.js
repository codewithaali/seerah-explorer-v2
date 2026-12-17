/* ==========================================================================
   Seerah Explorer — Research Library & Citation Search (js/library.js)
   Renders and filters verified sources from data/references.json.
   ========================================================================== */

(function () {
  'use strict';

  let allReferences = [];

  function renderReferences(query = '') {
    const listEl = document.getElementById('library-list');
    const countEl = document.getElementById('library-count');
    if (!listEl) return;

    const { escapeHTML } = window.SeerahApp;
    const trimmed = query.trim().toLowerCase();

    const filtered = !trimmed
      ? allReferences
      : allReferences.filter((ref) => {
          const haystack = [
            ref.category,
            ref.title,
            ref.author,
            ref.publisherEdition,
            ref.scopeCovered,
            ref.verificationNote
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(trimmed);
        });

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${allReferences.length} verified sources`;
    }

    if (!filtered.length) {
      listEl.innerHTML = '<p>No matching sources found for your search query.</p>';
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (ref) => `
        <article class="ref-card">
          <span class="ref-category">${escapeHTML(ref.category)}</span>
          <h3 class="ref-title">${escapeHTML(ref.title)}</h3>
          <p class="ref-meta"><strong>Author:</strong> ${escapeHTML(ref.author)}<br /><strong>Edition/Ref:</strong> ${escapeHTML(ref.publisherEdition)}</p>
          <p class="ref-scope">${escapeHTML(ref.scopeCovered)}</p>
          <p class="ref-verify"><strong>Verification Note:</strong> ${escapeHTML(ref.verificationNote)}</p>
        </article>
      `
      )
      .join('');
  }

  async function initLibrary() {
    const listEl = document.getElementById('library-list');
    const searchInput = document.getElementById('library-search');
    if (!listEl) return;

    const { escapeHTML, loadJSON } = window.SeerahApp;

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        renderReferences(e.target.value);
      });
    }

    try {
      const data = await loadJSON('data/references.json');
      allReferences = Array.isArray(data) ? data : [];
      renderReferences(searchInput ? searchInput.value : '');
    } catch (err) {
      listEl.innerHTML = `<p>Unable to load research library. (${escapeHTML(err.message)})</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', initLibrary);
})();