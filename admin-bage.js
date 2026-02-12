async function loadTrials() {
  try {
    const res = await fetch("/api/admin/free-trials", {
      credentials: "include"
    });

    if (!res.ok) return;

    const data = await res.json();
    const trials = data.trials || [];

    const tbody = document.querySelector("#trialTable tbody");
    tbody.innerHTML = "";

    trials.forEach(trial => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${trial.name}</td>
        <td>${trial.phone}</td>
        <td>${trial.isFirstTime ? "Yes" : "No"}</td>
        <td>${new Date(trial.selectedDate).toLocaleDateString("ar-EG")}</td>
        <td class="status">${trial.status}</td>
        <td class="actions"></td>
      `;

      const actionsCell = row.querySelector(".actions");

      if (trial.status === "pending") {
        const approveBtn = document.createElement("button");
        approveBtn.textContent = "Approve";

        const rejectBtn = document.createElement("button");
        rejectBtn.textContent = "Reject";

        approveBtn.addEventListener("click", () => {
          updateTrial(trial._id, "approved");
        });

        rejectBtn.addEventListener("click", () => {
          updateTrial(trial._id, "rejected");
        });

        actionsCell.appendChild(approveBtn);
        actionsCell.appendChild(rejectBtn);
      } else {
        actionsCell.textContent = "-";
      }

      tbody.appendChild(row);
    });

  } catch (err) {
    console.error(err);
  }
}

async function updateTrial(id, status) {
  try {
    const res = await fetch(`/api/admin/free-trials/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status })
    });

    if (!res.ok) {
      alert("فشل التحديث");
      return;
    }

    loadTrials();

  } catch (err) {
    console.error(err);
  }
}

document.addEventListener("DOMContentLoaded", loadTrials);
