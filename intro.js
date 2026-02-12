window.addEventListener("load", () => {

    const intro = document.getElementById("intro");
    const logo = document.querySelector(".intro-content img");
    const title = document.querySelector(".intro-content h1");
    const subtitle = document.querySelector(".intro-content p");
    const loader = document.querySelector(".loader");
             
    // Initial states
    logo.style.transform = "scale(0)";
    logo.style.opacity = "0";

    title.style.opacity = "0";
    title.style.letterSpacing = "20px";

    subtitle.style.opacity = "0";
    subtitle.style.transform = "translateY(20px)";

    loader.style.opacity = "0";

    /* ================= LOGO ANIMATION ================= */
    setTimeout(() => {
        logo.style.transition = "1.2s ease";
        logo.style.transform = "scale(1)";
        logo.style.opacity = "1";
        logo.style.filter = "drop-shadow(0 0 25px red)";
    }, 300);

    /* ================= TITLE ================= */
    setTimeout(() => {
        title.style.transition = "1s ease";
        title.style.opacity = "1";
        title.style.letterSpacing = "6px";
    }, 900);

    /* ================= SUBTITLE ================= */
    setTimeout(() => {
        subtitle.style.transition = "0.8s ease";
        subtitle.style.opacity = "1";
        subtitle.style.transform = "translateY(0)";
    }, 1500);

    /* ================= LOADER ================= */
    setTimeout(() => {
        loader.style.transition = "0.6s ease";
        loader.style.opacity = "1";
    }, 2000);

    /* ================= EXIT INTRO (FIXED) ================= */
setTimeout(() => {

    intro.style.transition = "1s ease";
    intro.style.opacity = "0";
    intro.style.pointerEvents = "none";

    document.body.style.overflow = "auto";

}, 4200);

/* ================= REMOVE INTRO COMPLETELY ================= */
    setTimeout(() => {
        intro.remove();
    }, 5200);

});
window.addEventListener("load", () => {
    const intro = document.getElementById("intro");

    if (intro) {
        document.body.classList.add("has-intro");

        setTimeout(() => {
            intro.style.display = "none";
            document.body.classList.remove("has-intro");
            document.body.classList.add("intro-done");
        }, 3000); // نفس مدة الانترو
    }
});
