import { MeetingNote } from "./types";

export const INITIAL_MEETING_NOTES: MeetingNote[] = [
  {
    id: "meeting_nova_x",
    title: "Nova-X Mobil Tasarım & Entegrasyon Toplantısı",
    date: "15 Haziran 2026, Pazartesi",
    transcript: "Ahmet: Herkese merhaba arkadaşlar. Ben Ahmet, teknik ekibin lideriyim. Nova-X mobil uygulamamızın arayüzünü kararlaştırmak için buradayız. Bu yeni akıllı saat projesiyle de entegre olacak. Elif: Selamlar, ben de Elif, tasarımcıyım. Nova-X için akıllı saatte dairesel bento grid arayüzü tasarladım, bence harika duruyor. Can: Selam, ben Can. Bütçe ve veri tabanı kısmında hazırız. Ahmet: Harika Elif, fakat akıllı saat ekranı çok küçük olduğu için gridler çok sıkışmasın, bence listelerle ilerlemek daha ergonomik olur. Elif: Karşı çıkıyorum, dairesel bento grid çok daha modern durur. Test edelim.",
    segments: [
      {
        id: "seg_1",
        speakerName: "Ahmet",
        transcript: "Herkese merhaba arkadaşlar. Ben Ahmet, teknik ekibin lideriyim. Nova-X mobil uygulamamızın arayüzünü kararlaştırmak için buradayız. Bu yeni akıllı saat projesiyle de entegre olacak.",
        timestamp: "00:01"
      },
      {
        id: "seg_2",
        speakerName: "Elif",
        transcript: "Selamlar, ben de Elif, tasarımcıyım. Nova-X için akıllı saatte dairesel bento grid arayüzü tasarladım, bence harika duruyor.",
        timestamp: "00:15"
      },
      {
        id: "seg_3",
        speakerName: "Can",
        transcript: "Selam, ben Can. Bütçe ve veri tabanı kısmında hazırız.",
        timestamp: "00:26"
      },
      {
        id: "seg_4",
        speakerName: "Ahmet",
        transcript: "Harika Elif, fakat akıllı saat ekranı çok küçük olduğu için gridler çok sıkışmasın, bence listelerle ilerlemek daha ergonomik olur. Kullanıcılar küçük butonlara basamaz.",
        timestamp: "00:38"
      },
      {
        id: "seg_5",
        speakerName: "Elif",
        transcript: "Bence dairesel bento grid çok daha modern durur. Akıllı saatlerde estetik çok önemlidir. Yine de bir test edelim, gerekirse listeye döneriz.",
        timestamp: "00:52"
      }
    ],
    summary: "Nova-X isimli akıllı saat ve mobil entegrasyon projesinin tasarım arayüzü üzerine ekiple fikir alışverişi yapıldı. Elif dairesel bento tasarımı önerirken, Ahmet liste yerleşimini savundur. Karar olarak tasarımın önce prototip üzerinde test edilmesi ve ardından tekrar değerlendirilmesi uygun görüldü.",
    projects: ["NOVA-X", "AKILLI SAAT ENTEGRASYONU", "PROTOKOL SİSTEMİ"],
    speakers: ["Ahmet", "Elif", "Can"],
    sentiment: "mixed",
    sentimentSummary: "Fikir ayrılıkları (liste vs dairesel bento grid) yapıcı bir şekilde tartışıldı ve prototipe karar verildi.",
    roleSummaries: {
      ceo: "Nova-X akıllı saat/mobil entegrasyonunun tasarım yönü tartışıldı. Küçük ekran verimliliği için dairesel bento grid tespiti test edilecek. Kaynak ve bütçelendirme Can liderliğinde tamamlandı. Proje takviminde gecikme riski bulunmuyor.",
      engineer: "Mobil-Watch Bluetooth entegrasyonu ve dairesel bento grid yerleşimi prototip üzerinde test edilecek. Rezolüsyon ve tıklama parametre analizi yapılacak. Liste görünümü yedek seçenek olarak tutulacak.",
      pm: "Tasarım konseptindeki fikir ayrılığı (Ahmet vs Elif) A/B testine tabi tutularak çözülecek. Can veri tabanı yapısını onayladı, haftalık sprinte ekleniyor."
    }
  },
  {
    id: "meeting_smart_city",
    title: "Akıllı Şehir Kavşak Yönetim Sistemi",
    date: "14 Haziran 2026, Pazar",
    transcript: "Volkan: Kavşaklarda saniye sayacına son verip tamamen yapay zeka kameralarıyla trafiği yöneteceğimiz Akıllı Sinyalizasyon projesine başlıyoruz. Elif: Harika, mobil ekranlardan canlı olarak hangi kavşaktan kaç araç geçtiği akıllı şehir uygulamamızda her an görülmeli.",
    segments: [
      {
        id: "seg_sc1",
        speakerName: "Volkan",
        transcript: "Kavşaklarda saniye sayacına son verip tamamen yapay zeka kameralarıyla trafiği yöneteceğimiz Akıllı Sinyalizasyon projesine başlıyoruz.",
        timestamp: "00:01"
      },
      {
        id: "seg_sc2",
        speakerName: "Elif",
        transcript: "Harika, mobil ekranlardan canlı olarak hangi kavşaktan kaç araç geçtiği akıllı şehir uygulamamızda her an görülmeli.",
        timestamp: "00:18"
      }
    ],
    summary: "Akıllı Şehir Kavşak Yönetimi projesi kapsamında, geleneksel saniye sayaçları yerine yapay zeka kameralarıyla trafik akışını hesaplayan akıllı kavşakların devreye alınması konuşuldu. Mobil ara yüzden anlık izlenebilirlik eklenecek.",
    projects: ["AKILLI SİNYALİZASYON", "AKILLI ŞEHİR"],
    speakers: ["Volkan", "Elif"],
    sentiment: "positive",
    sentimentSummary: "Yeni akıllı sinyalizasyon vizyonu ekibin yüksek heyecanı ve fikir birlikleriyle karşılandı.",
    roleSummaries: {
      ceo: "Yapay zeka kameralarıyla donatılmış yeni Akıllı Sinyalizasyon lansman kararı alındı. Şehir genelinde akıllı kavşak modeliyle tasarruf ve prestij hedefleniyor.",
      engineer: "Kavşaktaki kamera görüntülerinin kenar işlem biriminde (Edge AI) işlenmesi ve mobil uygulamaya anlık veri aktarım hatlarının (WebSockets) tasarlanması planlanıyor.",
      pm: "Canlı araç sayım arayüzü Yol Haritasına eklendi. Trafik akışının optimize edilmesi için bir sonraki görüşme Belediye teknik ekibiyle olacaktır."
    }
  }
];

export const SPEAKER_CONFIGS = {
  Ahmet: { pitch: 0.8, rate: 0.9, color: "bg-blue-500", border: "border-blue-500", text: "text-blue-500" },
  Elif: { pitch: 1.25, rate: 1.05, color: "bg-pink-500", border: "border-pink-500", text: "text-pink-500" },
  Can: { pitch: 1.0, rate: 0.95, color: "bg-emerald-500", border: "border-emerald-500", text: "text-emerald-500" },
  Volkan: { pitch: 0.7, rate: 1.0, color: "bg-amber-500", border: "border-amber-500", text: "text-amber-500" },
  "Bilinmeyen Konuşmacı": { pitch: 1.0, rate: 1.0, color: "bg-purple-500", border: "border-purple-500", text: "text-purple-500" }
};
