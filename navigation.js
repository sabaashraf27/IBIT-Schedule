/* =========================================================
   navigation.js  —  Shared client-side navigation for
   IBIT Schedule project.

   Handles:
     • Main Dashboard  → Student Portal button
     • Student Dashboard back  → Main Dashboard
     • Cancelled / Free Aud / Master Schedule pages
         - back button → Student Dashboard
         - auto-injects a "Back" button if the page has none
     • All batch (F22 / F23 / F24 / F25) section pages
         - back button → Student Dashboard
         - "Change Batch" button → Student Dashboard
     • Student Dashboard batch dropdown sections → correct
       batch HTML page (mapping below)

   USAGE: include this single file at the bottom of every
   HTML page:
       <script src="../JS/navigation.js"></script>     (for IBIT-Schedule pages)
       <script src="JS/navigation.js"></script>        (for HTML/* pages)
   ========================================================= */

(function () {
  "use strict";

  /* -------- helpers ------------------------------------- */

  // Resolve a path relative to the HTML/ folder, regardless
  // of which sub-folder the current page lives in.
  function htmlBase() {
    var path = window.location.pathname;
    // If we're inside .../HTML/IBIT-Schedule/...  -> need to go up one
    if (/\/IBIT-Schedule\//i.test(path)) return "../";
    return "";
  }

  function go(relativeFromHtmlFolder) {
    window.location.href = htmlBase() + relativeFromHtmlFolder;
  }

  // Safely attach a click handler that overrides anything
  // already bound (we want OUR navigation to win).
  function bindNav(el, href) {
    if (!el) return;
    el.onclick = function (e) {
      if (e) e.preventDefault();
      window.location.href = href;
    };
    el.style.cursor = "pointer";
  }

  /* -------- where am I? --------------------------------- */

  var page = (window.location.pathname.split("/").pop() || "").toLowerCase();

  /* =========================================================
     1) MAIN DASHBOARD  (IBIT-Schedule/Main-Dashboard.html)
        → Student Portal button must open Student Dashboard
     ========================================================= */
  if (page === "main-dashboard.html") {
    var studentBtn = document.querySelector(".student-div button");
    bindNav(studentBtn, "../Student DashBoard.html");
  }

  /* =========================================================
     2) STUDENT DASHBOARD
        - back button   → Main Dashboard
        - stat cards    → Cancelled / Free Aud / Master Sched
        - batch items   → correct batch HTML
     ========================================================= */
  if (page === "student dashboard.html" || page === "student%20dashboard.html") {

    // Back button
    var backBtn = document.querySelector(".btn-back");
    bindNav(backBtn, "IBIT-Schedule/Main-Dashboard.html");

    // Fix stat-card targets (HTML uses placeholder filenames)
    var cards = document.querySelectorAll(".stat-card");
    cards.forEach(function (card) {
      var label = (card.querySelector(".stat-card__label") || {}).textContent || "";
      label = label.trim().toLowerCase();
      if (label.indexOf("cancel") !== -1) bindNav(card, "cancelled.html");
      else if (label.indexOf("free")   !== -1) bindNav(card, "FREE AUD.html");
      else if (label.indexOf("master") !== -1) bindNav(card, "Master schedule.html");
    });

    // ---- Batch / section → HTML mapping --------------------
    // Keys are lower-case "batch|section"   (F25 also has program prefix)
    var BATCH_MAP = {
      // F22
      "f22|morning a"       : "F22MA.html",
      "f22|morning b"       : "F22 MB.html",
      "f22|afternoon a"     : "F22AA.html",
      "f22|afternoon b"     : "F22AB.html",
      // F23
      "f23|morning a"       : "F23MA.html",
      "f23|morning b"       : "F23MB.html",
      "f23|afternoon a"     : "F23AA.html",
      "f23|afternoon b"     : "F23AB.html",
      // F24
      "f24|morning a"       : "f24 morning a.html",
      "f24|morning b"       : "f24 morning b.html",
      "f24|afternoon a"     : "f24 afternoon a.html",
      "f24|afternoon b"     : "f24 afternoon b .html",
      // F25 — BBIT
      "f25|bbit|morning a"   : "f25 BBIT morning a.html",
      "f25|bbit|morning b"   : "f25 BBIT morning b.html",
      "f25|bbit|afternoon a" : "f25 BBIT afternoon a.html",
      "f25|bbit|afternoon b" : "f25 BBIT afternoon b .html",
      "f25|bbit|evening a"   : "f25 BBIT evening a.html",
      "f25|bbit|evening b"   : "f25 BBIT evening b .html",
      // F25 — BSBA
      "f25|bsba|morning a"   : "F25-BSBA-MA.html",
      "f25|bsba|morning b"   : "F25-BSBA_MB.html",
      "f25|bsba|afternoon a" : "f25 BSBA afternoon a.html",
      "f25|bsba|afternoon b" : "f25 BSBA afternoon b.html",
      "f25|bsba|evening a"   : "f25 BSBA evening a.html",
      "f25|bsba|evening b"   : "F25-BSBA-EB.html"
    };

    // Override the page's `selectSection` with one that
    // actually navigates. We keep F25's two-step UX
    // (program first) handled by the existing showF25Sections.
    window.selectSection = function (event, batch, section) {
      if (event) event.stopPropagation();

      var key;
      var b = (batch || "").toLowerCase().trim();
      var s = (section || "").toLowerCase().trim();

      // Batch may arrive as: "f25", "f25 bbit", or "f25 bsba"
      if (b.indexOf("f25") === 0) {
        var program = "";
        // 1) program embedded in batch arg ("f25 bbit")
        var parts = b.split(/\s+/);
        if (parts.length > 1) {
          program = parts[1];
        } else {
          // 2) fall back to current program label in the DOM
          var label = document.getElementById("f25-program-label");
          if (label && label.textContent) {
            // e.g. "BBIT — Sections"  ->  "bbit"
            program = label.textContent.trim().split(/\s+/)[0].toLowerCase();
          }
        }
        key = "f25|" + program + "|" + s;
      } else {
        key = b + "|" + s;
      }

      var target = BATCH_MAP[key];
      if (target) {
        window.location.href = target;
      } else {
        console.warn("No page mapped for batch/section:", key);
      }
    };
  }

  /* =========================================================
     3) SUB-PAGES that should go BACK to Student Dashboard
        (cancelled, free aud, master schedule, every batch
         section page)
     ========================================================= */
  var STUDENT_DASH = "Student DashBoard.html";

  function isBatchPage(p) {
    // Any HTML file in /HTML/ that starts with 'f' followed by digits,
    // OR matches our known F25-BSBA-* dash-style names.
    return /^f\d{2}/i.test(p) || /^f25-bsba/i.test(p);
  }

  var subPagesToStudent = [
    "cancelled.html",
    "free aud.html",
    "free%20aud.html",
    "master schedule.html",
    "master%20schedule.html"
  ];

  if (subPagesToStudent.indexOf(page) !== -1 || isBatchPage(page)) {

    // Existing back button (batch + cancelled pages have one)
    var bb = document.querySelector(".btn-back");

    // For Free Aud and Master Schedule there is no back button —
    // inject one at the very top of <body>.
    if (!bb && (page.indexOf("free aud") !== -1 || page.indexOf("master schedule") !== -1)) {
      bb = document.createElement("button");
      bb.type = "button";
      bb.textContent = "← Back";
      bb.setAttribute("aria-label", "Go back to Student Dashboard");
      bb.style.cssText = [
        "position:fixed",
        "top:14px",
        "left:14px",
        "z-index:9999",
        "padding:8px 14px",
        "font:600 14px/1 system-ui, sans-serif",
        "color:#fff",
        "background:#2563eb",
        "border:none",
        "border-radius:8px",
        "cursor:pointer",
        "box-shadow:0 4px 10px rgba(0,0,0,.15)"
      ].join(";");
      document.body.insertBefore(bb, document.body.firstChild);
    }

    bindNav(bb, STUDENT_DASH);

    // Change Batch button (only on batch pages)
    var changeBtn = document.querySelector(".btn-change-batch");
    bindNav(changeBtn, STUDENT_DASH);
  }
})();
