# LingoZero — Web Mobile Belajar Bahasa Inggris dari 0

Aplikasi web mobile siap pakai untuk belajar bahasa Inggris dari nol:
1. **Vocab 20/Hari**: 15 hari × 20 kata = 300 kosakata inti, dek **Kata Sulit**, kuis harian, **Tantangan 60 Detik**, dan jembatan **Ucapkan Hari Ini**.
2. **Grammar Lengkap**: 4 Level (20 modul) dari nol hingga mahir dengan rumus, tips anti-salah, contoh bersuara, kuis, dan susun kalimat.
3. **Speak English**: *Shadowing*, *Dialog Roleplay*, *Bicara Bebas*, dan panduan pelafalan.
4. **Motivasi Harian**: Pangkat XP, 8 Lencana Pencapaian, dan Grafik Aktivitas 7 Hari Terakhir.

## Cara Push ke GitHub & Hosting Gratis Otomatis (GitHub Pages)
File workflow otomatis sudah disiapkan di `.github/workflows/deploy-pages.yml`.

1. Buat repository baru di GitHub (misal `lingozero-app`).
2. Jalankan perintah ini di folder proyek (`C:\Users\User\.gemini\antigravity\scratch\english-zero-mobile`):
   ```bash
   git init
   git add .
   git commit -m "Initial commit LingoZero app"
   git branch -M main
   git remote add origin https://github.com/USERNAME_ANDA/lingozero-app.git
   git push -u origin main
   ```
3. Di GitHub repo Anda: buka **Settings → Pages → Source**, pilih **GitHub Actions**.
4. Dalam ~1 menit, aplikasi langsung online di `https://USERNAME_ANDA.github.io/lingozero-app/` (HTTPS aktif sehingga fitur mikrofon HP berjalan penuh!).
