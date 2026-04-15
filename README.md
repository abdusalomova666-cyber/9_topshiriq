# 🏠 PropChain — Ko'chmas Mulk Blockchain Tizimi

**PropChain** — ko'chmas mulkni (uy, yer, ofis, kvartira) blockchain texnologiyasi yordamida ro'yxatdan o'tkazish, egasini tekshirish, mulkni o'tkazish va to'liq tarixini kuzatish uchun professional tizim.

## ✨ Asosiy Imkoniyatlar

| Funksiya | Tavsif |
|---|---|
| 🏠 **Ro'yxatga Olish** | Ko'chmas mulkni blockchain-ga kiritish (SHA-256 hash) |
| 🔑 **Ega O'tkazish** | Mulkni boshqa shaxsga notarial tarzda o'tkazish |
| 📄 **Hujjat Saqlash** | Kadastral pasport va hujjatlarni hash shaklida saqlash |
| 🔒 **Kirish Nazorati** | Kimlar mulk ma'lumotlarini ko'rishini boshqarish |
| 🔍 **Tarixni Ko'rish** | Mulkning to'liq ta'minot zanjiri tarixini ko'rish |
| ✅ **Haqiqiylikni Tekshirish** | Mulk egasini va blockchain yaxlitligini tekshirish |
| 🛡️ **Zanjir Auditi** | Butun blockchain-ni manipulatsiyaga qarshi tekshirish |

## 🛠️ Texnologiyalar

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Blockchain Mexanizmi**: Web Crypto API (SHA-256), Proof-of-Work (Difficulty: 3)
- **Ikonkalar**: Lucide Icons
- **Shrift**: Outfit & JetBrains Mono (Google Fonts)
- **Saqlash**: localStorage (brauzer bazasi)

## 🚀 Ishlatish

1. `index.html` faylini brauzerda oching yoki GitHub Pages havolasiga o'ting
2. **"Ro'yxat"** bo'limida yangi mulk kiriting
3. Mulk ID-sini eslab qoling (masalan: `PROP-1234567`)
4. **"Tarix"** bo'limida ID orqali to'liq tarixni ko'ring
5. **"Tekshirish"** bo'limida ega va haqiqiylikni tasdiqlang

## 🔐 Blockchain Tuzilishi

```
Genesis Block [0]
     ↓ (previousHash)
PROPERTY_REGISTERED [1] — Mulk ro'yxatga olindi
     ↓
DOCUMENT_ADDED [2] — Kadastral pasport saqlandi
     ↓
OWNERSHIP_TRANSFER [3] — Yangi egaga o'tkazildi
     ↓
DOCUMENT_ADDED [4] — Yangi shartnoma saqlandi
```

## 🌐 Demo

**GitHub Pages:** https://abdusalomova666-cyber.github.io/9-topshiriq/

---
*PropChain — O'zbekistonda ko'chmas mulk shaffofligini ta'minlash uchun ✨*
