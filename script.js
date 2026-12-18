
/* Analytics helper: sends GA4 events once the gtag snippet in index.html is enabled.
   Safe to keep even without GA4 (it silently does nothing). */
function trackEvent(name, params) {
  try {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    if (Array.isArray(window.dataLayer) && typeof window.gtag !== 'function') {
      window.dataLayer.push(Object.assign({ event: name }, params || {}));
    }
  } catch (e) {
    /* never block the page for analytics */
  }
}

document.addEventListener('click', (e) => {
  const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!link) return;
  const href = link.getAttribute('href') || '';
  const where = link.className || 'link';
  if (href.indexOf('wa.me') !== -1) trackEvent('whatsapp_click', { link_location: where });
  else if (href.indexOf('tel:') === 0) trackEvent('call_click', { link_location: where, number: href.slice(4) });
});

(() => {
  'use strict';

  const LEADS_KEY = 'mps_callback_leads_v1';
  const SHEET_WEBHOOK_STORAGE_KEY = 'mps_sheet_webhook_url_v1';
  const SHEET_ID = '1n7tM7ASm9ty4UqyBteGzWZzXs9Tc0IQR4TVSBe0zWVE';
  // Paste your deployed Google Apps Script Web App URL (ending in /exec) here:
  const GOOGLE_SCRIPT_WEBAPP_URL = '';

  function resolveSheetWebhookUrl() {
    if (GOOGLE_SCRIPT_WEBAPP_URL) return GOOGLE_SCRIPT_WEBAPP_URL;
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get('sheetWebhook');
      if (fromQuery && /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(fromQuery)) {
        localStorage.setItem(SHEET_WEBHOOK_STORAGE_KEY, fromQuery);
        return fromQuery;
      }
      const saved = localStorage.getItem(SHEET_WEBHOOK_STORAGE_KEY) || '';
      return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(saved) ? saved : '';
    } catch {
      return '';
    }
  }

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileDrawer.hidden;
      mobileDrawer.hidden = !isHidden;
      mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
    });

    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* (Testimonials & video marquees animate smoothly via CSS; hover pauses automatically.) */

  /* (Scorers render cleanly as pure 2-row zoomable images.) */

  /* ------------------------------------------------------------------------
     3. Syllabus & Teaching Plan Tab Switcher (MasterCamp Style)
     ------------------------------------------------------------------------ */
  const syllabusData = {
    c11: [
      {
        title: 'Mechanics & Motion Foundations',
        items: [
          'Units, Dimensions & Error Analysis mastery',
          'Vectors & 2D Projectile visualization',
          'Laws of Motion, Free-Body Diagrams & Friction',
          'Work, Power, Energy & Collisions',
        ],
      },
      {
        title: 'Rotation, Gravitation & Properties',
        items: [
          'Rotational Dynamics & Moment of Inertia theorems',
          'Gravitation, Orbital Velocity & Satellite Motion',
          'Mechanical Properties of Solids & Fluids',
          'Surface Tension & Bernoulli applications',
        ],
      },
      {
        title: 'Thermal Physics, SHM & Waves',
        items: [
          'Thermodynamics Laws & Carnot Engine',
          'Kinetic Theory of Gases (KTG)',
          'Simple Harmonic Motion & Phasor approach',
          'Standing Waves & Beats',
        ],
      },
    ],
    c12: [
      {
        title: 'Electrostatics & Current Electricity',
        items: [
          'Coulomb’s Law, Electric Flux & Gauss Theorem',
          'Electrostatic Potential, Capacitance & Dielectrics',
          'Kirchhoff’s Laws, Wheatstone Bridge & Potentiometer',
          'Full CBSE, GSEB, ICSE & IB derivation & circuit drills',
        ],
      },
      {
        title: 'Magnetism, EMI & Alternating Current',
        items: [
          'Biot-Savart Law, Ampere Circuital & Cyclotron',
          'Faraday’s & Lenz’s Law conceptual problem sets',
          'Self & Mutual Induction numerical mastery',
          'Series LCR Resonance, Power Factor & Transformers',
        ],
      },
      {
        title: 'Optics & Modern Physics',
        items: [
          'Ray Optics: Prism, Lenses, Telescopes & Microscopes',
          'Wave Optics: YDSE Interference, Diffraction & Polarization',
          'Dual Nature, Bohr Atom & Nuclear Physics',
          'Semiconductor Electronics & Logic Gates',
        ],
      },
    ],
    comp: [
      {
        title: 'GUJCET & Board Objective Speed',
        items: [
          '40-question timed MCQ sprints every weekend',
          'Elimination tricks, dimensional checks & unit analysis',
          'Complete GSEB & NCERT textbook line-by-line coverage',
        ],
      },
      {
        title: 'NEET Physics Precision',
        items: [
          'High-yield PYQ pattern classification (2015–2025)',
          'Assertion-Reason & Statement-based conceptual clarity',
          'Calculation speed & negative-marking minimization',
        ],
      },
      {
        title: 'JEE Main Numerical Rigor',
        items: [
          'Calculus & Graphical Physics integration drills',
          'Multi-concept mechanics & electrodynamics numericals',
          '1-on-1 doubt clinics for advanced HOTS sheets',
        ],
      },
    ],
    test: [
      {
        title: 'Advance Weekly Test Plan',
        items: [
          'Weekly test timetable published in advance',
          'Dedicated weekly test slots for Class 11 & 12 cohorts',
          'Zero surprises—clear syllabus announced ahead of time',
        ],
      },
      {
        title: 'Student-Engaged Concept Check-Ins',
        items: [
          'Interactive concept discussions—no stressful daily exam drills',
          'Topic-wise written weekly papers evaluated personally',
          'Weak-chapter guidance before backlogs build up',
        ],
      },
      {
        title: 'Parent Follow-Up Loop',
        items: [
          'Regular marks & attendance communication with parents',
          'Immediate post-test correction sheet walkthroughs',
          'Scheduled 1-on-1 review meetings when needed',
        ],
      },
    ],
  };

  const syllabusPanel = document.getElementById('syllabusPanel');
  const sylTabs = document.querySelectorAll('[data-syl]');

  function renderSyllabus(key) {
    if (!syllabusPanel || !syllabusData[key]) return;
    const cols = syllabusData[key];
    syllabusPanel.innerHTML = `
      <div class="syl-grid">
        ${cols
          .map(
            (col) => `
          <div class="syl-col">
            <h4>${col.title}</h4>
            <ul>
              ${col.items.map((item) => `<li>${item}</li>`).join('')}
            </ul>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  sylTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      sylTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      renderSyllabus(tab.dataset.syl || 'c11');
    });
  });

  renderSyllabus('c11');

  /* ------------------------------------------------------------------------
     4. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll('#faqList .faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('#faqList .faq-item').forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Book a Call Modal & Inline Lead Forms
     ------------------------------------------------------------------------ */
  const callModal = document.getElementById('callModal');
  const modalBoardSelect = document.getElementById('modalBoardSelect');
  const heroBookForm = document.getElementById('heroBookForm');
  const heroBookSuccess = document.getElementById('heroBookSuccess');
  const heroBookSummary = document.getElementById('heroBookSummary');
  const heroBookTitle = document.getElementById('heroBookTitle');
  const heroWhatsappConfirmBtn = document.getElementById('heroWhatsappConfirmBtn');
  const heroBookAnotherBtn = document.getElementById('heroBookAnotherBtn');
  const modalBookForm = document.getElementById('modalBookForm');
  const modalBookSuccess = document.getElementById('modalBookSuccess');
  const modalBookSummary = document.getElementById('modalBookSummary');
  const modalBookTitle = document.getElementById('modalBookTitle');
  const modalWhatsappConfirmBtn = document.getElementById('modalWhatsappConfirmBtn');

  function openCallModal(prefillBoard = '') {
    if (!callModal) return;
    if (modalBoardSelect && prefillBoard) {
      modalBoardSelect.value = prefillBoard;
    }
    if (modalBookForm) modalBookForm.hidden = false;
    if (modalBookSuccess) modalBookSuccess.hidden = true;
    callModal.hidden = false;
  }

  document.querySelectorAll('[data-open-call]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCallModal(btn.dataset.prefillBoard || '');
    });
  });

  function formatIstTimestamp(date = new Date()) {
    try {
      return date.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    } catch {
      return date.toISOString();
    }
  }

  function syncLeadToGoogleSheet(payload) {
    const webhookUrl = resolveSheetWebhookUrl();
    if (!webhookUrl || typeof fetch !== 'function') return Promise.resolve(false);
    return fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    })
      .then(() => true)
      .catch(() => false);
  }

  async function submitBookingToBackend(record) {
    if (typeof fetch !== 'function') return null;
    try {
      const resp = await fetch('/api/book-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timestamp: record.timestamp,
          name: record.name,
          phone: record.phone,
          board: record.board,
          slot: record.slot,
          source: record.source,
        }),
      });
      if (!resp.ok) return null;
      return await resp.json();
    } catch {
      return null;
    }
  }

  async function saveLead(entry, source = 'Website') {
    const now = new Date();
    const record = {
      ...entry,
      source,
      timestamp: formatIstTimestamp(now),
      createdAt: now.toISOString(),
    };
    try {
      const existing = JSON.parse(localStorage.getItem(LEADS_KEY) || '[]');
      existing.push(record);
      localStorage.setItem(LEADS_KEY, JSON.stringify(existing));
    } catch {
      // Ignore storage quota issues
    }

    const apiResult = await submitBookingToBackend(record);
    if (!apiResult || !apiResult.sheet || !apiResult.sheet.ok) {
      syncLeadToGoogleSheet({
        spreadsheetId: SHEET_ID,
        timestamp: record.timestamp,
        name: entry.name,
        phone: `'+91 ${entry.phone}`,
        board: entry.board,
        slot: entry.slot,
        source,
      });
    }
    return apiResult;
  }

  // Class desk WhatsApp number that receives booking confirmations.
  const WHATSAPP_NUMBER = '916354035607';
  const CLASS_DESK_DISPLAY = '+91 63540 35607';

  function formatWhatsappConfirmUrl(entry) {
    const text = encodeURIComponent(
      `Hi, I just booked a 5-min Physics counseling call at MP's Institute of Physics.\n` +
        `Name: ${entry.name}\n` +
        `Phone: +91 ${entry.phone}\n` +
        `Class & Board: ${entry.board}\n` +
        `Preferred Slot: ${entry.slot}`
    );
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  }

  function bindBookingForm({ form, successEl, summaryEl, titleEl, source, whatsappBtnEl }) {
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const entry = {
        name: String(fd.get('name') || '').trim(),
        phone: String(fd.get('phone') || '').replace(/\D/g, '').slice(-10),
        board: String(fd.get('board') || '').trim(),
        slot: String(fd.get('slot') || '').trim(),
      };
      if (!entry.name || entry.phone.length < 10 || !entry.board) {
        alert('Please enter your full name, a valid 10-digit mobile number, and select your Class & Board.');
        return;
      }

      const submitBtn = form.querySelector ? form.querySelector('button[type="submit"]') : null;
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Booking...';
      }

      const apiResult = await saveLead(entry, source);
      // Only tell the parent the slot is booked when the request really reached the leads sheet.
      const saved = !!(apiResult && apiResult.sheet && apiResult.sheet.ok);
      trackEvent(saved ? 'generate_lead' : 'lead_save_failed', {
        form_location: source,
        board: entry.board,
        slot: entry.slot,
      });

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }

      if (titleEl && !titleEl.dataset.savedText) titleEl.dataset.savedText = titleEl.textContent;
      if (saved) {
        if (titleEl) titleEl.textContent = titleEl.dataset.savedText;
        if (summaryEl) {
          summaryEl.textContent = `Thank you, ${entry.name}! Our team will call +91 ${entry.phone} during ${entry.slot} for your 5-minute ${entry.board} discovery call.`;
        }
      } else {
        if (titleEl) titleEl.textContent = 'Almost done: one more tap';
        if (summaryEl) {
          summaryEl.textContent = `Sorry ${entry.name}, we couldn't save your request just now. Please tap "Confirm Slot on WhatsApp" below to send your details, or call the class desk on ${CLASS_DESK_DISPLAY}.`;
        }
      }
      if (whatsappBtnEl) {
        whatsappBtnEl.href = formatWhatsappConfirmUrl(entry);
      }
      form.hidden = true;
      if (successEl) successEl.hidden = false;
    });
  }

  bindBookingForm({
    form: heroBookForm,
    successEl: heroBookSuccess,
    summaryEl: heroBookSummary,
    titleEl: heroBookTitle,
    source: 'Hero Form',
    whatsappBtnEl: heroWhatsappConfirmBtn,
  });

  if (heroBookAnotherBtn && heroBookForm && heroBookSuccess) {
    heroBookAnotherBtn.addEventListener('click', () => {
      heroBookForm.reset();
      heroBookSuccess.hidden = true;
      heroBookForm.hidden = false;
    });
  }

  bindBookingForm({
    form: modalBookForm,
    successEl: modalBookSuccess,
    summaryEl: modalBookSummary,
    titleEl: modalBookTitle,
    source: 'Popup Modal',
    whatsappBtnEl: modalWhatsappConfirmBtn,
  });

  /* ------------------------------------------------------------------------
     6. Alumni Video Story Lightbox & Modal Close Handlers
     ------------------------------------------------------------------------ */
  const videoLightbox = document.getElementById('videoLightbox');
  const lightboxVideoPlayer = document.getElementById('lightboxVideoPlayer');
  const videoModalTitle = document.getElementById('videoModalTitle');

  document.querySelectorAll('.video-story-card').forEach((card) => {
    card.addEventListener('click', () => {
      const src = card.dataset.video;
      const title = card.dataset.title || 'Alumni Video Story';
      if (!src || !videoLightbox || !lightboxVideoPlayer) return;
      if (videoModalTitle) videoModalTitle.textContent = title;
      lightboxVideoPlayer.src = src;
      videoLightbox.hidden = false;
      lightboxVideoPlayer.play().catch(() => {});
    });
  });

  /* ------------------------------------------------------------------------
     7. Scoped Applied-Imagination Story Mode (#evolution-journey)
     ------------------------------------------------------------------------ */
  const storyWorld = document.getElementById('evolution-journey');
  const storyHudValue = document.getElementById('storyHudValue');
  const storyHudDot = document.getElementById('storyHudDot');
  const storyBeats = document.querySelectorAll('[data-story-beat]');
  const storyRevealParagraphs = document.querySelectorAll('.story-reveal-p');
  const storyNotepadBtn = document.getElementById('storyNotepadBtn');
  const storyNotepadStamp = document.getElementById('storyNotepadStamp');
  const storyCurveRed = document.getElementById('storyCurveRed');
  const storyCurveYellow = document.getElementById('storyCurveYellow');
  const storySpectrumSlider = document.getElementById('storySpectrumSlider');
  const storySpectrumImg = document.getElementById('storySpectrumImg');
  const storySpectrumBadge = document.getElementById('storySpectrumBadge');
  const storySpectrumTitle = document.getElementById('storySpectrumTitle');
  const storySpectrumDesc = document.getElementById('storySpectrumDesc');
  const storySpectrumPhotoBtn = document.getElementById('storySpectrumPhotoBtn');

  const curatedStoryPhotos = [
    {
      src: 'assets/journey/01.jpeg',
      badge: 'STAGE 01 · HUMBLE START',
      title: 'Two Desks & One Whiteboard',
      desc: 'Before full batches existed, every concept was taught across two wooden desks until every question was answered cleanly.',
    },
    {
      src: 'assets/journey/06.jpeg',
      badge: 'STAGE 02 · EARLY BATCHES',
      title: 'First Word-of-Mouth Cohorts',
      desc: 'Students began bringing classmates, turning quiet practice sessions into focused small-group test cohorts.',
    },
    {
      src: 'assets/journey/shanti-mall-renovation.jpeg',
      badge: 'STAGE 03 · BUILDING CAMPUS',
      title: 'Bare Brick Walls at Shanti Mall',
      desc: 'Renovating raw concrete rooms at FF-101, 102 Shanti Mall into calm, distraction-free Science classrooms.',
    },
    {
      src: 'assets/journey/smart-screen-class.jpeg',
      badge: 'STAGE 04 · SMART SCREEN ERA',
      title: 'Visual Interactive Teaching',
      desc: 'Adding large Smart Screen visual simulations so wave optics, circuits, and mechanics became intuitive immediately.',
    },
    {
      src: 'assets/journey/25.jpg',
      badge: 'STAGE 05 · THRIVING TODAY',
      title: 'Full English-Medium Science Cohorts',
      desc: 'Confident CBSE, GSEB, ICSE, and IB batches thriving under structured weekly testing and Mihir Sir’s mentorship.',
    },
  ];

  const journeyLightbox = document.getElementById('journeyLightbox');
  const journeyLightboxImg = document.getElementById('journeyLightboxImg');
  const journeyModalStep = document.getElementById('journeyModalStep');
  const journeyModalTitle = document.getElementById('journeyModalTitle');
  const journeyModalCaption = document.getElementById('journeyModalCaption');
  const journeyModalPrev = document.getElementById('journeyModalPrev');
  const journeyModalNext = document.getElementById('journeyModalNext');
  let activeJourneyIdx = 0;

  function openCuratedLightbox(idx) {
    activeJourneyIdx = (idx + curatedStoryPhotos.length) % curatedStoryPhotos.length;
    const item = curatedStoryPhotos[activeJourneyIdx];
    if (!journeyLightbox || !journeyLightboxImg || !item) return;
    journeyLightboxImg.src = item.src;
    journeyLightboxImg.alt = item.title;
    if (journeyModalStep) {
      journeyModalStep.textContent = `0${activeJourneyIdx + 1} / 0${curatedStoryPhotos.length}`;
    }
    if (journeyModalTitle) journeyModalTitle.textContent = item.title;
    if (journeyModalCaption) journeyModalCaption.textContent = item.desc;
    journeyLightbox.hidden = false;
  }

  document.querySelectorAll('[data-story-photo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetSrc = btn.dataset.storyPhoto || '';
      const foundIdx = curatedStoryPhotos.findIndex((p) => p.src === targetSrc);
      if (foundIdx >= 0) {
        openCuratedLightbox(foundIdx);
      } else if (journeyLightbox && journeyLightboxImg) {
        journeyLightboxImg.src = targetSrc;
        journeyLightboxImg.alt = btn.dataset.storyTitle || '';
        if (journeyModalStep) journeyModalStep.textContent = 'STORY';
        if (journeyModalTitle) journeyModalTitle.textContent = btn.dataset.storyTitle || '';
        if (journeyModalCaption) journeyModalCaption.textContent = btn.dataset.storyCaption || '';
        journeyLightbox.hidden = false;
      }
    });
  });

  if (journeyModalPrev) {
    journeyModalPrev.addEventListener('click', () => openCuratedLightbox(activeJourneyIdx - 1));
  }
  if (journeyModalNext) {
    journeyModalNext.addEventListener('click', () => openCuratedLightbox(activeJourneyIdx + 1));
  }

  // Interactive legal pad button (toggle concept rule stamp)
  if (storyNotepadBtn) {
    storyNotepadBtn.addEventListener('click', () => {
      const next = storyNotepadBtn.getAttribute('aria-pressed') !== 'true';
      storyNotepadBtn.setAttribute('aria-pressed', String(next));
      storyNotepadBtn.classList.toggle('is-highlighted', next);
      if (storyNotepadStamp) {
        storyNotepadStamp.textContent = next
          ? 'Rule active: Root concept first, formulas follow ✓'
          : 'Click sheet to highlight rule ↗';
      }
    });
  }

  // Interactive Evolution Spectrum Slider
  if (storySpectrumSlider) {
    function renderSpectrumStage(val) {
      const idx = Math.max(0, Math.min(curatedStoryPhotos.length - 1, Number(val) || 0));
      const item = curatedStoryPhotos[idx];
      if (!item) return;
      if (storySpectrumImg) {
        storySpectrumImg.src = item.src;
        storySpectrumImg.alt = item.title;
      }
      if (storySpectrumBadge) storySpectrumBadge.textContent = item.badge;
      if (storySpectrumTitle) storySpectrumTitle.textContent = item.title;
      if (storySpectrumDesc) storySpectrumDesc.textContent = item.desc;
      if (storySpectrumPhotoBtn) {
        storySpectrumPhotoBtn.dataset.storyPhoto = item.src;
        storySpectrumPhotoBtn.dataset.storyTitle = item.title;
        storySpectrumPhotoBtn.dataset.storyCaption = item.desc;
      }
    }
    storySpectrumSlider.addEventListener('input', (e) => renderSpectrumStage(e.target.value));
    renderSpectrumStage(0);
  }

  // Word-by-word scroll focus wrapping + SVG chart path prep
  const storyWords = [];
  storyRevealParagraphs.forEach((p) => {
    const words = String(p.textContent || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    p.innerHTML = words.map((w) => `<span class="story-word">${w}</span>`).join(' ');
    p.querySelectorAll('.story-word').forEach((span) => storyWords.push(span));
  });

  const chartLines = [storyCurveRed, storyCurveYellow].filter(Boolean);
  chartLines.forEach((pathEl) => {
    if (typeof pathEl.getTotalLength === 'function') {
      const len = pathEl.getTotalLength();
      pathEl.dataset.len = String(len);
      pathEl.style.strokeDasharray = `${len} ${len}`;
      pathEl.style.strokeDashoffset = String(len);
    }
  });

  if (storyWorld) {
    let storyTicking = false;
    function updateStoryScroll() {
      storyTicking = false;
      const rect = storyWorld.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      // 1. HUD progress dot & beat readout
      const span = Math.max(1, rect.height - vh * 0.45);
      const pct = Math.max(0, Math.min(100, ((vh * 0.45 - rect.top) / span) * 100));
      if (storyHudDot) {
        if (window.innerWidth <= 960) {
          storyHudDot.style.left = `${pct.toFixed(1)}%`;
          storyHudDot.style.top = '50%';
        } else {
          storyHudDot.style.top = `${pct.toFixed(1)}%`;
          storyHudDot.style.left = '50%';
        }
      }
      if (storyHudValue && storyBeats.length) {
        let currentLabel = storyBeats[0].dataset.storyBeat || '01 / TWO DESKS';
        storyBeats.forEach((beat) => {
          if (beat.getBoundingClientRect().top <= vh * 0.55) {
            currentLabel = beat.dataset.storyBeat || currentLabel;
          }
        });
        storyHudValue.textContent = currentLabel;
      }

      // 2. Word-by-word scroll clarity reveal
      const revealCutoff = vh * 0.84;
      storyWords.forEach((wEl) => {
        const wr = wEl.getBoundingClientRect();
        wEl.classList.toggle('is-lit', wr.top <= revealCutoff);
      });

      // 3. Scroll-drawn SVG chart curves
      chartLines.forEach((pathEl) => {
        const pr = pathEl.getBoundingClientRect();
        const len = Number(pathEl.dataset.len || 0);
        if (!len) return;
        const progress = Math.max(0, Math.min(1, (vh * 0.85 - pr.top) / (vh * 0.45)));
        pathEl.style.strokeDashoffset = String(len * (1 - progress));
      });
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!storyTicking) {
          storyTicking = true;
          requestAnimationFrame(updateStoryScroll);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateStoryScroll, { passive: true });
    updateStoryScroll();
  }

  function closeAllModals() {
    if (callModal) callModal.hidden = true;
    if (journeyLightbox) journeyLightbox.hidden = true;
    if (videoLightbox) {
      videoLightbox.hidden = true;
      if (lightboxVideoPlayer) {
        lightboxVideoPlayer.pause();
        lightboxVideoPlayer.removeAttribute('src');
      }
    }
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
    if (journeyLightbox && !journeyLightbox.hidden) {
      if (e.key === 'ArrowLeft') openCuratedLightbox(activeJourneyIdx - 1);
      if (e.key === 'ArrowRight') openCuratedLightbox(activeJourneyIdx + 1);
    }
  });
})();

/* Expand / collapse long Google reviews */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.review-more-btn');
  if (!btn) return;
  const card = btn.closest('.review-slide-card');
  const open = card.classList.toggle('is-expanded');
  btn.textContent = open ? 'Show less' : 'Read full review';
});
