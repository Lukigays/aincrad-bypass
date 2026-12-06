# Aincrad GetKey Bypass

Bypass `aincradmod.com/getkey` buatan sendiri (gaya Nebula / ZXI).
Auto klik step, auto tangkap key dari response network & DOM, auto copy + simpan ke localStorage.

## File

| File | Keterangan |
|---|---|
| `aincrad-bypass.user.js` | Userscript Tampermonkey/Violentmonkey — paling otomatis |
| `bookmarklet.html` | Versi bookmarklet, buka di browser, drag bookmark ke bar |

## Cara pakai

### Versi 1 — Userscript (rekomendasi)
1. Install [Tampermonkey](https://www.tampermonkey.net/) atau Violentmonkey.
2. Install `aincrad-bypass.user.js`.
3. Buka `https://aincradmod.com/getkey` → script jalan sendiri: auto klik step, auto ambil key, toast + copy otomatis.

### Versi 2 — Bookmarklet
1. Buka `bookmarklet.html` di browser.
2. Drag bookmark **Aincrad GetKey Bypass (bookmarklet)** ke bar bookmark.
3. Buka halaman getkey, klik bookmark → auto klik step.
4. Setelah redirect balik, klik bookmark lagi → key auto terambil & disalin.

## Fitur
- Hook `fetch` + `XMLHttpRequest` untuk nangkep key dari response
- Scan DOM, localStorage, sessionStorage, URL
- Pola key: `AINCRAD-*`, UUID, token key
- Auto-fill input key
- Semua key tersimpan di localStorage (tidak hilang)

## Catatan
Situs memiliki peringatan bot/automasi — key bisa kena banned.
Key statis publik: `AINCRAD-CLIENT`.

## Bookmarklet jarak jauh (style ZXI4)

Bookmark ini fetch script langsung dari repo ini, jadi kalau ada update otomatis terbaru:

1. Buka `bookmarklet.html` di browser.
2. Drag bookmark **Aincrad GetKey Bypass (remote)** ke bar bookmark Chrome.
3. Buka `https://aincradmod.com/getkey`, klik bookmark → auto jalan.
