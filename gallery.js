/* GALLERY.JS — Stable Lightbox for .grid-item images */

document.addEventListener("DOMContentLoaded", () => {
  const images = Array.from(document.querySelectorAll(".grid-item img"));
  if (!images.length) return;

  // Reveal on scroll (optional class)
  const items = Array.from(document.querySelectorAll(".grid-item"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("show");
      });
    },
    { rootMargin: "120px" }
  );
  items.forEach((it) => io.observe(it));

  // Lightbox
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <div class="lightbox-content" role="dialog" aria-modal="true">
      <button class="close" aria-label="Close">×</button>
      <button class="prev" aria-label="Previous">‹</button>
      <img class="lightbox-img" alt="Gallery Preview" />
      <button class="next" aria-label="Next">›</button>
      <div class="lightbox-caption"></div>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lbImg = lightbox.querySelector(".lightbox-img");
  const lbCaption = lightbox.querySelector(".lightbox-caption");
  const btnPrev = lightbox.querySelector(".prev");
  const btnNext = lightbox.querySelector(".next");
  const btnClose = lightbox.querySelector(".close");

  let currentIndex = 0;

  function openAt(i) {
    currentIndex = i;
    const img = images[i];

    lbImg.src = img.currentSrc || img.src;
    lbCaption.textContent = img.alt || "MK7 Gallery";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function close() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  function next() {
    openAt((currentIndex + 1) % images.length);
  }

  function prev() {
    openAt((currentIndex - 1 + images.length) % images.length);
  }

  images.forEach((img, i) => img.addEventListener("click", () => openAt(i)));

  btnClose.addEventListener("click", close);
  btnNext.addEventListener("click", next);
  btnPrev.addEventListener("click", prev);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });

  window.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // Touch swipe
  let startX = 0;
  lightbox.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
  });
  lightbox.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const diff = endX - startX;
    if (diff > 60) prev();
    if (diff < -60) next();
  });
});
