/* ================= ANIMATIONS.JS ================= */
/* Scroll based animations & reveal effects */

const animatedElements = [];

/* ================= REGISTER ELEMENT ================= */
function registerAnimation(el, options) {
    animatedElements.push({
        element: el,
        options: options,
        shown: false
    });

    // initial state
    el.style.opacity = "0";
    el.style.transform = options.from;
}

/* ================= OBSERVER ================= */
function animateOnScroll() {
    animatedElements.forEach(item => {
        const rect = item.element.getBoundingClientRect();

        if (rect.top < window.innerHeight - item.options.offset && !item.shown) {
            item.shown = true;
            item.element.style.transition = item.options.transition;
            item.element.style.opacity = "1";
            item.element.style.transform = item.options.to;
        }
    });
}

/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", () => {

    /* ===== SECTIONS ===== */
    document.querySelectorAll(".about, .plans, .gallery, .cta, .location").forEach(section => {
        registerAnimation(section, {
            from: "translateY(60px)",
            to: "translateY(0)",
            transition: "1s ease",
            offset: 100
        });
    });

    /* ===== AREA CARDS ===== */
    document.querySelectorAll(".area-card").forEach((card, index) => {
        registerAnimation(card, {
            from: `translateY(80px) scale(0.95)`,
            to: "translateY(0) scale(1)",
            transition: `0.8s ease ${index * 0.15}s`,
            offset: 150
        });
    });

    /* ===== PLAN CARDS ===== */
    document.querySelectorAll(".plan-card").forEach((card, index) => {
        registerAnimation(card, {
            from: "translateY(60px)",
            to: "translateY(0)",
            transition: `0.6s ease ${index * 0.2}s`,
            offset: 120
        });
    });

    /* ===== GALLERY IMAGES ===== */
    document.querySelectorAll(".gallery-grid img").forEach((img, index) => {
        registerAnimation(img, {
            from: "scale(0.8)",
            to: "scale(1)",
            transition: `0.6s ease ${index * 0.08}s`,
            offset: 150
        });
    });

    /* ===== COUNTERS ===== */
    document.querySelectorAll(".counter-box").forEach((box, index) => {
        registerAnimation(box, {
            from: "translateY(40px)",
            to: "translateY(0)",
            transition: `0.5s ease ${index * 0.15}s`,
            offset: 120
        });
    });

    /* ===== CTA TEXT ===== */
    document.querySelectorAll(".cta h2, .cta p, .cta .btn").forEach((el, index) => {
        registerAnimation(el, {
            from: "translateY(30px)",
            to: "translateY(0)",
            transition: `0.5s ease ${index * 0.15}s`,
            offset: 100
        });
    });

    animateOnScroll();
});

/* ================= SCROLL LISTENER ================= */
window.addEventListener("scroll", animateOnScroll);

/* ================= HOVER MICRO INTERACTIONS ================= */
document.querySelectorAll(".area-card, .plan-card").forEach(card => {
    card.addEventListener("mouseenter", () => {
        card.style.boxShadow = "0 20px 40px rgba(255,0,0,0.3)";
    });

    card.addEventListener("mouseleave", () => {
        card.style.boxShadow = "none";
    });
});

/* ================= DEPTH EFFECT ================= */
window.addEventListener("mousemove", e => {
    const depthElements = document.querySelectorAll(".hero-content h1, .hero-content p");

    depthElements.forEach((el, index) => {
        const x = (window.innerWidth / 2 - e.pageX) / (30 + index * 10);
        const y = (window.innerHeight / 2 - e.pageY) / (30 + index * 10);

        el.style.transform = `translate(${x}px, ${y}px)`;
    });
});
