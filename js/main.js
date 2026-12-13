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
    if (metaTheme) metaTheme.setAttribute("content", theme === "light" ? "#ffffff" : "#09090b");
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
    if (!mobileDrawer) return;
    mobileDrawer.hidden = true;
    mobileNavBtn?.setAttribute("aria-expanded", "false");
  };

  mobileNavBtn?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    mobileDrawer.hidden = false;
    mobileNavBtn.setAttribute("aria-expanded", "true");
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

  const commands = [
    { label: "About", hint: "Section", run: () => { location.hash = "#about"; } },
    { label: "Projects", hint: "Section", run: () => { location.hash = "#projects"; } },
    { label: "Learning Journey", hint: "Section", run: () => { location.hash = "#journey"; } },
    { label: "GitHub Activity", hint: "Section", run: () => { location.hash = "#github"; } },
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
    { label: "Open LeetCode (@Vipinpra09)", hint: "External", run: () => window.open("https://leetcode.com/Vipinpra09", "_blank", "noopener") },
    { label: "Download Resume (PDF)", hint: "File", run: () => { window.location.href = "assets/Vipin.CVFinal.pdf"; } },
  ];

  let selectedIdx = 0;
  let filteredCmds = commands;

  const renderCmds = () => {
    if (!cmdList) return;
    if (!filteredCmds.length) {
      cmdList.innerHTML = `<li class="cmd-item"><span>No matching commands</span><span>—</span></li>`;
      return;
    }
    cmdList.innerHTML = filteredCmds
      .map(
        (cmd, idx) =>
          `<li class="cmd-item ${idx === selectedIdx ? "is-selected" : ""}" role="option" data-idx="${idx}"><span>${cmd.label}</span><span>${cmd.hint}</span></li>`
      )
      .join("");
  };

  const openCmd = () => {
    if (!cmdBackdrop || !cmdInput) return;
    cmdBackdrop.hidden = false;
    cmdInput.value = "";
    filteredCmds = commands;
    selectedIdx = 0;
    renderCmds();
    cmdInput.focus();
  };

  const closeCmd = () => {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = true;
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

  /* ---------- GitHub Contribution Heatmap (Banner + Section) ---------- */
  const heatmapEl = $("#github-heatmap");
  const heatmapSummary = $("#heatmap-summary");
  const bannerHeatmapEl = $("#banner-heatmap");
  const bannerHeatmapTag = $("#banner-heatmap-tag");

  if (heatmapEl || bannerHeatmapEl) {
    fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`)
      .then((res) => {
        if (!res.ok) throw new Error("Heatmap API error");
        return res.json();
      })
      .then((data) => {
        const contributions = Array.isArray(data.contributions) ? data.contributions : [];
        if (!contributions.length) throw new Error("No contribution data");
        const total = contributions.reduce((sum, d) => sum + (d.count || 0), 0);
        if (heatmapSummary) {
          heatmapSummary.innerHTML = `<strong>${total}</strong> contributions in the last year`;
        }
        if (bannerHeatmapTag) {
          bannerHeatmapTag.textContent = `@${USERNAME} · ${total} contributions`;
        }
        const cells = contributions
          .map((d) => {
            const lvl = Math.min(4, Math.max(0, Number(d.level) || 0));
            return `<div class="heatmap-cell lvl-${lvl}" title="${d.date}: ${d.count} contribution${d.count === 1 ? "" : "s"}"></div>`;
          })
          .join("");
        const gridHtml = `<div class="heatmap-grid">${cells}</div>`;
        if (heatmapEl) heatmapEl.innerHTML = gridHtml;
        if (bannerHeatmapEl) bannerHeatmapEl.innerHTML = gridHtml;
      })
      .catch(() => {
        if (heatmapEl) {
          heatmapEl.innerHTML = `<p class="heatmap-loading">View live contribution graph on <a href="https://github.com/${USERNAME}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">github.com/${USERNAME}</a>.</p>`;
        }
      });
  }

  /* ---------- GitHub Recent Repositories ---------- */
  const reposEl = $("#repos");
  const langColors = {
    Java: "#b07219",
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Python: "#3572A5",
    "C++": "#f34b7d",
    C: "#555555",
  };

  if (reposEl) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=4`, {
      signal: controller.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((repos) => {
        if (!Array.isArray(repos) || !repos.length) {
          reposEl.innerHTML = `<p class="repo-error">No public repositories found yet. Visit <a href="https://github.com/${USERNAME}" target="_blank" rel="noopener noreferrer">github.com/${USERNAME}</a>.</p>`;
          return;
        }
        reposEl.innerHTML = repos
          .map((repo) => {
            const lang = repo.language || "";
            const color = langColors[lang] || "#8b949e";
            const desc = (repo.description || "No description yet.").replace(/</g, "&lt;");
            const stars = repo.stargazers_count || 0;
            const forks = repo.forks_count || 0;
            return `
              <article class="repo-card">
                <h4>${repo.name}</h4>
                <p>${desc}</p>
                <div class="repo-card__meta">
                  ${lang ? `<span><span class="lang-dot" style="background:${color}"></span>${lang}</span>` : ""}
                  ${stars ? `<span>&#9733; ${stars}</span>` : ""}
                  ${forks ? `<span>Forks: ${forks}</span>` : ""}
                </div>
                <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">Open on GitHub &nearr;</a>
              </article>`;
          })
          .join("");
      })
      .catch(() => {
        reposEl.innerHTML = `<p class="repo-error">Couldn't load repositories right now. Browse them on <a href="https://github.com/${USERNAME}" target="_blank" rel="noopener noreferrer">github.com/${USERNAME}</a>.</p>`;
      })
      .finally(() => clearTimeout(timeoutId));
  }

  /* ---------- Contact Form (mailto handoff) ---------- */
  const form = $("#contact-form");
  const formStatus = $("#form-status");

  const validateField = (input) => {
    const val = input.value.trim();
    const ok = input.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) : val.length > 0;
    input.closest(".form-field")?.classList.toggle("invalid", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  };

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = $$("input, textarea", form);
    if (!fields.map(validateField).every(Boolean)) {
      formStatus.textContent = "Please complete all fields with a valid email address.";
      formStatus.className = "form-status error";
      return;
    }
    const data = new FormData(form);
    const subject = encodeURIComponent(`Portfolio contact from ${String(data.get("name")).trim()}`);
    const body = encodeURIComponent(
      `Name: ${String(data.get("name")).trim()}\nEmail: ${String(data.get("email")).trim()}\n\n${String(data.get("message")).trim()}`
    );
    formStatus.textContent = "Opening your email app with the message prepared.";
    formStatus.className = "form-status success";
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  });

  form &&
    $$("input, textarea", form).forEach((field) => {
      field.addEventListener("blur", () => {
        if (field.value.trim() || field.getAttribute("aria-invalid") === "true") validateField(field);
      });
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
      });
    });

  /* ---------- Footer Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
