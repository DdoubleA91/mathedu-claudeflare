export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Cek Status Koneksi Database
    if (url.pathname === "/api/db-status") {
      try {
        const result = await env.DB.prepare("SELECT count(*) as total FROM sqlite_master WHERE type='table'").first();
        return new Response(JSON.stringify({ 
          status: "terhubung", 
          pesan: "Database D1 sukses tersambung ke web!",
          jumlah_tabel: result ? result.total : 0,
          waktu: new Date().toISOString()
        }), {
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ status: "gagal", error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // 2. Uji Coba SIMPAN DATA Ujian ke Tabel D1
    if (url.pathname === "/api/tambah-ujian-tes") {
      try {
        const idUjian = "EXAM-" + Date.now().toString().slice(-4);
        const judulUjian = "Simulasi Remedial D1 Cloudflare " + new Date().toLocaleDateString("id-ID");

        // Masukkan data ke tabel daftar_ujian
        await env.DB.prepare(`
          INSERT INTO daftar_ujian (id, judul, durasi, jumlah_soal, mode, token) 
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(idUjian, judulUjian, 60, 20, "buka", "MATH123").run();

        return new Response(JSON.stringify({
          status: "sukses",
          pesan: "1 Ujian simulasi berhasil disimpan ke Cloudflare D1!",
          data_tersimpan: {
            id: idUjian,
            judul: judulUjian,
            durasi: "60 menit",
            token: "MATH123"
          }
        }), {
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ status: "gagal_simpan", error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // 3. Uji Coba BACA DATA dari Tabel D1
    if (url.pathname === "/api/daftar-ujian") {
      try {
        const { results } = await env.DB.prepare("SELECT * FROM daftar_ujian ORDER BY id DESC").all();
        return new Response(JSON.stringify({
          status: "sukses",
          total_ujian: results.length,
          data: results
        }), {
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ status: "gagal_baca", error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // 4. Untuk Halaman Web Biasa (HTML/CSS/JS)
    return env.ASSETS.fetch(request);
  }
};
