/*
  KABAKA'S JOURNAL - SHARED SCRIPT
  Small enhancements only. Every page already works without this file:
  theme switch, mobile menu, article search, reading progress,
  copy-link button, contact form submission and old-link redirects.
*/
(function () {
  "use strict";

  var root = document.body.getAttribute("data-root") || "";
  var $ = function (s, el) { return (el || document).querySelector(s); };

  /* ---------- theme ---------- */
  var themeBtn = $("#themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = $("#menuToggle");
  var nav = $("#nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- reading progress ---------- */
  var bar = $("#progress");
  if (bar) {
    window.addEventListener("scroll", function () {
      var d = document.documentElement;
      var max = d.scrollHeight - d.clientHeight;
      bar.style.width = (max > 0 ? (d.scrollTop / max) * 100 : 0) + "%";
    }, { passive: true });
  }

  /* ---------- search ---------- */
  var toggle = $("#searchToggle");
  var row = $("#searchRow");
  var input = $("#searchInput");
  var results = $("#searchResults");
  var loaded = false;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadIndex(cb) {
    if (window.SEARCH_INDEX) { cb(); return; }
    if (loaded) return;
    loaded = true;
    var s = document.createElement("script");
    s.src = root + "js/search-index.js";
    s.onload = cb;
    s.onerror = function () { results.innerHTML = '<p class="search-empty">Search is unavailable right now.</p>'; };
    document.head.appendChild(s);
  }

  function runSearch() {
    var q = input.value.trim().toLowerCase();
    if (!q) { results.innerHTML = ""; return; }
    var words = q.split(/\s+/).filter(Boolean);
    var scored = [];
    (window.SEARCH_INDEX || []).forEach(function (p) {
      var title = p.title.toLowerCase();
      var tags = p.tags.join(" ").toLowerCase();
      var rest = (p.category + " " + p.excerpt).toLowerCase();
      var score = 0;
      var matchedAll = words.every(function (w) {
        var hit = false;
        if (title.indexOf(w) > -1) { score += 3; hit = true; }
        if (tags.indexOf(w) > -1) { score += 2; hit = true; }
        if (rest.indexOf(w) > -1) { score += 1; hit = true; }
        return hit;
      });
      if (matchedAll) scored.push({ p: p, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    if (!scored.length) {
      results.innerHTML = '<p class="search-empty">No articles found. Try a different word.</p>';
      return;
    }
    results.innerHTML = scored.slice(0, 8).map(function (r) {
      return '<a class="search-hit" href="' + root + "articles/" + encodeURIComponent(r.p.slug) + '/">' +
        '<span class="search-cat">' + esc(r.p.category) + "</span>" +
        '<span class="search-title">' + esc(r.p.title) + "</span></a>";
    }).join("");
  }

  if (toggle && row && input && results) {
    toggle.addEventListener("click", function () {
      row.hidden = !row.hidden;
      toggle.setAttribute("aria-expanded", row.hidden ? "false" : "true");
      if (!row.hidden) { loadIndex(function () {}); input.focus(); }
      else { input.value = ""; results.innerHTML = ""; }
    });
    input.addEventListener("input", function () { loadIndex(runSearch); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !row.hidden) { row.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
  }

  /* ---------- copy article link ---------- */
  var copy = $("#copyLink");
  if (copy) {
    copy.addEventListener("click", function () {
      var label = copy.querySelector("span:last-child");
      var done = function () { if (label) { label.textContent = "Copied!"; setTimeout(function () { label.textContent = "Copy Link"; }, 2200); } };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(done, function () { window.prompt("Copy this article link:", window.location.href); });
      } else {
        window.prompt("Copy this article link:", window.location.href);
      }
    });
  }

  /* ---------- contact form (works without JavaScript too) ---------- */
  var form = $("#contactForm");
  var status = $("#formStatus");
  if (form && status && window.fetch) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      status.className = "form-status";
      status.textContent = "Sending...";
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (r.ok) {
            form.reset();
            status.className = "form-status ok";
            status.textContent = "Thank you. Your message has been sent.";
          } else { throw new Error("failed"); }
        })
        .catch(function () {
          status.className = "form-status error";
          status.textContent = "Sorry, the message could not be sent. Please try again or use the email address above.";
        })
        .then(function () { btn.disabled = false; });
    });
  }

  /* ---------- redirect old #links from before each page had its own address ---------- */
  var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (h && root === "" && document.body.querySelector(".home-intro")) {
    var go = null;
    if (h === "about") go = "about.html";
    else if (h === "contact") go = "contact.html";
    else if (h === "home") go = "./";
    else if (h.indexOf("cat-") === 0) go = "category/" + h.slice(4) + "/";
    else if (h.indexOf("tag-") === 0) go = "articles/";
    else {
      loadIndex(function () {
        var hit = (window.SEARCH_INDEX || []).filter(function (p) { return p.slug === h; })[0];
        if (hit) location.replace("articles/" + hit.slug + "/");
      });
    }
    if (go) location.replace(go);
  }
})();
