// public/js/about.js
(() => {
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  const animateNumber = (el, target, { prefix = "", suffix = "", duration = 1200 } = {}) => {
    if (el.dataset.animated === "1") return;
    el.dataset.animated = "1";

    const start = 0;
    const startTime = performance.now();

    const step = (now) => {
      const t = (now - startTime) / duration;
      const p = clamp(t, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic

      const value = Math.round(start + (target - start) * eased);
      el.textContent = `${prefix}${value}${suffix}`;

      if (p < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const counters = Array.from(document.querySelectorAll(".mk7-counter[data-target]"));

  // ✅ لو المتصفح مش بيدعم IntersectionObserver: شغل كل حاجة فورًا بدون Errors
  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("active"));

    counters.forEach((el) => {
      const raw = el.getAttribute("data-target");
      const target = Number(raw);
      const prefix = el.getAttribute("data-prefix") || "";
      const suffix = el.getAttribute("data-suffix") || "";

      if (!Number.isFinite(target)) {
        el.textContent = raw;
        return;
      }
      el.textContent = `${prefix}${target}${suffix}`;
    });

    return;
  }

  // ===== Reveal Observer =====
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("active");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  // ===== Counters Observer =====
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const raw = el.getAttribute("data-target");
        const target = Number(raw);

        if (!Number.isFinite(target)) {
          el.textContent = raw;
          counterObserver.unobserve(el);
          return;
        }

        const prefix = el.getAttribute("data-prefix") || "";
        const suffix = el.getAttribute("data-suffix") || "";
        const duration = clamp(600 + target * 0.5, 800, 1800);

        animateNumber(el, target, { prefix, suffix, duration });
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((el) => {
    const prefix = el.getAttribute("data-prefix") || "";
    el.textContent = `${prefix}0`;
    counterObserver.observe(el);
  });
})();
