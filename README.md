# RTLS Takip Simülasyonu

Türkiye haritası üzerinde hareket eden 10 simüle edilmiş cihazı (örneğin forklift) WebSocket üzerinden gerçek zamanlı pozisyon güncellemeleriyle gösteren bir Gerçek Zamanlı Konum Sistemi (RTLS) simülasyonu.

## ✨ Özellikler

- **10 Simüle Edilmiş Cihaz**: Her cihaz Türkiye sınırları içinde rastgele hareket eder
- **Gerçek Zamanlı Güncellemeler**: Pozisyonlar WebSocket üzerinden her 2 saniyede bir güncellenir
- **İnteraktif Harita**: OpenStreetMap tile'ları ile LeafletJS haritası
- **Canlı Takip**: Cihaz pozisyonlarını ve hareketlerini gerçek zamanlı görüntüleyin
- **Otomatik Yeniden Bağlanma**: Otomatik yeniden bağlanma özelliği ile sağlam WebSocket bağlantısı

## 🛠️ Teknoloji Yığını

- **Backend**: Node.js + Express + Socket.IO
- **Frontend**: HTML + JavaScript + LeafletJS
- **Gerçek Zamanlı İletişim**: Socket.IO (WebSocket)
- **Veri Formatı**: JSON (cihaz id, lat, lng, timestamp)

## 📦 Kurulum

1. **Bağımlılıkları yükleyin**:
   ```bash
   npm install
   ```

## 🚀 Uygulamayı Çalıştırma

1. **Sunucuyu başlatın**:
   ```bash
   npm start
   ```
   
   Veya geliştirme modu için (otomatik yeniden başlatma):
   ```bash
   npm run dev
   ```

2. **Tarayıcınızı açın** ve şu adrese gidin:
   ```
   http://localhost:5000
   ```

3. **Simülasyonu görüntüleyin**: Türkiye haritası üzerinde 10 mavi işaret (cihazları temsil eden) görmelisiniz. İşaretler pozisyonlar güncellendikçe her 2 saniyede bir hareket edecektir.

## 📁 Proje Yapısı

```
rtls-tracker-simulation/
├── server.js           # Express ve Socket.IO ile Node.js backend
├── package.json        # Node.js bağımlılıkları
├── static/
│   ├── index.html     # Frontend HTML sayfası
│   └── script.js      # Harita ve WebSocket işleme için JavaScript
└── README.md          # Bu dosya
```

## 🔧 Nasıl Çalışır?

1. **Backend (`server.js`)**:
   - Türkiye sınırları içinde rastgele başlangıç pozisyonlarıyla 10 cihaz başlatır
   - Her 2 saniyede bir cihaz pozisyonlarını günceller
   - Socket.IO üzerinden tüm bağlı WebSocket istemcilerine pozisyon güncellemelerini yayınlar
   - İstemci bağlantılarını ve bağlantı kopmalarını yönetir

2. **Frontend (`index.html` + `script.js`)**:
   - Socket.IO istemcisi kullanarak WebSocket sunucusuna bağlanır
   - OpenStreetMap tile'ları ile Türkiye merkezli bir Leaflet haritası gösterir
   - Her cihaz için işaretler oluşturur ve pozisyonlarını gerçek zamanlı günceller
   - Yan panelde cihaz durumunu gösterir
   - Bağlantı koparsa otomatik olarak yeniden bağlanır

## 📝 Notlar

- Cihaz pozisyonları Türkiye sınırları içinde simüle edilir (36°N-42°N, 26°E-45°E)
- Her cihaz harita sınırları içinde rastgele hareket eder
- Simülasyon sunucu durdurulana kadar sürekli çalışır
- WebSocket bağlantısı stabilite için otomatik yeniden bağlanma içerir

## 👨‍💻 Geliştirici

**Hüseyin Gencan**

