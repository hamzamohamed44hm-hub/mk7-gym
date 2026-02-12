/* ================= HOME.JS ================= */
/* Core interactions & counters & hero effects */

document.addEventListener("DOMContentLoaded", () => {

    /* ================= NAVBAR SCROLL ================= */
    const navbar = document.querySelector(".navbar");

    window.addEventListener("scroll", () => {
        if (window.scrollY > 80) {
            navbar.style.background = "rgba(0,0,0,0.95)";
            navbar.style.boxShadow = "0 5px 20px rgba(255,0,0,0.15)";
        } else {
            navbar.style.background = "rgba(0,0,0,0.9)";
            navbar.style.boxShadow = "none";
        }
    });

    /* ================= SMOOTH SCROLL ================= */
    document.querySelectorAll("a[href^='#']").forEach(link => {
        link.addEventListener("click", e => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute("href"));
            if (target) {
                target.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    /* ================= COUNTERS ================= */
    const counters = document.querySelectorAll(".counter-box h3");
    let counterStarted = false;

    function startCounters() {
        counters.forEach(counter => {
            const target = +counter.dataset.target;
            let count = 0;
            const speed = target / 200;

            const updateCounter = () => {
                count += speed;
                if (count < target) {
                    counter.textContent = Math.floor(count);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target;
                }
            };

            updateCounter();
        });
    }

    window.addEventListener("scroll", () => {
        const countersSection = document.querySelector(".counters");
        const sectionTop = countersSection.getBoundingClientRect().top;

        if (sectionTop < window.innerHeight && !counterStarted) {
            counterStarted = true;
            startCounters();
        }
    });


document.getElementById("freeTrialForm").addEventListener("submit", async function(e) {
  e.preventDefault();

  const name = document.getElementById("trialName").value;
  const phone = document.getElementById("trialPhone").value;
  const isFirstTime = document.getElementById("isFirstTime").value;
  const selectedDate = document.getElementById("trialDate").value;

  const message = document.getElementById("trialMessage");

  if (!isFirstTime) {
    message.innerText = "Please select if it's your first time.";
    return;
  }

  const res = await fetch("/api/free-trial", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({
      name,
      phone,
      isFirstTime: isFirstTime === "true",
      selectedDate
    })
  });

  const data = await res.json();

if (data.ok) { 
    message.style.color = "lightgreen";
    message.innerText = "Your request has been sent. Please wait for admin approval.";
} else {
    message.style.color = "red";
    message.innerText = data.message || "Something went wrong.";
}
});

    /* ================= HERO PARALLAX ================= */
    const hero = document.querySelector(".hero-content");

    window.addEventListener("mousemove", e => {
        const x = (window.innerWidth / 2 - e.pageX) / 30;
        const y = (window.innerHeight / 2 - e.pageY) / 30;

        hero.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    });

    /* ================= BUTTON RIPPLE ================= */
    document.querySelectorAll(".btn").forEach(btn => {
        btn.addEventListener("mouseenter", () => {
            btn.style.boxShadow = "0 0 25px rgba(255,0,0,0.6)";
        });

        btn.addEventListener("mouseleave", () => {
            btn.style.boxShadow = "none";
        });
    });

    /* ================= VIDEO CONTROL ================= */
    const heroVideo = document.querySelector(".hero video");

    if (heroVideo) {
        heroVideo.playbackRate = 0.85;
        heroVideo.addEventListener("mouseenter", () => {
            heroVideo.playbackRate = 1;
        });

        heroVideo.addEventListener("mouseleave", () => {
            heroVideo.playbackRate = 0.85;
        });
    }

    /* ================= GALLERY IMAGE LOAD EFFECT ================= */
    document.querySelectorAll(".gallery-grid img").forEach(img => {
        img.style.opacity = "0";
        img.style.transform = "scale(0.9)";

        img.onload = () => {
            img.style.transition = "0.8s ease";
            img.style.opacity = "1";
            img.style.transform = "scale(1)";
        };
    });

    /* ================= PERFORMANCE ================= */
    window.addEventListener("blur", () => {
        document.body.style.filter = "brightness(0.8)";
    });

    window.addEventListener("focus", () => {
        document.body.style.filter = "brightness(1)";
    });

});
