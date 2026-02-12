/* =========================================================
   ADMIN.JS — USERS + PAYMENTS (FIXED)
========================================================= */

(() => {

  /* ================= USERS ================= */

  const U = {
    tbody: document.getElementById("tbody"),
    q: document.getElementById("q"),
    sort: document.getElementById("sort"),
    btnLogout: document.getElementById("btnLogout"),
    btnRefresh: document.getElementById("btnRefresh"),
    prev: document.getElementById("prev"),
    next: document.getElementById("next"),
    pageNum: document.getElementById("pageNum"),
    countInfo: document.getElementById("countInfo")
  };

  let usersAll = [];
  let usersFiltered = [];
  let page = 1;
  const pageSize = 10;

  // واحد فقط لكل الصفحة
  const fmtDate = d => d ? new Date(d).toLocaleString("ar-EG") : "—";

  function renderUsers() {
    const total = usersFiltered.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    page = Math.min(page, pages);

    U.pageNum.textContent = page;
    U.countInfo.textContent = `إجمالي ${total}`;

    U.tbody.innerHTML = "";

    const slice = usersFiltered.slice((page - 1) * pageSize, page * pageSize);

    if (!slice.length) {
      U.tbody.innerHTML =
        `<tr><td colspan="6">لا يوجد مستخدمين</td></tr>`;
      return;
    }

    slice.forEach(u => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${u.name}</td>
        <td>${u.phone || "—"}</td>
        <td>${u.email}</td>
        <td>${u.gym_code || "—"}</td>
        <td>${fmtDate(u.createdAt)}</td>
      `;
      U.tbody.appendChild(tr);
    });
  }

  function filterUsers() {
    const s = U.q.value.toLowerCase();
    usersFiltered = usersAll.filter(u =>
      [u.name, u.phone, u.email].join(" ").toLowerCase().includes(s)
    );
    page = 1;
    renderUsers();
  }

  async function loadUsers() {
    const r = await fetch("/api/admin/users", { credentials: "include" });
    if (r.status === 401) return location.href = "/admin-login.html";
    const d = await r.json();
    usersAll = d.users || [];
    usersFiltered = usersAll;
    renderUsers();
  }

  /* ================= PAYMENTS ================= */

  const P = {
    tbody: document.getElementById("paymentsTbody")
  };

  async function loadPayments() {
    const r = await fetch("/api/admin/payments", { credentials: "include" });
    if (r.status === 401) return location.href = "/admin-login.html";
    const d = await r.json();

    P.tbody.innerHTML = "";

    if (!d.payments.length) {
      P.tbody.innerHTML =
        `<tr><td colspan="9">لا توجد مدفوعات</td></tr>`;
      return;
    }

    d.payments.forEach(p => {
      const tr = document.createElement("tr");

      const statusBadge = {
        pending: `<span class="badge pending">قيد المراجعة</span>`,
        approved: `<span class="badge approved">تمت الموافقة</span>`,
        rejected: `<span class="badge rejected">تم الرفض</span>`
      }[p.status] || p.status;

      tr.innerHTML = `
        <td>${p.name || p.user?.name || "—"}</td>
        <td>${p.phone || p.user?.phone || "—"}</td>
        <td>${p.plan}</td>
        <td>${p.amount} جنيه</td>
        <td>${p.method}</td>
        <td>${statusBadge}</td>
        <td>${fmtDate(p.createdAt)}</td>
        <td>
  ${p.receiptUrl ? `
    <img 
      src="${p.receiptUrl}" 
      data-img="${p.receiptUrl}"
      class="receipt-thumb"
      title="اضغط للتكبير"
    />
  ` : "—"}
      </td>
        <td></td>
      `;

      // عرض الصورة عند الضغط
      const receiptImg = tr.querySelector("img[data-img]");
      if (receiptImg) {
  receiptImg.addEventListener("click", () => {
    const imgUrl = receiptImg.dataset.img;
          const modal = document.createElement("div");
          modal.style.cssText = `
            position: fixed; inset: 0; background: rgba(0,0,0,0.8);
            display: flex; justify-content: center; align-items: center; z-index: 9999;
          `;
          const img = document.createElement("img");
          img.src = imgUrl;
          img.style.cssText = "max-width: 90%; max-height: 90%; border-radius: 10px; box-shadow: 0 0 20px #000;";
          modal.appendChild(img);
          modal.addEventListener("click", () => modal.remove());
          document.body.appendChild(modal);
        });
      }

      // أزرار الموافقة / الرفض فقط إذا الحالة pending
      if (p.status === "pending") {
        const actionTd = tr.lastElementChild;
        ["approved", "rejected"].forEach(status => {
          const b = document.createElement("button");
          b.textContent = status === "approved" ? "موافقة" : "رفض";
          b.className = `mini ${status}`;
          b.style.marginLeft = "5px";
          b.addEventListener("click", () => updatePayment(p._id, status));
          actionTd.appendChild(b);
        });
      }

      P.tbody.appendChild(tr);
    });
  }

  async function updatePayment(id, status) {
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error("حدث خطأ أثناء تحديث الدفع");
      loadPayments();
    } catch (err) {
      console.error(err);
      alert("فشل تحديث الدفع، حاول مرة أخرى");
    }
  }

  /* ================= EVENTS ================= */

  U.q.oninput = filterUsers;
  U.prev.onclick = () => { page--; renderUsers(); };
  U.next.onclick = () => { page++; renderUsers(); };

  U.btnLogout.onclick = async () => {
    await fetch("/api/logout", { method: "POST", credentials: "include" });
    location.href = "/admin-login.html";
  };

  /* ================= INIT ================= */

  loadUsers();
  loadPayments();

})();
