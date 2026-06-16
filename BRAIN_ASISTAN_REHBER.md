# 🧠 Brain.ai — Yapay Zeka Sesli Not Asistanı Portalı
> **Sistem Talimatları, Özellik Listesi, Ekran Görüntüleri ve Teknik Çalışma Mantığı Dokümantasyonu**

Bu doküman, geliştirdiğimiz **Brain.ai Yapay Zeka Sesli Not Asistanı** uygulamasının tüm katmanlarını; sistem komutlarından arayüz ekran detaylarına ve çoklu kullanıcı bulut senkronizasyon mimarisine kadar adım adım açıklamaktadır.

---

## 1. ⚙️ Sistem Talimatları (System Instructions)

Uygulamanın kalbindeki server-side Yapay Zeka motoru (**Gemini-3.5-flash**), toplantıları analiz etmek ve asistan soru-cevaplarını yönetmek için aşağıdaki özel mühendislik talimatlarını (System Prompt) kullanmaktadır:

### A. Deşifre Analizi ve Bölümleme Yönergesi:
> *"Sen profesyonel bir toplantı analistisin. Verilen karmaşık ses kayıt girdilerini dinleyiciler ve konuşmacılar bazında ayrıştıracaksın. Konuşmacı ses dalgalarını analiz ederek Ahmet, Elif, Can gibi ana profillerle eşleyeceksin. Çıktı olarak:
> 1. Her konuşma kesitinin milisaniye cinsinden zaman dilimini (Timestamp),
> 2. Konuşmacının adını,
> 3. Harfiyen söylenen deşifre metnini dinamik olarak JSON formatında üreteceksin."*

### B. Akıllı Özet ve Aksiyon Maddeleri Yönergesi:
> *"Bir toplantı deşifresi geldiğinde, konuşulanları analiz ederek arka plandaki projeleri (örn. #Pazarlama, #Altyapı) etiketle. Önemli kararları, kimin hangi işten sorumlu olduğunu (Aksiyon Maddeleri) ve bir sonraki toplantı hedeflerini maddeler halinde, sade ve iş odaklı bir Türkçe ile özetle."*

### C. İnteraktif Sohbet Yardımı (Asistan Promptu):
> *"Kullanıcı toplantı detaylarıyla ilgili sana soru sorduğunda, sadece o toplantının bağlamına sadık kalarak yanıt ver. Toplantıda konuşulmayan hiçbir şeyi varsayma veya uydurma. Eğer bilgi yoksa, 'Bu konu toplantıda geçmemiştir' şeklinde net ve dürüstçe yanıtla."*

---

## 2. 🌟 Detaylı Özellik Listesi (Feature List)

Brain.ai, modern hibrit yapısıyla hem masaüstünde hem de mobil/saat gibi mikro ekranlarda kusursuz bir deneyim sunar:

*   **Çoklu Konuşmacı Algılama (Speaker Diarization):** Ses kaydı sırasında ses tonu değişikliklerinden konuşmacıları algılar ve segmentlere ayırır.
*   **Anlık Yapay Zeka Deşifre & Sentezleme:** Konuşmaları anında Türkçe düzgün metne dönüştürür ve önemli kısımları yapay zeka ile özetler.
*   **Çoklu Kullanıcı (Authentication) Desteği:** Firebase Auth entegrasyonu sayesinde her kullanıcı kendi e-posta/şifresiyle veya Google hesabı ile güvenli olarak kayıt olabilir ve giriş yapabilir.
*   **Geçmiş Konuşma Arşivi ve Güvenli Firestore Bulutu:** Konuşmalar kaybolmaz! Oturumu açık olan kullanıcıların tüm verileri Firebase Firestore'da (gerçek zamanlı veri tabanı) şifreli olarak yedeklenir. Giriş yapıldığında tüm cihazlara senkronize edilir.
*   **Google Drive Entegrasyonu & Profesyonel Bulut Yedekleme:** Tek tıkla tüm toplantı deşifresini, özetini, aksiyon maddelerini ve konuşmacı detaylarını profesyonelce düzenlenmiş bir `.TXT` raporu olarak Google Drive hesabınıza yükler.
*   **Cihaz Bağımsız Hibrit Simülasyon (Masaüstü, Mobil, Akıllı Saat):** Tek uygulama içinde Masaüstü Yönetim Paneli, Mobil Telefon Kadranı ve Apple Watch/WearOS Akıllı Saat simülatörünü barındırır.
*   **Yapay Zeka Seslendirme (TTS - Text to Speech):** Deşifre edilen her kesitin yanındaki "Oynat" butonuyla yapay zeka sesini dinleyebilirsiniz.

---

## 3. 🖼️ Ekran ve Kadran Mimarisi (Screenshots & Mockups)

Uygulama, üç temel ekran modunda çalışmaktadır. Yapay zeka ile üretilmiş yüksek çözünürlüklü arayüz simülasyonları aşağıda belirtilmiştir:

### A. Masaüstü Süper Yönetim Paneli (Desktop Dashboard)
Masaüstünün geniş ekran alanını entegre bento-grid yapısıyla mükemmel kullanır:
*   **Sol Kolon:** Tarih etiketli geçmiş konuşmaların sıralı listesi, arama filtresi ve yeni ses kayıt başlatma paneli.
*   **Orta Kolon:** İnteraktif dalga formlu ses dalgası animasyonu, konuşmacı bazlı kesitler (Ahmet, Elif, Can) ve seslendirme butonları.
*   **Sağ Kolon:** Yapay zekanın çıkardığı özet kartı, proje etiketleri, akıllı sohbet paneli ("Toplantıda Ahmet bütçe hakkında ne dedi?" gibi sorular sorulabilen alan) ve üst barda **"Google Drive'a Yedekle"** butonu.

### B. Mobil Cihaz Arayüzü (Phone Simulator)
Telefon ekranlarında odaklanmış bir tekli görünüm sunar:
*   Büyük, dokunması kolay mikrofon kontrolcüsü (touch size ≥ 44px).
*   Akıcı kayan konuşma akışı.
*   Telefonun ana ekranına uygulama olarak kurulabilmesi için özel **PWA** (Progressive Web App) desteği.

### C. Akıllı Saat Kadranı (Smartwatch WatchSimulator)
*   Sadece en kritik aksiyonlara odaklanan, dairesel siyah premium arayüz tasarımı.
*   Tek tuşla ortam kaydı başlatma, deşifrenin son özetini ekranda süzme ve sesli asistan yanıtı dinleme kontrolleri.

---

## 4. ⚙️ Çalışma Mantığı ve Veri Akışı (Working Logic)

Sistem uçtan uca şu şekilde çalışır:

```
[ SES GİRDİSİ ] (Saat / Mobil / Masaüstü Mikrofonu)
       │
       ▼
[ SERVER-SIDE PROXY ] (/api/transcribe API Hattı)
       │
       ▼
[ GOOGLE GEMINI AI ] (Ses ayrıştırma, deşifre, özetleme ve proje etiketleme)
       │
       ├───────────────────────────────┐
       ▼                               ▼
[ FIREBASE FIRESTORE ]      [ GOOGLE DRIVE BULUTU ]
(Kullanıcıya özel şifreli   (Detaylı TXT raporu şeklinde
geçmiş veri tabanı yedeği)  uzun vadeli güvenli arşiv)
```

### Detaylı Adım Adım İşleyiş Prosedürü:

1.  **Ses Algılama (Audio Capturing):** Kullanıcı herhangi bir cihazdan (Masaüstü, Telefon veya Akıllı Saat) "Kaydı Başlat" butonuna basar. Tarayıcının güvenli `MediaRecorder` API'si devreye girer.
2.  **Yapay Zeka İşleme (AI Transcription):** Kayıt tamamlandığında ses verisi arka plandaki `/api/transcribe` rotasına iletilir. Sunucu, API anahtarlarını tarayıcı sızıntılarından korumak için server-side çalışarak **Gemini** altyapısını tetikler.
3.  **Çoklu Konuşmacı Filtresi:** Yapay zeka ses tonundan konuşmacıları ayrıştırıp deşifreyi zaman etiketli kesitlere böler. Proje özetini anında hazırlar.
4.  **Bulut Veri Koruma Katmanı (Cloud Sync):**
    *   Eğer misafir modundaysanız verileriniz geçici olarak tarayıcı belleğinde (`localStorage`) tutulur.
    *   Kayıt olup giriş yaptığınızda verileriniz anında **Firebase Firestore** üzerindeki güvenlik kuralları (`firestore.rules`) çerçevesinde sadece sizin erişebileceğiniz şekilde buluta yüklenir.
5.  **Arşivleme ve Google Drive Aktarımı:** Sağ üstteki butona bastığınızda sistem, tüm deşifreyi ve yapay zeka analizini profesyonel bir formatta derler. Google Drive API yardımıyla Drive'ınızda güvenli bir yedek dosyası oluşturur. Eğer api izni beklemedeyse verilerin kaybolmaması için tarayıcınıza otomatik olarak `.TXT` formatında çevrimdışı yedek indirilir.

---
*Brain.ai — Güvenli, Akıllı ve Her Cihazda Taşınabilir Ses Asistanınız.*
