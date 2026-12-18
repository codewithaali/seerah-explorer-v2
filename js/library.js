/* ==========================================================================
   Seerah Explorer — Research Library & Citation Search (js/library.js)
   Renders and filters verified sources from data/references.json with live
   English/Urdu switching.
   ========================================================================== */

(function () {
  'use strict';

  let allReferences = [];

  function isUrdu() {
    return Boolean(window.SeerahApp && window.SeerahApp.isUrdu && window.SeerahApp.isUrdu());
  }

  function renderReferences(query = '') {
    const listEl = document.getElementById('library-list');
    const countEl = document.getElementById('library-count');
    const searchInput = document.getElementById('library-search');
    if (!listEl) return;

    const { escapeHTML } = window.SeerahApp;
    const ur = isUrdu();
    const trimmed = query.trim().toLowerCase();

    if (searchInput) {
      searchInput.placeholder = ur
        ? 'ماخذ، مصنف یا صفحہ تلاش کریں...'
        : 'Search sources, author, or page...';
    }

    const filtered = !trimmed
      ? allReferences
      : allReferences.filter((ref) => {
          const haystack = [
            ref.category,
            ref.urduCategory,
            ref.title,
            ref.urduTitle,
            ref.author,
            ref.urduAuthor,
            ref.publisherEdition,
            ref.urduPublisherEdition,
            ref.scopeCovered,
            ref.urduScopeCovered,
            ref.verificationNote,
            ref.urduVerificationNote
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(trimmed);
        });

    if (countEl) {
      countEl.textContent = ur
        ? `کل ${allReferences.length} مستند مراجع میں سے ${filtered.length} دکھائے جا رہے ہیں`
        : `Showing ${filtered.length} of ${allReferences.length} verified sources`;
    }

    if (!filtered.length) {
      listEl.innerHTML = ur
        ? '<p>آپ کی تلاش کے مطابق کوئی ماخذ نہیں ملا۔</p>'
        : '<p>No matching sources found for your search query.</p>';
      return;
    }

    listEl.innerHTML = filtered
      .map((ref) => {
        const category = ur && ref.urduCategory ? ref.urduCategory : ref.category;
        const title = ur && ref.urduTitle ? ref.urduTitle : ref.title;
        const author = ur && ref.urduAuthor ? ref.urduAuthor : ref.author;
        const edition = ur && ref.urduPublisherEdition ? ref.urduPublisherEdition : ref.publisherEdition;
        const scope = ur && ref.urduScopeCovered ? ref.urduScopeCovered : ref.scopeCovered;
        const note = ur && ref.urduVerificationNote ? ref.urduVerificationNote : ref.verificationNote;

        return `
          <article class="ref-card">
            <span class="ref-category">${escapeHTML(category)}</span>
            <h3 class="ref-title">${escapeHTML(title)}</h3>
            <p class="ref-meta">
              <strong>${ur ? 'مصنف:' : 'Author:'}</strong> ${escapeHTML(author)}<br />
              <strong>${ur ? 'ایڈیشن / حوالہ:' : 'Edition/Ref:'}</strong> ${escapeHTML(edition)}
            </p>
            <p class="ref-scope">${escapeHTML(scope)}</p>
            <p class="ref-verify"><strong>${ur ? 'تصدیقی نوٹ:' : 'Verification Note:'}</strong> ${escapeHTML(note)}</p>
          </article>
        `;
      })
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

    document.addEventListener('seerah:langchange', () => {
      renderReferences(searchInput ? searchInput.value : '');
    });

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