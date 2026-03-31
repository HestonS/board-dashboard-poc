// Board Dashboard POC - static site
// Loads data from data.json and paints the UI.

async function loadData() {
  const res = await fetch("./data.json", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load data.json (${res.status})`);
  return res.json();
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? "—";
}

function renderList(containerId, items) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = "";

  (items || []).forEach(item => {
    const li = document.createElement("li");

    if (typeof item === "string") {
      li.textContent = item;
    } else {
      // object: { title, note }
      const strong = document.createElement("strong");
      strong.textContent = item.title || "Item";
      li.appendChild(strong);

      if (item.note) {
        const small = document.createElement("small");
        small.style.display = "block";
        small.textContent = item.note;
        li.appendChild(small);
      }
    }

    el.appendChild(li);
  });
}

function renderActions(actions) {
  const tbody = document.getElementById("actions");
  if (!tbody) return;

  tbody.innerHTML = "";
  (actions || []).forEach(a => {
    const tr = document.createElement("tr");

    const tdAction = document.createElement("td");
    tdAction.textContent = a.action || "—";

    const tdOwner = document.createElement("td");
    tdOwner.textContent = a.owner || "—";

    const tdDue = document.createElement("td");
    tdDue.textContent = a.due || "—";

    const tdStatus = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status " + (a.status === "Closed" ? "status--closed" : "status--open");
    status.textContent = a.status || "Open";
    tdStatus.appendChild(status);

    tr.appendChild(tdAction);
    tr.appendChild(tdOwner);
    tr.appendChild(tdDue);
    tr.appendChild(tdStatus);

    tbody.appendChild(tr);
  });
}

function renderMilestones(milestones) {
  const el = document.getElementById("milestones");
  if (!el) return;
  el.innerHTML = "";

  (milestones || []).forEach(m => {
    const li = document.createElement("li");

    const title = document.createElement("div");
    title.innerHTML = `<strong>${escapeHtml(m.title || "Milestone")}</strong>`;

    const date = document.createElement("div");
    date.className = "date";
    date.textContent = m.date || "—";

    li.appendChild(title);
    li.appendChild(date);

    el.appendChild(li);
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

(async function init() {
  try {
    const data = await loadData();

    // Header metadata
    setText("lastUpdated", data.lastUpdated);
    setText("version", data.version);
    setText("dataSource", data.dataSource);

    // Environment badge (e.g., POC/UAT/PROD)
    const envBadge = document.getElementById("envBadge");
    if (envBadge && data.environment) envBadge.textContent = data.environment;

    // KPIs
    setText("kpiBudget", data.kpis?.budgetUtilisation ?? "—");
    setText("kpiBudgetTrend", data.kpis?.budgetTrend ?? "—");
    setText("kpiActive", data.kpis?.activeInitiatives ?? "—");
    setText("kpiActiveTrend", data.kpis?.activeTrend ?? "—");
    setText("kpiRisks", data.kpis?.openHighRisks ?? "—");
    setText("kpiRisksTrend", data.kpis?.riskTrend ?? "—");
    setText("kpiCompliance", data.kpis?.complianceStatus ?? "—");
    setText("kpiComplianceTrend", data.kpis?.complianceTrend ?? "—");

    // Lists / tables
    renderList("highlights", data.highlights);
    renderList("risks", data.risks);
    renderActions(data.actions);
    renderMilestones(data.milestones);
  } catch (e) {
    console.error(e);
    document.body.insertAdjacentHTML(
      "afterbegin",
      `<div style="padding:14px;margin:14px;border-radius:14px;border:1px solid rgba(239,68,68,0.35);background:rgba(239,68,68,0.12);color:rgba(255,255,255,0.92);font-family:system-ui">
        <strong>Could not load dashboard data.</strong><br/>
        <span style="opacity:0.8">${escapeHtml(e.message)}</span><br/>
        <span style="opacity:0.8">Tip: If you're opening this file directly from disk (file://), fetch() may be blocked. Host it using any simple web server or SharePoint/Azure static hosting.</span>
      </div>`
    );
  }
})();