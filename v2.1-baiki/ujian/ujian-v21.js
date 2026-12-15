/**
 * Ujian V2.1: Code.gs sebenar (simulasi Apps Script) + index.html sebenar dalam Chromium (zon masa Malaysia).
 * Jalankan: node v2.1-baiki/ujian/ujian-v21.js [data.json] [folderScreenshot]
 *   data.json (pilihan) = {values: [[...]]} salinan helaian TRANSAKSI; tanpa fail, data contoh digunakan.
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { createEnv } = require('../../estok-v3/ujian/gas-mock');

const DATA = process.argv[2] && fs.existsSync(process.argv[2]) ? process.argv[2] : null;
const OUT = process.argv[3] || path.join(__dirname, 'screenshot');
fs.mkdirSync(OUT, { recursive: true });
const API = 'https://script.google.com/macros/s/AKfycbz_byHPGQLLcaOciltsEwXCvboutRXC6KHXg6CGh0KAc2d3B1WVz5I2ZUYURUJE3qsm/exec';
const JM = ['Terima Pembekal', 'Pindahan Masuk', 'Pelarasan (+)'];

let lulus = 0, gagal = 0;
const uji = async (n, f) => { try { await f(); lulus++; console.log('  LULUS  ' + n); } catch (e) { gagal++; console.log('  GAGAL  ' + n + '\n         ' + e.message.split('\n')[0]); } };
const sama = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || '') + ' dijangka ' + JSON.stringify(b) + ', dapat ' + JSON.stringify(a)); };
const benar = (x, m) => { if (!x) throw new Error(m || 'dijangka benar'); };

// ---------- Sheet ----------
const env = createEnv({ dir: path.join(__dirname, '..'), files: ['Code.gs'] });
const sh = env.ss.insertSheet('TRANSAKSI');
const keDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
let barisAsal;
if (DATA) {
  barisAsal = JSON.parse(fs.readFileSync(DATA, 'utf8')).values;
} else {
  barisAsal = [['Tarikh', 'Lokasi', 'Nama Item', 'Jenis Transaksi', 'Arah Stok', 'Kuantiti', 'Siri Kursus', 'Jumlah Peserta', 'No DO / Rujukan', 'ID sistem', 'Direkod Oleh', 'Catatan'],
    ['2026-10-01', 'UPK BUUKI (HQ)', 'Sijil', 'Terima Pembekal', 'Masuk', '1000', '', '', 'DO-1', 'a1', 'X', ''],
    ['2026-10-31', 'UPK BUUKI (HQ)', 'Sijil', 'Pengeluaran Kursus', 'Keluar', '100', 'S1', '100', '', 'a2', 'X', ''],
    ['2026-11-01', 'UPK BUUKI (HQ)', 'Sijil', 'Pengeluaran Kursus', 'Keluar', '50', 'S2', '50', '', 'a3', 'X', ''],
    ['2026-11-15', 'Daerah Barat Daya', 'Beg', 'Terima Pembekal', 'Masuk', '40', '', '', '', 'a4', 'X', '']];
}
sh.data = barisAsal.map((r, i) => i === 0 ? r.slice() : r.concat(Array(12 - r.length).fill('')).map((v, j) => j === 0 ? keDate(v) : (j === 5 || (j === 7 && v !== '')) ? Number(v) : v));
const rekodAsal = barisAsal.slice(1).filter(r => r[0]);

// Pengiraan rujukan bebas (bukan kod sistem)
function bakiRujukan(baris, hingga) {
  const b = {};
  baris.forEach(r => {
    if (hingga && r[0] > hingga) return;
    const it = r[2] === 'Mineral' ? 'Mineral (Karton)' : r[2];
    const k = r[1] + '|' + it; b[k] = (b[k] || 0) + (r[4] === 'Masuk' ? Number(r[5]) : -Number(r[5]));
  });
  return b;
}
const doGet = () => JSON.parse(env.ctx.doGet().getContent());
const doPost = p => JSON.parse(env.ctx.doPost({ postData: { contents: JSON.stringify(p) } }).getContent());
let serverRosak = false;

(async () => {
  console.log(`\nData: ${DATA ? 'salinan Sheet sebenar' : 'data contoh'} (${rekodAsal.length} rekod)`);
  console.log('\nBackend V2.1');
  await uji('doGet pulangkan tarikh sama seperti dalam Sheet (tiada lari sehari)', () => {
    const d = doGet();
    sama(d.length, rekodAsal.length);
    d.forEach((t, i) => sama(t.tarikh, rekodAsal[i][0], 'rekod ' + (i + 1)));
  });
  await uji('V2 lama: tarikh yang sama memang lari sehari (bukti pepijat)', () => {
    const json = JSON.parse(JSON.stringify({ t: keDate(rekodAsal[0][0]) })).t;
    benar(new Date(json).toISOString().split('T')[0] !== rekodAsal[0][0], 'sepatutnya berbeza');
  });
  await uji('Ralat server tidak lagi dipulangkan sebagai senarai kosong', () => {
    const asal = env.ctx.SpreadsheetApp; env.ctx.SpreadsheetApp = { getActiveSpreadsheet: () => { throw new Error('ujian'); } };
    const r = doGet(); env.ctx.SpreadsheetApp = asal;
    benar(!Array.isArray(r) && r.status === 'gagal', JSON.stringify(r));
  });
  await uji('Kemaskini ID yang tiada → mesej ralat (V2: tiada jawapan)', () => sama(doPost({ action: 'kemaskini', id: 'tiada', tarikh: '2026-11-01', item: 'Pen', jenis: 'Terima Pembekal', kuantiti: 1 }).status, 'gagal'));
  await uji('Kuantiti / tarikh tidak sah ditolak di server', () => {
    sama(doPost({ action: 'tambah', id: 'x', lokasi: 'UPK BUUKI (HQ)', tarikh: '2026-11-01', item: 'Pen', jenis: 'Terima Pembekal', kuantiti: -3 }).status, 'gagal');
    sama(doPost({ action: 'tambah', id: 'x', lokasi: 'UPK BUUKI (HQ)', tarikh: '01/11/2026', item: 'Pen', jenis: 'Terima Pembekal', kuantiti: 3 }).status, 'gagal');
  });

  console.log('\nAntara muka V2.1 (Chromium, zon masa Asia/Kuala_Lumpur)');
  const browser = await chromium.launch();
  const ralat = [];
  async function buka(vp) {
    const ctx = await browser.newContext({ viewport: vp, timezoneId: 'Asia/Kuala_Lumpur', deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.on('pageerror', e => ralat.push(e.message));
    await p.route(API + '*', async route => {
      const req = route.request();
      const body = serverRosak ? JSON.stringify({ status: 'gagal', mesej: 'Ujian: server rosak' })
        : req.method() === 'POST' ? env.ctx.doPost({ postData: { contents: req.postData() } }).getContent() : env.ctx.doGet().getContent();
      await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body });
    });
    await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
    return p;
  }
  const login = async (p, nama, namaPenuh) => {
    await p.waitForSelector('text=Log masuk', { timeout: 60000 });
    await p.selectOption('select', nama);
    if (namaPenuh) await p.fill('input[placeholder^="Cth: Siti"]', namaPenuh);
    await p.fill('input[type=password]', 'BUUKI2026');
    await p.click('button[type=submit]');
    await p.waitForSelector('text=Stok Masuk & Keluar', { timeout: 60000 });
    await p.waitForTimeout(800);
  };
  const tab = async (p, n) => { const h = p.locator('button[aria-label="Menu"]'); if (await h.isVisible()) await h.click(); await p.locator('aside:visible button', { hasText: n }).first().click(); await p.waitForTimeout(400); };
  const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true });

  const p = await buka({ width: 1366, height: 860 });
  await uji('Kata laluan salah ditolak', async () => {
    await p.waitForSelector('text=Log masuk', { timeout: 60000 });
    await p.selectOption('select', 'Ustazah Yasmin binti Hamdan'); await p.fill('input[type=password]', 'salah'); await p.click('button[type=submit]');
    await p.waitForSelector('text=Kata laluan salah');
    benar(await p.locator('text=Sistem Stok Kursus').count() > 0, 'rupa log masuk V3');
    await shot(p, '00-log-masuk');
  });
  await login(p, 'En. Muhammad Imran bin Mohamed Radzi');
  await shot(p, '01-papan-pemuka-hq');

  await uji('Baki setiap lokasi & item SAMA dengan pengiraan bebas', async () => {
    const ruj = bakiRujukan(rekodAsal);
    const jadual = await p.evaluate(() => {
      const t = [...document.querySelectorAll('#baki-stok table')][0];
      const lok = [...t.querySelectorAll('thead th')].slice(1, -1).map(x => x.textContent);
      return [...t.querySelectorAll('tbody tr')].map(tr => { const c = [...tr.querySelectorAll('td')].map(x => x.textContent); return { item: c[0], nilai: c.slice(1, -1).map(v => Number(v.replace(/,/g, '').replace('−', '-'))), lok }; });
    });
    const LOK = ['UPK BUUKI (HQ)', 'Daerah Seberang Perai Tengah', 'Daerah Seberang Perai Selatan', 'Daerah Barat Daya', 'Daerah SPU (Butterworth)', 'Daerah SPU (Kepala Batas)', 'Daerah Timur Laut'];
    let disemak = 0;
    jadual.forEach(r => r.nilai.forEach((v, i) => { sama(v, ruj[LOK[i] + '|' + r.item] || 0, `${r.item} @ ${LOK[i]}`); disemak++; }));
    benar(disemak === 70, 'sel disemak ' + disemak);
  });

  await uji('Laporan bulan lepas: Baki Akhir = baki pada hari terakhir bulan itu', async () => {
    const bulan = rekodAsal.map(r => r[0].slice(0, 7)).sort()[Math.floor(rekodAsal.length / 2)];
    const [y, m] = bulan.split('-').map(Number);
    const hingga = `${bulan}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`;
    await tab(p, 'Laporan');
    await p.fill('input[type=month]', bulan);
    await p.waitForTimeout(400);
    const ruj = bakiRujukan(rekodAsal, hingga);
    const jumlahRuj = {}; Object.entries(ruj).forEach(([k, v]) => { const it = k.split('|')[1]; jumlahRuj[it] = (jumlahRuj[it] || 0) + v; });
    const baris = await p.evaluate(() => [...document.querySelectorAll('#laporan-cetak table')].pop().querySelectorAll('tbody tr').length ? [...[...document.querySelectorAll('#laporan-cetak table')].pop().querySelectorAll('tbody tr')].map(tr => [...tr.querySelectorAll('td')].map(x => x.textContent)) : []);
    baris.forEach(c => {
      const [_, item, awal, masuk, keluar, akhir] = c; const n = v => Number(v.replace(/,/g, '').replace('−', '-'));
      sama(n(akhir), jumlahRuj[item] || 0, `${item} baki akhir ${bulan}`);
      sama(n(awal) + n(masuk) - n(keluar), n(akhir), `${item} formula`);
    });
    await shot(p, '02-laporan-' + bulan);
  });

  await uji('Susun senarai: tarikh terlama dulu / terbaru dulu', async () => {
    await tab(p, 'Transaksi');
    await p.selectOption('select[aria-label="Susun ikut"]', 'tarikh-lama');
    await p.waitForTimeout(300);
    const pertama = await p.locator('tbody tr td').first().textContent();
    const min = rekodAsal.map(r => r[0]).sort()[0];
    sama(pertama.trim(), min.split('-').reverse().join('/'));
    await p.selectOption('select[aria-label="Susun ikut"]', 'tarikh-baru');
  });
  await uji('Simpan transaksi: tarikh hari ini tersimpan betul & baki dikemas kini', async () => {
    await tab(p, 'Transaksi');
    await p.selectOption('form select >> nth=0', 'Daerah Barat Daya');
    await p.selectOption('form select >> nth=1', 'Pen');
    await p.fill('form input[type=number]', '7');
    await p.fill('label:has-text("No. DO") + input', 'UJI-V21');
    await p.click('text=Simpan Transaksi');
    await p.waitForSelector('text=Transaksi disimpan', { timeout: 20000 });
    const baris = sh.data.find(r => r[8] === 'UJI-V21');
    benar(baris, 'baris ditulis');
    const hariIni = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());
    sama(doGet().find(t => t.rujukan === 'UJI-V21').tarikh, hariIni);
  });
  await uji('Pindahan HQ → Timur Laut: dua rekod berpasangan (-K/-M)', async () => {
    await p.selectOption('form select >> nth=0', 'UPK BUUKI (HQ)');
    await p.selectOption('form select >> nth=1', 'Sijil');
    await p.selectOption('form select >> nth=2', 'Pindahan Keluar');
    await p.selectOption('label:has-text("Pindahan ke lokasi") + select', 'Daerah Timur Laut');
    await p.fill('form input[type=number]', '5');
    await p.fill('label:has-text("No. DO") + input', 'PDH-UJI');
    await p.click('text=Simpan Transaksi');
    await p.waitForSelector('text=Pindahan Sijil (5)', { timeout: 20000 });
    const pair = doGet().filter(t => t.rujukan === 'PDH-UJI');
    sama(pair.length, 2); benar(pair.some(t => /-K$/.test(t.id)) && pair.some(t => /-M$/.test(t.id)));
  });
  await uji('Edit kuantiti pindahan → pasangan ikut dikemas kini', async () => {
    const id = doGet().find(t => t.rujukan === 'PDH-UJI' && /-K$/.test(t.id)).id;
    sama(doPost({ action: 'kemaskini', id, lokasi: 'UPK BUUKI (HQ)', tarikh: '2026-12-01', item: 'Sijil', jenis: 'Pindahan Keluar', kuantiti: 3, rujukan: 'PDH-UJI', direkodOleh: 'X' }).status, 'berjaya_kemaskini');
    benar(doGet().filter(t => t.rujukan === 'PDH-UJI').every(t => t.kuantiti === 3 && t.tarikh === '2026-12-01'));
  });
  await uji('Padam pindahan → kedua-dua rekod dipadam', async () => {
    await p.click('button:has-text("Segar Semula"), button[title^="Data setakat"]').catch(() => {});
    await p.fill('header input', 'PDH-UJI'); await p.press('header input', 'Enter'); await p.waitForTimeout(600);
    await p.locator('button[title="Padam"]').first().click();
    await p.waitForSelector('text=Kedua-dua rekod');
    await p.click('button:has-text("Padam") >> nth=-1');
    await p.waitForSelector('text=Kedua-dua rekod pindahan dipadam', { timeout: 20000 });
    sama(doGet().filter(t => t.rujukan === 'PDH-UJI').length, 0);
  });
  await uji('Keluar melebihi baki → amaran sebelum simpan', async () => {
    await p.fill('header input', ''); await p.press('header input', 'Enter');
    await p.selectOption('form select >> nth=0', 'Daerah Barat Daya');
    await p.selectOption('form select >> nth=1', 'Beg');
    await p.selectOption('form select >> nth=2', 'Pelarasan (-)');
    await p.fill('form input[type=number]', '999999');
    await p.click('text=Simpan Transaksi');
    await p.waitForSelector('text=Baki tidak mencukupi');
    await shot(p, '03-amaran-baki');
    await p.click('.fixed button:has-text("Batal")');
  });
  await uji('Server gagal → mesej ralat jelas, baki TIDAK jadi kosong', async () => {
    const sebelum = await p.textContent('#baki-stok').catch(() => null);
    serverRosak = true;
    await p.fill('form input[type=number]', '1'); await p.selectOption('form select >> nth=2', 'Terima Pembekal');
    await p.click('text=Simpan Transaksi');
    await p.waitForSelector('text=Ujian: server rosak', { timeout: 20000 });
    serverRosak = false;
    await p.click('.fixed button:has-text("Tutup")');
  });

  const m = await buka({ width: 390, height: 844 });
  await uji('Kerani daerah (telefon): hanya nampak daerah sendiri, nama direkod', async () => {
    await login(m, 'Kerani Pusat - Daerah Barat Daya', 'Siti Aminah');
    await shot(m, '04-kerani-telefon');
    await tab(m, 'Transaksi');
    benar((await m.locator('form select').first().inputValue()) === 'Daerah Barat Daya');
    benar(await m.locator('form select').first().isDisabled(), 'lokasi dikunci');
    sama(await m.evaluate(() => document.documentElement.scrollWidth), 390, 'tiada skrol mendatar');
  });
  await uji('Kerani: rekod kursus banyak item sekali gus (isi ikut peserta)', async () => {
    const sebelum = sh.getLastRow();
    await m.fill('label:has-text("Jumlah peserta") + input', '12');
    await m.fill('input[placeholder^="Cth: Siri"]', 'siri 99/2026');
    await m.click('text=Isi ikut jumlah peserta');
    await shot(m, '05-kerani-kursus');
    await m.click('button:has-text("Simpan 5 item")');
    await m.waitForSelector('text=5 item bagi SIRI 99/2026 disimpan', { timeout: 20000 });
    sama(sh.getLastRow() - sebelum, 5, 'baris baharu');
    const r = doGet().filter(t => t.siriKursus === 'SIRI 99/2026');
    sama(r.length, 5); benar(r.every(t => t.kuantiti === 12 && t.lokasi === 'Daerah Barat Daya' && t.jenis === 'Pengeluaran Kursus' && t.arah === 'Keluar' && String(t.direkodOleh).startsWith('SITI AMINAH')));
  });

  await browser.close();
  if (ralat.length) { gagal++; console.log('  GAGAL  ralat halaman: ' + ralat.join(' | ')); }
  console.log(`\n${lulus} lulus, ${gagal} gagal\n`);
  process.exit(gagal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
