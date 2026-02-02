# BEYMEN-WP API Entegrasyonu

WhatsApp bildirim sistemi ile entegre Beymen API otomasyonu.

## 🚀 Özellikler

- ✅ Beymen API ile otomatik sipariş takibi
- 📱 WhatsApp üzerinden gerçek zamanlı bildirimler
- 🔄 Sipariş durum değişikliği bildirimleri
- 🎯 Çoklu hedef WhatsApp numarası desteği
- 📊 REST API ile sipariş görüntüleme

## 📋 Kurulum

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. Çevre Değişkenlerini Yapılandırın
`.env.example` dosyasını `.env` olarak kopyalayın:
```bash
cp .env.example .env
```

Ardından `.env` dosyasını düzenleyip gerçek bilgilerinizi girin:
```env
BEYMEN_API_KEY=gerçek_api_anahtarınız
BEYMEN_API_PASSWORD=gerçek_şifreniz
BEYMEN_SELLER_ID=satıcı_id_numaranız
WHATSAPP_HEDEF_NUMARALAR=905XXXXXXXXX,905YYYYYYYYY
```

### 3. Uygulamayı Başlatın
```bash
node server.js
```

İlk çalıştırmada **QR kod** çıkacaktır. WhatsApp uygulamanızdan bu QR'ı okutun.

## 📡 API Rotaları

- `GET /` - Sistem durumu kontrolü
- `GET /api/erp/siparisler` - Yeni siparişleri listele

## 🔐 Güvenlik

- ⚠️ `.env` dosyasını **ASLA** GitHub'a yüklemeyin
- ✅ `.gitignore` dosyası hassas bilgileri korur
- 🔒 KVKK uyumlu veri işleme

## 📦 Teknolojiler

- Node.js + Express
- WhatsApp Web.js
- Axios
- Supabase (opsiyonel)

## 📄 Lisans

ISC

---

**Geliştirici Notu:** Bu proje müşteri verileri işler. KVKK gerekliliklerine uygun kullanın.
