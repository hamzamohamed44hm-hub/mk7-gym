document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("togglePass");
  const pass = document.getElementById("password");
  toggle?.addEventListener("click", () => {
    pass.type = pass.type === "password" ? "text" : "password";
  });

  const form = document.getElementById("loginForm");
  const msg = document.getElementById("msg");
  const btn = document.getElementById("btnLogin");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    btn.disabled = true;

    try {
      const identifier = document.getElementById("identifier").value.trim();
      const password = document.getElementById("password").value;

      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ identifier, password }),
      });

      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) {
        msg.textContent = data?.message || "بيانات الدخول غير صحيحة";
        return;
      }

      window.location.href = data.redirectTo || "/index.html";
    } catch (e) {
      msg.textContent = "حصل خطأ… جرّب تاني.";
      console.error(e);
    } finally {
      btn.disabled = false;
    }
  });
});
