# NotebookLM Commander

NotebookLM Commander adalah ekstensi Google Chrome yang dirancang untuk mengotomatisasi interaksi dengan [Google NotebookLM](https://notebooklm.google.com/). Ekstensi ini memungkinkan pengguna untuk mengirim *prompt* perintah studio secara cepat dan mengotomatisasi konfigurasi dialog infografis.

## 🚀 Fitur Utama

*   **Quick Studio Commands**: Kumpulan tombol akses cepat untuk perintah umum NotebookLM seperti "Ringkasan Audio", "Kuis", "Laporan", dll.
*   **Otomatisasi Infografis Cerdas**:
    *   Mendeteksi dialog "Sesuaikan Infografik".
    *   Secara otomatis mengatur orientasi ke **Potret**.
    *   Secara otomatis mengatur tingkat detail ke **Standar**.
    *   Mendukung *custom prompt* khusus (contoh: "Gaya Komik Juki").
*   **Robust Injection**: Menggunakan teknik *React Input Bypass* dan *MutationObserver* untuk memastikan teks terkirim dengan andal ke dalam aplikasi *Single Page Application* (SPA) Google yang dinamis.
*   **Fallback Mechanism**: Jika tombol kirim tidak tersedia, script secara otomatis mensimulasikan penekanan tombol `Enter`.

## 📂 Struktur Project

*   `manifest.json`: Konfigurasi Manifest V3.
*   `popup.html`: Antarmuka pengguna (UI) dengan tema *dark mode*.
*   `popup.js`: Logika untuk menangani interaksi tombol dan komunikasi ke *content script*.
*   `content.js`: Script inti yang berjalan di halaman NotebookLM untuk memanipulasi DOM dan menyuntikkan perintah.

## 🛠️ Instalasi

1.  Unduh atau *clone* repository ini ke komputer Anda.
2.  Buka Google Chrome dan pergi ke `chrome://extensions/`.
3.  Aktifkan **Developer mode** (Mode pengembang) di pojok kanan atas.
4.  Klik tombol **Load unpacked** (Muat yang belum dikompres).
5.  Pilih folder `NotebookLM_Commander` tempat file proyek disimpan.
6.  Pastikan ekstensi aktif dan icon muncul di toolbar Chrome.

## 📖 Cara Penggunaan

### Mengirim Perintah Umum
1.  Buka salah satu Notebook di [NotebookLM](https://notebooklm.google.com/).
2.  Klik icon ekstensi **NotebookLM Commander** di toolbar.
3.  Klik salah satu tombol perintah (misal: "Ringkasan Audio", "Kuis").
4.  Ekstensi akan otomatis mengetik perintah tersebut ke kolom chat dan mengirimnya.

### Menggunakan Fitur Infografis "Juki Style"
1.  Di dalam NotebookLM, buka menu untuk membuat Infografis (biasanya melalui *Suggested actions* atau menu studio).
2.  Setelah dialog **"Sesuaikan Infografik"** muncul, **JANGAN** klik "Buat" secara manual.
3.  Buka ekstensi dan klik tombol berwarna ungu bertuliskan **"Infografis (Juki Style)"**.
4.  Ekstensi akan secara otomatis:
    *   Mengklik pilihan **Potret**.
    *   Mengklik pilihan **Standar**.
    *   Mengisi deskripsi dengan: *"Buat dengan gaya komik juki"*.
    *   Mengklik tombol **Buat**.

## 🔧 Troubleshooting

*   **Pesan "Connection failed"**: Coba *refresh* (muat ulang) halaman NotebookLM. Ini terjadi jika ekstensi di *reload* saat halaman sedang terbuka.
*   **Tombol tidak bereaksi**: Pastikan Anda berada di tab `notebooklm.google.com`.
*   **Debug**: Klik kanan pada popup dan pilih "Inspect" untuk melihat *console log* popup, atau buka Developer Tools (F12) di halaman NotebookLM untuk melihat log dari `content.js`.

---
*Dibuat untuk keperluan Penelitian dan Otomatisasi Workflow.*
