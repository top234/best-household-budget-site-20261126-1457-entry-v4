// LumbungKeluarga — program penyerahan (Node 22, pustaka standar saja).
// Menyalin app/ dan screenshots/ dari samping berkas ini ke /output, lalu
// menulis /output/dossier.json: ringkasan yang dibaca juri (tangkapan layar,
// berkas & byte muatan pertama, dan sumber situs), dengan pustaka make.fun
// yang dibundel. Biarkan vendor/makefun-frontend.ts apa adanya: penilai
// mengharuskan dossier.json sama persis byte-nya dengan yang ditulis
// salinan pustaka miliknya sendiri.
//
// Menjalankan lokal:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Melihat situsnya:    node serve.ts  lalu buka http://localhost:8080

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas penilai (reference/gate.json): hanya text_max_bytes yang membentuk
// byte; sisanya menolak entri yang penilai akan tolak (lebih dari 4
// tangkapan layar atau satu di atas 256 KiB; lebih dari 993 berkas dan
// direktori di app/ atau 16 MiB berkas app/).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Konfirmasi singkat supaya kegagalan tulis langsung ketahuan di log:
// berapa byte dossier.json yang tertulis dan di mana.
const written = statSync(join(out, 'dossier.json'));
console.log(`dossier.json written: ${written.size} bytes -> ${join(out, 'dossier.json')}`);
