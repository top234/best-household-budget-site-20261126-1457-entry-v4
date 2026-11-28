// LumbungKeluarga — keadaan, rute, dan semua aksi.
// Keadaan hidup di memori peramban: tambah/ubah/hapus transaksi, lunasi
// tagihan, setor tabungan, dan ubah anggaran langsung memperbarui semua
// halaman dan grafik. Tidak ada data yang dikirim ke mana pun.

import { HOUSEHOLD, CATEGORIES, TRANSACTIONS, BILLS, GOALS } from './data.js';
import { ROUTES, navHtml, fmt, catById, memberById, spentByCat, totalIncome, totalSpent } from './views.js';
import { drawDonut, drawPlanBars, drawWeekBars, drawSplitDonut } from './charts.js';

const S = {
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  bills: BILLS.map((b) => ({ ...b })),
  goals: GOALS.map((g) => ({ ...g })),
  budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  filter: { cat: '', member: '', q: '' },
  calc: { income: totalIncome(), needs: 50, wants: 30, savings: 20 },
  editingId: null,
  nextTxId: Math.max(...TRANSACTIONS.map((t) => t.id)) + 1,
};

const view = document.getElementById('view');
const nav = document.getElementById('nav');

function route() {
  return (location.hash || '#/').replace(/^#\//, '').split('?')[0];
}

function render() {
  const r = route();
  const fn = ROUTES[r] || ROUTES[''];
  nav.innerHTML = navHtml(r);
  view.innerHTML = fn(S);
  afterRender(r);
  window.scrollTo(0, 0);
}

function afterRender(r) {
  if (r === '' || !r) {
    const byCat = spentByCat(S);
    const slices = CATEGORIES.filter((c) => byCat[c.id] > 0)
      .map((c) => ({ label: c.name, value: byCat[c.id], color: c.color }))
      .sort((a, b) => b.value - a.value);
    const el = document.getElementById('donut');
    if (el) drawDonut(el, slices, 'Total belanja');
  }
  if (r === 'rencana') {
    const rows = CATEGORIES.map((c) => {
      const spent = spentByCat(S)[c.id] || 0;
      return { label: c.name, plan: S.budgets[c.id], actual: spent };
    });
    const el = document.getElementById('planbars');
    if (el) drawPlanBars(el, rows);
  }
  if (r === 'laporan') {
    const weeks = [1, 2, 3, 4].map((w) => {
      const from = (w - 1) * 7 + 1;
      const to = Math.min(28, w * 7);
      const value = S.transactions.filter((t) => {
        const d = Number(t.date.slice(8));
        return d >= from && d <= to;
      }).reduce((s, t) => s + t.amount, 0);
      return { label: from + '–' + to + ' Nov', value };
    });
    const el = document.getElementById('weekbars');
    if (el) drawWeekBars(el, weeks);
  }
  if (r === 'kalkulator') {
    bindCalculator();
    const c = S.calc;
    const parts = [
      { label: 'Kebutuhan ' + c.needs + '%', value: Math.round((c.income * c.needs) / 100), color: '#1d4d2b' },
      { label: 'Keinginan ' + c.wants + '%', value: Math.round((c.income * c.wants) / 100), color: '#d9a441' },
      { label: 'Tabungan ' + c.savings + '%', value: Math.round((c.income * c.savings) / 100), color: '#b45309' },
    ];
    const el = document.getElementById('splitdonut');
    if (el) drawSplitDonut(el, parts);
  }
}

function bindCalculator() {
  const incomeEl = document.getElementById('calc-income');
  const sync = () => {
    const needs = Number(document.getElementById('calc-needs').value);
    const wants = Number(document.getElementById('calc-wants').value);
    const savings = Number(document.getElementById('calc-savings').value);
    document.getElementById('out-needs').textContent = needs + '%';
    document.getElementById('out-wants').textContent = wants + '%';
    document.getElementById('out-savings').textContent = savings + '%';
    const sum = needs + wants + savings;
    document.getElementById('calc-sum').textContent = sum + '%';
    document.getElementById('calc-warn').textContent = sum === 100
      ? ' — pas 100%, bagus.'
      : sum > 100 ? ' — kelebihan ' + (sum - 100) + '%, kurangi salah satu.' : ' — kurang ' + (100 - sum) + '%, tambah salah satu.';
    S.calc = { income: Number(incomeEl.value) || totalIncome(), needs, wants, savings };
    const parts = [
      { label: 'Kebutuhan ' + needs + '%', value: Math.round((S.calc.income * needs) / 100), color: '#1d4d2b' },
      { label: 'Keinginan ' + wants + '%', value: Math.round((S.calc.income * wants) / 100), color: '#d9a441' },
      { label: 'Tabungan ' + savings + '%', value: Math.round((S.calc.income * savings) / 100), color: '#b45309' },
    ];
    const el = document.getElementById('splitdonut');
    if (el) drawSplitDonut(el, parts);
  };
  for (const id of ['calc-income', 'calc-needs', 'calc-wants', 'calc-savings']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', sync);
  }
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCSV() {
  const head = 'tanggal,uraian,kategori,anggota,jumlah_rp\n';
  const esc = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const rows = [...S.transactions].sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [t.date, esc(t.desc), catById(t.cat).name, memberById(t.member).name, t.amount].join(','));
  download('lumbung-keluarga-november-2026.csv', head + rows.join('\n'), 'text/csv');
}

function exportJSON() {
  const byCat = spentByCat(S);
  const payload = {
    household: HOUSEHOLD.name,
    month: HOUSEHOLD.month,
    income_total: totalIncome(),
    spent_total: totalSpent(S),
    budgets: S.budgets,
    spent_by_category: byCat,
    bills: S.bills,
    goals: S.goals,
    transactions: S.transactions,
  };
  download('lumbung-keluarga-november-2026.json', JSON.stringify(payload, null, 2), 'application/json');
}

// ---- Aksi (delegasi klik & kirim formulir) ----
document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'del-tx') {
    const id = Number(btn.dataset.id);
    const t = S.transactions.find((x) => x.id === id);
    if (t && confirm('Hapus transaksi "' + t.desc + '" (' + fmt(t.amount) + ')?')) {
      S.transactions = S.transactions.filter((x) => x.id !== id);
      if (S.editingId === id) S.editingId = null;
      render();
    }
  }
  if (action === 'edit-tx') {
    S.editingId = Number(btn.dataset.id);
    render();
    document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth' });
  }
  if (action === 'cancel-edit') {
    S.editingId = null;
    render();
  }
  if (action === 'pay-bill') {
    const b = S.bills.find((x) => x.id === btn.dataset.id);
    if (b) {
      b.paid = true;
      render();
    }
  }
  if (action === 'edit-budget') {
    const catId = btn.dataset.cat;
    const cat = catById(catId);
    const now = S.budgets[catId];
    const next = prompt('Anggaran baru untuk ' + cat.name + ' (Rp/bulan):', String(now));
    if (next !== null) {
      const v = Math.round(Number(next));
      if (Number.isFinite(v) && v >= 0) {
        S.budgets[catId] = v;
        render();
      } else {
        alert('Masukkan angka rupiah yang benar, contoh: 1200000');
      }
    }
  }
  if (action === 'export-csv') exportCSV();
  if (action === 'export-json') exportJSON();
});

document.addEventListener('submit', (ev) => {
  const form = ev.target;
  ev.preventDefault();
  if (form.id === 'tx-form') {
    const d = new FormData(form);
    const amount = Math.round(Number(d.get('amount')));
    if (!Number.isFinite(amount) || amount <= 0) {
      alert('Jumlah harus angka rupiah lebih dari 0.');
      return;
    }
    const id = d.get('id') ? Number(d.get('id')) : null;
    const rec = {
      date: String(d.get('date')),
      desc: String(d.get('desc')).trim(),
      cat: String(d.get('cat')),
      member: String(d.get('member')),
      amount,
    };
    if (!rec.desc || !rec.date) {
      alert('Lengkapi tanggal dan uraian.');
      return;
    }
    if (id) {
      const t = S.transactions.find((x) => x.id === id);
      if (t) Object.assign(t, rec);
      S.editingId = null;
    } else {
      S.transactions.push({ id: S.nextTxId++, ...rec });
    }
    render();
  }
  if (form.id === 'tx-filter') ev.preventDefault();
  const goalForm = form.dataset.goalForm;
  if (goalForm) {
    const amount = Math.round(Number(new FormData(form).get('amount')));
    if (!Number.isFinite(amount) || amount <= 0) {
      alert('Setoran harus angka rupiah lebih dari 0.');
      return;
    }
    const g = S.goals.find((x) => x.id === goalForm);
    if (g) {
      g.saved += amount;
      render();
    }
  }
});

document.addEventListener('input', (ev) => {
  const form = ev.target.closest('#tx-filter');
  if (!form) return;
  const hadFocus = ev.target.name === 'q';
  const d = new FormData(form);
  S.filter = {
    cat: String(d.get('cat') || ''),
    member: String(d.get('member') || ''),
    q: String(d.get('q') || ''),
  };
  const r = route();
  const fn = ROUTES[r] || ROUTES[''];
  view.innerHTML = fn(S);
  if (hadFocus) {
    const q = document.querySelector('#tx-filter [name="q"]');
    if (q) {
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
  }
});

window.addEventListener('hashchange', render);
render();
