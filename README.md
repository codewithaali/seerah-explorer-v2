# Seerah Explorer — The First Twenty Years

An educational web project exploring the verified events of the first twenty years of the life of Prophet Muhammad ﷺ (approx. 570–590 CE), based on classical sources and *Ar-Raheeq Al-Makhtum*.

## Team Members & Contributions

| Name | Roll # | Role | Contribution |
| :--- | :--- | :--- | :--- |
| **Abdul Aali** | 001 | Website Development | Website design, structure, layout, and interactive features |
| **M. Hammad** | 23 | Website Development | Website development, styling, and content integration |
| **M. Lakhmeer Allam** | 27 | Research | Data collection and historical research on the first 20 years |
| **M. Rafay** | 30 | Research | Historical research, source review, and event compilation |
| **M. Waqar** | 35 | Research | Historical research and timeline data verification |

## Live Preview
*(Deployment ke baad yahan apna GitHub Pages link paste kar dein)*
# SEERAH EXPLORER — The First Twenty Years of Prophet Muhammad ﷺ

**Subtitle:** An Educational Journey Through Early Seerah  
**Academic Institution:** Hyderabad Institute for Management and Science (HITMS)  
**Department:** Computer Science  
**Instructor:** Sir Hafiz Sufiyan  

---

## 1. Project Overview

**Seerah Explorer** is an interactive, academically verified Islamic history educational platform covering the life of Prophet Muhammad ﷺ from the historical background of pre-Islamic Arabia and the Year of the Elephant (~570–571 CE) through approximately age twenty (*Hilf al-Fudul*, ~590 CE).

### Primary & Secondary Research Sources
- **Primary Source:** *Ar-Raheeq Al-Makhtum* (الرحیق المختوم — *The Sealed Nectar*), Urdu translation by the author, Maulana Safiur Rahman Mubarakpuri (Al-Maktabah As-Salafiyyah, Lahore, 1995 Edition, Printed Pages 33–95).
- **Secondary Verification:** Group research assignment (*Events of the First Twenty Years of the Life of the Holy Prophet Muhammad ﷺ*), cross-checked line-by-line against *Ar-Raheeq Al-Makhtum* to verify dates, ages, printed page references, and disputed historical narrations.

---

## 2. Strict Islamic Visual & Academic Standards

- **Zero Physical Depictions:** No physical depictions, faces, silhouettes, shadows, actors, or AI-generated representations of Prophet Muhammad ﷺ, the Sahaba, or Sahabiyat are used anywhere on the platform.
- **Permitted Visuals:** Custom Islamic geometric patterns, Arabic calligraphy medallions, schematic historical maps, and historical Arabian landscape motifs.
- **Academic Integrity:** Disputed historical reports (such as the exact day in Rabi' al-Awwal, the age during *Shaq al-Sadr*, and the chain of narration regarding the monk Bahira) are explicitly labeled with scholarly notes.

---

## 3. Folder Structure

```text
SEERAH-EXPLORER/
├── index.html                  # Single-page responsive application
├── README.md                   # Project documentation and demonstration guide
├── css/
│   ├── style.css               # Design system, color palette, typography, cards
│   └── responsive.css          # Responsive rules for mobile, tablet, desktop & projectors
├── js/
│   ├── main.js                 # Navigation, chapters reader, team editor & modal drawer
│   ├── timeline.js             # Chronological timeline with filters & dispute indicators
│   ├── map.js                  # Interactive SVG schematic map of Hijaz & Levant routes
│   ├── library.js              # Searchable research library with printed page citations
│   └── quiz.js                 # Interactive MCQ assessment engine with instant feedback
├── data/
│   ├── chapters.json           # 10 verified chapters from Ar-Raheeq Al-Makhtum (pp. 33–95)
│   ├── events.json             # Chronological milestones from pre-570 CE to ~590 CE
│   ├── personalities.json      # Key historical personalities with calligraphic emblems
│   ├── places.json             # Historical locations (schematic map data)
│   ├── references.json         # Verified primary & classical source citations
│   └── questions.json          # 12 source-verified multiple-choice questions
└── assets/
    ├── images/                 # Vector geometric/landscape assets (inline SVG supported)
    └── videos/                 # Place final documentary MP4 here as `seerah-documentary.mp4`