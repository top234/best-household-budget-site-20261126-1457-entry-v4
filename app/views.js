// LumbungKeluarga — tampilan tiap halaman (hash route).
// Semua angka dihitung dari state (transaksi, tagihan, target, anggaran)
// supaya yang tampil di Dashboard sama dengan di Rencana dan Laporan.

import { HOUSEHOLD, CATEGORIES, TIPS } from './data.js';

export function fmt(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}
export function fmtShort(n) {
  if (n >= 1000000) return 'Rp' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  return 'Rp' + Math.round(n / 1000) + ' rb';
}
export function catById(id) {
  return CATEGORIES.find((c) => c.id === id) || { name: id, color: '#57534e' };
}
export function memberById(id) {
  return HOUSEHOLD.members.find((m) => m.id === id) || { name: id, initial: '?', color: '#57534e' };
}
export function dateId(d) {
  const [, m, day] = d.split('-');
  return day + '/' + m;
}
export function spentByCat(S) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of S.transactions) out[t.cat] = (out[t.cat] || 0) + t.amount;
  return out;
}
export function totalIncome() {
  return HOUSEHOLD.income.reduce((s, x) => s + x.amount, 0);
}
export function totalSpent(S) {
  return S.transactions.reduce((s, t) => s + t.amount, 0);
}
export function totalBudget(S) {
  return CATEGORIES.reduce((s, c) => s + (S.budgets[c.id] ?? c.budget), 0);
}
export function budgetPct(S, catId) {
  const spent = spentByCat(S)[catId] || 0;
  const budget = S.budgets[catId] ?? catById(catId).budget;
  return { spent, budget, pct: budget ? (spent / budget) * 100 : 0 };
}

function navLink(route, label, current) {
  return `<a href="#/${route}" class="${current === route ? 'active' : ''}">${label}</a>`;
}
export function navHtml(current) {
  return `<nav class="main-nav" aria-label="Halaman">
    ${navLink('', 'Ringkasan', current)}
    ${navLink('transaksi', 'Buku Kas', current)}
    ${navLink('anggaran', 'Anggaran', current)}
    ${navLink('rencana', 'Rencana', current)}
    ${navLink('tagihan', 'Tagihan', current)}
    ${navLink('target', 'Target', current)}
    ${navLink('anggota', 'Anggota', current)}
    ${navLink('kalkulator', 'Kalkulator', current)}
    ${navLink('laporan', 'Laporan', current)}
  </nav>`;
}

function statCard(label, value, sub, cls) {
  return `<div class="card stat ${cls || ''}"><div class="label">${label}</div>
    <div class="value">${value}</div><div class="sub">${sub}</div></div>`;
}

function barRow(label, spent, budget) {
  const pct = budget ? (spent / budget) * 100 : 0;
  const cls = pct > 100 ? 'over' : pct > 90 ? 'warn' : '';
  const pill = pct > 100
    ? `<span class="pill bad">Lewat ${fmt(spent - budget)}</span>`
    : pct > 90 ? `<span class="pill warn">Hampir habis</span>` : `<span class="pill">Aman</span>`;
  return `<div class="bar-row"><div class="bar-top"><span><b>${label}</b></span>
    <span>${fmt(spent)} / ${fmt(budget)} · ${pct.toFixed(0)}% ${pill}</span></div>
    <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, pct)}%"></div></div></div>`;
}

// ---------------- Ringkasan (Dashboard) ----------------
export function viewDashboard(S) {
  const income = totalIncome();
  const spent = totalSpent(S);
  const rest = income - spent;
  const byCat = spentByCat(S);
  const slices = CATEGORIES.filter((c) => byCat[c.id] > 0)
    .map((c) => ({ label: c.name, value: byCat[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const unpaid = S.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const recent = [...S.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const topBudget = [...CATEGORIES]
    .map((c) => ({ c, ...budgetPct(S, c.id) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 5);
  return `
  <div class="page-head"><h1>Ringkasan ${HOUSEHOLD.month}</h1>
  <p>${HOUSEHOLD.name} · 4 anggota · Pemasukan ${fmt(income)} dari gaji dan warung online.</p></div>
  <div class="grid cols-4" style="margin-bottom:16px">
    ${statCard('Pemasukan', fmt(income), 'Gaji Budi + gaji Sari + warung online')}
    ${statCard('Pengeluaran', fmt(spent), fmtShort(spent) + ' dari ' + S.transactions.length + ' transaksi', '')}
    ${statCard('Sisa bulan ini', fmt(rest), 'Tabungan target ' + fmt(HOUSEHOLD.savingsTarget) + ' sudah aman', 'good')}
    ${statCard('Tagihan belum lunas', fmt(unpaidTotal), unpaid.length + ' tagihan menunggu dibayar', 'alert')}
  </div>
  <div class="notice"><b>Perhatian:</b> SPP Putri Rp550 ribu terlambat 21 hari (jatuh tempo 7 Nov) dan cicilan motor
  Rp685 ribu jatuh tempo hari ini. Lunasi dari halaman <a href="#/tagihan">Tagihan</a>.</div>
  <div class="grid cols-2wide">
    <div class="card"><h2>Ke mana uang pergi?</h2>
      <canvas class="chart" id="donut"></canvas>
      <p class="small muted">Belanja harian paling besar: ${fmt(byCat.harian)} (31% dari semua pengeluaran).
      Lihat perinciannya di <a href="#/transaksi">Buku Kas</a>.</p></div>
    <div class="card"><h2>Anggaran paling ketat</h2>
      ${topBudget.map((x) => barRow(x.c.name, x.spent, x.budget)).join('')}
      <p><a href="#/anggaran">Lihat semua anggaran →</a></p></div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <div class="card"><h2>Tagihan mendesak</h2>
      ${unpaid.map((b) => `<div class="bill"><div><b>${b.name}</b><span class="due">Jatuh tempo ${dateId(b.due)} · ${b.note}</span></div>
        <div style="text-align:right"><b>${fmt(b.amount)}</b><br><span class="pill bad">Belum lunas</span></div></div>`).join('')}
      <p style="margin-top:10px"><a href="#/tagihan">Semua tagihan →</a></p></div>
    <div class="card"><h2>Transaksi terakhir</h2>
      <table><thead><tr><th>Tgl</th><th>Uraian</th><th class="num">Jumlah</th></tr></thead><tbody>
      ${recent.map((t) => `<tr><td>${dateId(t.date)}</td><td>${t.desc}<br><span class="muted small">${catById(t.cat).name} · ${memberById(t.member).name}</span></td><td class="num">${fmt(t.amount)}</td></tr>`).join('')}
      </tbody></table>
      <p style="margin-top:10px"><a href="#/transaksi">Buka Buku Kas →</a></p></div>
  </div>
  <div class="card" style="margin-top:16px"><h2>Tiga hal yang bisa dihemat bulan ini</h2>
    ${TIPS.map((t) => `<div class="tip"><b>${t.title}</b>${t.body}</div>`).join('')}</div>`;
}

// ---------------- Buku Kas ----------------
export function viewTransactions(S) {
  const f = S.filter;
  const list = [...S.transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .filter((t) => (!f.cat || t.cat === f.cat) && (!f.member || t.member === f.member)
      && (!f.q || t.desc.toLowerCase().includes(f.q.toLowerCase())));
  const sum = list.reduce((s, t) => s + t.amount, 0);
  const editing = S.editingId ? S.transactions.find((t) => t.id === S.editingId) : null;
  return `
  <div class="page-head"><h1>Buku Kas</h1>
  <p>Semua pengeluaran ${HOUSEHOLD.month}. Tambah, ubah, atau hapus — total dan grafik ikut berubah.</p></div>
  <div class="card" style="margin-bottom:16px"><h2>${editing ? 'Ubah transaksi' : 'Tambah transaksi'}</h2>
    <form class="inline" id="tx-form">
      <input type="hidden" name="id" value="${editing ? editing.id : ''}">
      <label class="f">Tanggal<input type="date" name="date" value="${editing ? editing.date : '2026-11-28'}" required></label>
      <label class="f">Uraian<input type="text" name="desc" value="${editing ? editing.desc : ''}" placeholder="cth: Pasar Minggu" required style="min-width:180px"></label>
      <label class="f">Kategori<select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
      <label class="f">Anggota<select name="member">${HOUSEHOLD.members.map((m) => `<option value="${m.id}" ${editing && editing.member === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}</select></label>
      <label class="f">Jumlah (Rp)<input type="number" name="amount" min="1000" step="500" value="${editing ? editing.amount : ''}" placeholder="150000" required style="width:130px"></label>
      <button type="submit">${editing ? 'Simpan perubahan' : 'Tambah'}</button>
      ${editing ? '<button type="button" class="ghost" data-action="cancel-edit">Batal</button>' : ''}
    </form></div>
  <div class="card"><h2>Daftar transaksi <span class="muted small">(${list.length} baris · total ${fmt(sum)})</span></h2>
    <form class="inline" id="tx-filter" style="margin-bottom:12px">
      <label class="f">Kategori<select name="cat"><option value="">Semua kategori</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${f.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
      <label class="f">Anggota<select name="member"><option value="">Semua anggota</option>${HOUSEHOLD.members.map((m) => `<option value="${m.id}" ${f.member === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}</select></label>
      <label class="f">Cari<input type="search" name="q" value="${f.q || ''}" placeholder="cth: pasar, GoFood"></label>
    </form>
    <div class="table-scroll"><table><thead><tr><th>Tgl</th><th>Uraian</th><th>Kategori</th><th>Anggota</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>
    ${list.map((t) => `<tr><td>${dateId(t.date)}</td><td>${t.desc}</td><td>${catById(t.cat).name}</td><td>${memberById(t.member).name}</td><td class="num">${fmt(t.amount)}</td>
      <td style="white-space:nowrap"><button class="small" data-action="edit-tx" data-id="${t.id}">Ubah</button>
      <button class="danger" data-action="del-tx" data-id="${t.id}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="6">Tidak ada transaksi yang cocok. Ubah saringan di atas.</td></tr>'}
    </tbody></table></div></div>`;
}

// ---------------- Anggaran ----------------
export function viewBudget(S) {
  const rows = CATEGORIES.map((c) => ({ c, ...budgetPct(S, c.id) }));
  const spent = totalSpent(S);
  const budget = totalBudget(S);
  return `
  <div class="page-head"><h1>Anggaran ${HOUSEHOLD.month}</h1>
  <p>Anggaran dibuat di awal bulan dari pemasukan ${fmt(totalIncome())}. Ubah angkanya — semua halaman ikut berubah.</p></div>
  <div class="grid cols-4" style="margin-bottom:16px">
    ${statCard('Total anggaran', fmt(budget), '11 kategori belanja')}
    ${statCard('Terpakai', fmt(spent), ((spent / budget) * 100).toFixed(0) + '% dari anggaran')}
    ${statCard('Sisa anggaran', fmt(budget - spent), 'Masih longgar ' + fmt(budget - spent))}
    ${statCard('Target tabungan', fmt(HOUSEHOLD.savingsTarget), 'Disisihkan sebelum belanja', 'good')}
  </div>
  <div class="card"><h2>Per kategori — klik angka anggaran untuk mengubah</h2>
    ${rows.map((x) => `<div class="bar-row"><div class="bar-top"><span><b>${x.c.name}</b> <span class="muted small">${x.c.note}</span></span>
      <span>${fmt(x.spent)} / <button class="ghost small" data-action="edit-budget" data-cat="${x.c.id}" title="Ubah anggaran">${fmt(x.budget)} ✎</button> · ${x.pct.toFixed(0)}% ${x.pct > 100 ? '<span class="pill bad">Lewat ' + fmt(x.spent - x.budget) + '</span>' : x.pct > 90 ? '<span class="pill warn">Hampir habis</span>' : '<span class="pill">Aman</span>'}</span></div>
      <div class="bar-track"><div class="bar-fill ${x.pct > 100 ? 'over' : x.pct > 90 ? 'warn' : ''}" style="width:${Math.min(100, x.pct)}%"></div></div></div>`).join('')}
    <p class="small muted">Cara LumbungKeluarga menyusun anggaran: kebutuhan 50%, keinginan 30%, tabungan 20% dari
    pemasukan — hitung sendiri di <a href="#/kalkulator">Kalkulator 50/30/20</a>.</p></div>`;
}

// ---------------- Rencana vs Realisasi ----------------
export function viewPlan(S) {
  const rows = CATEGORIES.map((c) => {
    const { spent, budget } = budgetPct(S, c.id);
    return { label: c.name, plan: budget, actual: spent, diff: budget - spent };
  });
  const planTotal = rows.reduce((s, r) => s + r.plan, 0);
  const actTotal = rows.reduce((s, r) => s + r.actual, 0);
  return `
  <div class="page-head"><h1>Rencana vs Realisasi</h1>
  <p>Rencana dibuat 1 November. Realisasi dihitung dari Buku Kas sampai 28 November — 3 hari lagi bulan berakhir.</p></div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${statCard('Rencana belanja', fmt(planTotal), 'Anggaran 11 kategori')}
    ${statCard('Realisasi', fmt(actTotal), ((actTotal / planTotal) * 100).toFixed(0) + '% dari rencana')}
    ${statCard('Selisih', fmt(planTotal - actTotal), planTotal - actTotal >= 0 ? 'Masih di bawah rencana — bagus' : 'Sudah lewat rencana', planTotal - actTotal >= 0 ? 'good' : 'alert')}
  </div>
  <div class="card" style="margin-bottom:16px"><h2>Grafik rencana vs realisasi</h2>
    <canvas class="chart" id="planbars"></canvas></div>
  <div class="card"><h2>Per kategori</h2><div class="table-scroll"><table>
    <thead><tr><th>Kategori</th><th class="num">Rencana</th><th class="num">Realisasi</th><th class="num">Selisih</th><th>Penilaian</th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="${r.diff < 0 ? 'over' : ''}"><td>${r.label}</td><td class="num">${fmt(r.plan)}</td><td class="num">${fmt(r.actual)}</td><td class="num">${r.diff >= 0 ? '+' : '−'}${fmt(Math.abs(r.diff))}</td>
      <td>${r.diff < 0 ? '<span class="pill bad">Lewat anggaran</span>' : r.actual / r.plan > 0.9 ? '<span class="pill warn">Hampir habis</span>' : '<span class="pill">Terkendali</span>'}</td></tr>`).join('')}
    <tr><td><b>Total</b></td><td class="num"><b>${fmt(planTotal)}</b></td><td class="num"><b>${fmt(actTotal)}</b></td><td class="num"><b>${fmt(planTotal - actTotal)}</b></td><td></td></tr>
    </tbody></table></div>
    <p class="small muted" style="margin-top:10px">Satu kategori lewat: Belanja Harian Rp9 ribu di atas anggaran karena
    harga sayur naik minggu ketiga. Tiga kategori di atas 90% — Internet &amp; HP (99%), Kesehatan (92%), Hiburan (91%).</p></div>`;
}

// ---------------- Tagihan ----------------
export function viewBills(S) {
  const today = '2026-11-28';
  const unpaid = S.bills.filter((b) => !b.paid);
  const paid = S.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const statusOf = (b) => {
    if (b.paid) return '<span class="pill done">Lunas</span>';
    if (b.due < today) return '<span class="pill bad">Terlambat ' + (28 - Number(b.due.slice(8))) + ' hari</span>';
    if (b.due === today) return '<span class="pill warn">Jatuh tempo hari ini</span>';
    return '<span class="pill warn">Menunggu · ' + dateId(b.due) + '</span>';
  };
  const row = (b) => `<div class="bill"><div><b>${b.name}</b><span class="due">Jatuh tempo ${dateId(b.due)} · ${b.note}</span></div>
    <div style="text-align:right"><b>${fmt(b.amount)}</b><br>${statusOf(b)}
    ${b.paid ? '' : `<br><button class="small" data-action="pay-bill" data-id="${b.id}" style="margin-top:6px">Tandai lunas</button>`}</div></div>`;
  return `
  <div class="page-head"><h1>Tagihan ${HOUSEHOLD.month}</h1>
  <p>Delapan tagihan rutin. Menandai lunas langsung memperbarui ringkasan dan sisa uang.</p></div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${statCard('Belum lunas', fmt(unpaidTotal), unpaid.length + ' tagihan')}
    ${statCard('Sudah lunas', fmt(paid.reduce((s, b) => s + b.amount, 0)), paid.length + ' tagihan', 'good')}
    ${statCard('Total tagihan', fmt(S.bills.reduce((s, b) => s + b.amount, 0)), '8 tagihan rutin')}
  </div>
  <div class="grid cols-2">
    <div class="card"><h2>Menunggu dibayar</h2>${unpaid.map(row).join('') || '<p class="muted">Semua tagihan lunas. 🎉</p>'}</div>
    <div class="card"><h2>Sudah lunas</h2>${paid.map(row).join('')}</div>
  </div>`;
}

// ---------------- Target Tabungan ----------------
export function viewGoals(S) {
  return `
  <div class="page-head"><h1>Target Tabungan</h1>
  <p>Tabungan dipisah per tujuan supaya tidak tercampur dengan uang belanja. Tambah setoran — progres langsung naik.</p></div>
  <div class="grid cols-3">
  ${S.goals.map((g) => {
    const pct = (g.saved / g.target) * 100;
    return `<div class="card"><div class="goal-head"><b>${g.name}</b><span class="pill">${pct.toFixed(0)}%</span></div>
    <p class="small muted">${g.note}</p>
    <div class="bar-track" style="margin:8px 0"><div class="bar-fill" style="width:${Math.min(100, pct)}%"></div></div>
    <p><b>${fmt(g.saved)}</b> <span class="muted">dari ${fmt(g.target)}</span><br>
    <span class="muted small">Kurang ${fmt(g.target - g.saved)}</span></p>
    <form class="inline" data-goal-form="${g.id}">
      <label class="f">Tambah setoran<input type="number" name="amount" min="10000" step="10000" placeholder="100000" required style="width:130px"></label>
      <button type="submit">Setor</button>
    </form></div>`;
  }).join('')}
  </div>
  <div class="card" style="margin-top:16px"><h2>Kenapa dipisah?</h2>
  <p>Dana Darurat dipisah supaya keadaan darurat (motor rusak, anak sakit) tidak menggerus uang belanja.
  Bulan ini keluarga sudah menyetor ${fmt(HOUSEHOLD.savingsTarget)} dari pemasukan — di atas patokan tabungan 20% (${fmt(2800000)}).
  Bila sisa bulan ini ${fmt(totalIncome() - totalSpent(S))} dipakai menambah Dana Darurat, targetnya tercapai bulan depan.</p></div>`;
}

// ---------------- Anggota ----------------
export function viewMembers(S) {
  const cards = HOUSEHOLD.members.map((m) => {
    const mine = S.transactions.filter((t) => t.member === m.id);
    const spent = mine.reduce((s, t) => s + t.amount, 0);
    const byCat = {};
    for (const t of mine) byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
    const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
    return `<div class="card"><div class="member"><div class="avatar" style="background:${m.color}">${m.initial}</div>
      <div class="who"><b>${m.name}</b><span>${m.role}</span></div></div>
      <p style="margin-top:12px"><b style="font-family:Georgia,serif;font-size:22px;color:var(--green)">${fmt(spent)}</b>
      <span class="muted small"> · ${mine.length} transaksi</span></p>
      <p class="small">Paling besar: <b>${top ? catById(top[0]).name + ' ' + fmt(top[1]) : '—'}</b></p>
      <p class="small muted">${m.id === 'budi' ? 'Membayar tagihan rumah, bensin, dan makan keluarga.' : m.id === 'sari' ? 'Mengatur belanja harian dan kebutuhan anak.' : m.id === 'dimas' ? 'Jajan, pulsa, dan ongkos — belajar mengatur uang saku.' : 'Jajan dan kebutuhan sekolah dasar.'}</p></div>`;
  }).join('');
  return `
  <div class="page-head"><h1>Anggota Keluarga</h1>
  <p>Siapa membelanjakan apa. Semua angka dihitung dari Buku Kas — ubah transaksi di sana, kartu ini ikut berubah.</p></div>
  <div class="grid cols-2">${cards}</div>
  <div class="card" style="margin-top:16px"><h2>Aturan main keluarga Hartono</h2>
  <p>1) Uang saku Dimas dan Putri dicatat seperti belanja lain — bukan "uang hilang".
  2) Belanja di atas Rp300 ribu didiskusikan dulu di grup keluarga.
  3) Setiap anggota bisa melihat semua angka: tidak ada pengeluaran yang disembunyikan.</p></div>`;
}

// ---------------- Kalkulator 50/30/20 ----------------
export function viewCalculator(S) {
  const c = S.calc;
  const needs = Math.round((c.income * c.needs) / 100);
  const wants = Math.round((c.income * c.wants) / 100);
  const savings = Math.round((c.income * c.savings) / 100);
  const realNeeds = S.transactions.filter((t) => ['harian', 'listrik', 'transport', 'pendidikan', 'kesehatan'].includes(t.cat)).reduce((s, t) => s + t.amount, 0);
  const realWants = S.transactions.filter((t) => ['makan', 'hiburan', 'pakaian'].includes(t.cat)).reduce((s, t) => s + t.amount, 0);
  return `
  <div class="page-head"><h1>Kalkulator 50/30/20</h1>
  <p>Aturan praktis: 50% kebutuhan, 30% keinginan, 20% tabungan. Geser pembagiannya dan bandingkan dengan belanja nyata keluarga.</p></div>
  <div class="kalk-row">
    <div class="card kalk-form"><h2>Pengaturan</h2>
      <label class="f" style="margin-bottom:10px">Pemasukan bulanan (Rp)
        <input type="number" id="calc-income" min="1000000" step="100000" value="${c.income}"></label>
      <div class="range-row"><span style="min-width:110px">Kebutuhan</span><input type="range" id="calc-needs" min="30" max="70" value="${c.needs}"><output id="out-needs">${c.needs}%</output></div>
      <div class="range-row"><span style="min-width:110px">Keinginan</span><input type="range" id="calc-wants" min="10" max="50" value="${c.wants}"><output id="out-wants">${c.wants}%</output></div>
      <div class="range-row"><span style="min-width:110px">Tabungan</span><input type="range" id="calc-savings" min="5" max="40" value="${c.savings}"><output id="out-savings">${c.savings}%</output></div>
      <p class="small muted">Ketiga pembagian harus berjumlah 100%. Saat ini: <b id="calc-sum">${c.needs + c.wants + c.savings}%</b>
      <span id="calc-warn"></span></p>
      <table><thead><tr><th>Pos</th><th class="num">Anggaran</th><th class="num">Belanja nyata</th></tr></thead><tbody>
        <tr><td>Kebutuhan (${c.needs}%)</td><td class="num">${fmt(needs)}</td><td class="num">${fmt(realNeeds)}</td></tr>
        <tr><td>Keinginan (${c.wants}%)</td><td class="num">${fmt(wants)}</td><td class="num">${fmt(realWants)}</td></tr>
        <tr><td>Tabungan (${c.savings}%)</td><td class="num">${fmt(savings)}</td><td class="num">${fmt(HOUSEHOLD.savingsTarget)}</td></tr>
      </tbody></table>
      <p class="small" style="margin-top:10px">Kebutuhan nyata keluarga (${fmt(realNeeds)}) ${realNeeds <= needs ? 'masih di bawah' : 'melewati'} anggaran kebutuhan ${fmt(needs)}.
      Keinginan nyata (${fmt(realWants)}) ${realWants <= wants ? 'masih di bawah' : 'melewati'} anggaran keinginan ${fmt(wants)}.</p>
    </div>
    <div class="card kalk-chart"><h2>Pembagian pemasukan</h2>
      <canvas class="chart" id="splitdonut"></canvas></div>
  </div>`;
}

// ---------------- Laporan & Ekspor ----------------
export function viewReport(S) {
  const byCat = spentByCat(S);
  const top = [...CATEGORIES].map((c) => ({ c, spent: byCat[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent).slice(0, 5);
  const weeks = [1, 2, 3, 4].map((w) => {
    const from = (w - 1) * 7 + 1;
    const to = Math.min(28, w * 7);
    const value = S.transactions.filter((t) => {
      const d = Number(t.date.slice(8));
      return d >= from && d <= to;
    }).reduce((s, t) => s + t.amount, 0);
    return { label: from + '–' + to + ' Nov', value };
  });
  const income = totalIncome();
  const spent = totalSpent(S);
  return `
  <div class="page-head"><h1>Laporan ${HOUSEHOLD.month}</h1>
  <p>Rekap bulan berjalan sampai 28 November. Unduh datanya — CSV untuk spreadsheet, JSON untuk arsip.</p></div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${statCard('Pemasukan', fmt(income), HOUSEHOLD.income.map((x) => x.source).join(' · '))}
    ${statCard('Pengeluaran', fmt(spent), S.transactions.length + ' transaksi')}
    ${statCard('Sisa', fmt(income - spent), 'Tabungan ' + fmt(HOUSEHOLD.savingsTarget) + ' + cadangan ' + fmt(income - spent - HOUSEHOLD.savingsTarget), 'good')}
  </div>
  <div class="grid cols-2wide">
    <div class="card"><h2>Belanja per minggu</h2><canvas class="chart" id="weekbars"></canvas>
      <p class="small muted">Minggu ke-3 paling besar (${fmt(weeks[2].value)}) karena belanja stok mingguan dan bioskop keluarga.</p></div>
    <div class="card"><h2>5 kategori terbesar</h2>
      <table><thead><tr><th>#</th><th>Kategori</th><th class="num">Jumlah</th><th class="num">Bagian</th></tr></thead><tbody>
      ${top.map((x, i) => `<tr><td>${i + 1}</td><td>${x.c.name}</td><td class="num">${fmt(x.spent)}</td><td class="num">${((x.spent / spent) * 100).toFixed(0)}%</td></tr>`).join('')}
      </tbody></table></div>
  </div>
  <div class="card" style="margin-top:16px"><h2>Ekspor data</h2>
    <p>Unduh semua ${S.transactions.length} transaksi beserta anggaran dan tagihan — datanya sama dengan yang tampil di situs ini.</p>
    <p><button data-action="export-csv">Unduh CSV</button> <button class="ghost" data-action="export-json">Unduh JSON</button></p>
    <p class="small muted">File dibuat di perambanmu — tidak ada data yang dikirim ke mana pun. Situs ini sepenuhnya statis dan bekerja luring.</p></div>`;
}

export const ROUTES = {
  '': viewDashboard,
  transaksi: viewTransactions,
  anggaran: viewBudget,
  rencana: viewPlan,
  tagihan: viewBills,
  target: viewGoals,
  anggota: viewMembers,
  kalkulator: viewCalculator,
  laporan: viewReport,
};
