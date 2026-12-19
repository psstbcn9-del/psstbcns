# Pasang PSSTBC N.S di handphone

## A. Sediakan pelayan data (sekali sahaja, ~5 minit)
1. Buka Google Sheet "PSSTBC N.S – Data Sistem" dengan akaun pemilik (psstbc.n9@gmail.com).
2. Menu Extensions > Apps Script. Padam kod sedia ada, tampal seluruh isi Code.gs, tekan Save.
3. Deploy > New deployment > jenis "Web app".
   - Execute as: Me
   - Who has access: Anyone
   Tekan Deploy, benarkan kebenaran (Google akan minta akses Sheet dan Drive), kemudian salin "Web app URL".
4. Buka index.html dengan editor teks, cari TAMPAL_URL_APPS_SCRIPT_DI_SINI dan gantikan dengan URL tadi.

## B. Letak app di internet (percuma)
Pilih satu:
- Netlify: pergi app.netlify.com/drop, seret folder ini. Anda dapat pautan https.
- GitHub Pages: muat naik semua fail ke repo, aktifkan Pages.

## C. Pasang pada HP
- Android (Chrome): buka pautan > menu ⋮ > Install app / Add to Home screen.
- iPhone (Safari): buka pautan > Share > Add to Home Screen.
Ikon logo PSSTBC akan keluar pada skrin utama.

Kali pertama: buka app, cipta Admin pertama (nama, ID, password). Kemudian tambah Ketua / Bendahari di Setting.
