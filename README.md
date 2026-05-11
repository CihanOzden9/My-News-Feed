# MNF - My News Feed 📰

MNF, kişiselleştirilmiş bir RSS haber takip platformudur. Modern, sade ve kullanıcı odaklı tasarımıyla en sevdiğiniz haber kaynaklarını tek bir yerden takip etmenizi sağlar.

## ✨ Özellikler
- **Kişiselleştirilmiş Akış:** İstediğiniz kategorileri ve haber kaynaklarını seçin.
- **Kullanıcı Kaydı:** Tercihlerinizi bulutta (simüle edilmiş) saklayın.
- **Favoriler:** Önemli haberleri favorilerinize ekleyin ve daha sonra okuyun.
- **Okundu Takibi:** Okuduğunuz haberleri görsel olarak ayırt edin.
- **Modern Arayüz:** Gradyan içermeyen, sade ve göz yormayan yeşil (#059669) tema.
- **Tam Duyarlı:** Mobil, tablet ve masaüstü uyumlu.

## 🚀 Hızlı Başlangıç

### Gereksinimler
- Node.js (v18+)
- npm veya yarn

### Kurulum
1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
2. Uygulamayı yerel sunucuda başlatın:
   ```bash
   npm run dev
   ```
3. Tarayıcınızda `http://localhost:5173` adresine gidin.

## 🛠️ Teknoloji Yığını
- **Frontend:** Vanilla JavaScript, Vite
- **Stil:** Modern Vanilla CSS
- **Veri:** RSS (via rss2json API)
- **Depolama:** LocalStorage (Simüle edilmiş DB)

## 📁 Dosya Yapısı
- `opmls/`: Orijinal RSS kategori dosyaları.
- `public/data/`: İşlenmiş kategori ve kaynak verileri.
- `main.js`: Uygulama mantığı ve state yönetimi.
- `style.css`: Modern tasarım sistemi.

---
*Geliştiren: Cihan Özden*
