/* ======================================================
   account.js — MK7 GYM (PRODUCTION)
   Secure | Cookie-based | Real data only
====================================================== */

(async function () {
  try {
    // ================== FETCH ACCOUNT DATA ==================
    const res = await fetch("/api/account", {
      method: "GET",
      credentials: "include" // VERY IMPORTANT
    });

    if (res.status === 401) {
      window.location.href = "/login.html";
      return;
    }

    const data = await res.json();

    // ================== USER INFO ==================
    document.getElementById("userName").textContent =
      data.user?.name || "—";

    document.getElementById("userPhone").textContent =
      data.user?.phone || "—";

    document.getElementById("userEmail").textContent =
      data.user?.email || "—";

    document.getElementById("userCreated").textContent =
      data.user?.createdAt
        ? new Date(data.user.createdAt).toLocaleDateString("ar-EG")
        : "—";
// ================== FREE TRIAL ==================
if (data.freeTrial) {
  const trial = data.freeTrial;
  document.getElementById("trialStatus").textContent = trial.status;
  document.getElementById("trialDate").textContent = new Date(trial.selectedDate).toLocaleDateString("ar-EG");
} else {
  document.getElementById("trialStatus").textContent = "—";
  document.getElementById("trialDate").textContent = "—";
}
    // ================== SUBSCRIPTION ==================
    if (!data.subscription) {
      clearSubscriptionUI();
      return;
    }

    const sub = data.subscription;

    document.getElementById("subStatus").textContent =
      sub.status === "approved"
        ? "✅ مفعل"
        : sub.status === "rejected"
        ? "❌ مرفوض"
        : "⏳ قيد المراجعة";

    document.getElementById("subPlan").textContent =
      sub.plan || "—";

    document.getElementById("subAmount").textContent =
      sub.amount ? sub.amount + " جنيه" : "—";

    document.getElementById("subMethod").textContent =
      sub.method || "—";

    document.getElementById("subUpdated").textContent =
      sub.updatedAt
        ? new Date(sub.updatedAt).toLocaleDateString("ar-EG")
        : "—";

    // ================== FORCE MESSAGE ==================
    if (sub.forceMessage && !sub.messageSeen) {
      showForceMessage(sub.forceMessage, sub.status);
    }

  } catch (err) {
    console.error("ACCOUNT ERROR:", err);
  }
})();

// ================== CLEAR SUB UI ==================
function clearSubscriptionUI() {
  document.getElementById("subStatus").textContent = "—";
  document.getElementById("subPlan").textContent = "—";
  document.getElementById("subAmount").textContent = "—";
  document.getElementById("subMethod").textContent = "—";
  document.getElementById("subUpdated").textContent = "—";
}

// ================== FORCE MESSAGE ==================
function showForceMessage(message, status) {
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.top = 0;
  overlay.style.left = 0;
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.background = "rgba(0,0,0,0.85)";
  overlay.style.display = "flex";
  overlay.style.justifyContent = "center";
  overlay.style.alignItems = "center";
  overlay.style.zIndex = 9999;

  const box = document.createElement("div");
  box.style.background = "#111";
  box.style.color = "#fff";
  box.style.padding = "25px";
  box.style.maxWidth = "400px";
  box.style.textAlign = "center";

  const title = document.createElement("h2");
  title.textContent =
    status === "approved"
      ? "✅ تم تفعيل الاشتراك"
      : "❌ لم يتم تفعيل الاشتراك";

  const text = document.createElement("p");
  text.textContent = message;

  const btn = document.createElement("button");
  btn.textContent = "OK";
  btn.style.marginTop = "15px";

  btn.onclick = async () => {
    await fetch("/api/subscription/seen", {
      method: "POST",
      credentials: "include"
    });
    overlay.remove();
  };

  box.appendChild(title);
  box.appendChild(text);
  box.appendChild(btn);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
}
document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        // لو عندك API Logout
        await fetch("/api/logout", {
          method: "POST",
          credentials: "include"
        });
      } catch (e) {
        // حتى لو السيرفر وقع، نكمّل Logout محلي
        console.warn("Logout API failed, local logout applied");
      }

      // امسح أي بيانات جلسة
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // رجوع لصفحة تسجيل الدخول
      window.location.href = "login.html";
    });
  }
});
