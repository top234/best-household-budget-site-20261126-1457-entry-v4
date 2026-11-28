// LumbungKeluarga — grafik canvas, tanpa pustaka luar.
// Semua grafik digambar dengan Canvas 2D dan menyesuaikan resolusi layar
// (devicePixelRatio) supaya tajam di desktop maupun di HP.

function setupCanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.width = cssWidth + 'px';
  canvas.style.height = cssHeight + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function rupiahJt(n) {
  if (n >= 1000000) return 'Rp' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + ' jt';
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return 'Rp' + n;
}

// Donat pengeluaran per kategori, lengkap dengan legenda dan total di tengah.
export function drawDonut(canvas, slices, centerLabel) {
  const w = canvas.clientWidth || 320;
  const legendRows = Math.ceil(slices.length / 2);
  const h = 252 + legendRows * 18;
  const ctx = setupCanvas(canvas, w, h);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = w / 2;
  const cy = 138;
  const r = 104;
  const inner = 66;
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#292524';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(rupiahJt(total), cx, cy - 2);
  ctx.fillStyle = '#78716c';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(centerLabel, cx, cy + 18);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const perRow = 2;
  const colW = w / perRow;
  slices.forEach((s, i) => {
    const x = (i % perRow) * colW + 8;
    const yy = 268 + Math.floor(i / perRow) * 18;
    ctx.fillStyle = s.color;
    ctx.fillRect(x, yy - 9, 10, 10);
    ctx.fillStyle = '#44403c';
    const pct = Math.round((s.value / total) * 100);
    ctx.fillText(s.label + ' ' + pct + '%', x + 15, yy);
  });
}

// Batang rencana vs realisasi per kategori (dua batang berdampingan).
export function drawPlanBars(canvas, rows) {
  const w = canvas.clientWidth || 640;
  const rowH = 30;
  const h = rows.length * rowH + 34;
  const ctx = setupCanvas(canvas, w, h);
  const max = Math.max(...rows.flatMap((r) => [r.plan, r.actual]), 1);
  const labelW = 118;
  const barArea = w - labelW - 132;
  ctx.font = '12px system-ui, sans-serif';
  rows.forEach((r, i) => {
    const y = 14 + i * rowH;
    ctx.fillStyle = '#44403c';
    ctx.textAlign = 'left';
    ctx.fillText(r.label, 0, y + 10);
    const planW = Math.max(2, (r.plan / max) * barArea);
    const actW = Math.max(2, (r.actual / max) * barArea);
    ctx.fillStyle = '#d6c9a8';
    ctx.fillRect(labelW, y, planW, 9);
    ctx.fillStyle = r.actual > r.plan ? '#b91c1c' : '#1d4d2b';
    ctx.fillRect(labelW, y + 11, actW, 9);
    ctx.fillStyle = '#78716c';
    ctx.textAlign = 'left';
    ctx.fillText(rupiahJt(r.actual) + ' / ' + rupiahJt(r.plan), labelW + Math.max(planW, actW) + 8, y + 10);
  });
  ctx.fillStyle = '#78716c';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('■ Rencana (krem)   ■ Realisasi (hijau; merah bila lewat anggaran)', 0, h - 6);
}

// Batang belanja mingguan.
export function drawWeekBars(canvas, weeks) {
  const w = canvas.clientWidth || 640;
  const h = 220;
  const ctx = setupCanvas(canvas, w, h);
  const max = Math.max(...weeks.map((x) => x.value), 1);
  const n = weeks.length;
  const slot = w / n;
  const barW = Math.min(64, slot * 0.55);
  weeks.forEach((wk, i) => {
    const bh = Math.max(3, ((h - 56) / max) * wk.value);
    const x = i * slot + (slot - barW) / 2;
    const y = h - 40 - bh;
    ctx.fillStyle = '#1d4d2b';
    ctx.fillRect(x, y, barW, bh);
    ctx.fillStyle = '#292524';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(rupiahJt(wk.value), i * slot + slot / 2, y - 6);
    ctx.fillStyle = '#78716c';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(wk.label, i * slot + slot / 2, h - 20);
  });
}

// Donat kecil untuk kalkulator 50/30/20.
export function drawSplitDonut(canvas, parts) {
  const w = canvas.clientWidth || 300;
  const h = 200 + parts.length * 18 + 8;
  const ctx = setupCanvas(canvas, w, h);
  const total = parts.reduce((s, x) => s + x.value, 0) || 1;
  const cx = w / 2;
  const cy = 100;
  const r = 82;
  const inner = 52;
  let angle = -Math.PI / 2;
  for (const p of parts) {
    const sweep = (p.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#292524';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(rupiahJt(total), cx, cy + 5);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  let ly = 200;
  parts.forEach((p) => {
    ctx.fillStyle = p.color;
    ctx.fillRect(8, ly - 9, 10, 10);
    ctx.fillStyle = '#44403c';
    ctx.fillText(p.label + ' — ' + rupiahJt(p.value), 24, ly);
    ly += 18;
  });
}
