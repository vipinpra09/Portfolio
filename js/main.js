(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const USERNAME = "vipinpra09";

  /* ---------- Theme Toggle ---------- */
  const themeBtn = $("#theme-toggle");
  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "light" ? "#f7f7ef" : "#101915");
    try {
      localStorage.setItem("vp-theme", theme);
    } catch (_) {}
  };

  themeBtn?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  /* ---------- Mobile Index Drawer ---------- */
  const mobileNavBtn = $("#mobile-nav-btn");
  const mobileDrawer = $("#mobile-drawer");
  const mobileDrawerClose = $("#mobile-drawer-close");

  const closeDrawer = () => {
    if (!mobileDrawer || mobileDrawer.hidden) return;
    mobileDrawer.hidden = true;
    mobileNavBtn?.setAttribute("aria-expanded", "false");
    mobileNavBtn?.focus();
  };

  mobileNavBtn?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    mobileDrawer.hidden = false;
    mobileNavBtn.setAttribute("aria-expanded", "true");
    mobileDrawerClose?.focus();
  });

  mobileDrawerClose?.addEventListener("click", closeDrawer);
  mobileDrawer?.addEventListener("click", (e) => {
    if (e.target === mobileDrawer) closeDrawer();
  });
  $$(".drawer-link").forEach((link) => link.addEventListener("click", closeDrawer));

  /* ---------- Right INDEX Scrollspy ---------- */
  const indexLinks = $$(".index-link");
  const sections = indexLinks.map((l) => $(l.getAttribute("href"))).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          indexLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === id));
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Command Palette (⌘K / Ctrl+K) ---------- */
  const cmdBackdrop = $("#cmd-backdrop");
  const cmdOpenBtn = $("#cmd-open-btn");
  const cmdInput = $("#cmd-input");
  const cmdList = $("#cmd-list");
  if (cmdInput && cmdList) {
    cmdInput.setAttribute("role", "combobox");
    cmdInput.setAttribute("aria-label", "Search commands");
    cmdInput.setAttribute("aria-controls", "cmd-list");
    cmdInput.setAttribute("aria-expanded", "false");
    cmdInput.setAttribute("aria-autocomplete", "list");
  }

  const commands = [
    { label: "About", hint: "Section", run: () => { location.hash = "#about"; } },
    { label: "Projects", hint: "Section", run: () => { location.hash = "#projects"; } },
    { label: "Open Source Contributions", hint: "Section", run: () => { location.hash = "#open-source"; } },
    { label: "Learning Journey", hint: "Section", run: () => { location.hash = "#journey"; } },
    { label: "LeetCode Activity", hint: "Section", run: () => { location.hash = "#leetcode"; } },
    { label: "Skills & Technologies", hint: "Section", run: () => { location.hash = "#skills"; } },
    { label: "Education", hint: "Section", run: () => { location.hash = "#education"; } },
    { label: "Contact", hint: "Section", run: () => { location.hash = "#contact"; } },
    {
      label: "Toggle Dark / Light Theme",
      hint: "Action",
      run: () => {
        const cur = document.documentElement.getAttribute("data-theme") || "dark";
        applyTheme(cur === "dark" ? "light" : "dark");
      },
    },
    { label: "Open GitHub (@vipinpra09)", hint: "External", run: () => window.open("https://github.com/vipinpra09", "_blank", "noopener") },
    { label: "Open LinkedIn", hint: "External", run: () => window.open("https://www.linkedin.com/in/vipinprajapati7348/", "_blank", "noopener") },
    { label: "Open LeetCode (@vipinpra09)", hint: "External", run: () => window.open("https://leetcode.com/u/vipinpra09/", "_blank", "noopener") },
  ];

  let selectedIdx = 0;
  let filteredCmds = commands;
  let cmdPreviousFocus = null;

  const renderCmds = () => {
    if (!cmdList) return;
    if (!filteredCmds.length) {
      cmdList.innerHTML = `<li class="cmd-item"><span>No matching commands</span><span>—</span></li>`;
      cmdInput?.removeAttribute("aria-activedescendant");
      return;
    }
    cmdList.innerHTML = filteredCmds
      .map(
        (cmd, idx) =>
          `<li id="cmd-option-${idx}" class="cmd-item ${idx === selectedIdx ? "is-selected" : ""}" role="option" aria-selected="${idx === selectedIdx}" data-idx="${idx}"><span>${cmd.label}</span><span>${cmd.hint}</span></li>`
      )
      .join("");
    cmdInput?.setAttribute("aria-activedescendant", `cmd-option-${selectedIdx}`);
  };

  const openCmd = () => {
    if (!cmdBackdrop || !cmdInput || !cmdBackdrop.hidden) return;
    if (mobileDrawer && !mobileDrawer.hidden) closeDrawer();
    cmdPreviousFocus = document.activeElement;
    cmdBackdrop.hidden = false;
    cmdInput.setAttribute("aria-expanded", "true");
    cmdInput.value = "";
    filteredCmds = commands;
    selectedIdx = 0;
    renderCmds();
    cmdInput.focus();
  };

  const closeCmd = () => {
    if (!cmdBackdrop || cmdBackdrop.hidden) return;
    cmdBackdrop.hidden = true;
    cmdInput?.setAttribute("aria-expanded", "false");
    cmdPreviousFocus?.focus();
  };

  cmdOpenBtn?.addEventListener("click", openCmd);
  cmdBackdrop?.addEventListener("click", (e) => {
    if (e.target === cmdBackdrop) closeCmd();
  });

  cmdInput?.addEventListener("input", () => {
    const q = cmdInput.value.trim().toLowerCase();
    filteredCmds = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    selectedIdx = 0;
    renderCmds();
  });

  cmdList?.addEventListener("click", (e) => {
    const item = e.target.closest(".cmd-item[data-idx]");
    if (!item) return;
    const cmd = filteredCmds[Number(item.dataset.idx)];
    closeCmd();
    cmd?.run();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop?.hidden) openCmd();
      else closeCmd();
      return;
    }
    if (cmdBackdrop && !cmdBackdrop.hidden) {
      if (e.key === "Escape") closeCmd();
      else if (e.key === "Tab") { e.preventDefault(); cmdInput?.focus(); }
      else if (e.key === "ArrowDown" && filteredCmds.length) {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % filteredCmds.length;
        renderCmds();
      } else if (e.key === "ArrowUp" && filteredCmds.length) {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + filteredCmds.length) % filteredCmds.length;
        renderCmds();
      } else if (e.key === "Enter" && filteredCmds[selectedIdx]) {
        e.preventDefault();
        const cmd = filteredCmds[selectedIdx];
        closeCmd();
        cmd.run();
      }
    } else if (e.key === "Escape" && mobileDrawer && !mobileDrawer.hidden) {
      closeDrawer();
    } else if (e.key === "Tab" && mobileDrawer && !mobileDrawer.hidden) {
      const focusable = $$('button:not([disabled]), a[href]', mobileDrawer);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Project Category Filters ---------- */
  const filterTabs = $$(".filter-tab");
  const projCards = $$(".proj-card", $("#projects-grid") || document);

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter || "all";
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      });
      projCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(/\s+/);
        card.hidden = !(filter === "all" || cats.includes(filter));
      });
    });
  });

  /* ---------- Recent Open Source Pull Requests ---------- */
  const ossGrid = $("#oss-grid");
  if (ossGrid) {
    const makeOssCard = (pr) => {
      const match = /^https:\/\/github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)\/pull\/(\d+)$/.exec(pr.html_url || "");
      if (!match || !pr.pull_request?.merged_at || typeof pr.title !== "string") return null;
      const card = document.createElement("article");
      card.className = "oss-card";
      const top = document.createElement("div");
      top.className = "oss-card__top";
      const repo = document.createElement("span");
      repo.className = "oss-repo";
      repo.textContent = `${match[1]} / ${match[2]}`;
      const status = document.createElement("span");
      status.className = "oss-status";
      status.textContent = "Merged";
      top.append(repo, status);
      const title = document.createElement("h3");
      title.textContent = pr.title.replace(/^\[BUG\]\s*/i, "");
      const bottom = document.createElement("div");
      bottom.className = "oss-card__bottom";
      const date = document.createElement("time");
      const merged = new Date(pr.pull_request.merged_at);
      if (!Number.isFinite(merged.getTime())) return null;
      date.dateTime = merged.toISOString().slice(0, 10);
      date.textContent = merged.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
      const link = document.createElement("a");
      link.className = "btn-xs btn-xs--ghost";
      link.href = pr.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `PR #${match[3]} ↗`;
      bottom.append(date, link);
      card.append(top, title, bottom);
      return card;
    };
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const query = encodeURIComponent(`is:pr is:merged author:${USERNAME} -user:${USERNAME}`);
    fetch(`https://api.github.com/search/issues?q=${query}&sort=created&order=desc&per_page=4`, { signal: controller.signal })
      .then(res => { if (!res.ok) throw new Error("GitHub search unavailable"); return res.json(); })
      .then(data => {
        const cards = (Array.isArray(data.items) ? data.items : []).map(makeOssCard).filter(Boolean);
        if (cards.length) ossGrid.replaceChildren(...cards);
      })
      .catch(() => {}) // Keep the verified, built-in contributions if GitHub is unavailable.
      .finally(() => clearTimeout(timeout));
  }

  /* ---------- GitHub Contribution Heatmap (Banner) ---------- */
  const bannerHeatmapEl = $("#banner-heatmap");
  const bannerHeatmapTag = $("#banner-heatmap-tag");

  if (bannerHeatmapEl) {
    const githubController = new AbortController();
    const githubTimeout = setTimeout(() => githubController.abort(), 7000);
    fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`, { signal: githubController.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Heatmap API error");
        return res.json();
      })
      .then((data) => {
        const contributions = Array.isArray(data.contributions) ? data.contributions : [];
        if (!contributions.length || contributions.some((d) => !d || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !Number.isInteger(d.count) || d.count < 0)) throw new Error("Invalid contribution data");
        const total = contributions.reduce((sum, d) => sum + (d.count || 0), 0);
        if (bannerHeatmapTag) {
          bannerHeatmapTag.textContent = `@${USERNAME} · ${total} contributions`;
        }
        const cells = contributions
          .map((d) => {
            const lvl = Math.min(4, Math.max(0, Math.floor(Number(d.level) || 0)));
            return `<div class="heatmap-cell lvl-${lvl}" title="${d.date}: ${d.count} contribution${d.count === 1 ? "" : "s"}"></div>`;
          })
          .join("");
        bannerHeatmapEl.innerHTML = `<div class="heatmap-grid">${cells}</div>`;
      })
      .catch(() => {
        bannerHeatmapEl.innerHTML = "";
        if (bannerHeatmapTag) bannerHeatmapTag.textContent = `@${USERNAME} · GitHub activity unavailable`;
      }).finally(() => clearTimeout(githubTimeout));
  }

  /* ---------- Live LeetCode Stats & Submission Heatmap ---------- */
  const lcTotalEl = $("#lc-total");
  const lcHeatmapEl = $("#lc-heatmap");
  const lcHeatmapSummary = $("#lc-heatmap-summary");
  if (lcTotalEl) lcTotalEl.textContent = "Loading…";
  if (lcHeatmapSummary) lcHeatmapSummary.textContent = "Loading submission activity…";

  const renderLeetCodeHeatmap = (calendarObj) => {
    if (!lcHeatmapEl || !calendarObj || typeof calendarObj !== "object") return;
    const now = new Date();
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const dayMs = 86400000;
    const totalDays = 365;
    const startUtc = todayUtc - (totalDays - 1) * dayMs;

    let yearTotal = 0;
    const cells = [];
    for (let i = 0; i < totalDays; i++) {
      const tsMs = startUtc + i * dayMs;
      const tsSec = String(Math.floor(tsMs / 1000));
      const value = Number(calendarObj[tsSec] ?? 0);
      const count = Number.isSafeInteger(value) && value >= 0 ? value : 0;
      yearTotal += count;
      const lvl = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 10 ? 3 : 4;
      const dateStr = new Date(tsMs).toISOString().slice(0, 10);
      cells.push(`<div class="heatmap-cell lvl-${lvl}" title="${dateStr}: ${count} submission${count === 1 ? "" : "s"}"></div>`);
    }
    lcHeatmapEl.innerHTML = `<div class="heatmap-grid">${cells.join("")}</div>`;
    if (lcHeatmapSummary) lcHeatmapSummary.textContent = `${yearTotal} submissions in the past year`;
  };

  if (lcTotalEl || lcHeatmapEl) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);
    fetch(`https://leetcode-api-faisalshohag.vercel.app/${USERNAME}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Number.isInteger(data.totalSolved) || data.totalSolved < 0) throw new Error("Invalid LeetCode response");
        const total = data.totalSolved;
        if (lcTotalEl) lcTotalEl.textContent = String(total);
        let calendar = data.submissionCalendar;
        if (typeof calendar === "string") calendar = JSON.parse(calendar);
        if (!calendar || typeof calendar !== "object" || Array.isArray(calendar)) throw new Error("Invalid submission calendar");
        renderLeetCodeHeatmap(calendar);
      })
      .catch(() => {
        if (lcTotalEl) lcTotalEl.textContent = "Unavailable";
        if (lcHeatmapSummary) lcHeatmapSummary.textContent = "Submission activity unavailable";
        if (lcHeatmapEl) {
          lcHeatmapEl.innerHTML = `<p class="heatmap-loading">View live submission heatmap on <a href="https://leetcode.com/u/${USERNAME}/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">leetcode.com/u/${USERNAME}</a>.</p>`;
        }
      })
      .finally(() => clearTimeout(timeoutId));
  }

  /* The restored contact form has no verified recipient. */
  $("#contact-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = $("#form-status");
    if (status) {
      status.textContent = "Email is not configured yet. Please use the LinkedIn link above.";
      status.className = "form-status error";
    }
  });

  /* ---------- Footer Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
