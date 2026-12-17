# ASSET GUIDE — Dedee Araaa (20th Birthday Storybook)

Semua file media disimpan di dalam folder `assets/`. Pertahankan nama file berikut agar otomatis terbaca tanpa mengubah kode:

| File Path | Dipakai di Halaman | Spesifikasi Disarankan |
|---|---|---|
| `assets/photos/photo-01.jpg` – `photo-03.jpg` | Halaman 03 — Polaroid Gallery | Persegi 1:1 (mis. 1200×1200 px) |
| `assets/photos/photo-04.jpg` – `photo-07.jpg` | Halaman 04 — Scrapbook Memories + Lightbox | Persegi 1:1 |
| `assets/photos/photo-08.jpg` – `photo-10.jpg` | Halaman 09 — Three Golden Moments (foto 10 = fokus) | Persegi 1:1 |
| `assets/photos/photo-10.jpg` (atau sesuai `finalPhotoIndex`) | Halaman 12 — Portrait Finale + Birthday Cake | Persegi 1:1 |
| `assets/videos/memory-video.mp4` | Halaman 06 — Video Memories | MP4 (H.264 + AAC) |
| `assets/music/song-01.mp3` – `song-03.mp3` | Halaman 07 — Favorite Songs Playlist (putar 1 → 2 → 3) | MP3 |
| `assets/covers/cover-01.jpg` – `cover-03.jpg` | Halaman 07 — Album Cover Disc | Persegi 1:1 |
| `assets/audio/voice-message.mp3` | Halaman 10 — Voice Message | MP3 |
| `assets/fonts/Yuyu-Regular.woff2` / `.ttf` *(opsional)* | Font tulisan tangan (`--font-hand`) | Fallback otomatis memakai Google Font `Caveat` |

## Mengubah Teks, Caption, Lagu, atau Surat
Buka **`js/data.js`** untuk mengubah seluruh teks: nama (`Dedee Araaa`), tanggal (`17 Desember`), usia (`20`), PIN (`1720`), 10 caption foto, 3 judul/artis lagu, isi surat panjang, dan ucapan penutup.
