/* =====================================================================
   HEADER & FOOTER JS
   - Header scroll state
   - Mobile menu toggle + submenus
   - Desktop dropdown menus
   - Footer year
   - Menu popover placement
   - Contact form (reusable)
   ===================================================================== */

/* =====================================================================
   1) Header scroll state
   ===================================================================== */
(function () {
  const header =
    document.querySelector(".header") || document.getElementById("header");
  if (!header) return;

  const onScroll = () => {
    const isScrolled = window.scrollY > 10;
    header.classList?.toggle("is-scrolled", isScrolled);
    if (header.dataset) header.dataset.scrolled = String(isScrolled);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();

/* =====================================================================
   2) Mobile menu toggle + submenus
   ===================================================================== */
(function () {
  const toggle =
    document.getElementById("mobileToggle") ||
    document.getElementById("menuBtn");
  const menu =
    document.getElementById("mobileMenu") ||
    document.getElementById("mobileNav");

  if (!menu) return;

  function closeAllMobileSubmenus() {
    menu.querySelectorAll(".m-sub").forEach((ul) => {
      ul.classList.add("hidden");
      ul.dataset.open = "false";
    });
    menu.querySelectorAll("[aria-controls]").forEach((trig) => {
      trig.setAttribute("aria-expanded", "false");
      const arrow = trig.querySelector(".m-arrow");
      if (arrow) arrow.style.transform = "";
    });
  }

  function setMobileMenuMaxHeight() {
    const vv =
      (window.visualViewport && window.visualViewport.height) ||
      window.innerHeight ||
      document.documentElement.clientHeight ||
      0;

    const headerEl =
      document.querySelector(".header") || document.getElementById("header");

    let topBarH = 0;
    if (headerEl) {
      const row = headerEl.querySelector(".flex.items-center.justify-between");
      const container = headerEl.querySelector(".mx-auto");
      const target = row || container || headerEl;
      if (target && typeof target.getBoundingClientRect === "function") {
        topBarH = Math.ceil(target.getBoundingClientRect().height);
      }
    }

    const usable = Math.max(0, Math.floor(vv - topBarH));
    menu.style.minHeight = usable + "px";
    menu.style.maxHeight = usable + "px";
    menu.style.overflowY = "auto";
    menu.style.webkitOverflowScrolling = "touch";
  }

  if (toggle) {
    toggle.addEventListener("click", () => {
      const isHidden = menu.classList.toggle("hidden");
      toggle.setAttribute("aria-expanded", String(!isHidden));

      const icon = toggle.querySelector("i");
      if (icon) {
        icon.className = isHidden ? "bi bi-list text-xl" : "bi bi-x text-xl";
      }

      closeAllMobileSubmenus();
      if (!isHidden) setMobileMenuMaxHeight();
    });
  }

  if (window.matchMedia) {
    matchMedia("(min-width: 1200px)").addEventListener("change", (e) => {
      if (e.matches) {
        closeAllMobileSubmenus();
        menu.classList.add("hidden");
        menu.style.minHeight = "";
        menu.style.maxHeight = "";
        menu.style.overflowY = "";
        menu.style.webkitOverflowScrolling = "";

        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
          const icon = toggle.querySelector("i");
          if (icon) icon.className = "bi bi-list text-xl";
        }
      }
    });
  }

  window.addEventListener(
    "resize",
    () => {
      if (!menu.classList.contains("hidden")) setMobileMenuMaxHeight();
    },
    { passive: true }
  );

  window.addEventListener("orientationchange", () => {
    if (!menu.classList.contains("hidden")) setMobileMenuMaxHeight();
  });

  // Submenus within mobile menu (click-to-toggle)
  menu.addEventListener("click", (e) => {
    const t = e.target.closest(
      "#mobileMenu [aria-controls], #mobileNav [aria-controls]"
    );
    if (!t) return;
    e.preventDefault();

    const subId = t.getAttribute("aria-controls");
    const sub = document.getElementById(subId);
    if (!sub) return;

    function getLevelRoot(ul) {
      const anc = ul.parentElement?.closest(".m-sub, #mobileMenu, #mobileNav");
      return anc || menu;
    }

    function closeTree(root) {
      root.classList.add("hidden");
      root.dataset.open = "false";

      const tt = menu.querySelector(`[aria-controls="${root.id}"]`);
      if (tt) {
        tt.setAttribute("aria-expanded", "false");
        const a = tt.querySelector(".m-arrow");
        if (a) a.style.transform = "";
      }

      root.querySelectorAll(".m-sub").forEach((u) => {
        u.classList.add("hidden");
        u.dataset.open = "false";
        const ttt = menu.querySelector(`[aria-controls="${u.id}"]`);
        if (ttt) {
          ttt.setAttribute("aria-expanded", "false");
          const aa = ttt.querySelector(".m-arrow");
          if (aa) aa.style.transform = "";
        }
      });
    }

    const isOpen =
      sub.dataset.open === "true" && !sub.classList.contains("hidden");
    if (isOpen) {
      closeTree(sub);
      return;
    }

    const levelRoot = getLevelRoot(sub);
    menu.querySelectorAll(".m-sub").forEach((u) => {
      if (u !== sub && getLevelRoot(u) === levelRoot) closeTree(u);
    });

    sub.classList.remove("hidden");
    sub.dataset.open = "true";
    t.setAttribute("aria-expanded", "true");

    const a = t.querySelector(".m-arrow");
    if (a) a.style.transform = "rotate(90deg)";
  });

  const obs = new MutationObserver(() => {
    if (menu.classList.contains("hidden")) {
      closeAllMobileSubmenus();
    }
  });
  obs.observe(menu, { attributes: true, attributeFilter: ["class"] });
})();

/* =====================================================================
   3) Desktop dropdown menus (hover & click, accessible)
   ===================================================================== */
(function () {
  const pairs = [
    { btn: "aboutBtn", menu: "aboutMenu" },
    { btn: "scholarBtn", menu: "scholarMenu" },
    { btn: "eventsBtn", menu: "eventsMenu" },
  ];

  const HIDE = [
    "opacity-0",
    "translate-y-2",
    "invisible",
    "pointer-events-none",
  ];
  const SHOW = ["opacity-100", "translate-y-0"];

  function show(menuEl, btnEl) {
    HIDE.forEach((c) => menuEl.classList.remove(c));
    SHOW.forEach((c) => menuEl.classList.add(c));
    btnEl.setAttribute("aria-expanded", "true");
  }

  function hide(menuEl, btnEl) {
    SHOW.forEach((c) => menuEl.classList.remove(c));
    HIDE.forEach((c) => menuEl.classList.add(c));
    btnEl.setAttribute("aria-expanded", "false");
  }

  function hideAll(exceptId) {
    pairs.forEach(({ btn, menu }) => {
      if (menu === exceptId) return;
      const m = document.getElementById(menu);
      const b = document.getElementById(btn);
      if (m && b) hide(m, b);
    });
  }

  const mqlDesktop =
    window.matchMedia && window.matchMedia("(min-width: 1024px)");

  pairs.forEach(({ btn, menu }) => {
    const btnEl = document.getElementById(btn);
    const menuEl = document.getElementById(menu);
    if (!btnEl || !menuEl) return;

    let closeTimer;

    function openNow() {
      hideAll(menu);
      show(menuEl, btnEl);
    }

    function scheduleClose() {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => hide(menuEl, btnEl), 120);
    }

    function cancelClose() {
      clearTimeout(closeTimer);
    }

    // Click toggles
    btnEl.addEventListener("click", (e) => {
      const open = btnEl.getAttribute("aria-expanded") === "true";
      if (open) hide(menuEl, btnEl);
      else {
        hideAll(menu);
        show(menuEl, btnEl);
      }

      const href = btnEl.getAttribute("href") || "";
      if (href === "#" || href === "" || href.startsWith("javascript:")) {
        e.preventDefault();
      }
    });

    // Hover (desktop only)
    [btnEl, menuEl].forEach((el) => {
      el.addEventListener("mouseenter", () => {
        if (!mqlDesktop || !mqlDesktop.matches) return;
        cancelClose();
        openNow();
      });
      el.addEventListener("mouseleave", () => {
        if (!mqlDesktop || !mqlDesktop.matches) return;
        scheduleClose();
      });
    });

    // Keyboard
    btnEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        hide(menuEl, btnEl);
        btnEl.blur();
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        openNow();
        const first = menuEl.querySelector("a,button");
        if (first) first.focus();
      }
    });

    menuEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        hide(menuEl, btnEl);
        btnEl.focus();
      }
    });

    // Ensure menus start hidden
    hide(menuEl, btnEl);
  });

  // Click outside
  document.addEventListener("click", (e) => {
    const anyMenu = pairs.some(({ menu }) =>
      document.getElementById(menu)?.contains(e.target)
    );
    const anyBtn = pairs.some(
      ({ btn }) =>
        document.getElementById(btn) === e.target ||
        document.getElementById(btn)?.contains(e.target)
    );
    if (!anyMenu && !anyBtn) {
      hideAll();
    }
  });
})();

/* =====================================================================
   4) Footer year
   ===================================================================== */
(function () {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* =====================================================================
   5) Menu popover placement (desktop fine-tune)
   ===================================================================== */
(function () {
  const nav = document.querySelector(".header nav");
  if (!nav) return;

  const panels = Array.from(document.querySelectorAll(".menu-pop"));

  function place(trigger, panel) {
    const navRect = nav.getBoundingClientRect
      ? nav.getBoundingClientRect()
      : { left: 0, right: 0, top: 0 };
    const tRect = trigger.getBoundingClientRect
      ? trigger.getBoundingClientRect()
      : { left: 0, width: 0, bottom: 0 };
    const pW = panel.offsetWidth || 280;
    const centerX = tRect.left + tRect.width / 2;

    let left = centerX - pW / 2;
    const minL = navRect.left + 8;
    const maxL = navRect.right - pW - 8;
    left = Math.max(minL, Math.min(left, maxL));

    panel.style.left = left - navRect.left + "px";
    panel.style.top = tRect.bottom - navRect.top + 20 + "px";
  }

  function wire(trigger, panel) {
    if (!trigger || !panel) return;

    let hideTimer;

    function open() {
      clearTimeout(hideTimer);
      place(trigger, panel);
      panel.classList.remove(
        "invisible",
        "opacity-0",
        "translate-y-2",
        "pointer-events-none"
      );
      panel.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    }

    function close() {
      hideTimer = setTimeout(() => {
        panel.classList.add(
          "invisible",
          "opacity-0",
          "translate-y-2",
          "pointer-events-none"
        );
        panel.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }, 120);
    }

    trigger.addEventListener("mouseenter", open);
    trigger.addEventListener("focusin", open);
    trigger.addEventListener("mouseleave", () => {
      if (!panel.matches(":hover")) close();
    });
    panel.addEventListener("mouseenter", () => clearTimeout(hideTimer));
    panel.addEventListener("mouseleave", close);

    trigger.addEventListener("click", (e) => {
      const href = trigger.getAttribute("href") || "";
      if (href === "#" || href === "" || href.startsWith("javascript:")) {
        e.preventDefault();
      }
    });

    window.addEventListener("resize", () => {
      if (panel.classList.contains("is-open")) place(trigger, panel);
    });

    window.addEventListener(
      "scroll",
      () => {
        if (panel.classList.contains("is-open")) place(trigger, panel);
      },
      { passive: true }
    );
  }

  panels.forEach((panel) => {
    const trigger = document.querySelector(`[aria-controls="${panel.id}"]`);
    wire(trigger, panel);
  });
})();

/* =====================================================================
   6) Contact form (global, reusable)
   ===================================================================== */
(function () {
  // Form validation + simple rate limit
  const form = document.getElementById("contactForm");
  const msg = document.getElementById("formMsg");
  const submitBtn = document.getElementById("submitBtn");
  let lastSubmit = 0;

  if (!form || !msg || !submitBtn) return; // form yoxdursa, heç nə eləmə

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);

    if (data.get("extra_info")) {
      msg.textContent = "Submission blocked.";
      return;
    }

    const now = Date.now();
    if (now - lastSubmit < 60000) {
      msg.textContent = "Please wait a minute before sending again.";
      return;
    }

    // OPTIONAL CHAINING YOXDUR ARTIQ – sadə trim
    const name = (data.get("name") || "").trim();
    const email = (data.get("email") || "").trim();
    const subject = (data.get("subject") || "").trim();
    const message = (data.get("message") || "").trim();

    let valid = true;

    function setInvalid(id, ok) {
      const input = document.getElementById(id);
      if (!input) return;
      input.setAttribute("aria-invalid", (!ok).toString());
      if (!ok && valid) {
        input.focus({ preventScroll: true });
      }
      valid = valid && ok;
    }

    setInvalid("name", !!name);
    setInvalid("email", /.+@.+\..+/.test(email || ""));
    setInvalid("subject", !!subject);
    setInvalid("message", !!message);

    if (!valid) {
      msg.textContent = "Please fix the highlighted fields.";
      return;
    }

    submitBtn.disabled = true;
    msg.textContent = "Sending…";

    try {
      // Demo only — no network per requirement. Simulate success.
      await new Promise((r) => setTimeout(r, 800));
      lastSubmit = now;
      msg.textContent = "Thank you! Your message has been received.";
      form.reset();
    } catch (err) {
      msg.textContent = "Something went wrong. Please try again.";
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
