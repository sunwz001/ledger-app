/* ============ 记账本 App 逻辑 ============ */
(function () {
  "use strict";

  const STORE_KEY = "ledger.records.v1";
  const CAT_KEY = "ledger.cats.v1";

  // 预设分类（使用内联 SVG，确保所有设备图标一致，不依赖系统 emoji 字体）
  const DEFAULT_CATS = {
    expense: [
      { nm: "餐饮" }, { nm: "交通" }, { nm: "购物" }, { nm: "居住" },
      { nm: "娱乐" }, { nm: "医疗" }, { nm: "通讯" }, { nm: "其他" },
    ],
    income: [
      { nm: "工资" }, { nm: "奖金" }, { nm: "理财" }, { nm: "兼职" },
      { nm: "红包" }, { nm: "其他" },
    ],
  };

  const SVGS = {
    expense: {
      餐饮: '<svg viewBox="0 0 24 24"><path d="M4 14c0 3 2.5 5 6 5h4c3.5 0 6-2 6-5H4z" opacity=".3"/><path d="M6 5h2v5H6zm10 0h2v5h-2z"/><path d="M8 5l2-2M16 5l2-2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
      交通: '<svg viewBox="0 0 24 24"><path d="M4 16c0 1.1.9 2 2 2h1v2h2v-2h6v2h2v-2h1c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v9zm2-9h12v4H6V7zm0 6h12v2H6v-2z"/></svg>',
      购物: '<svg viewBox="0 0 24 24"><path d="M7 7V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3h3l1 12H3L4 7h3zm2-3v3h6V4H9z"/></svg>',
      居住: '<svg viewBox="0 0 24 24"><path d="M12 3l10 9h-3v9h-6v-6h-2v6H5v-9H2z"/></svg>',
      娱乐: '<svg viewBox="0 0 24 24"><path d="M2 8h20v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8zm4 3h2v2H6v-2zm10 1a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm4 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>',
      医疗: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>',
      通讯: '<svg viewBox="0 0 24 24"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C9.61 21 3 14.39 3 6c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>',
      其他: '<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/></svg>',
    },
    income: {
      工资: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.83-1.38 2.83-3.12 3.16z"/></svg>',
      奖金: '<svg viewBox="0 0 24 24"><path d="M20 6h-2.18c.11-.31.18-.65.18-1a3 3 0 0 0-3-3c-1.05 0-1.96.63-2.38 1.55-.42-.92-1.33-1.55-2.38-1.55a3 3 0 0 0-3 3c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zM15 4c.55 0 1 .45 1 1s-.45 1-1 1h-2V4h2zm-4 2H9c-.55 0-1-.45-1-1s.45-1 1-1h2v2zm10 13H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 12 7.4l3.38 4.6L17 10.83 14.92 8H20v6z"/></svg>',
      理财: '<svg viewBox="0 0 24 24"><path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z"/></svg>',
      兼职: '<svg viewBox="0 0 24 24"><path d="M20 18c1.1 0 1.99-.9 1.99-2L22 5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2H0c0 1.1.9 2 2 2h20c1.1 0 2-.9 2-2h-4zM4 5h16v11H4V5z"/></svg>',
      红包: '<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>',
      其他: '<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/></svg>',
    },
    fallback: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
  };
  function iconFor(type, name) { return (SVGS[type] && SVGS[type][name]) || SVGS.fallback; }


  // ---------- 存储 ----------
  let records = load();
  let cats = loadCats();

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
    catch (e) { return []; }
  }
  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(records)); }
  function loadCats() {
    try {
      const c = JSON.parse(localStorage.getItem(CAT_KEY));
      if (c && c.expense && c.income) return c;
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_CATS));
  }
  function saveCats() { localStorage.setItem(CAT_KEY, JSON.stringify(cats)); }

  // ---------- 状态 ----------
  const state = {
    type: "expense",
    cat: "",           // 选中分类名
    month: ym(new Date()),   // 当前统计/明细月份 YYYY-MM
    listFilter: "all",
    search: "",
    editId: null,
    editType: "expense",
    editCat: "",
  };

  // ---------- 工具 ----------
  function ym(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fmt(n) {
    const v = Math.round((+n || 0) * 100) / 100;
    return (v < 0 ? "-¥" : "¥") + Math.abs(v).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtShort(n) {
    n = +n || 0;
    if (n >= 10000) return "¥" + (n / 10000).toFixed(1) + "万";
    return "¥" + Math.round(n).toLocaleString("zh-CN");
  }
  function catOf(type, name) {
    return cats[type].find(c => c.nm === name) || { nm: name || "其他" };
  }
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 1800);
  }

  // ---------- 渲染：分类网格 ----------
  function renderCatGrid(targetId, type, selected, onPick) {
    const grid = document.getElementById(targetId);
    grid.innerHTML = "";
    cats[type].forEach(c => {
      const el = document.createElement("div");
      el.className = "cat" + (c.nm === selected ? " active" : "");
      el.innerHTML = `<span class="emo">${iconFor(type, c.nm)}</span><span class="nm">${c.nm}</span>`;
      el.onclick = () => onPick(c.nm);
      grid.appendChild(el);
    });
  }

  // ---------- 顶部「记一笔」----------
  function renderHero() {
    const m = state.month;
    let inc = 0, exp = 0;
    records.forEach(r => { if (r.date.slice(0, 7) === m) { r.type === "income" ? inc += +r.amount : exp += +r.amount; } });
    document.getElementById("heroBalance").textContent = fmt(inc - exp);
    document.getElementById("heroInc").textContent = fmtShort(inc);
    document.getElementById("heroExp").textContent = fmtShort(exp);
  }

  // ---------- 明细列表 ----------
  function renderList() {
    const list = document.getElementById("recordList");
    const [y, m] = state.month.split("-");
    document.getElementById("listMonthLabel").textContent = `${y}年${+m}月`;

    let items = records.filter(r => r.date.slice(0, 7) === state.month);
    if (state.listFilter !== "all") items = items.filter(r => r.type === state.listFilter);
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      items = items.filter(r => (r.note || "").toLowerCase().includes(q) || (r.category || "").toLowerCase().includes(q));
    }
    items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));

    if (!items.length) { list.innerHTML = `<div class="empty">本月还没有记录<br>去「记一笔」添加吧 👆</div>`; return; }

    // 按日期分组
    const groups = {};
    items.forEach(r => { (groups[r.date] = groups[r.date] || []).push(r); });
    list.innerHTML = "";
    Object.keys(groups).sort((a, b) => b < a ? -1 : 1).forEach(date => {
      const dayTotal = { income: 0, expense: 0 };
      groups[date].forEach(r => dayTotal[r.type] += +r.amount);
      const head = document.createElement("div");
      head.className = "group-date";
      head.textContent = `${date}　收 ${fmtShort(dayTotal.income)}　支 ${fmtShort(dayTotal.expense)}`;
      list.appendChild(head);

      groups[date].forEach(r => {
        const c = catOf(r.type, r.category);
        const el = document.createElement("div");
        el.className = "item";
        el.innerHTML = `
          <div class="ico" style="background:${r.type === "income" ? "var(--income-soft)" : "var(--expense-soft)"}">${iconFor(r.type, r.category)}</div>
          <div class="info">
            <div class="cat">${c.nm}</div>
            ${r.note ? `<div class="note">${escapeHtml(r.note)}</div>` : ""}
          </div>
          <div class="amt ${r.type === "income" ? "inc" : "exp"}">${r.type === "income" ? "+" : "-"}${fmtShort(r.amount).slice(1)}</div>
          <button class="del" data-id="${r.id}"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>`;
        el.querySelector(".del").onclick = (e) => { e.stopPropagation(); delRecord(r.id); };
        el.onclick = () => openEdit(r);
        list.appendChild(el);
      });
    });
  }

  // ---------- 统计：环形图 ----------
  function renderDonut() {
    const box = document.getElementById("donut");
    const legend = document.getElementById("donutLegend");
    const m = state.month;
    const map = {};
    records.forEach(r => {
      if (r.type === "expense" && r.date.slice(0, 7) === m) map[r.category] = (map[r.category] || 0) + +r.amount;
    });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((s, e) => s + e[1], 0);

    if (!total) {
      box.innerHTML = ""; legend.innerHTML = `<div class="li empty">本月暂无支出</div>`; return;
    }
    const palette = ["#4f6ef7", "#16a34a", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"];
    const R = 52, r = 34, C = 2 * Math.PI * ((R + r) / 2), sw = R - r;
    let acc = 0, arcs = "";
    entries.forEach((e, i) => {
      const frac = e[1] / total;
      const len = frac * C;
      const color = palette[i % palette.length];
      arcs += `<circle cx="60" cy="60" r="${(R + r) / 2}" fill="none" stroke="${color}" stroke-width="${sw}"
        stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 60 60)"></circle>`;
      acc += len;
    });
    box.innerHTML = `<svg width="120" height="120" viewBox="0 0 120 120">${arcs}
      <text x="60" y="55" text-anchor="middle" font-size="11" fill="#8a90a2">支出</text>
      <text x="60" y="72" text-anchor="middle" font-size="14" font-weight="700" fill="#1f2430">${fmtShort(total).slice(1)}</text></svg>`;

    legend.innerHTML = entries.map((e, i) => {
      const color = palette[i % palette.length];
      return `<div class="li"><span class="dot" style="background:${color}"></span>
        <span class="nm">${e[0]}</span><span class="pc">${(e[1] / total * 100).toFixed(0)}%</span></div>`;
    }).join("");
  }

  // ---------- 统计：趋势柱状 ----------
  function renderTrend() {
    const box = document.getElementById("trend");
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(ym(d));
    }
    const data = months.map(ymk => {
      let inc = 0, exp = 0;
      records.forEach(r => { if (r.date.slice(0, 7) === ymk) { r.type === "income" ? inc += +r.amount : exp += +r.amount; } });
      return { label: (+ymk.split("-")[1]) + "月", inc, exp };
    });
    const max = Math.max(1, ...data.map(d => Math.max(d.inc, d.exp)));
    box.innerHTML = data.map(d => {
      const hI = Math.max(2, d.inc / max * 100);
      const hE = Math.max(2, d.exp / max * 100);
      return `<div class="bar-col"><div class="bar-pair">
        <div class="bar inc" style="height:${hI}%" title="收入${fmtShort(d.inc)}"></div>
        <div class="bar exp" style="height:${hE}%" title="支出${fmtShort(d.exp)}"></div></div>
        <div class="ml">${d.label}</div></div>`;
    }).join("");
  }

  function renderStatsMini() {
    const m = state.month;
    let inc = 0, exp = 0;
    records.forEach(r => { if (r.date.slice(0, 7) === m) { r.type === "income" ? inc += +r.amount : exp += +r.amount; } });
    document.getElementById("statInc").textContent = fmtShort(inc);
    document.getElementById("statExp").textContent = fmtShort(exp);
    document.getElementById("statBal").textContent = fmtShort(inc - exp);
  }

  // ---------- 增删改 ----------
  function addRecord() {
    const amount = parseFloat(document.getElementById("amountInput").value);
    if (!(amount > 0)) { toast("请输入正确金额"); return; }
    if (!state.cat) { toast("请选择分类"); return; }
    records.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      type: state.type, category: state.cat,
      amount: Math.round(amount * 100) / 100,
      date: document.getElementById("dateInput").value || todayStr(),
      note: document.getElementById("noteInput").value.trim(),
    });
    save();
    document.getElementById("amountInput").value = "";
    document.getElementById("noteInput").value = "";
    toast("已保存 ✓");
    refreshAll();
  }

  function delRecord(id) {
    if (!confirm("确定删除这条记录？")) return;
    records = records.filter(r => r.id !== id);
    save(); refreshAll(); toast("已删除");
  }

  function openEdit(r) {
    state.editId = r.id; state.editType = r.type; state.editCat = r.category;
    document.getElementById("editAmount").value = r.amount;
    document.getElementById("editDate").value = r.date;
    document.getElementById("editNote").value = r.note || "";
    setEditSeg(r.type);
    renderCatGrid("editCatGrid", r.type, r.category, pickEditCat);
    document.getElementById("editMask").classList.remove("hidden");
  }
  function setEditSeg(type) {
    state.editType = type; state.editCat = "";
    document.querySelectorAll("#editSeg button").forEach(b => b.classList.toggle("active", b.dataset.type === type));
    renderCatGrid("editCatGrid", type, "", pickEditCat);
  }
  function saveEdit() {
    const amount = parseFloat(document.getElementById("editAmount").value);
    if (!(amount > 0)) { toast("请输入正确金额"); return; }
    if (!state.editCat) { toast("请选择分类"); return; }
    const r = records.find(x => x.id === state.editId);
    if (r) { r.type = state.editType; r.category = state.editCat; r.amount = Math.round(amount * 100) / 100;
      r.date = document.getElementById("editDate").value; r.note = document.getElementById("editNote").value.trim(); }
    save(); document.getElementById("editMask").classList.add("hidden"); refreshAll(); toast("已更新");
  }

  // ---------- 数据管理 ----------
  function exportData() {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), records, cats }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `记账备份_${todayStr()}.json`;
    a.click(); URL.revokeObjectURL(a.href); toast("已导出备份");
  }
  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data.records)) throw new Error("格式错误");
        records = data.records;
        if (data.cats) { cats = data.cats; saveCats(); }
        save(); refreshAll(); toast(`已导入 ${records.length} 条`);
      } catch (e) { toast("导入失败：文件格式不正确"); }
    };
    reader.readAsText(file);
  }
  function clearAll() {
    if (!confirm("将清空全部记账数据，且无法恢复！\n建议先「导出备份」。确定继续？")) return;
    records = []; save(); refreshAll(); toast("已清空");
  }

  // ---------- 工具 ----------
  function escapeHtml(s) { return (s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  // ---------- 刷新 ----------
  function refreshAll() {
    renderHero(); renderList(); renderStatsMini(); renderDonut(); renderTrend();
    document.getElementById("totalCount").textContent = records.length;
  }

  // ---------- Tab 切换 ----------
  const titles = { add: ["记一笔", "记录今天的收支"], list: ["明细", "查看每笔记录"], stats: ["统计", "收支一目了然"], me: ["我的", "数据与备份"] };
  function switchTab(tab) {
    document.querySelectorAll(".tabpanel").forEach(p => p.classList.add("hidden"));
    document.getElementById("tab-" + tab).classList.remove("hidden");
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    document.getElementById("appbarTitle").textContent = titles[tab][0];
    document.getElementById("appbarSub").textContent = titles[tab][1];
    if (tab === "stats" || tab === "list") refreshAll();
  }

  // 分类选中回调（命名函数，避免箭头函数内使用 arguments.callee）
  function pickAddCat(nm) { state.cat = nm; renderCatGrid("catGrid", state.type, nm, pickAddCat); }
  function pickEditCat(nm) { state.editCat = nm; renderCatGrid("editCatGrid", state.editType, nm, pickEditCat); }

  // ---------- 事件绑定 ----------
  function bind() {
    // 类型切换（记一笔）
    document.querySelectorAll("#typeSeg button").forEach(b => b.onclick = () => {
      state.type = b.dataset.type; state.cat = "";
      document.querySelectorAll("#typeSeg button").forEach(x => { x.classList.remove("active", "exp", "inc"); });
      b.classList.add("active");
      b.classList.add(state.type === "income" ? "inc" : "exp");
      renderCatGrid("catGrid", state.type, "", pickAddCat);
    });
    renderCatGrid("catGrid", state.type, "", pickAddCat);

    document.getElementById("dateInput").value = todayStr();
    document.getElementById("saveBtn").onclick = addRecord;

    // 底部导航
    document.querySelectorAll(".tab").forEach(b => b.onclick = () => switchTab(b.dataset.tab));

    // 明细筛选
    document.getElementById("prevMonth").onclick = () => { state.month = shiftMonth(state.month, -1); refreshAll(); };
    document.getElementById("nextMonth").onclick = () => { state.month = shiftMonth(state.month, 1); refreshAll(); };
    document.querySelectorAll("#listSeg button").forEach(b => b.onclick = () => {
      state.listFilter = b.dataset.f;
      document.querySelectorAll("#listSeg button").forEach(x => x.classList.remove("active"));
      b.classList.add("active"); renderList();
    });
    document.getElementById("searchInput").oninput = (e) => { state.search = e.target.value; renderList(); };

    // 编辑弹层
    document.querySelectorAll("#editSeg button").forEach(b => b.onclick = () => setEditSeg(b.dataset.type));
    document.getElementById("editCancel").onclick = () => document.getElementById("editMask").classList.add("hidden");
    document.getElementById("editSave").onclick = saveEdit;
    document.getElementById("editMask").onclick = (e) => { if (e.target.id === "editMask") document.getElementById("editMask").classList.add("hidden"); };

    // 数据管理
    document.getElementById("exportBtn").onclick = exportData;
    document.getElementById("importBtn").onclick = () => document.getElementById("importFile").click();
    document.getElementById("importFile").onchange = (e) => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ""; };
    document.getElementById("clearBtn").onclick = clearAll;

    // 安装
    let deferred = null;
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; document.getElementById("installBtn").hidden = false; });
    document.getElementById("installBtn").onclick = async () => { if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; document.getElementById("installBtn").hidden = true; } };
  }

  function shiftMonth(ymk, delta) {
    const [y, m] = ymk.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return ym(d);
  }

  // ---------- 启动 ----------
  bind();
  refreshAll();
  switchTab("add");

  // 注册 Service Worker（离线 / 可安装）
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
