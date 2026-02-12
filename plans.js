/* ====================================================================
   PLANS.JS — MK7 GYM
   Premium Pricing Experience (Fixed)
   ==================================================================== */

const $$ = (selector, scope = document) => scope.querySelector(selector);
const $$$ = (selector, scope = document) => scope.querySelectorAll(selector);

const App = {
  easing: "cubic-bezier(.23, 1, .32, 1)",
};

/* ==============================
   DOM READY
   ============================== */
document.addEventListener("DOMContentLoaded", () => {
  initPlansCore();
  initScrollReveal();
  initBestPlanHighlighter();
  init3DHover();
  initGlowSystem();     // ✅ كانت ناقصة
  initPricePulse();
  initCounters();
  initCTAAnimation();
  initKeyboardNavigation();
  initMobileFriendly();
});

/* ===============================
   1) MAIN INIT
   =============================== */
function initPlansCore() {
  document.documentElement.style.setProperty("--easing", App.easing);

  document.body.classList.add("plans-loaded");

  // Smooth fade
  document.body.style.opacity = 0;
  requestAnimationFrame(() => {
    document.body.style.transition = "opacity .8s var(--easing, ease)";
    document.body.style.opacity = 1;
  });
}

/* ====================================
   2) SCROLL REVEAL
   ==================================== */
function initScrollReveal() {
  const revealItems = $$$(".reveal, .plan-card, .cta-block, .benefit, .pricing-row");
  if (!revealItems.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("shown");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );

  revealItems.forEach((el) => {
    el.classList.add("hidden-before");
    observer.observe(el);
  });
}

/* =========================================
   3) BEST PLAN HIGHLIGHT
   ========================================= */
function initBestPlanHighlighter() {
  const plans = $$$(".plan-card");
  if (!plans.length) return;

  const index = Math.floor(plans.length / 2);
  const bestPlan = plans[index];

  bestPlan?.classList.add("best-plan");

  if (bestPlan && !bestPlan.querySelector(".best-badge")) {
    const badge = document.createElement("div");
    badge.className = "best-badge";
    badge.textContent = "الأفضل مبيعًا";
    bestPlan.appendChild(badge);
  }

  setTimeout(() => bestPlan?.classList.add("pulse"), 1200);
}

/* ======================================
   4) 3D HOVER
   ====================================== */
function init3DHover() {
  const cards = $$$(".plan-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.style.transformStyle = "preserve-3d";
    card.style.perspective = "900px";

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const rotateY = (x / rect.width - 0.5) * 18;
      const rotateX = -(y / rect.height - 0.5) * 18;

      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
    });
  });
}

/* =========================================
   5) GLOW SYSTEM (FIXED)
   - لو CSS عندك بيستخدم --mx/--my هتشتغل
   - ولو مش مستخدمهم مش هتسبب أي مشكلة
   ========================================= */
function initGlowSystem() {
  const cards = $$$(".plan-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * 100;
      const my = ((e.clientY - r.top) / r.height) * 100;

      card.style.setProperty("--mx", `${mx}%`);
      card.style.setProperty("--my", `${my}%`);
      card.classList.add("has-glow");
    });

    card.addEventListener("mouseleave", () => {
      card.classList.remove("has-glow");
    });
  });
}

/* ======================================
   6) PRICE PULSE
   (متوافق مع HTML عندك: .price)
   ====================================== */
function initPricePulse() {
  const prices = $$$(".price");
  if (!prices.length) return;

  prices.forEach((price) => {
    setInterval(() => {
      price.classList.add("pulse-price");
      setTimeout(() => price.classList.remove("pulse-price"), 1200);
    }, 6000);
  });
}

/* ======================================
   7) COUNTERS (لو موجودة)
   ====================================== */
function initCounters() {
  const counters = $$$("[data-count]");
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;

      const el = e.target;
      const target = Number(el.dataset.count || 0);
      if (!target) return;

      let current = 0;
      const step = Math.max(1, Math.floor(target / 80));

      const interval = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(interval);
        }
        el.textContent = current;
      }, 20);

      observer.unobserve(el);
    });
  });

  counters.forEach((c) => observer.observe(c));
}
document.addEventListener("DOMContentLoaded", () => {
  const planSelect = document.getElementById("planSelect");
  const selectedPrice = document.getElementById("selectedPrice");

  const paymentRadios = document.querySelectorAll("input[name='paymentMethod']");
  const paymentNumber = document.getElementById("paymentNumber");
  const transferInstructions = document.getElementById("transferInstructions");

  const receiptUpload = document.getElementById("receiptUpload");
  const uploadStatus = document.getElementById("uploadStatus");

  const confirmPaymentBtn = document.getElementById("confirmPayment");
  const paymentMsg = document.getElementById("paymentMsg");

  // ارقام الدفع
  const paymentInfo = {
    vodafone: {
      number: "201025111151",
      instructions: "حول المبلغ على فودافون كاش: 201025111151"
    },
    etisalat: {
      number: "201025111151",
      instructions: "حول المبلغ على اتصالات كاش: 201025111151"
    },
    instapay: {
      number: "01550040101",
      instructions: "حول المبلغ على انستا باي: 01550040101"
    }
  };

  let selectedPlanPrice = null;
  let selectedPaymentMethod = null;
  let receiptUploaded = false;
  let paymentApproved = false; // لاحقاً من الادمن

  // ===== Step 1: اختيار الخطة =====
  planSelect.addEventListener("change", () => {
    selectedPlanPrice = planSelect.value;
    selectedPrice.textContent = `السعر: ${selectedPlanPrice} جنيه`;
    paymentMsg.textContent = "";
    paymentNumber.textContent = "الرقم سيتم عرضه بعد اختيار طريقة الدفع";
    transferInstructions.textContent = "طريقة التحويل ستظهر هنا";
    paymentRadios.forEach(radio => radio.checked = false);
  });

  // ===== Step 2: اختيار طريقة الدفع =====
  paymentRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      if (!selectedPlanPrice) {
        alert("اختر أولاً الخطة");
        radio.checked = false;
        return;
      }
      selectedPaymentMethod = radio.value;
      const info = paymentInfo[selectedPaymentMethod];
      paymentNumber.textContent = `الرقم: ${info.number}`;
      transferInstructions.textContent = info.instructions;
      paymentMsg.textContent = "";
    });
  });

  // ===== Step 3: رفع صورة التحويل =====
  receiptUpload.addEventListener("change", () => {
    if (receiptUpload.files.length > 0) {
      receiptUploaded = true;
      uploadStatus.textContent = "تم رفع الصورة، جاهز لتأكيد الدفع";
    } else {
      receiptUploaded = false;
      uploadStatus.textContent = "لم يتم رفع صورة بعد";
    }
    paymentMsg.textContent = "";
  });

  // ===== Step 4: تأكيد الدفع =====
  confirmPaymentBtn.addEventListener("click", async () => {
    if (!selectedPlanPrice) {
      alert("اختر أولاً الخطة");
      return;
    }
    if (!selectedPaymentMethod) {
      alert("اختر طريقة الدفع");
      return;
    }
    if (!receiptUploaded) {
      alert("يجب رفع صورة التحويل قبل تأكيد الدفع");
      return;
    }

    // عرض الحالة للمستخدم
    paymentMsg.textContent = "⚠️ الدفع قيد المراجعة، سيتم إشعارك عند الموافقة من الادمن";
    paymentMsg.style.color = "#ff0000";

    // تعطيل عناصر التحكم لمنع تغيير البيانات أثناء المراجعة
    planSelect.disabled = true;
    paymentRadios.forEach(radio => radio.disabled = true);
    receiptUpload.disabled = true;
    confirmPaymentBtn.disabled = true;

    // ===== إرسال البيانات للسيرفر ====
const formData = new FormData();
formData.append("plan", planSelect.options[planSelect.selectedIndex].text);
formData.append("price", selectedPlanPrice);
formData.append("paymentMethod", selectedPaymentMethod);
formData.append("phone", paymentInfo[selectedPaymentMethod].number);
formData.append("planName", planSelect.options[planSelect.selectedIndex].text); // <--- مهم جدًا
formData.append("receipt", receiptUpload.files[0]);
formData.append("amount", selectedPlanPrice);


    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        console.log("تم إرسال الدفع للادمن");
      } else {
        console.error("حدث خطأ في إرسال الدفع");
      }
    } catch (err) {
      console.error("خطأ:", err);
    }
  });

  // ===== Step 5: لو الادمن وافق (مثال) =====
  function approvePayment() {
    paymentApproved = true;
    paymentMsg.textContent = "✅ تم تأكيد الدفع! اذهب للجيم لاستلام العقد وكود الجيم";
    paymentMsg.style.color = "#00ff00";
  }

});


/* ======================================
   8) CTA ANIMATION
   (صفحتك اسمها contact-cta)
   ====================================== */
function initCTAAnimation() {
  const cta = $$(".contact-cta");
  if (!cta) return;

  const btn = cta.querySelector(".cta-btn");
  if (btn) {
    setInterval(() => {
      btn.classList.add("cta-jump");
      setTimeout(() => btn.classList.remove("cta-jump"), 1200);
    }, 7000);
  }
}

/* ======================================
   9) KEYBOARD UX
   ====================================== */
function initKeyboardNavigation() {
  const cards = $$$(".plan-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.setAttribute("tabindex", "0");

    card.addEventListener("focus", () => card.classList.add("focus-card"));
    card.addEventListener("blur", () => card.classList.remove("focus-card"));
  });
}

/* ======================================
   10) RESPONSIVE SUPPORT
   ====================================== */
function initMobileFriendly() {
  const cards = $$$(".plan-card");

  const resetIfMobile = () => {
    if (window.innerWidth < 780) {
      cards.forEach((c) => (c.style.transform = "none"));
    }
  };

  window.addEventListener("resize", resetIfMobile);
  resetIfMobile();
}

/* ======================================
   SAFETY
   ====================================== */
window.onerror = () => {
  document.body.classList.add("js-fallback");
};
