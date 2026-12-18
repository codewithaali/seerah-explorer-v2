/* ==========================================================================
   Seerah Explorer — Historical Places, Real Photos & Schematic Map (js/map.js)
   Loads real images from assets/images/places/, supports live photo attachment,
   renders schematic route map, popup boxes, and live English/Urdu switching.
   ========================================================================== */

(function () {
  'use strict';

  const PLACE_PHOTO_STORAGE_KEY = 'seerah_explorer_place_photos_v1';

  const DEFAULT_PLACE_IMAGES = {
    'plc-01': 'assets/images/makkah.jpg.jpg',
    'plc-02': 'assets/images/banu-sad.jpg.jpg',
    'plc-03': 'assets/images/abwa.jpg.jpg',
    'plc-04': 'assets/images/yathrib.jpg.jpg',
    'plc-05': 'assets/images/ukaz.jpg.jpg',
    'plc-06': 'assets/images/busra.jpg.jpg'
  };

  let placesData = [];
  let activePlaceId = null;
  let pendingPhotoPlaceId = null;

  function isUrdu() {
    return Boolean(window.SeerahApp && window.SeerahApp.isUrdu && window.SeerahApp.isUrdu());
  }

  function getSavedPhotos() {
    try {
      return JSON.parse(localStorage.getItem(PLACE_PHOTO_STORAGE_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function getPlaceImageSrc(placeId) {
    const saved = getSavedPhotos();
    return saved[placeId] || DEFAULT_PLACE_IMAGES[placeId] || 'assets/images/bg-places.jpg';
  }

  function renderPlacePhotoHTML(place) {
    const { escapeHTML } = window.SeerahApp;
    const ur = isUrdu();
    const displayName = ur && place.urduName ? place.urduName : place.name;
    const src = getPlaceImageSrc(place.id);
    return `
      <div class="real-photo-box" data-photo-box="${escapeHTML(place.id)}">
        <img
          src="${escapeHTML(src)}"
          alt="${escapeHTML(displayName)} historical location visual"
          onerror="this.style.display='none';"
        />
        <span class="photo-caption-tag">${escapeHTML(displayName)}</span>
        <button type="button" class="photo-pick-btn" data-pick-place="${escapeHTML(place.id)}">
          ${ur ? 'تصویر لگائیں' : 'Attach Photo'}
        </button>
      </div>
    `;
  }

  function bindPhotoPickers(rootEl) {
    const fileInput = document.getElementById('real-photo-file-input');
    if (!fileInput || !rootEl) return;

    rootEl.querySelectorAll('.photo-pick-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        pendingPhotoPlaceId = btn.dataset.pickPlace;
        fileInput.value = '';
        fileInput.click();
      });
    });
  }

  function initGlobalPhotoInput() {
    const fileInput = document.getElementById('real-photo-file-input');
    if (!fileInput) return;

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !pendingPhotoPlaceId) return;

      const reader = new FileReader();
      reader.onload = () => {
        const saved = getSavedPhotos();
        saved[pendingPhotoPlaceId] = reader.result;
        try {
          localStorage.setItem(PLACE_PHOTO_STORAGE_KEY, JSON.stringify(saved));
        } catch (_) {
          DEFAULT_PLACE_IMAGES[pendingPhotoPlaceId] = reader.result;
        }
        renderSchematicMap();
        highlightPlace(pendingPhotoPlaceId);
      };
      reader.readAsDataURL(file);
    });
  }

  function renderInspector(place) {
    const inspector = document.getElementById('place-inspector-card');
    if (!inspector || !place) return;

    const { escapeHTML, openModal } = window.SeerahApp;
    const ur = isUrdu();
    const displayName = ur && place.urduName ? place.urduName : place.name;
    const region = ur && place.urduRegion ? place.urduRegion : place.region;
    const role = ur && place.urduHistoricalRole ? place.urduHistoricalRole : place.historicalRole;
    const related = ur && Array.isArray(place.urduRelatedEvents) && place.urduRelatedEvents.length
      ? place.urduRelatedEvents
      : (place.relatedEvents || []);
    const eventsHTML = related.map((ev) => `<li>${escapeHTML(ev)}</li>`).join('');

    inspector.innerHTML = `
      ${renderPlacePhotoHTML(place)}
      <div class="timeline-top-meta" style="margin-bottom:6px;">
        <span class="age-pill">${escapeHTML(region)}</span>
        <span class="date-pill">${ur ? 'مقام و تاریخ' : 'Place &amp; History'}</span>
      </div>
      <h3 class="place-title">${escapeHTML(displayName)}</h3>
      <p class="place-arabic" lang="ar" dir="rtl">${escapeHTML(place.arabicName)}</p>
      <p style="margin:0 0 10px; color:var(--ink-700); font-size:0.92rem;">${escapeHTML(role)}</p>
      <h4 style="margin:10px 0 6px; font-size:0.92rem; color:var(--night-900);">${ur ? 'یہاں پیش آنے والے واقعات' : 'Events &amp; History Here'}</h4>
      <ul class="place-events-list">${eventsHTML}</ul>
      <div class="timeline-footer">
        <span><strong>${ur ? 'حوالہ:' : 'Ref:'}</strong> ${escapeHTML(place.reference)}</span>
        <button type="button" class="btn btn-outline-dark btn-sm" id="btn-place-popup">${ur ? 'پاپ اپ' : 'Popup'}</button>
      </div>
    `;

    bindPhotoPickers(inspector);

    const popupBtn = document.getElementById('btn-place-popup');
    if (popupBtn) {
      popupBtn.addEventListener('click', () => {
        openModal(
          displayName,
          `
          ${renderPlacePhotoHTML(place)}
          <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(place.arabicName)}</p>
          <p><strong>${ur ? 'علاقہ:' : 'Region:'}</strong> ${escapeHTML(region)}</p>
          <p><strong>${ur ? 'تاریخی حیثیت:' : 'History:'}</strong> ${escapeHTML(role)}</p>
          <h4>${ur ? 'اہم واقعات' : 'Key Milestones'}</h4>
          <ul class="place-events-list">${eventsHTML}</ul>
          <p class="person-footer"><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(place.reference)}</p>
          `
        );
        bindPhotoPickers(document.getElementById('modal-body'));
      });
    }
  }

  function highlightPlace(placeId) {
    activePlaceId = placeId;
    const place = placesData.find((p) => p.id === placeId) || placesData[0];
    if (!place) return;

    document.querySelectorAll('.map-marker-group').forEach((grp) => {
      const isSelected = grp.dataset.placeId === place.id;
      const circle = grp.querySelector('.marker-dot');
      const ring = grp.querySelector('.marker-ring');
      if (circle) {
        circle.setAttribute('fill', isSelected ? '#FCE1B6' : '#F0A548');
        circle.setAttribute('r', isSelected ? '2.5' : '1.9');
      }
      if (ring) {
        ring.setAttribute('opacity', isSelected ? '0.95' : '0.35');
      }
    });

    document.querySelectorAll('.place-pill-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.placeId === place.id);
    });

    renderInspector(place);
  }

  function renderSchematicMap() {
    const container = document.getElementById('schematic-map-container');
    const pillsContainer = document.getElementById('places-quick-pills');
    const galleryContainer = document.getElementById('places-illustration-grid');
    if (!container || !placesData.length) return;

    const { escapeHTML, openModal } = window.SeerahApp;
    const ur = isUrdu();
    const byId = Object.fromEntries(placesData.map((p) => [p.id, p]));
    const makkah = byId['plc-01'];
    const banuSad = byId['plc-02'];
    const abwa = byId['plc-03'];
    const yathrib = byId['plc-04'];
    const ukaz = byId['plc-05'];
    const busra = byId['plc-06'];

    const routeLines = [];
    if (makkah && banuSad) {
      routeLines.push(`<line x1="${makkah.mapPos.x}" y1="${makkah.mapPos.y}" x2="${banuSad.mapPos.x}" y2="${banuSad.mapPos.y}" stroke="#F0A548" stroke-width="0.65" stroke-dasharray="1.8 1.5" opacity="0.85" />`);
    }
    if (makkah && abwa && yathrib) {
      routeLines.push(`<polyline points="${makkah.mapPos.x},${makkah.mapPos.y} ${abwa.mapPos.x},${abwa.mapPos.y} ${yathrib.mapPos.x},${yathrib.mapPos.y}" fill="none" stroke="#6CE5E8" stroke-width="0.65" stroke-dasharray="1.8 1.5" opacity="0.85" />`);
    }
    if (yathrib && busra) {
      routeLines.push(`<line x1="${yathrib.mapPos.x}" y1="${yathrib.mapPos.y}" x2="${busra.mapPos.x}" y2="${busra.mapPos.y}" stroke="#FCE1B6" stroke-width="0.65" stroke-dasharray="2.2 1.6" opacity="0.75" />`);
    }
    if (makkah && ukaz) {
      routeLines.push(`<line x1="${makkah.mapPos.x}" y1="${makkah.mapPos.y}" x2="${ukaz.mapPos.x}" y2="${ukaz.mapPos.y}" stroke="#F0A548" stroke-width="0.6" stroke-dasharray="1.5 1.5" opacity="0.75" />`);
    }

    const markersSVG = placesData
      .map((p) => {
        const x = p.mapPos.x;
        const y = p.mapPos.y;
        const labelOffsetY = y < 20 ? 5.2 : -3.4;
        const displayName = ur && p.urduName ? p.urduName : p.name;
        return `
          <g class="map-marker-group" data-place-id="${escapeHTML(p.id)}" style="cursor:pointer;" tabindex="0" role="button" aria-label="Inspect ${escapeHTML(displayName)}">
            <circle class="marker-ring" cx="${x}" cy="${y}" r="3.6" fill="none" stroke="#FCE1B6" stroke-width="0.55" opacity="0.4" />
            <circle class="marker-dot" cx="${x}" cy="${y}" r="1.9" fill="#F0A548" stroke="#07131F" stroke-width="0.5" />
            <text x="${x}" y="${y + labelOffsetY}" text-anchor="middle" fill="#FFFFFF" font-size="3.1" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">
              ${escapeHTML(displayName.split(' (')[0])}
            </text>
          </g>
        `;
      })
      .join('');

    container.innerHTML = `
      <svg viewBox="0 0 100 100" class="schematic-svg" role="img" aria-label="Schematic historical diagram showing Makkah, Banu Sa'd, Al-Abwa', Yathrib, Ukaz, and Busra">
        <rect x="0" y="0" width="100" height="100" rx="3" fill="#0A1929" />
        <polygon points="0,35 34,58 38,100 0,100" fill="#13384C" opacity="0.75" />
        <line x1="0" y1="25" x2="100" y2="25" stroke="#F0A548" stroke-width="0.15" opacity="0.25" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="#F0A548" stroke-width="0.15" opacity="0.25" />
        <line x1="0" y1="75" x2="100" y2="75" stroke="#F0A548" stroke-width="0.15" opacity="0.25" />
        <text x="16" y="72" fill="#6CE5E8" font-size="2.8" opacity="0.7">${ur ? 'بحیرہ احمر (خاکہ)' : 'RED SEA (SCHEMATIC)'}</text>
        <text x="68" y="16" fill="#F0A548" font-size="3.0" opacity="0.8">${ur ? 'بلادِ شام (شمال)' : 'BILAD AL-SHAM (NORTH)'}</text>
        <text x="68" y="88" fill="#F0A548" font-size="3.0" opacity="0.8">${ur ? 'حجاز و نجد (خاکہ)' : 'HIJAZ &amp; NAJD (SCHEMATIC)'}</text>
        ${routeLines.join('')}
        ${markersSVG}
      </svg>
    `;

    container.querySelectorAll('.map-marker-group').forEach((grp) => {
      const id = grp.dataset.placeId;
      grp.addEventListener('click', () => highlightPlace(id));
      grp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          highlightPlace(id);
        }
      });
    });

    if (pillsContainer) {
      pillsContainer.innerHTML = placesData
        .map((p) => {
          const displayName = ur && p.urduName ? p.urduName : p.name;
          return `<button type="button" class="place-pill-btn" data-place-id="${escapeHTML(p.id)}">${escapeHTML(displayName)}</button>`;
        })
        .join('');
      pillsContainer.querySelectorAll('.place-pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => highlightPlace(btn.dataset.placeId));
      });
    }

    if (galleryContainer) {
      galleryContainer.innerHTML = placesData
        .map((p) => {
          const displayName = ur && p.urduName ? p.urduName : p.name;
          const region = ur && p.urduRegion ? p.urduRegion : p.region;
          return `
            <article class="place-visual-card" data-gallery-place="${escapeHTML(p.id)}">
              ${renderPlacePhotoHTML(p)}
              <div class="place-visual-body">
                <h4>${escapeHTML(displayName)}</h4>
                <p>${escapeHTML(region)}</p>
              </div>
            </article>
          `;
        })
        .join('');

      bindPhotoPickers(galleryContainer);

      galleryContainer.querySelectorAll('.place-visual-card').forEach((card) => {
        card.addEventListener('click', () => {
          const p = placesData.find((item) => item.id === card.dataset.galleryPlace);
          if (!p) return;
          highlightPlace(p.id);
          const displayName = ur && p.urduName ? p.urduName : p.name;
          const region = ur && p.urduRegion ? p.urduRegion : p.region;
          const role = ur && p.urduHistoricalRole ? p.urduHistoricalRole : p.historicalRole;
          const related = ur && Array.isArray(p.urduRelatedEvents) && p.urduRelatedEvents.length
            ? p.urduRelatedEvents
            : (p.relatedEvents || []);
          const eventsHTML = related.map((ev) => `<li>${escapeHTML(ev)}</li>`).join('');
          openModal(
            displayName,
            `
            ${renderPlacePhotoHTML(p)}
            <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(p.arabicName)}</p>
            <p><strong>${ur ? 'علاقہ:' : 'Region:'}</strong> ${escapeHTML(region)}</p>
            <p><strong>${ur ? 'تاریخی حیثیت:' : 'History:'}</strong> ${escapeHTML(role)}</p>
            <ul class="place-events-list">${eventsHTML}</ul>
            <p class="person-footer"><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(p.reference)}</p>
            `
          );
          bindPhotoPickers(document.getElementById('modal-body'));
        });
      });
    }

    highlightPlace(activePlaceId || placesData[0].id);
  }

  async function initMap() {
    const container = document.getElementById('schematic-map-container');
    if (!container) return;

    initGlobalPhotoInput();
    document.addEventListener('seerah:langchange', renderSchematicMap);

    const { escapeHTML, loadJSON } = window.SeerahApp;
    try {
      const data = await loadJSON('data/places.json');
      placesData = Array.isArray(data) ? data : [];
      renderSchematicMap();
    } catch (err) {
      container.innerHTML = `<p style="color:#FFF; padding:16px;">Unable to load places data. (${escapeHTML(err.message)})</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', initMap);
})();