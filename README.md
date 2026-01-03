# 🎮 Discord Bot Admin Dashboard

Modern, React tabanlı Discord bot yönetim paneli. Tüm bot işlemleri artık web üzerinden yönetiliyor!

## 🏗️ Mimari

```
┌─────────────────┐
│  Admin Panel    │ ← React Dashboard (Firebase Auth)
│  (Web)          │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Firebase      │ ← Firestore Database
│   (Cloud)       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Discord Bot    │ ← Minimal Bot (Sadece Bildirim)
│  (Node.js)      │
└─────────────────┘
```

## 📦 Kurulum

### 1. Dashboard Kurulumu
```bash
cd C:\discord-admin-dashboard
npm install
npm run dev
```

### 2. Firebase Setup
1. Firebase Console'dan Service Account Key indir
2. `C:\Dc_egg_bot\bot\services\firebaseAdmin.js` dosyasına yapıştır
3. Detaylar için: `FIREBASE_SETUP.md`

### 3. Bot Kurulumu
```bash
cd C:\Dc_egg_bot\bot
npm install firebase-admin
node index-new.js
```

### 4. Veri Taşıma (Opsiyonel)
Mevcut JSON verilerini Firebase'e taşımak için:
```bash
node migrate.js
```

## 🎯 Özellikler

### Admin Dashboard
- ✅ Güvenli admin girişi (egg@eggbot.com)
- ✅ Lig yönetimi (LoL/TFT)
- ✅ Maç oluşturma ve sonuç girme
- ✅ Leaderboard (otomatik hesaplama)
- ✅ Oyuncu yönetimi
- ✅ **Real-time log sistemi** (siyah terminal)

### Discord Bot
- ✅ Firebase listener (otomatik bildirim)
- ✅ Minimal komutlar (!ping, !yardım)
- ❌ Emoji menüleri kaldırıldı
- ❌ Chat tabanlı akışlar kaldırıldı

## 🔐 Giriş Bilgileri

**Admin Panel:**
- Email: `egg@eggbot.com`
- Şifre: `123456`

## 📊 Firebase Collections

```javascript
leagues/          // Ligler
leaguePlayers/    // Lig oyuncuları
matches/          // Maçlar
logs/             // Sistem logları
```

## 🚀 Kullanım

1. Dashboard'a giriş yap
2. Lig oluştur
3. Oyuncu ekle
4. Maç oluştur → Discord'a otomatik bildirim gider
5. Maç sonucu gir → Leaderboard otomatik güncellenir
6. Tüm işlemler log sayfasında görünür

## 🔧 Teknolojiler

- **Frontend:** React + Vite
- **Backend:** Firebase (Firestore + Auth)
- **Bot:** Discord.js v14
- **Real-time:** Firebase Listeners

## 📝 Notlar

- Bot artık sadece bildirim gönderir
- Tüm yönetim dashboard üzerinden
- Eski JSON dosyaları artık kullanılmıyor
- Firebase real-time sync

## 🎨 Dashboard Sayfaları

- 📊 Ana Sayfa (İstatistikler)
- 🏆 Ligler
- 🎮 Maçlar
- 📈 Leaderboard
- 👥 Oyuncular
- 📋 Loglar (Real-time terminal)

---

**Geliştirici:** Amazon Q Bot Team
**Versiyon:** 2.0 (Dashboard Edition)
