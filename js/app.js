
(() => {
  "use strict";

  const pageElements = [...document.querySelectorAll("[data-page]")];
  const docElements = [...document.querySelectorAll("[data-doc]")];
  const nav = document.getElementById("nav");
  const menuToggle = document.getElementById("menu-toggle");
  const themeToggle = document.getElementById("theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  const knownPages = new Set(
    pageElements.map((element) => element.dataset.page)
  );

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let revealObserver = null;
  let routeAnimationFrame = null;

  /* ========================================
     ROUTING
  ======================================== */

  function getRoute() {
    const hash = window.location.hash.slice(1) || "home";

    if (hash.startsWith("docs")) {
      return { page: "docs", document: hash };
    }

    return {
      page: knownPages.has(hash) ? hash : "home",
      document: null
    };
  }

  function updateNavigation(route) {
    document.querySelectorAll(".main-nav a").forEach((link) => {
      const target = link.getAttribute("href").slice(1);
      const active = target === route.page;

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    document.querySelectorAll(".docs-sidebar a").forEach((link) => {
      const target = link.getAttribute("href").slice(1);
      const active =
        route.page === "docs" && target === route.document;

      link.classList.toggle("active", active);

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function closeMobileMenu() {
    nav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }

  /* ========================================
     SCROLL REVEAL
  ======================================== */

  function initScrollReveal(container) {
    if (!container) return;

    const revealSelectors = [
      ".section-heading",
      ".section-lead",
      ".feature-card",
      ".screenshot-placeholder",
      ".status-row",
      ".roadmap-list li",
      ".spec-row",
      ".note",
      ".download-panel",
      ".community-links > a",
      ".cta-panel",
      ".steps-list li",
      ".release-list li"
    ].join(", ");
    const elements = container.querySelectorAll(revealSelectors);

    if (revealObserver) {
      revealObserver.disconnect();
    }

    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.remove("reveal");
        element.classList.add("is-visible");
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    elements.forEach((element, index) => {
      element.classList.remove("is-visible");
      element.classList.add("reveal");

      // Small stagger between adjacent elements.
      element.style.setProperty(
        "--reveal-delay",
        `${Math.min(index % 4, 3) * 75}ms`
      );

      revealObserver.observe(element);
    });
  }

  /* ========================================
     PAGE TRANSITIONS
  ======================================== */

  function animatePage(page) {
    if (!page) return;

    page.classList.remove("page-enter");

    // Restart the CSS animation.
    void page.offsetWidth;

    page.classList.add("page-enter");

    initScrollReveal(page);
  }

  function renderRoute() {
    const route = getRoute();
    let activeDocument = route.document;

    pageElements.forEach((element) => {
      element.hidden = element.dataset.page !== route.page;
    });

    if (route.page === "docs") {
      let matchedDocument = false;

      docElements.forEach((element) => {
        const visible = element.dataset.doc === route.document;
        element.hidden = !visible;

        if (visible) matchedDocument = true;
      });

      if (!matchedDocument) {
        activeDocument = "docs";

        docElements.forEach((element) => {
          element.hidden = element.dataset.doc !== "docs";
        });
      }
    }

    updateNavigation({
      ...route,
      document: activeDocument
    });

    closeMobileMenu();

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "instant" : "smooth"
    });

    if (routeAnimationFrame !== null) {
      cancelAnimationFrame(routeAnimationFrame);
    }

    routeAnimationFrame = requestAnimationFrame(() => {
      const activePage = pageElements.find(
        (element) => !element.hidden
      );

      animatePage(activePage);
      routeAnimationFrame = null;
    });
  }

  /* ========================================
     THEME
  ======================================== */

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;

    const isDark = theme === "dark";

    themeToggle.textContent = isDark ? "Light" : "Dark";

    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );

    themeColor?.setAttribute(
      "content",
      isDark ? "#101010" : "#f3f3f4"
    );

    try {
      localStorage.setItem("s7ven-theme", theme);
    } catch {
      // Theme remains active for the current session.
    }
  }

  function loadTheme() {
    try {
      return localStorage.getItem("s7ven-theme") || "light";
    } catch {
      return "light";
    }
  }

  /* ========================================
     CLIPBOARD
  ======================================== */

  function setupCopyButtons() {
    document.querySelectorAll(".copy-button").forEach((button) => {
      button.addEventListener("click", async () => {
        const code = button.parentElement.querySelector("code");
        const value = code ? code.innerText : "";
        const originalLabel = button.textContent;

        try {
          await navigator.clipboard.writeText(value);
          button.textContent = "Copied";
        } catch {
          button.textContent = "Copy unavailable";
        }

        window.setTimeout(() => {
          button.textContent = originalLabel;
        }, 1600);
      });
    });
  }

  /* ========================================
     EVENT LISTENERS
  ======================================== */

  window.addEventListener("hashchange", renderRoute);

  menuToggle?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );
  });

  themeToggle?.addEventListener("click", () => {
    const current =
      document.documentElement.dataset.theme || "light";

    setTheme(current === "dark" ? "light" : "dark");
  });

  /* ========================================
     INITIALIZATION
  ======================================== */

  setTheme(loadTheme());
  setupCopyButtons();
  renderRoute();
})();
