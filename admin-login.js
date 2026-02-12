(() => {
  const form = document.getElementById("adminLoginForm");
  const msg = document.getElementById("msg");
  const toggle = document.getElementById("togglePass");
  const pass = document.getElementById("password");

  toggle?.addEventListener("click", () => {
    pass.type = pass.type === "password" ? "text" : "password";
  });

  function setMsg(text) {
    msg.textContent = text || "";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setMsg("");

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setMsg(data.message || "بيانات الأدمن غلط");
        return;
      }

      // لو صح، حوله للصفحة الرئيسية للأدمن
      window.location.href = data.redirectTo || "/admin";

    } catch (err) {
      setMsg("حصل خطأ… جرّب تاني.");
    }
  });
})();
