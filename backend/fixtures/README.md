# Fixtures Furniture

Express, EJS ve MongoDB ile roller ve oturum yönetimi olan çok sayfalı uygulama. Ziyaretçiler görüntüler, üyeler rezerve eder, admin CRUD yapar. Admin hesabı `ADMIN_EMAIL` ile kayıt olan kullanıcıdır.
Kurs şablonu yerine sade, kendi görünümleri kullanılmıştır.

## Çalıştırma
```bash
npm install
npm start
```
Ortam değişkenleri: `MONGODB_URI`, `PORT`, `SESSION_SECRET`.
Oturumlar bellekte tutulur; canlı ortamda kalıcı bir session store kullanılmalıdır.
