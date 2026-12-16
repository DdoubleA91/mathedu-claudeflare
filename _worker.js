export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Jalur uji coba koneksi ke database D1
    if (url.pathname === "/api/db-status") {
      try {
        // Tanya database ada berapa tabel di dalamnya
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

    // Untuk halaman web biasa (index.html, modul, gambar, css, dll)
    return env.ASSETS.fetch(request);
  }
};
