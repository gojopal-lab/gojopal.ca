/* ==========================================================================
   gojopal studio — Interactive Navigation, Laureate Preview & Support Scripts
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Legacy Hash Route Redirects (#/privacy, #/support -> clean paths)
     ------------------------------------------------------------------------ */
  function handleLegacyHash() {
    const rawHash = (window.location.hash || "").replace(/^#\/?/, "").split("?")[0].trim().toLowerCase();
    const path = window.location.pathname.replace(/\/+$/, "");
    if ((rawHash === "privacy" || rawHash === "privacy-policy") && !path.endsWith("/privacy")) {
      window.location.replace("/privacy/");
    } else if ((rawHash === "support" || rawHash === "help" || rawHash === "faq") && !path.endsWith("/support")) {
      window.location.replace("/support/");
    }
  }
  handleLegacyHash();
  window.addEventListener("hashchange", handleLegacyHash);

  /* ------------------------------------------------------------------------
     2. Conditional Popover Polyfill (Modern Web Guidance)
     ------------------------------------------------------------------------ */
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@0.7.0/dist/popover.min.js").catch(() => {});
  }

  /* ------------------------------------------------------------------------
     3. Single-Tree Responsive Navigation (ResizeObserver)
     ------------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  const headerInner = header ? header.querySelector(".header-inner") : null;
  const siteMenu = document.getElementById("site-menu");

  if (header && headerInner && siteMenu) {
    let lastWidth = 0;

    function syncNavbarLayout(force) {
      const currentWidth = header.clientWidth;
      const isWideNow = header.classList.contains("is-wide");

      // Avoid thrashing while collapsed unless width grew or forced
      if (!force && !isWideNow && currentWidth <= lastWidth) {
        lastWidth = currentWidth;
        return;
      }
      lastWidth = currentWidth;

      const wasOpen = !isWideNow && siteMenu.matches(":popover-open");

      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      siteMenu.removeAttribute("popover");

      const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;

      if (!fitsInline) {
        header.classList.remove("is-wide");
        siteMenu.setAttribute("popover", "auto");
        if (wasOpen && typeof siteMenu.showPopover === "function") {
          try {
            siteMenu.showPopover();
          } catch (_) {}
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    }

    syncNavbarLayout(true);

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => syncNavbarLayout(false));
      ro.observe(header);
      ro.observe(siteMenu);
    } else {
      window.addEventListener("resize", () => syncNavbarLayout(true));
    }

    // Close mobile popover when clicking an in-page anchor link
    siteMenu.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (link && !header.classList.contains("is-wide") && typeof siteMenu.hidePopover === "function") {
        try {
          siteMenu.hidePopover();
        } catch (_) {}
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Toast & Clipboard Copy
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (_) {
      showToast("Copy unavailable — select text manually");
    }
    document.body.removeChild(ta);
  }

  document.addEventListener("click", (e) => {
    const copyBtn = e.target.closest(".copy-btn");
    if (copyBtn) {
      copyText(copyBtn.dataset.copy || "", copyBtn.dataset.label || "Copied to clipboard");
    }
  });

  const printBtn = document.getElementById("printPolicyBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  /* ------------------------------------------------------------------------
     5. Interactive Laureate Showcase (Homepage)
     ------------------------------------------------------------------------ */
  const previewShell = document.getElementById("laureatePreview");
  if (previewShell) {
    const SAMPLE_LAUREATES = [
      {
        name: "Donna Strickland",
        year: "2018",
        category: "Physics",
        motivation: "For her method of generating high-intensity, ultra-short optical pulses (chirped pulse amplification)."
      },
      {
        name: "Geoffrey Hinton",
        year: "2024",
        category: "Physics",
        motivation: "For foundational discoveries and inventions that enable machine learning with artificial neural networks."
      },
      {
        name: "Jennifer Doudna",
        year: "2020",
        category: "Chemistry",
        motivation: "For the development of a method for genome editing (CRISPR-Cas9 genetic scissors)."
      },
      {
        name: "Marie Curie",
        year: "1911",
        category: "Chemistry",
        motivation: "In recognition of her services to the advancement of chemistry by the discovery of radium and polonium."
      },
      {
        name: "Tu Youyou",
        year: "2015",
        category: "Medicine",
        motivation: "For her discoveries concerning a novel therapy against Malaria (artemisinin)."
      },
      {
        name: "Frederick Banting",
        year: "1923",
        category: "Medicine",
        motivation: "For the discovery of insulin, transforming diabetes care around the world."
      },
      {
        name: "Alice Munro",
        year: "2013",
        category: "Literature",
        motivation: "Master of the contemporary short story."
      },
      {
        name: "Toni Morrison",
        year: "1993",
        category: "Literature",
        motivation: "Who in novels characterized by visionary force and poetic import, gives life to an essential aspect of American reality."
      },
      {
        name: "Lester B. Pearson",
        year: "1957",
        category: "Peace",
        motivation: "For organizing the United Nations Emergency Force to resolve the Suez Canal Crisis."
      },
      {
        name: "Claudia Goldin",
        year: "2023",
        category: "Economics",
        motivation: "For having advanced our understanding of women's labour market outcomes."
      }
    ];

    const GAMES = [
      {
        id: "reunions",
        num: "01",
        name: "Reunions",
        short: "24 boards · 4 hidden groups",
        desc: "Sort 16 archival tiles into 4 hidden thematic groups across 4 difficulty tiers—now expanded to 24 unique Nobel-themed boards (daily play free, unlimited practice with Pro).",
        trivia: {
          q: "Which pair of Nobel laureates are both Canadian-born or Canadian-affiliated Physics winners?",
          options: ["Donna Strickland & Arthur McDonald", "Marie Curie & Niels Bohr", "Enrico Fermi & Max Planck", "Richard Feynman & Kip Thorne"],
          answer: 0,
          note: "Both Donna Strickland (2018) and Arthur B. McDonald (2015) received the Nobel Prize in Physics."
        }
      },
      {
        id: "quartle",
        num: "02",
        name: "Quartle",
        short: "24 boards · 20-tile word builder",
        desc: "Combine 20 letter chunks to discover five hidden four-tile words and constructible bonus words—expanded to 24 verified boards with Pro unlimited practice and best-score stats.",
        trivia: {
          q: "How many Nobel Prize categories are tracked in Laureate's offline archive?",
          options: ["Four categories", "Five categories", "Six categories", "Eight categories"],
          answer: 2,
          note: "Physics, Chemistry, Physiology or Medicine, Literature, Peace, and Economic Sciences."
        }
      },
      {
        id: "laureate-mini",
        num: "03",
        name: "Laureate Mini",
        short: "24 verified 5×5 crosswords",
        desc: "Brisk 5×5 daily crosswords blending everyday vocabulary with clever nods to science, literature, and history—now featuring 24 verified grids and Pro fastest-time tracking.",
        trivia: {
          q: "What chemical element discovered by Marie and Pierre Curie is named after Poland?",
          options: ["Radium", "Polonium", "Actinium", "Thorium"],
          answer: 1,
          note: "Polonium (atomic number 84) was named in 1898 after Marie Curie's native Poland."
        }
      },
      {
        id: "laureate-word",
        num: "04",
        name: "Laureate Word",
        short: "108+ curated 5-letter words",
        desc: "Deduce a 5-letter Nobel surname or science term in 6 tries from 108 curated words plus dynamic archive surnames—with 1–6 guess distribution tracking in Laureate Pro.",
        trivia: {
          q: "Which five-letter prize category was awarded to Lester B. Pearson in 1957?",
          options: ["PEACE", "ATOMS", "PRIZE", "NOBEL"],
          answer: 0,
          note: "Canadian diplomat Lester B. Pearson won the 1957 Nobel Peace Prize."
        }
      },
      {
        id: "daily-archive-quiz",
        num: "05",
        name: "Daily Archive Quiz",
        short: "40+ offline questions & dynamic rounds",
        desc: "Five daily multiple-choice questions generated from over a century of cached archive records, backed by 40 curated offline fallback questions and unlimited Pro practice rounds.",
        trivia: {
          q: "Who won the 2013 Nobel Prize in Literature as 'master of the contemporary short story'?",
          options: ["Margaret Atwood", "Alice Munro", "Kazuo Ishiguro", "Annie Ernaux"],
          answer: 1,
          note: "Canadian author Alice Munro was awarded the 2013 Nobel Prize in Literature."
        }
      },
      {
        id: "word-search",
        num: "06",
        name: "Word Search",
        short: "87+ curated terms · 9×9 grids",
        desc: "Find hidden laureate surnames and science terms across 9×9 grids powered by 87 curated terms and dynamic archive records, with fastest solve times tracked in Laureate Pro.",
        trivia: {
          q: "Which public read-only API keeps Laureate's local Room archive current when online?",
          options: ["Nobel Prize API v2.1", "Wikipedia Graph API", "OpenLibrary REST v3", "CrossRef Works API"],
          answer: 0,
          note: "Laureate syncs read-only HTTPS updates from api.nobelprize.org (Nobel Prize API v2.1)."
        }
      }
    ];

    const tabs = previewShell.querySelectorAll(".preview-tab");
    const panels = previewShell.querySelectorAll(".preview-panel");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetId = tab.getAttribute("aria-controls");
        tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
        panels.forEach((p) => {
          p.hidden = p.id !== targetId;
        });
      });
    });

    // Archive Search & Category Filter
    const searchInput = document.getElementById("archiveSearchInput");
    const catContainer = document.getElementById("archiveCatPills");
    const recordsContainer = document.getElementById("laureateRecords");
    let activeCat = "All";
    let archiveQuery = "";

    function renderArchive() {
      if (!recordsContainer) return;
      const q = archiveQuery.trim().toLowerCase();
      const filtered = SAMPLE_LAUREATES.filter((item) => {
        const catMatch = activeCat === "All" || item.category === activeCat;
        if (!catMatch) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.year.includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.motivation.toLowerCase().includes(q)
        );
      });

      if (filtered.length === 0) {
        recordsContainer.innerHTML = `<p class="record-motivation" style="grid-column: 1 / -1; padding: 1.5rem 0;">No sample laureates match "${archiveQuery.replace(/</g, "&lt;")}". Try searching "Curie", "2024", or "Physics".</p>`;
        return;
      }

      recordsContainer.innerHTML = filtered
        .slice(0, 6)
        .map(
          (item) => `
          <article class="record-card">
            <div class="record-meta">
              <span>${item.category}</span>
              <span>${item.year}</span>
            </div>
            <h3 class="record-name">${item.name}</h3>
            <p class="record-motivation">${item.motivation}</p>
          </article>`
        )
        .join("");
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        archiveQuery = e.target.value;
        renderArchive();
      });
    }

    if (catContainer) {
      catContainer.addEventListener("click", (e) => {
        const btn = e.target.closest(".cat-pill");
        if (!btn) return;
        activeCat = btn.dataset.cat;
        catContainer.querySelectorAll(".cat-pill").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderArchive();
      });
    }

    renderArchive();

    // 6 Daily Games Explorer + Interactive Mini-Trivia
    const gamesGrid = document.getElementById("gamesGrid");
    const gameSpotlight = document.getElementById("gameSpotlight");
    let activeGameId = GAMES[0].id;

    function renderGames() {
      if (!gamesGrid || !gameSpotlight) return;
      gamesGrid.innerHTML = GAMES.map(
        (g) => `
        <button type="button" class="game-tile ${g.id === activeGameId ? "active" : ""}" data-game="${g.id}" aria-pressed="${g.id === activeGameId}">
          <div class="game-tile-top">
            <strong>${g.name}</strong>
            <span class="game-tile-num">${g.num}</span>
          </div>
          <span>${g.short}</span>
        </button>`
      ).join("");

      const current = GAMES.find((g) => g.id === activeGameId) || GAMES[0];
      gameSpotlight.innerHTML = `
        <div class="game-spotlight-header">
          <h3>${current.name}</h3>
          <span class="mono" style="color: var(--dark-gold);">Mode ${current.num} / 06</span>
        </div>
        <p>${current.desc}</p>
        <div class="mini-trivia">
          <span class="eyebrow">Try a Sample Clue</span>
          <p class="mini-trivia-q">${current.trivia.q}</p>
          <div class="trivia-options" role="group" aria-label="Answer choices">
            ${current.trivia.options
              .map(
                (opt, idx) =>
                  `<button type="button" class="trivia-opt" data-opt="${idx}">${opt}</button>`
              )
              .join("")}
          </div>
          <p class="trivia-feedback" id="triviaFeedback" aria-live="polite"></p>
        </div>
      `;

      const opts = gameSpotlight.querySelectorAll(".trivia-opt");
      const feedback = document.getElementById("triviaFeedback");
      opts.forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = Number(btn.dataset.opt);
          const isRight = picked === current.trivia.answer;
          opts.forEach((o, idx) => {
            o.disabled = true;
            if (idx === current.trivia.answer) o.classList.add("correct");
            else if (idx === picked && !isRight) o.classList.add("incorrect");
          });
          if (feedback) {
            feedback.textContent = (isRight ? "Correct — " : "Not quite — ") + current.trivia.note;
          }
        });
      });
    }

    if (gamesGrid) {
      gamesGrid.addEventListener("click", (e) => {
        const tile = e.target.closest(".game-tile");
        if (!tile) return;
        activeGameId = tile.dataset.game;
        renderGames();
      });
      renderGames();
    }
  }

  /* ------------------------------------------------------------------------
     6. Support / FAQ Search, Category Filter & Expand/Collapse All
     ------------------------------------------------------------------------ */
  const faqAccordion = document.getElementById("faqAccordion");
  if (faqAccordion) {
    const faqSearch = document.getElementById("faqSearch");
    const faqFilters = document.getElementById("faqFilters");
    const faqEmpty = document.getElementById("faqEmpty");
    const toggleAllBtn = document.getElementById("toggleAllFaqs");
    const allDetails = Array.from(faqAccordion.querySelectorAll("details.faq-details"));

    let activeCategory = "All";
    let query = "";

    function syncToggleAllState() {
      if (!toggleAllBtn) return;
      const visible = allDetails.filter((d) => !d.hidden);
      const allOpen = visible.length > 0 && visible.every((d) => d.open);
      toggleAllBtn.setAttribute("aria-expanded", String(allOpen));
      toggleAllBtn.textContent = allOpen ? "Collapse all" : "Expand all";
    }

    function filterFaqs() {
      const q = query.trim().toLowerCase();
      let visibleCount = 0;

      allDetails.forEach((d) => {
        const cat = d.dataset.category || "";
        const text = d.textContent.toLowerCase();
        const catMatch = activeCategory === "All" || cat === activeCategory;
        const textMatch = !q || text.includes(q);
        const show = catMatch && textMatch;
        d.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (faqEmpty) {
        faqEmpty.hidden = visibleCount > 0;
      }
      syncToggleAllState();
    }

    if (faqSearch) {
      faqSearch.addEventListener("input", (e) => {
        query = e.target.value;
        filterFaqs();
      });
    }

    if (faqFilters) {
      faqFilters.addEventListener("click", (e) => {
        const chip = e.target.closest(".filter-chip");
        if (!chip) return;
        activeCategory = chip.dataset.cat;
        faqFilters.querySelectorAll(".filter-chip").forEach((c) => {
          const selected = c === chip;
          c.classList.toggle("active", selected);
          c.setAttribute("aria-selected", String(selected));
        });
        filterFaqs();
      });
    }

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        const expand = toggleAllBtn.getAttribute("aria-expanded") !== "true";
        allDetails.forEach((d) => {
          if (!d.hidden) d.open = expand;
        });
        syncToggleAllState();
      });
    }

    faqAccordion.addEventListener(
      "toggle",
      (e) => {
        if (e.target.matches("details.faq-details")) {
          syncToggleAllState();
        }
      },
      { capture: true }
    );

    syncToggleAllState();
  }
})();
