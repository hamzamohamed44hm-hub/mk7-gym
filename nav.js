// js/nav.js
(function () {
  const navbar = document.querySelector(".navbar");
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (!navbar) return;

  // ====== INTRO: hide navbar while intro is visible ======
  (function introGate() {
    const intro = document.getElementById("intro");
    if (!intro) {
      navbar.classList.remove("intro-hide");
      return;
    }

    // navbar already has intro-hide from HTML (best), but keep safety:
    navbar.classList.add("intro-hide");

    const check = () => {
      const el = document.getElementById("intro");
      if (!el) {
        navbar.classList.remove("intro-hide");
        return;
      }

      const cs = getComputedStyle(el);
      const op = parseFloat(cs.opacity || "1");

      const hidden =
        cs.display === "none" ||
        cs.visibility === "hidden" ||
        op < 0.05 ||
        el.offsetHeight === 0 ||
        el.offsetWidth === 0;

      if (hidden) {
        navbar.classList.remove("intro-hide");
      } else {
        requestAnimationFrame(check);
      }
    };

    requestAnimationFrame(check);
  })();

  // ====== Mobile Overlay ======
  function openMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add("open");
    mobileMenu.setAttribute("aria-hidden", "false");
    document.body.classList.add("mk7-lock");
    document.body.classList.add("mk7-menu-open"); // fallback blur
    navbar.classList.remove("hide"); // لو كان مخفي
  }

  function closeMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("mk7-lock");
    document.body.classList.remove("mk7-menu-open");
  }

  function toggleMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.contains("open") ? closeMenu() : openMenu();
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      // لو لسه في intro، متفتحش
      if (navbar.classList.contains("intro-hide")) return;
      toggleMenu();
    });

    mobileMenu.addEventListener("click", (e) => {
      if (e.target === mobileMenu) closeMenu();
    });

    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  // ===== Active Link (desktop + mobile) =====
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar nav ul a, #mobileMenu a").forEach((a) => {
    const href = (a.getAttribute("href") || "").split("/").pop();
    if (href === current) a.classList.add("active");
  });

  // ===== Hide on scroll down / show on scroll up (transparent always) =====
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;

    // أثناء الـ intro: خلي الناف مخفي
    if (navbar.classList.contains("intro-hide")) {
      lastY = y;
      ticking = false;
      return;
    }

    // لو الموبايل منيو مفتوحة متخفيش الناف
    if (mobileMenu && mobileMenu.classList.contains("open")) {
      navbar.classList.remove("hide");
      lastY = y;
      ticking = false;
      return;
    }

    const goingDown = y > lastY;

    if (y < 80) {
      navbar.classList.remove("hide");
    } else {
      if (goingDown) navbar.classList.add("hide");
      else navbar.classList.remove("hide");
    }

    lastY = y;
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  });
  // ===== Account Menu Toggle =====
const accountBtn = document.getElementById("accountBtn");
const accountMenu = document.getElementById("accountMenu");

if (accountBtn && accountMenu) {
  accountBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = accountMenu.getAttribute("aria-hidden") === "true";
    accountMenu.setAttribute("aria-hidden", String(!isHidden));
  });

  // اقفل المينيو لو دوست بره
  document.addEventListener("click", (e) => {
    if (!accountMenu.contains(e.target) && e.target !== accountBtn) {
      accountMenu.setAttribute("aria-hidden", "true");
    }
  });
}
})();
