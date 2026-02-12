// public/js/auth.js
(async function () {
  const openPages = new Set(["/login.html", "/register.html", "/admin-login.html"]);

  if (openPages.has(window.location.pathname)) return;

  try {
    const res = await fetch("/api/me", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });

    // لو أنت فاتح من Live Server أو أي مكان مش عليه API
    if (res.status === 404) {
      console.warn("Auth check: /api/me not found. Open the site via Node server (localhost:3001).");
      return;
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
      const next = encodeURIComponent(window.location.pathname);
      window.location.href = `/login.html?next=${next}`;
    }
  } catch (e) {
    const next = encodeURIComponent(window.location.pathname);
    window.location.href = `/login.html?next=${next}`;
  }
})();
