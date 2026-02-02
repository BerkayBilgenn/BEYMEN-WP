import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import qrcode from "qrcode-terminal";
import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;

dotenv.config();

const app = express();
app.use(express.json());

// --- 1. WHATSAPP BOT AYARLARI ---
console.log("🚀 Bot başlatılıyor...");

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-accelerated-2d-canvas', '--no-first-run', '--no-zygote', '--disable-gpu']
    },
    webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html',
    }
});

client.on('qr', (qr) => {
    console.log('👇 QR KODU TELEFONUNUZ İLE OKUTUN 👇');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ WhatsApp BAŞARIYLA BAĞLANDI!');
});

client.initialize();

// --- 2. GECİCİ HAFIZA (RAM) ---
const orderStatuses = {}; 
let latestNewOrders = []; 

// 🎯 ÇOKLU HEDEF NUMARALARI LİSTESİ (.env dosyasından okunuyor)
const hedefNumaralar = process.env.WHATSAPP_HEDEF_NUMARALAR
    ? process.env.WHATSAPP_HEDEF_NUMARALAR.split(',').map(num => `${num.trim()}@c.us`)
    : [];


// --- 3. BEYMEN KONTROL & DURUM TAKİBİ (Polling Fonksiyonu) ---
async function beymenKontrol() {
  if (!client.info) return;

  // Botun kendi telefon numarasını çekiyoruz (yetkili olduğu numara)
  const selfNumber = client.info.wid.user + '@c.us'; 

  // Hedef listemizi, botun kendi numarasıyla birleştiriyoruz (Kendi numarasını listeye ekler)
  const tumHedefler = new Set([...hedefNumaralar, selfNumber]);


  const BASE_URL = "https://partner-api.beymen.com";
  
  try {
    const response = await axios.get(`${BASE_URL}/orders`, {
      auth: {
        username: process.env.BEYMEN_API_KEY,
        password: process.env.BEYMEN_API_PASSWORD
      },
      params: { sellerId: process.env.BEYMEN_SELLER_ID, pageSize: 100 }
    });

    const siparisler = response.data.items || [];
    
    // Tarayıcı rotası için SADECE YENİ (Status 1) olanları alıp listeyi güncelle
    const yeniSiparisler = siparisler.filter(s => s.shipmentStatus === 1); 
    latestNewOrders = yeniSiparisler.map(s => ({
        siparisNo: s.orderNumber,
        musteri: s.customerName,
        tutar: s.totalAmount,
        urun: s.shipmentLines[0]?.product?.name || 'Ürün Bilgisi Eksik'
    }));

    // WhatsApp Bildirimleri ve Statü Takibi
    for (const siparis of siparisler) { 
        const orderId = siparis.orderNumber;
        const currentStatus = siparis.shipmentStatus; 
        const previousStatus = orderStatuses[orderId] || 0; 

        // Sadece durum değişmişse ve durum ilerlemişse aksiyon al
        if (currentStatus > previousStatus) { 
            
            const tarihSaat = new Date(siparis.orderDate).toLocaleString('tr-TR'); 
            let mesaj = "";
            
            // 1. İLK GÖRÜŞ (0 -> 1)
            if (currentStatus === 1 && previousStatus === 0) {
                 mesaj = `🔔 *YENİ SİPARİŞ DÜŞTÜ!* 🛒\n👤 ${siparis.customerName}\n💰 ${siparis.totalAmount} TL\n⏰ *Saati:* ${tarihSaat}`;
                 console.log(`[YENİ] ${siparis.customerName} tespit edildi.`);
            } 
            
            // 2. İŞLEME ALINDI (1 -> 2)
            else if (currentStatus === 2 && previousStatus === 1) { 
                 mesaj = `✅ *DURUM GEÇİŞİ* 📦\n${siparis.customerName} siparişi *GÖNDERİME HAZIR* alanına çekildi. Hemen kargola!`;
                 console.log(`[GEÇİŞ] ${siparis.customerName}: YENİ -> HAZIR`);
            }
            
            // Mesaj at ve RAM'i güncelle
            if (mesaj && client.info) { 
                
                // 5 Numaraya Döngü ile Mesaj Gönder
                for (const numara of tumHedefler) {
                    await client.sendMessage(numara, mesaj); 
                }

                console.log(`[BİLDİRİM] ${siparis.customerName} için ${tumHedefler.size} kişiye mesaj atıldı.`);

                orderStatuses[orderId] = currentStatus; 
            }
        }
        else if (!orderStatuses[orderId]) {
             orderStatuses[orderId] = currentStatus;
        }
    }

  } catch (error) {
    console.error("Hata Detayı:", error.message);
  }
}

// --- 4. GÖRÜNTÜLEME (Browser Rotası) ---

app.get("/", (req, res) => {
  res.send("ERP OTOMASYON BOTU AKTİF. ✅ Yeni siparişler için /api/erp/siparisler adresine gidin.");
});

// Anlık olarak RAM'deki (Sistem Hafızası) YENİ siparişleri gösterir
app.get("/api/erp/siparisler", (req, res) => {
    res.json(latestNewOrders);
});


// 60 saniyede bir çalış
setInterval(beymenKontrol, 60000);

// İlk açılışta 15 saniye bekle
setTimeout(beymenKontrol, 15000);

app.listen(3000, () => {
  console.log("ERP Servisi Devrede. Yeni siparişleri görmek için tarayıcıyı kullanın.");
});