document.addEventListener("DOMContentLoaded", () => {
  const msg = document.getElementById("msg");
  const otpBox = document.getElementById("otpBox");
  const btnSendOtp = document.getElementById("btnSendOtp");
  const form = document.getElementById("regForm");

  function setMsg(text) {
    msg.textContent = text || "";
  }

  let otpSent = false;

  // ==== إرسال OTP ====
  btnSendOtp.addEventListener("click", async () => {
    setMsg("جاري إرسال الكود...");
    btnSendOtp.disabled = true;

    try {
      const payload = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        password: document.getElementById("password").value,
        gym_code: document.getElementById("gym_code").value.trim(),
      };

      if (!payload.name || !payload.email || !payload.phone || !payload.password) {
        setMsg("الرجاء ملء جميع الحقول المطلوبة");
        btnSendOtp.disabled = false;
        return;
      }

      const r = await fetch("/api/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await r.json();

      if (!r.ok || !data.ok) {
        setMsg(data.message || "فشل إرسال الكود");
        return;
      }

      otpSent = true;
      otpBox.style.display = "block";
      setMsg("تم إرسال الكود إلى بريدك الإلكتروني");

    } catch (e) {
      console.error(e);
      setMsg("حصل خطأ… جرّب تاني");
    } finally {
      btnSendOtp.disabled = false;
    }
  });

  // ==== التحقق وإنشاء الحساب ====
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!otpSent) {
      setMsg("من فضلك أرسل كود التحقق أولاً");
      return;
    }

    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      password: document.getElementById("password").value,
      gym_code: document.getElementById("gym_code").value.trim(),
      code: document.getElementById("code").value.trim(),
    };

    if (!payload.code) {
      setMsg("الرجاء إدخال كود التحقق");
      return;
    }

    try {
      const r = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await r.json();

      if (!r.ok || !data.ok) {
        setMsg(data.message || "فشل إنشاء الحساب");
        return;
      }

      window.location.href = data.redirectTo || "/index.html";

    } catch (e) {
      console.error(e);
      setMsg("حصل خطأ… جرّب تاني");
    }
  });
});
