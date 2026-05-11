# MNF - Proje Gereksinimleri ve Spesifikasyonlar

Bu belge, MNF (My News Feed) projesinin temel teknik ve işlevsel gereksinimlerini özetler.

## 🎯 İşlevsel Gereksinimler
1. **Kimlik Doğrulama:**
   - Kullanıcılar kayıt olabilmeli ve giriş yapabilmelidir.
   - Oturum durumu sayfa yenilendiğinde korunmalıdır.
2. **Kategori ve Kaynak Yönetimi:**
   - Kategoriler ve içindeki RSS linkleri dinamik olarak yüklenmelidir.
   - Kullanıcılar takip etmek istedikleri kaynakları seçebilmeli ve bu seçimleri kaydedebilmelidir.
3. **Haber Akışı:**
   - Haberler seçili RSS kaynaklarından gerçek zamanlı olarak çekilmelidir.
   - Haber kartlarında başlık, özet, kaynak, tarih ve varsa görsel bulunmalıdır.
4. **UX Özellikleri:**
   - Haberler "okundu" olarak işaretlenebilmelidir.
   - Önemli haberler "Favoriler" listesine eklenebilmelidir.

## 🎨 Tasarım Gereksinimleri
- **Renk Paleti:** Siyah, Beyaz ve `#059669` (Vurgu rengi).
- **Gradyan Yasağı:** Tasarımda gradyan renkler kullanılmayacak, solid renkler tercih edilecektir.
- **Hiyerarşi:** Yazı boyutları arasındaki farklarla net bir görsel hiyerarşi sağlanmalıdır.
- **Responsiveness:** Tasarım tüm ekran boyutlarına uyumlu olmalıdır.

## 💻 Teknik Gereksinimler
- **Framework:** Vanilla JavaScript (Framework kullanılmadan).
- **Derleyici:** Vite (Geliştirme sunucusu ve bundle işlemi için).
- **Veritabanı:** `localStorage` (Kullanıcı verileri ve tercihler için).
- **RSS Parser:** `rss2json` API (CORS sorunlarını aşmak için).
