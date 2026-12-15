/**
 * Jana panduan pemasangan langkah demi langkah dengan kod sebenar + butang Salin.
 * Jalankan: node estok-v3/panduan/bina-panduan.js → estok-v3/panduan/panduan-pemasangan.html
 */
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fail = (nama, fizikal, jenis) => {
  const kod = fs.readFileSync(path.join(SRC, fizikal), 'utf8');
  const baris = kod.split('\n').length;
  return `<div class="fail"><div class="failhead"><div><b>${nama}</b> <span class="jenis">${jenis}</span><span class="saiz">${baris} baris</span></div>
  <button class="salin" data-id="k-${fizikal}">Salin kod</button></div>
  <details><summary>Lihat kod</summary><pre id="k-${fizikal}">${esc(kod)}</pre></details></div>`;
};

const langkah = [];
const L = (id, tajuk, isi, fasa) => langkah.push({ id, tajuk, isi, fasa });

// ---------------- FASA A: UJI PADA SALINAN ----------------
L('a1', 'Pastikan anda log masuk dengan emel kerajaan', `
<p>Buka Chrome dan semak gambar profil di bucu kanan atas Google. Ia mesti akaun <b>emel jabatan</b>, bukan Gmail peribadi.</p>
<div class="amaran">Penting: akaun yang menjalankan langkah A7 akan menjadi Admin pertama, dan domain emelnya akan dikunci sebagai domain sistem. Kalau guna Gmail peribadi, staf UPK tidak dapat log masuk.</div>`, 'A');

L('a2', 'Buat salinan Google Sheet', `
<ol><li>Buka Sheet <b>Sistem e-Stok Negeri</b> yang sebenar.</li>
<li>Menu <b>File → Make a copy</b>.</li>
<li>Nama: <code>e-Stok V3 UJIAN</code>. Simpan dalam folder Drive anda. Tekan <b>Make a copy</b>.</li>
<li>Salinan akan dibuka dalam tab baharu. <b>Mulai sekarang, kerja dalam salinan ini sahaja.</b></li></ol>
<p class="nota">Projek Apps Script turut disalin bersama Sheet. Sistem V2 sebenar tidak terjejas langsung.</p>`, 'A');

L('a3', 'Semak zon masa Sheet salinan', `
<ol><li>Dalam salinan: <b>File → Settings</b>.</li>
<li>Time zone mesti <b>(GMT+08:00) Kuala Lumpur</b>. Kalau lain, tukar dan tekan <b>Save settings</b>.</li></ol>`, 'A');

L('a4', 'Buka Apps Script & tunjukkan fail manifest', `
<ol><li>Dalam salinan: <b>Extensions → Apps Script</b>. Tab editor akan dibuka.</li>
<li>Di menu kiri, klik ikon <b>gear ⚙ (Project Settings)</b>.</li>
<li>Tandakan <b>Show "appsscript.json" manifest file in editor</b>.</li>
<li>Klik ikon <b>&lt;&gt; (Editor)</b> di menu kiri untuk kembali ke senarai fail.</li></ol>`, 'A');

L('a5', 'Tampal kod V3 (8 fail)', `
<p>Untuk setiap fail di bawah: tekan <b>Salin kod</b>, buka fail dalam editor, pilih semua (<kbd>Ctrl</kbd>+<kbd>A</kbd>), tampal (<kbd>Ctrl</kbd>+<kbd>V</kbd>).</p>
<ol>
<li><b>appsscript.json</b>: fail sudah wujud. Ganti seluruh kandungan.</li>
<li><b>Code.gs</b>: fail sudah wujud (kod V2). Ganti seluruh kandungan.</li>
<li>Fail baharu: klik <b>+</b> di sebelah "Files" → <b>Script</b> → taip nama <b>tanpa</b> ".gs": <code>Database</code>, <code>Auth</code>, <code>Inventory</code>, <code>Audit</code>, <code>Drive</code>. Tampal kod masing-masing.</li>
<li>Fail HTML: klik <b>+</b> → <b>HTML</b> → nama <code>Index</code> (huruf I besar, tanpa ".html"). Padam kandungan contoh, tampal kod.</li>
<li>Tekan ikon <b>💾 Save project</b> (atau <kbd>Ctrl</kbd>+<kbd>S</kbd>).</li>
</ol>
${fail('appsscript.json', 'appsscript.json', 'manifest')}
${fail('Code.gs', 'Code.gs', 'script')}
${fail('Database.gs', 'Database.gs', 'script baharu')}
${fail('Auth.gs', 'Auth.gs', 'script baharu')}
${fail('Inventory.gs', 'Inventory.gs', 'script baharu')}
${fail('Audit.gs', 'Audit.gs', 'script baharu')}
${fail('Drive.gs', 'Drive.gs', 'script baharu')}
${fail('Index.html', 'Index.html', 'HTML baharu, nama: Index')}
<p class="nota">Semakan: senarai fail kiri mesti ada <b>appsscript.json, Code.gs, Database.gs, Auth.gs, Inventory.gs, Audit.gs, Drive.gs, Index.html</b>. Kalau Save memaparkan ralat merah, ada fail yang tidak disalin penuh. Salin semula fail itu.</p>`, 'A');

L('a6', 'Jalankan setup / migrasi', `
<ol><li>Kembali ke tab <b>Sheet salinan</b> dan <b>muat semula</b> halaman (F5).</li>
<li>Tunggu 5–10 saat. Menu baharu <b>e-Stok V3</b> muncul di sebelah "Help".</li>
<li>Klik <b>e-Stok V3 → 1. Setup / migrasi V3</b>.</li>
<li>Kali pertama, Google minta kebenaran: <b>Continue</b> → pilih akaun emel jabatan → kalau keluar "Google hasn't verified this app", klik <b>Advanced → Go to … (unsafe)</b> → <b>Allow</b>. Ini normal untuk skrip dalaman jabatan.</li>
<li>Selepas beri kebenaran, klik semula <b>e-Stok V3 → 1. Setup / migrasi V3</b>. Satu kotak laporan akan muncul.</li></ol>
<p>Semak laporan: sandaran <code>BACKUP_TRANSAKSI_…</code> dibuat, helaian PENGGUNA, AUDIT_LOG, TETAPAN, ARKIB_LAPORAN dicipta, dan <b>Zon masa OK</b>.</p>
<p>Kemudian klik <b>e-Stok V3 → Semak integriti data</b>. Ia sepatutnya melaporkan 3 baki negatif yang sudah diketahui (SPU Butterworth Sijil, SPT Cabutan Sijil, SPS Kertas A4).</p>`, 'A');

L('a7', 'Daftar diri sebagai Admin pertama', `
<ol><li>Klik <b>e-Stok V3 → 2. Daftar saya sebagai Admin pertama</b>.</li>
<li>Taip nama penuh anda → <b>OK</b>.</li>
<li>Laporan akan menunjukkan emel anda sebagai Admin UPK dan domain emel yang dikunci. <b>Pastikan domain itu domain jabatan.</b></li></ol>`, 'A');

L('a8', 'Deploy pautan UPK (ujian)', `
<ol><li>Kembali ke tab <b>Apps Script</b>.</li>
<li>Butang biru <b>Deploy → New deployment</b>.</li>
<li>Klik ikon gear ⚙ di sebelah "Select type" → <b>Web app</b>.</li>
<li>Description: <code>UJIAN UPK</code></li>
<li>Execute as: <b>Me</b></li>
<li>Who has access: <b>Anyone within [nama domain jabatan]</b></li>
<li><b>Deploy</b>. Kalau diminta kebenaran lagi, beri seperti langkah A6.</li>
<li>Salin <b>Web app URL</b> (berakhir dengan <code>/exec</code>) dan simpan dalam nota sebagai <b>PAUTAN UPK UJIAN</b>.</li></ol>`, 'A');

L('a9', 'Deploy pautan PAD (ujian)', `
<ol><li><b>Deploy → New deployment</b> sekali lagi → Web app.</li>
<li>Description: <code>UJIAN PAD</code></li>
<li>Execute as: <b>Me</b></li>
<li>Who has access: <b>Anyone</b></li>
<li><b>Deploy</b> → salin URL sebagai <b>PAUTAN PAD UJIAN</b>.</li></ol>`, 'A');

L('a10', 'Uji sebagai Admin', `
<ol><li>Buka <b>PAUTAN UPK UJIAN</b> dalam Chrome (akaun emel jabatan).</li>
<li>Papan Pemuka dengan data sebenar sepatutnya muncul. Bandingkan baki beberapa item dengan sistem V2.</li>
<li>Tab <b>Pengguna → Akaun Daerah</b> → tekan <b>Tetapkan</b> bagi satu daerah → <b>Jana automatik</b> → salin kata laluan yang dipaparkan.</li></ol>`, 'A');

L('a11', 'Uji sebagai Kerani PAD', `
<ol><li>Buka <b>PAUTAN PAD UJIAN</b> dalam <b>tetingkap inkognito</b> (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd>) atau telefon.</li>
<li>Skrin <b>Log masuk PAD</b> mesti muncul. Kalau keluar halaman log masuk Google, tetapan "Who has access" di A9 belum "Anyone".</li>
<li>Pilih daerah dari A10, isi nama, masukkan kata laluan → log masuk.</li>
<li>Rekod satu transaksi ujian, kemudian <b>Batalkan</b> dengan sebab.</li>
<li>Kembali ke pautan UPK → <b>Jejak Audit</b>: tindakan tadi mesti tercatat bersama nama kerani.</li></ol>
<p class="nota">Uji juga senario dalam senarai semak demo (keluar melebihi baki, pindahan, laporan bulan lepas, PDF). Kalau ada ralat, ambil screenshot dan hantar kepada pembangun.</p>`, 'A');

// ---------------- FASA B: GUNA SEBENAR ----------------
L('b1', 'Persediaan sebelum tukar', `
<ol><li>Semua ujian Fasa A lulus.</li>
<li>Betulkan 3 baki negatif dalam Sheet <b>sebenar</b> melalui sistem V2 (rekod Pelarasan (+)) jika memang ada stok yang tidak direkod.</li>
<li>Pilih masa senyap (contoh selepas waktu pejabat) dan maklumkan semua PAD supaya tidak merekod semasa pertukaran (±30 minit).</li></ol>`, 'B');

L('b2', 'Sandarkan kod V2', `
<ol><li>Buka Sheet <b>sebenar</b> → <b>Extensions → Apps Script</b>.</li>
<li>Buka <b>Code.gs</b>, salin semua, tampal ke dokumen Google Docs bernama <code>Sandaran kod e-Stok V2</code>.</li>
<li>Catat juga URL deployment V2 (Deploy → Manage deployments).</li></ol>`, 'B');

L('b3', 'Pasang V3 pada projek sebenar', `
<p>Ulang langkah <b>A3 hingga A7</b> pada Sheet dan projek Apps Script <b>sebenar</b> (zon masa, manifest, tampal 8 fail, Setup/migrasi, Semak integriti, Admin pertama).</p>`, 'B');

L('b4', 'Kemas kini deployment sedia ada menjadi pautan PAD', `
<ol><li>Apps Script sebenar → <b>Deploy → Manage deployments</b>.</li>
<li>Pilih deployment V2 sedia ada → klik ikon <b>pensel ✎ (Edit)</b>.</li>
<li>Version: <b>New version</b>. Description: <code>V3 PAD</code>. Pastikan Who has access: <b>Anyone</b>.</li>
<li><b>Deploy</b>. URL lama kekal sama dan kini menjadi <b>PAUTAN PAD</b>.</li></ol>`, 'B');

L('b5', 'Deploy pautan UPK sebenar', `
<p>Ulang langkah <b>A8</b> pada projek sebenar (Description: <code>V3 UPK</code>, Who has access: <b>Anyone within [domain]</b>). Simpan URL sebagai <b>PAUTAN UPK</b>.</p>`, 'B');

L('b6', 'Kemas kini Google Sites', `
<ol><li>Buka <a href="https://sites.google.com" target="_blank" rel="noopener">sites.google.com</a> → buka Site e-Stok sedia ada.</li>
<li>Pergi ke halaman e-Stok. Klik blok benam V2 → ikon <b>🗑 Delete</b>.</li>
<li>Panel kanan: <b>Insert → Embed</b> → tab <b>By URL</b> → tampal <b>PAUTAN PAD</b> → <b>Insert</b>.</li>
<li>Tarik bucu blok supaya memenuhi lebar halaman dan cukup tinggi (sekurang-kurangnya 1 skrin penuh).</li>
<li>Panel kanan: <b>Pages → +</b> → halaman baharu <code>e-Stok UPK</code> → benam <b>PAUTAN UPK</b> dengan cara yang sama.</li>
<li>Butang biru <b>Publish</b> (atas kanan) → <b>Publish</b>.</li>
<li>Buka Site yang telah diterbitkan dan uji kedua-dua halaman.</li></ol>
<p class="nota">Kalau blok benam memaparkan "refused to connect", pastikan kod Code.gs terkini (ia membenarkan pembenaman) dan deployment sudah dikemas kini kepada New version.</p>`, 'B');

L('b7', 'Tetapkan kata laluan daerah & maklumkan PAD', `
<ol><li>Halaman <b>e-Stok UPK</b> → tab <b>Pengguna → Akaun Daerah</b> → <b>Tetapkan</b> bagi setiap 6 daerah → Jana automatik.</li>
<li>Serahkan setiap kata laluan kepada kerani daerah melalui saluran rasmi (bukan dalam kumpulan WhatsApp beramai).</li>
<li>Daftar staf UPK lain di bahagian <b>Staf UPK</b> (emel, nama, peranan).</li></ol>`, 'B');

L('b8', 'Jika ada masalah (rollback)', `
<ol><li>Apps Script sebenar → <b>Deploy → Manage deployments</b> → Edit deployment PAD → Version: pilih <b>versi V2 lama</b> → Deploy.</li>
<li>Google Sites: pulihkan blok benam V2 (Undo / Version history) → Publish.</li>
<li>Data yang direkod dalam V3 kekal dalam TRANSAKSI dan boleh dibaca oleh V2 (lajur A–L sama).</li></ol>`, 'B');

const kad = langkah.map((l, i) => `
<section class="langkah" id="${l.id}">
  <label class="tanda"><input type="checkbox" data-k="${l.id}"><span class="no">${l.id.toUpperCase()}</span></label>
  <div class="isi"><h3>${l.tajuk}</h3>${l.isi}</div>
</section>`);
const fasaA = kad.filter((_, i) => langkah[i].fasa === 'A').join('');
const fasaB = kad.filter((_, i) => langkah[i].fasa === 'B').join('');

const html = `<!DOCTYPE html>
<html lang="ms"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Panduan Pemasangan e-Stok V3</title>
<style>
:root{--biru:#1f4fd1;--biru-gelap:#173f7c;--latar:#eef2f8;--kad:#fff;--teks:#0f172a;--redup:#64748b;--garis:#e2e8f0}
*{box-sizing:border-box} body{margin:0;background:var(--latar);color:var(--teks);font:15px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
header{background:linear-gradient(135deg,#1f5fb0,var(--biru-gelap));color:#fff;padding:28px 16px}
header .w,main{max-width:860px;margin:0 auto} header h1{margin:0 0 4px;font-size:22px} header p{margin:0;opacity:.85;font-size:14px}
.kemajuan{margin-top:14px;background:rgba(255,255,255,.18);border-radius:99px;height:8px;overflow:hidden}.kemajuan i{display:block;height:100%;width:0;background:#fff;transition:width .3s}
.kemajuan-teks{font-size:12px;margin-top:6px;opacity:.85}
main{padding:16px} h2{font-size:17px;margin:26px 4px 10px} h2 small{display:block;font-weight:400;color:var(--redup);font-size:13px}
.langkah{display:flex;gap:12px;background:var(--kad);border-radius:16px;padding:16px;margin:10px 0;box-shadow:0 1px 2px rgba(15,23,42,.06);border:1px solid var(--garis)}
.langkah.siap{opacity:.6} .tanda{display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer}
.tanda input{width:20px;height:20px;accent-color:var(--biru)} .no{font-size:11px;font-weight:700;color:var(--biru)}
.isi{min-width:0;flex:1} .isi h3{margin:0 0 6px;font-size:15.5px} .isi ol{padding-left:20px;margin:6px 0} .isi li{margin:3px 0}
code{background:#eef3ff;color:#16388f;padding:1px 6px;border-radius:6px;font-size:13px} kbd{border:1px solid var(--garis);border-bottom-width:2px;border-radius:5px;padding:0 5px;font-size:12px;background:#f8fafc}
.nota{color:var(--redup);font-size:13px} .amaran{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:10px;padding:10px 12px;font-size:13.5px}
.fail{border:1px solid var(--garis);border-radius:12px;margin:8px 0;overflow:hidden}
.failhead{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;background:#f8fafc}
.jenis{font-size:11px;color:var(--redup);margin-left:6px}.saiz{font-size:11px;color:var(--redup);margin-left:8px}
.salin{border:0;background:var(--biru);color:#fff;font-weight:600;border-radius:10px;padding:8px 14px;cursor:pointer;white-space:nowrap}
.salin.ok{background:#12a07a} details summary{cursor:pointer;padding:6px 12px;font-size:12.5px;color:var(--redup)}
pre{margin:0;max-height:300px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:12px;font-size:12px;line-height:1.45}
a{color:var(--biru)}
</style></head><body>
<header><div class="w"><h1>Panduan Pemasangan e-Stok V3</h1><p>Fasa 0 &amp; 1 · Google Sheets + Apps Script + Google Sites sedia ada. Tandakan setiap langkah selepas selesai.</p>
<div class="kemajuan"><i id="bar"></i></div><div class="kemajuan-teks" id="bartx"></div></div></header>
<main>
<h2>Fasa A: Uji pada salinan<small>Sistem V2 sebenar terus berjalan seperti biasa semasa fasa ini.</small></h2>
${fasaA}
<h2>Fasa B: Guna sebenar<small>Hanya selepas semua langkah Fasa A lulus.</small></h2>
${fasaB}
<p class="nota" style="margin:24px 4px">Dijana daripada kod sumber e-Stok V3. Kod dalam panduan ini sama dengan pakej ZIP.</p>
</main>
<script>
(function(){
  var K='estok_panduan_v3';
  function baca(){try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return{}}}
  function simpan(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
  var st=baca(), kotak=[].slice.call(document.querySelectorAll('.tanda input'));
  function kemas(){var n=kotak.filter(function(c){return c.checked}).length;document.getElementById('bar').style.width=(n/kotak.length*100)+'%';document.getElementById('bartx').textContent=n+' daripada '+kotak.length+' langkah selesai';}
  kotak.forEach(function(c){c.checked=!!st[c.dataset.k];c.closest('.langkah').classList.toggle('siap',c.checked);
    c.addEventListener('change',function(){st[c.dataset.k]=c.checked;simpan(st);c.closest('.langkah').classList.toggle('siap',c.checked);kemas();});});
  kemas();
  [].forEach.call(document.querySelectorAll('.salin'),function(b){b.addEventListener('click',function(){
    var t=document.getElementById(b.dataset.id).textContent;
    function ok(){b.textContent='Disalin ✓';b.classList.add('ok');setTimeout(function(){b.textContent='Salin kod';b.classList.remove('ok')},2000);}
    function sandaran(){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');ok();}catch(e){alert('Salin gagal. Buka "Lihat kod" dan salin secara manual.');}document.body.removeChild(ta);}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,sandaran);}else sandaran();
  });});
})();
</script></body></html>`;
const out = path.join(__dirname, 'panduan-pemasangan.html');
fs.writeFileSync(out, html);
console.log('Panduan ditulis:', out, Math.round(html.length / 1024) + ' KB');
