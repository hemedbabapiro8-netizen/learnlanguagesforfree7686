# English For Free — Netlify versiyası

Kod.gs (Google Apps Script) artıq lazım deyil — bütün backend Netlify Functions-dadır.

## Quraşdırma

1. Bu qovluğu Netlify-a yükləyin (drag & drop və ya Git).
2. Netlify → **Site configuration → Environment variables**:
   - `SITE_PASSWORD` — saytın giriş şifrəsi (köhnə kodla eyni)
   - `PANEL_PASSWORD` — müəllim panelinin şifrəsi
   - `APP_KEY` — boş qalsa avtomatik yaradılır (əllə yazsanız sabit qalır)
3. Deploy. Hazırdır.

## Nə dəyişdi

- `Kod.gs` → `netlify/functions/sheet.js` + `_lib.js` (məlumat Netlify Blob-da saxlanılır)
- `api/check-password.js` → `netlify/functions/check-password.js`
- `index.html`-də `SHEET_URL` artıq `/api/sheet`-dir (Google linki lazım deyil)
- `vercel.json`, `.htaccess`, `_redirects` → `netlify.toml`
- Google Cədvəl əvəzinə **Netlify Blob** istifadə olunur — ayrıca hesab/quraşdırma tələb etmir

## Köhnə məlumatların köçürülməsi

Google Cədvəldəki məlumatları itirmək istəmirsinizsə, cədvəli CSV kimi export edib
admin paneldəki funksiyalarla yenidən daxil edə bilərsiniz, və ya ilk istifadədən
sonra şagird məlumatları avtomatik yenidən yaranacaq.
# learnlanguagesforfree7686
# learnlanguagesforfree7686
