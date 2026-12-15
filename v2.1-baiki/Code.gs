/**
 * Sistem e-Stok JHEAIPP — V2.1 (pembaikan ketepatan, antara muka V2 dikekalkan)
 *
 * Pembaikan berbanding V2:
 *  1. Tarikh dihantar sebagai "yyyy-MM-dd" ikut waktu Malaysia (V2 hantar waktu UTC → tarikh lari sehari).
 *  2. Ralat tidak lagi disembunyikan: jika Sheet gagal dibaca, sistem beritahu (V2 pulangkan senarai kosong → semua baki jadi 0).
 *  3. Kemaskini yang tidak jumpa ID kini pulangkan mesej ralat (V2 tidak pulangkan apa-apa).
 *  4. LockService: dua orang simpan serentak tidak lagi berlanggar / tersalah padam baris.
 *  5. Pindahan pintar baharu dipautkan (ID ...-K / ...-M): edit atau padam satu, pasangannya ikut sama.
 *  6. Pengeluaran kursus banyak item disimpan sekali gus (tambah_pukal).
 *  7. Kuantiti & tarikh disemak di server. Nilai bermula = + - @ disimpan sebagai teks (elak formula).
 *
 * Format helaian TRANSAKSI (12 lajur) TIDAK berubah. Data lama dibaca seperti biasa.
 */
const SHEET_NAME = "TRANSAKSI";
const TZ = "Asia/Kuala_Lumpur";
const FOLDER_PDF_ID = "1QNIzaUx8kgbMTPlpej8CCBKnDO0OKeoz";
const JENIS_MASUK = ["Terima Pembekal", "Pindahan Masuk", "Pelarasan (+)"];

function doPost(e) {
  let lock = null;
  try {
    const data = JSON.parse(e.postData.contents);

    if (data.action === "upload_pdf") {
      const folder = DriveApp.getFolderById(FOLDER_PDF_ID);
      const nama = String(data.filename || "laporan.pdf").replace(/[\\/:*?"<>|]/g, "-");
      folder.createFile(Utilities.newBlob(Utilities.base64Decode(data.fileData), "application/pdf", nama));
      return json_({ status: "berjaya_upload" });
    }

    lock = LockService.getScriptLock();
    if (!lock.tryLock(20000)) return json_({ status: "gagal", mesej: "Sistem sibuk. Sila cuba sebentar lagi." });

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const rows = sheet.getDataRange().getValues();
    const cariBaris = id => { for (let i = 1; i < rows.length; i++) if (String(rows[i][9]) === String(id)) return i + 1; return -1; };

    if (data.action === "padam") {
      const sasaran = [cariBaris(data.id)];
      const pasangan = idPasangan_(data.id);
      if (pasangan) sasaran.push(cariBaris(pasangan));
      const sah = sasaran.filter(b => b > 0).sort((a, b) => b - a); // padam dari bawah
      if (!sah.length) return json_({ status: "gagal", mesej: "Rekod tidak dijumpai. Sila segar semula." });
      sah.forEach(b => sheet.deleteRow(b));
      return json_({ status: "berjaya_padam", bilangan: sah.length });
    }

    if (data.action === "kemaskini") {
      const baris = cariBaris(data.id);
      if (baris < 0) return json_({ status: "gagal", mesej: "Rekod tidak dijumpai (mungkin telah dipadam). Sila segar semula." });
      const lama = rows[baris - 1];
      const t = sahkan_(data, String(lama[1])); // lokasi rekod dikekalkan
      if (idPasangan_(data.id)) { t.jenis = String(lama[3]); t.arah = String(lama[4]); } // jenis pindahan tidak boleh ditukar
      sheet.getRange(baris, 1, 1, 12).setValues([[
        t.tarikh, t.lokasi, t.item, t.jenis, t.arah, t.kuantiti,
        t.siriKursus, t.jumlahPeserta, t.rujukan, data.id, s_(data.direkodOleh), t.catatan
      ]]);
      const pasangan = idPasangan_(data.id);
      const bp = pasangan ? cariBaris(pasangan) : -1;
      if (bp > 0) { // kemaskini rekod pasangan pindahan (lokasi & jenis pasangan kekal)
        const p = rows[bp - 1];
        sheet.getRange(bp, 1, 1, 12).setValues([[
          t.tarikh, p[1], t.item, p[3], p[4], t.kuantiti, p[6], p[7], t.rujukan, p[9], s_(data.direkodOleh), t.catatan
        ]]);
      }
      return json_({ status: "berjaya_kemaskini" });
    }

    if (data.action === "pindahan_pintar") {
      const t = sahkan_(Object.assign({}, data, { jenis: "Pindahan Keluar" }), data.lokasiPenghantar);
      if (!data.lokasiPenerima || data.lokasiPenerima === t.lokasi) return json_({ status: "gagal", mesej: "Lokasi penerima tidak sah." });
      const asas = String(data.id1 || Utilities.getUuid()).replace(/-(K|M)$/, "");
      const r1 = [t.tarikh, t.lokasi, t.item, "Pindahan Keluar", "Keluar", t.kuantiti, "", "", t.rujukan, asas + "-K", s_(data.direkodOleh), t.catatan];
      const r2 = [t.tarikh, s_(data.lokasiPenerima), t.item, "Pindahan Masuk", "Masuk", t.kuantiti, "", "", t.rujukan, asas + "-M", s_(data.direkodOleh), t.catatan];
      sheet.getRange(sheet.getLastRow() + 1, 1, 2, 12).setValues([r1, r2]); // dua baris dalam satu operasi
      return json_({ status: "berjaya_pindahan" });
    }

    if (data.action === "tambah_pukal") { // pengeluaran kursus: banyak item dalam satu simpanan
      const senarai = Array.isArray(data.rekod) ? data.rekod : [];
      if (!senarai.length || senarai.length > 30) return json_({ status: "gagal", mesej: "Tiada rekod untuk disimpan." });
      const baris = senarai.map(r => {
        const t = sahkan_(r, r.lokasi);
        return [t.tarikh, t.lokasi, t.item, t.jenis, t.arah, t.kuantiti, t.siriKursus, t.jumlahPeserta, t.rujukan, s_(r.id), s_(r.direkodOleh), t.catatan];
      });
      sheet.getRange(sheet.getLastRow() + 1, 1, baris.length, 12).setValues(baris);
      return json_({ status: "berjaya_tambah", bilangan: baris.length });
    }

    // Tambah transaksi biasa
    const t = sahkan_(data, data.lokasi);
    sheet.appendRow([t.tarikh, t.lokasi, t.item, t.jenis, t.arah, t.kuantiti, t.siriKursus, t.jumlahPeserta, t.rujukan, s_(data.id), s_(data.direkodOleh), t.catatan]);
    return json_({ status: "berjaya_tambah" });

  } catch (error) {
    return json_({ status: "gagal", mesej: String(error && error.message ? error.message : error) });
  } finally {
    if (lock) lock.releaseLock();
  }
}

function doGet() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const rows = sheet.getDataRange().getValues();
    const data = rows.slice(1).filter(r => r[0] !== "" && r[0] != null).map(r => ({
      tarikh: tarikhISO_(r[0]),             // "yyyy-MM-dd" waktu Malaysia
      lokasi: String(r[1]).trim(),
      item: String(r[2]).trim(),
      jenis: String(r[3]).trim(),
      arah: String(r[4]).trim(),
      kuantiti: Number(r[5]) || 0,
      siriKursus: r[6],
      jumlahPeserta: r[7],
      rujukan: r[8],
      id: String(r[9] || ""),
      direkodOleh: r[10] || "",
      catatan: r[11] || ""
    }));
    return json_(data); // kekal sebagai senarai (serasi dengan V2)
  } catch (e) {
    return json_({ status: "gagal", mesej: "Gagal membaca Google Sheet: " + e.message });
  }
}

// ---------------- utiliti ----------------
function sahkan_(d, lokasi) {
  const tarikh = String(d.tarikh || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarikh)) throw new Error("Tarikh tidak sah.");
  const kuantiti = Number(d.kuantiti);
  if (!Number.isInteger(kuantiti) || kuantiti <= 0) throw new Error("Kuantiti mesti nombor bulat lebih daripada 0.");
  if (!lokasi || lokasi === "SEMUA") throw new Error("Lokasi tidak sah.");
  if (!d.item || !d.jenis) throw new Error("Item dan jenis transaksi diperlukan.");
  const kursus = d.jenis === "Pengeluaran Kursus";
  return {
    tarikh: tarikh, // disimpan sebagai teks yyyy-MM-dd; Sheets menukarnya kepada tarikh seperti V2
    lokasi: s_(lokasi), item: s_(d.item), jenis: s_(d.jenis),
    arah: JENIS_MASUK.indexOf(d.jenis) >= 0 ? "Masuk" : "Keluar",
    kuantiti: kuantiti,
    siriKursus: kursus ? s_(d.siriKursus) : "",
    jumlahPeserta: kursus && d.jumlahPeserta !== "" && d.jumlahPeserta != null ? Number(d.jumlahPeserta) || "" : "",
    rujukan: s_(d.rujukan), catatan: s_(d.catatan)
  };
}
function idPasangan_(id) {
  const m = String(id || "").match(/^(.*)-(K|M)$/);
  return m ? m[1] + (m[2] === "K" ? "-M" : "-K") : null;
}
function tarikhISO_(v) {
  if (Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v.getTime())) return Utilities.formatDate(v, TZ, "yyyy-MM-dd");
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
  return s;
}
function s_(v) { const t = String(v == null ? "" : v).trim(); return /^[=+\-@]/.test(t) ? "'" + t : t; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function benarkanDrive() { DriveApp.getFiles(); }
