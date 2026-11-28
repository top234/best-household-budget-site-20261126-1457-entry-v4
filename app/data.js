// LumbungKeluarga — data keluarga Hartono, November 2026.
// Satu-satunya sumber angka situs ini: semua total, grafik, dan
// perbandingan rencana vs realisasi dihitung dari transaksi di bawah.
// Uang dalam rupiah (bilangan bulat). Tanggal format ISO 2026-11-DD.

export const HOUSEHOLD = {
  name: 'Keluarga Hartono',
  month: 'November 2026',
  members: [
    { id: 'budi', name: 'Budi Hartono', role: 'Ayah', color: '#1d4d2b', initial: 'B' },
    { id: 'sari', name: 'Sari Hartono', role: 'Ibu', color: '#b45309', initial: 'S' },
    { id: 'dimas', name: 'Dimas Hartono', role: 'Anak · 15 th', color: '#1e40af', initial: 'D' },
    { id: 'putri', name: 'Putri Hartono', role: 'Anak · 11 th', color: '#9d174d', initial: 'P' },
  ],
  income: [
    { source: 'Gaji Budi (Ayah)', amount: 8500000 },
    { source: 'Gaji Sari (Ibu)', amount: 4200000 },
    { source: 'Warung online Sari', amount: 1300000 },
  ],
  savingsTarget: 3000000,
};

// Anggaran bulanan per kategori. "spent" TIDAK ditulis di sini:
// dihitung dari TRANSACTIONS supaya angka di semua halaman sama.
export const CATEGORIES = [
  { id: 'harian', name: 'Belanja Harian', budget: 2400000, color: '#1d4d2b', note: 'Pasar, sayur, supermarket' },
  { id: 'makan', name: 'Makan & Jajan', budget: 1200000, color: '#b45309', note: 'GoFood, warteg, makan di luar' },
  { id: 'transport', name: 'Transportasi', budget: 900000, color: '#1e40af', note: 'Bensin, ojol, parkir & tol' },
  { id: 'listrik', name: 'Listrik & Air', budget: 650000, color: '#b45309', note: 'Token PLN, PDAM' },
  { id: 'internet', name: 'Internet & HP', budget: 450000, color: '#0f766e', note: 'IndiHome, pulsa, paket data' },
  { id: 'pendidikan', name: 'Pendidikan', budget: 1500000, color: '#1e40af', note: 'SPP, buku, les' },
  { id: 'kesehatan', name: 'Kesehatan', budget: 500000, color: '#9d174d', note: 'BPJS, apotek, vitamin' },
  { id: 'hiburan', name: 'Hiburan', budget: 400000, color: '#7c3aed', note: 'Streaming, bioskop, mainan' },
  { id: 'pakaian', name: 'Pakaian', budget: 300000, color: '#9d174d', note: 'Seragam, baju' },
  { id: 'rumah', name: 'Rumah Tangga', budget: 600000, color: '#1d4d2b', note: 'Sabun, gas, perabot' },
  { id: 'lainnya', name: 'Lainnya', budget: 300000, color: '#57534e', note: 'Servis, tak terduga' },
];

export const TRANSACTIONS = [
  { id: 1, date: '2026-11-01', desc: 'Token PLN 200 ribu', cat: 'listrik', member: 'budi', amount: 200000 },
  { id: 2, date: '2026-11-02', desc: 'Pasar Minggu — sayur & lauk', cat: 'harian', member: 'sari', amount: 385000 },
  { id: 3, date: '2026-11-02', desc: 'Langganan streaming', cat: 'hiburan', member: 'dimas', amount: 65000 },
  { id: 4, date: '2026-11-03', desc: 'GoFood makan siang', cat: 'makan', member: 'dimas', amount: 86000 },
  { id: 5, date: '2026-11-04', desc: 'Bensin Pertamina', cat: 'transport', member: 'budi', amount: 150000 },
  { id: 6, date: '2026-11-05', desc: 'Iuran BPJS Kesehatan', cat: 'kesehatan', member: 'budi', amount: 280000 },
  { id: 7, date: '2026-11-05', desc: 'Sayur & buah', cat: 'harian', member: 'sari', amount: 210000 },
  { id: 8, date: '2026-11-06', desc: 'Warteg makan siang', cat: 'makan', member: 'budi', amount: 45000 },
  { id: 9, date: '2026-11-06', desc: 'Sabun & deterjen', cat: 'rumah', member: 'sari', amount: 132000 },
  { id: 10, date: '2026-11-07', desc: 'SPP Dimas', cat: 'pendidikan', member: 'budi', amount: 750000 },
  { id: 11, date: '2026-11-07', desc: 'Ojol ke kantor', cat: 'transport', member: 'sari', amount: 64000 },
  { id: 12, date: '2026-11-08', desc: 'Indomaret — susu & roti', cat: 'harian', member: 'budi', amount: 156000 },
  { id: 13, date: '2026-11-09', desc: 'Kopi & roti pagi', cat: 'makan', member: 'sari', amount: 120000 },
  { id: 14, date: '2026-11-09', desc: 'Seragam Putri', cat: 'pakaian', member: 'sari', amount: 175000 },
  { id: 15, date: '2026-11-10', desc: 'PDAM bulan ini', cat: 'listrik', member: 'sari', amount: 185000 },
  { id: 16, date: '2026-11-10', desc: 'IndiHome', cat: 'internet', member: 'budi', amount: 320000 },
  { id: 17, date: '2026-11-11', desc: 'Bensin Pertamina', cat: 'transport', member: 'budi', amount: 150000 },
  { id: 18, date: '2026-11-12', desc: 'Pasar Minggu — sayur & lauk', cat: 'harian', member: 'sari', amount: 420000 },
  { id: 19, date: '2026-11-12', desc: 'Buku & alat tulis Dimas', cat: 'pendidikan', member: 'sari', amount: 145000 },
  { id: 20, date: '2026-11-13', desc: 'Pulsa Dimas', cat: 'internet', member: 'dimas', amount: 50000 },
  { id: 21, date: '2026-11-14', desc: 'GoFood makan malam', cat: 'makan', member: 'putri', amount: 132000 },
  { id: 22, date: '2026-11-14', desc: 'Gas LPG 3 kg', cat: 'rumah', member: 'budi', amount: 28000 },
  { id: 23, date: '2026-11-15', desc: 'Parkir & tol', cat: 'transport', member: 'budi', amount: 85000 },
  { id: 24, date: '2026-11-15', desc: 'Bioskop keluarga', cat: 'hiburan', member: 'budi', amount: 180000 },
  { id: 25, date: '2026-11-16', desc: 'Super Indo — stok mingguan', cat: 'harian', member: 'sari', amount: 512000 },
  { id: 26, date: '2026-11-16', desc: 'Apotek — obat flu', cat: 'kesehatan', member: 'sari', amount: 96000 },
  { id: 27, date: '2026-11-17', desc: 'Restoran keluarga', cat: 'makan', member: 'budi', amount: 385000 },
  { id: 28, date: '2026-11-18', desc: 'Paket data Putri', cat: 'internet', member: 'putri', amount: 75000 },
  { id: 29, date: '2026-11-18', desc: 'Servis motor', cat: 'lainnya', member: 'budi', amount: 185000 },
  { id: 30, date: '2026-11-19', desc: 'Sayur & buah', cat: 'harian', member: 'sari', amount: 188000 },
  { id: 31, date: '2026-11-19', desc: 'Les matematika Dimas', cat: 'pendidikan', member: 'sari', amount: 250000 },
  { id: 32, date: '2026-11-20', desc: 'Ojol pulang sekolah', cat: 'transport', member: 'dimas', amount: 72000 },
  { id: 33, date: '2026-11-20', desc: 'Perabot dapur', cat: 'rumah', member: 'sari', amount: 210000 },
  { id: 34, date: '2026-11-21', desc: 'Jajan anak', cat: 'makan', member: 'dimas', amount: 95000 },
  { id: 35, date: '2026-11-21', desc: 'Token PLN 200 ribu', cat: 'listrik', member: 'budi', amount: 200000 },
  { id: 36, date: '2026-11-22', desc: 'Vitamin keluarga', cat: 'kesehatan', member: 'sari', amount: 85000 },
  { id: 37, date: '2026-11-23', desc: 'Pasar Minggu — sayur & lauk', cat: 'harian', member: 'sari', amount: 396000 },
  { id: 38, date: '2026-11-23', desc: 'Mainan Putri', cat: 'hiburan', member: 'putri', amount: 120000 },
  { id: 39, date: '2026-11-24', desc: 'GoFood makan siang', cat: 'makan', member: 'sari', amount: 110000 },
  { id: 40, date: '2026-11-25', desc: 'Bensin Pertamina', cat: 'transport', member: 'budi', amount: 150000 },
  { id: 41, date: '2026-11-26', desc: 'Indomaret — susu & roti', cat: 'harian', member: 'dimas', amount: 142000 },
  { id: 42, date: '2026-11-27', desc: 'Bakso malam', cat: 'makan', member: 'budi', amount: 78000 },
];

// Tagihan rutin. "paid" yang benar adalah yang juga tercatat di transaksi;
// yang belum lunas (SPP Putri, Iuran RT, Cicilan Motor) belum ada transaksinya.
export const BILLS = [
  { id: 'bpjs', name: 'BPJS Kesehatan', amount: 280000, due: '2026-11-05', paid: true, note: 'Iuran 4 anggota' },
  { id: 'spp-dimas', name: 'SPP Dimas', amount: 750000, due: '2026-11-07', paid: true, note: 'Sekolah menengah' },
  { id: 'spp-putri', name: 'SPP Putri', amount: 550000, due: '2026-11-07', paid: false, note: 'Sekolah dasar — terlambat' },
  { id: 'indihome', name: 'IndiHome', amount: 320000, due: '2026-11-10', paid: true, note: 'Internet rumah' },
  { id: 'pdam', name: 'PDAM', amount: 185000, due: '2026-11-15', paid: true, note: 'Air bersih' },
  { id: 'pln', name: 'Token PLN', amount: 400000, due: '2026-11-20', paid: true, note: '2x isi token @200 ribu' },
  { id: 'motor', name: 'Cicilan Motor', amount: 685000, due: '2026-11-28', paid: false, note: 'Jatuh tempo hari ini' },
  { id: 'rt', name: 'Iuran RT', amount: 50000, due: '2026-11-30', paid: false, note: 'Iuran warga bulanan' },
];

// Target tabungan jangka menengah. "saved" bisa ditambah dari halaman Target.
export const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', saved: 6500000, target: 10000000, note: '6,5 bulan biaya hidup — patokan 6 bulan' },
  { id: 'liburan', name: 'Liburan Keluarga', saved: 2750000, target: 5000000, note: 'Yogyakarta, libur sekolah Desember' },
  { id: 'rumah', name: 'DP Rumah', saved: 18000000, target: 50000000, note: 'Target 2 tahun — Rp1,3 jt/bulan' },
];

export const TIPS = [
  { title: 'Belanja harian sudah 100,4% dari anggaran', body: 'Pasar Minggu 23 Nov Rp396 ribu jadi yang terbesar. Minggu depan belanja 2x seminggu dengan daftar, jangan 3x.' },
  { title: 'SPP Putri terlambat 21 hari', body: 'Rp550 ribu jatuh tempo 7 Nov. Bayar hari ini supaya tidak kena denda dan Dimas-Putri tidak tertahan rapornya.' },
  { title: 'Sisa Rp6.138.000 dari pemasukan', body: 'Tabungan Rp3 juta sudah aman. Sisa Rp3.138.000 bisa ditambah ke Dana Darurat — tinggal Rp3,5 juta lagi menuju target.' },
];
