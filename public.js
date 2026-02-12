document.addEventListener("DOMContentLoaded", () => {
  // متمنعش تنقل الروابط
  // هنا بس بنعمل Active للينك الحالي (اختياري)
  const current = (location.pathname.split("/").pop() || "").toLowerCase();

  document.querySelectorAll("a[href]").forEach((a) => {
    const href = (a.getAttribute("href") || "").split("?")[0].split("#")[0];
    if (!href || href.startsWith("http") || href.startsWith("#")) return;

    const clean = href.replace(/^\//, "").toLowerCase();
    if (clean === current) a.classList.add("active");
  });
});
