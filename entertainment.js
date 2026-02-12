/* ======================================
   MK7 ENTERTAINMENT INTERACTIONS
   CSP SAFE VERSION
   ====================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* -------- REVEAL ON SCROLL -------- */
  const reveals = document.querySelectorAll(".reveal");

  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add("active");
        }
      });
    },
    { threshold: 0.15 }
  );

  reveals.forEach(el => revealObserver.observe(el));


  /* -------- PARALLAX SCROLL -------- */
  window.addEventListener("scroll", () => {
    const scrolled = window.scrollY;

    document.querySelectorAll("[data-speed]").forEach(layer => {
      const speed = layer.dataset.speed;
      layer.style.transform = `translateY(${scrolled * speed}px)`;
    });
  });


  /* -------- MOUSE MOVE 3D CARDS -------- */
  const cards = document.querySelectorAll(".mk7-ent-card");

  cards.forEach(card => {

    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = -(y - centerY) / 20;
      const rotateY = (x - centerX) / 20;

      card.style.transform =
        `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });

  });


  /* -------- PARALLAX DEPTH LAYERS -------- */
  const layers = document.querySelectorAll(".parallax-layer");

  window.addEventListener("mousemove", e => {
    const x = (e.clientX / window.innerWidth - 0.5) * 30;
    const y = (e.clientY / window.innerHeight - 0.5) * 30;

    layers.forEach((layer, i) => {
      const depth = (i + 1) * 10;
      layer.style.transform =
        `translate(${x / depth}px, ${y / depth}px)`;
    });
  });

});
