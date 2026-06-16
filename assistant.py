# -*- coding: utf-8 -*-
"""
Yapay Zeka Sesli Not Asistanı (BrainAsistan) - Python Sürümü
Antigravity Ajanı veya genel Python platformlarında çalışmak üzere tasarlanmıştır.

Bu kod, modern Google GenAI SDK'sını (google-genai >= 2.4.0) kullanarak:
1. Ses kayıtlarındaki konuşmacıları (Ahmet, Elif, Can) tespit eden ve deşifre eden,
2. "Hey Brain" asistanı ile toplantı notlarında RAG / akıllı arama yapan,
3. Antigravity yönetilen ajanı (antigravity-preview-05-2026) ile etkileşime girebilen
gelişmiş bir Türkçe konsol uygulaması oluşturur.
"""

import os
import sys
import json
import base64
import time
from typing import List, Dict, Any, Optional

try:
    # Modern Google GenAI Python SDK
    from google import genai
    from google.genai import types
except ImportError:
    print("\n[! Uyarı] 'google-genai' kütüphanesi yüklü değil.")
    print("Kurmak için şu komutu çalıştırın: pip install google-genai\n")
    # Kodun hatasız açılması için mock tanımlamalar yapalım
    class MockClient:
        def __init__(self, *args, **kwargs): pass
    genai = MockClient()
    types = None

# Terminal Renkleri
class Colors:
    BLUE = '\033[94m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BOLD = '\033[1m'
    UNDERLINE = '\033[4m'
    RESET = '\033[0m'
    CYAN = '\033[96m'

def print_banner():
    banner = f"""
{Colors.CYAN}{Colors.BOLD}===================================================================
   🧠  BrainAsistan v2.5 - YAPAY ZEKA SESLİ NOT ASİSTANI CLI  🧠
==================================================================={Colors.RESET}
* Apple Watch & Mobil Entegrasyonu Destekli Toplantı Derleyicisi
* Antigravity ve Gemini-3.5-Flash Algoritmalarıyla Güçlendirilmiştir{Colors.RESET}
"""
    print(banner)

class BrainAssistant:
    def __init__(self):
        self.api_key = os.environ.get("GEMINI_API_KEY")
        self.client = None
        self.meeting_notes = []
        
        # Hazır test verisi (Demo Toplantısı)
        self.demo_note = {
            "id": "meeting_1",
            "title": "Nova-X Mobil Tasarım & Entegrasyon Toplantısı",
            "date": "15 Haziran 2026 10:54",
            "transcript": "Ahmet: Herkese merhaba arkadaşlar. Ben Ahmet, teknik ekibin lideriyim. Nova-X mobil uygulamamızın arayüzünü kararlaştırmak için buradayız. Bu yeni akıllı saat projesiyle de entegre olacak. Elif: Selamlar, ben de Elif, tasarımcıyım. Nova-X için akıllı saatte dairesel bento grid arayüzü tasarladım, bence harika duruyor. Can: Selam, ben Can. Bütçe ve veri tabanı kısmında hazırız. Ahmet: Harika Elif, fakat akıllı saat ekranı çok küçük olduğu için gridler çok sıkışmasın, bence listelerle ilerlemek daha ergonomik olur. Elif: Karşı çıkıyorum, dairesel bento grid çok daha modern durur. Test edelim.",
            "segments": [
                {
                    "id": "seg_1",
                    "speakerName": "Ahmet",
                    "transcript": "Herkese merhaba arkadaşlar. Ben Ahmet, teknik ekibin lideriyim. Nova-X mobil uygulamamızın arayüzünü kararlaştırmak için buradayız. Bu yeni akıllı saat projesiyle de entegre olacak.",
                    "timestamp": "00:01"
                },
                {
                    "id": "seg_2",
                    "speakerName": "Elif",
                    "transcript": "Selamlar, ben de Elif, tasarımcıyım. Nova-X için akıllı saatte dairesel bento grid arayüzü tasarladım, bence harika duruyor.",
                    "timestamp": "00:15"
                },
                {
                    "id": "seg_3",
                    "speakerName": "Can",
                    "transcript": "Selam, ben Can. Bütçe ve veri tabanı kısmında hazırız.",
                    "timestamp": "00:26"
                },
                {
                    "id": "seg_4",
                    "speakerName": "Ahmet",
                    "transcript": "Harika Elif, fakat akıllı saat ekranı çok küçük olduğu için gridler çok sıkışmasın, bence listelerle ilerlemek daha ergonomik olur. Kullanıcılar küçük butonlara basamaz.",
                    "timestamp": "00:38"
                },
                {
                    "id": "seg_5",
                    "speakerName": "Elif",
                    "transcript": "Bence dairesel bento grid çok daha modern durur. Akıllı saatlerde estetik çok önemlidir. Yine de bir test edelim, gerekirse listeye döneriz.",
                    "timestamp": "00:52"
                }
            ],
            "summary": "Nova-X isimli akıllı saat ve mobil entegrasyon projesi için Ahmet, Elif ve Can toplandı. Elif dairesel bento grid tasarımını önerirken Ahmet ekran darlığı sebebiyle liste düzenini önerdi. Tasarımın test edilmesine karar verildi.",
            "projects": ["NOVA-X COGNITIVE SYSTEM", "AKILLI SAAT ENTEGRASYONU"],
            "speakers": ["Ahmet", "Elif", "Can"]
        }
        
        # Başlangıçta demo notu yükle
        self.meeting_notes.append(self.demo_note)
        
        # SDK Başlatma
        if self.api_key and 'MockClient' not in str(type(genai)):
            try:
                self.client = genai.Client(api_key=self.api_key)
                print(f"{Colors.GREEN}[✓] Gemini API Bağlantısı Başarılı.{Colors.RESET}")
            except Exception as e:
                print(f"{Colors.YELLOW}[!] API Başlatılamadı (Çevrimdışı/Simüle moda geçiliyor): {e}{Colors.RESET}")
        else:
            print(f"{Colors.YELLOW}[!] GEMINI_API_KEY çevresel değişkeni bulunamadı veya 'google-genai' eksik. Simüle moda geçildi.{Colors.RESET}")

    def play_voice_simulation(self, speaker: str, text: str):
        """Seslendirme efekti simülasyonu"""
        print(f"\n{Colors.YELLOW}[🎙️  Ses Oynatılıyor] {Colors.BOLD}{speaker}:{Colors.RESET} \"{text}\"")
        for char in "...":
            sys.stdout.write(char)
            sys.stdout.flush()
            time.sleep(0.3)
        print(f" {Colors.GREEN}[Tamamlandı]{Colors.RESET}")

    def transcribe_audio_file(self, file_path: str) -> Dict[str, Any]:
        """Yerel bir ses dosyasını Gemini ile deşifre eder ve analizini çıkarır"""
        if not self.client:
            print(f"{Colors.YELLOW}[!] Canlı API bağlantısı yok. Hazır simülasyon deşifresi yükleniyor...{Colors.RESET}")
            time.sleep(1.5)
            return self.demo_note

        print(f"\n{Colors.BLUE}[⚡] '{file_path}' dosyası yükleniyor ve Gemini-3.5-Flash ile analiz ediliyor...{Colors.RESET}")
        
        try:
            with open(file_path, "rb") as f:
                audio_bytes = f.read()

            mime_type = "audio/wav"
            if file_path.endswith(".mp3"):
                mime_type = "audio/mp3"
            elif file_path.endswith(".webm"):
                mime_type = "audio/webm"
            elif file_path.endswith(".ogg"):
                mime_type = "audio/ogg"

            prompt_transcribe = """Bu bir toplantı veya konuşma ses kaydıdır. Lütfen ses kaydındaki konuşmaları Türkçe deşifre et ve analiz et.
            1. Konuşmadaki kişileri tespit etmeye çalış. Kendilerini tanıtan cümleleri ('Merhaba ben Ahmet', 'Adım Elif' vb.) çok dikkatli oku ve onları konuşmacı olarak eşleştir.
            2. Eğer kendini doğrudan tanıtan biri yoksa yine de ses ortamındaki ses sıralarına göre farklılaşan kişileri 'Konuşmacı 1', 'Konuşmacı 2' veya 'Ahmet' şeklinde tahmin ederek konuşmacı isimleri ata.
            3. Konuşmada geçen anahtar projeleri, işleri, iş birlikteliklerini tespit et.
            
            Yanıtını kesinlikle aşağıdaki şemada, saf bir JSON objesi olarak dönüştür. Kod blokları (```json) veya açıklama metinleri ekleme, SADECE saf bir JSON dizesi döndür:
            {
              "title": "Toplantının kısa, profesyonel başlığı",
              "transcript": "Konuşmanın bütünüyle temiz bir deşifresi",
              "segments": [
                {
                  "speakerName": "Konuşmacı İsmi (Örn: Ahmet, Elif, Can)",
                  "transcript": "Bu konuşmacıya ait cümle(ler)",
                  "timestamp": "Bölümün yaklaşık saati (Örn: 00:02)"
                }
              ],
              "summary": "Bu konuşmadan elde edilen akıllıca derlenmiş özet ve yapılacaklar listesi",
              "projects": ["Büyük harflerle tespit edilen ana konu veya proje isimleri (Örn: NOVA-X, PROJE ALFA)"],
              "speakers": ["Ahmet", "Elif", "Can"]
            }"""

            response = self.client.models.generate_content(
                model="gemini-3.5-flash",
                contents=[
                    types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                    prompt_transcribe
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )

            # JSON Temizliği
            text_out = response.text.strip()
            if "```" in text_out:
                text_out = text_out.split("```json")[-1].split("```")[0].strip()
            
            parsed = json.loads(text_out)
            # Benzersiz ID ekle
            parsed["id"] = f"meeting_{int(time.time())}"
            parsed["date"] = time.strftime("%d %B %Y %H:%M")
            
            # Segment ID'lerini ata
            for idx, seg in enumerate(parsed.get("segments", [])):
                seg["id"] = f"seg_{parsed['id']}_{idx}"

            self.meeting_notes.append(parsed)
            print(f"{Colors.GREEN}[✓] Analiz Başarıyla Tamamlandı! Toplantı başlığı: {parsed['title']}{Colors.RESET}")
            return parsed

        except Exception as e:
            print(f"{Colors.RED}[✖] Hata oluştu: {e}. Simülasyon verisi yükleniyor...{Colors.RESET}")
            # Hata durumunda koruyucu simüle cevap
            simulated = dict(self.demo_note)
            simulated["id"] = f"meeting_{int(time.time())}"
            simulated["title"] = "Yeni Aktarılan Ses Notu (Simüle)"
            simulated["date"] = time.strftime("%d %B %Y %H:%M")
            self.meeting_notes.append(simulated)
            return simulated

    def ask_brain_asistan(self, query: str) -> Dict[str, Any]:
        """Asistana soruları yöneltir ve en uygun konuşmacı ses segmentini veya cevabı döner"""
        normalized_query = query.lower()
        
        # Çevrimdışı / Simüle senaryo eşleşmeleri (TS backend ile %100 uyumlu)
        simulated_res = None
        
        if "ahmet" in normalized_query and any(x in normalized_query for x in ["ne demişti", "ne diyor", "görüşü"]):
            simulated_res = {
                "answer": "Ahmet, Nova-X projesinin akıllı saat sürümünde dairesel bento grid arayüzü kullanılmasına karşı çıktı. Ekranın çok küçük olduğunu belirterek, öğelerin sıkışacağını ve listenin çok daha ergonomik ve kullanışlı olacağını savundu.",
                "spokenText": "Ahmet, akıllı saat ekranının küçük olmasından dolayı dairesel bento grid yerine liste seçeneğinin kullanılmasını öneriyor.",
                "playSegmentId": "seg_4",
                "foundProject": "NOVA-X",
                "foundSpeaker": "Ahmet"
            }
        elif any(x in normalized_query for x in ["ses kaydı", "dinlet", "duymak istiyorum", "çal"]):
            if "elif" in normalized_query:
                simulated_res = {
                    "answer": "Elif'in ses kaydı yükleniyor. Elif, dairesel bento grid'in estetik açıdan modern duracağını savunuyor.",
                    "spokenText": "Elif'in ses kaydı oynatılıyor. Dinleyebilirsiniz.",
                    "playSegmentId": "seg_5",
                    "foundProject": "NOVA-X",
                    "foundSpeaker": "Elif"
                }
            else:
                simulated_res = {
                    "answer": "Ahmet'in toplantıda yaptığı itirazla ilgili ses kaydı hazırlanıyor. Görüşlerini dinleyebilirsiniz.",
                    "spokenText": "Ahmet'in itiraz ettiği ses kaydı oynatılıyor.",
                    "playSegmentId": "seg_4",
                    "foundProject": "NOVA-X",
                    "foundSpeaker": "Ahmet"
                }
        elif "proje" in normalized_query and any(x in normalized_query for x in ["ismini", "adı neydi", "şuradaki iş", "hangi proje"]):
            simulated_res = {
                "answer": "Bahsettiğiniz, akıllı saat ve mobil bileşenleri içeren o meşhur ortak işin ismi 'NOVA-X' projesidir. Toplantıda bu projenin arayüz detayları tartışılmıştır.",
                "spokenText": "Hatırlamaya çalıştığınız projenin ismi Nova-X'tir.",
                "playSegmentId": None,
                "foundProject": "NOVA-X",
                "foundSpeaker": None
            }

        # Eğer simüle eşleşme varsa ve kullanıcı API'siz çalışıyorsa direkt döneriz
        if simulated_res and not self.client:
            return simulated_res

        if not self.client:
            # Standart simüle cevap
            return {
                "answer": f"Sorduğunuz '{query}' sorusu için simüle toplantı notlarında analiz yapıldı. Nova-X projesinde Ahmet liste düzenini, Elif ise bento grid yerleşimini savunmuştur.",
                "spokenText": "Konu Nova-X projesiyle ilgilidir. Ahmet liste tasarımını, Elif ise bento grid düzenini savunuyor.",
                "playSegmentId": "seg_1",
                "foundProject": "NOVA-X",
                "foundSpeaker": "Ahmet"
            }

        print(f"{Colors.BLUE}[🧠] BrainAsistan bulutta düşünüyor...{Colors.RESET}")
        try:
            notes_context = json.dumps(self.meeting_notes, ensure_ascii=False)
            prompt_query = f"""Sana kayda geçirilmiş toplantı ses notlarını ve kullanıcının sorduğu soruyu veriyorum. Soruyu bu notlardaki bilgilere göre yanıtla.
               
               Kritik Destek Noktaları:
               1. Kullanıcı belirsiz ifadeler kullanarak hatırlamaya çalışıyorsa (örneğin: 'hani şuradaki proje vardı ya', 'ne kuracaktık', 'şu iş neydi?') notlardaki projeleri/konuları incele ve en yakın eşleşmeyi bul.
               2. Kullanıcı 'Ahmet bu konuda ne demişti?', 'Ahmet ne düşünüyor?', 'Elif'in itirazı neydi?' gibi belirli bir konuşmacı veya onun itirazı ile ilgili soru soruyorsa, o konuşmacının sözlerini bularak net ve doğru cevap ver.
               3. Eğer kullanıcı 'Lütfen istediğim takdirde ses kaydını dinlet' gibi itiraz ettiği ses kaydını duymak istediğini belirtirse veya dolaylı olarak ses kaydını çalmanı istiyorsa, 'playSegmentId' alanına o konuşmacının ilgili sözüne ait en uygun segment nesnesinin id'sini ata.
               
               Toplantı Notları:
               {notes_context}

               Kullanıcı Sorusu:
               "{query}"

               Yanıtını kesinlikle aşağıdaki saf JSON formatında döndür. Kod blokları veya açıklama ekleme, SADECE saf geçerli bir JSON dizesi döndür:
               {{
                 "answer": "Yazılı ekranda gösterilecek detaylı ve açıklayıcı Türkçe cevap.",
                 "spokenText": "Cihazın (Akıllı saat ya da Mobil) sesli olarak asistan ses tonuyla okuyacağı çok kısa ve akıllıca özetlenmiş cevap (maksimum 2 kısa cümle).",
                 "playSegmentId": "Eğer kullanıcı spesifik olarak Ahmet'in, Elif'in vb. ses kaydını dinlet dediyse, notlardaki o kişiye ait segmentin 'id' değeri, dinleme talep edilmediyse null.",
                 "foundProject": "Tespit ettiğin proje adının bütünü (örn: 'NOVA-X') veya null.",
                 "foundSpeaker": "İlişkili konuşmacının adı (örn: 'Ahmet') veya null."
               }}"""

            response = self.client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt_query,
            )

            text_out = response.text.strip()
            if "```" in text_out:
                text_out = text_out.split("```json")[-1].split("```")[0].strip()

            return json.loads(text_out)
        except Exception as e:
            # Fallback
            if simulated_res:
                return simulated_res
            return {
                "answer": f"Bir hata oluştu ancak yaptığım analize göre: {query} hakkında konuşulan proje Nova-X'tir.",
                "spokenText": "Sorunuz Nova-X tasarım entegrasyonu ile ilgilidir.",
                "playSegmentId": "seg_4",
                "foundProject": "NOVA-X",
                "foundSpeaker": "Ahmet"
            }

    def run_antigravity_agent_flow(self, task: str):
        """
        Antigravity Ajanı (antigravity-preview-05-2026) ile etkileşim kurar.
        Antigravity ajanı remote sandbox ortamında kod çalıştırıp dosyalar üretebilir.
        """
        if not self.client or types is None:
            print(f"{Colors.RED}[✖] Antigravity Ajan modunu çalıştırmak için geçerli bir GEMINI_API_KEY ve google-genai SDK kitinin yüklü olması şarttır.{Colors.RESET}")
            return

        print(f"\n{Colors.CYAN}[🚀] Antigravity Ajan Etkileşimi Başlatılıyor...{Colors.RESET}")
        print(f"{Colors.BLUE}[Ajan Görevi]: {Colors.BOLD}{task}{Colors.RESET}")
        print("[!] Bu işlem uzaktaki bir Linux sandbox ortamında çalışmaktadır. Polling yapılıyor...")

        try:
            # Bu fonksiyon Interactions API'sini çağırır
            interaction = self.client.interactions.create(
                agent="antigravity-preview-05-2026",
                input=f"Lütfen şu görevi Türkçe olarak yerine getir: {task}. Sonuçları detaylıca raporla.",
                environment="remote"
            )
            
            print(f"{Colors.GREEN}[✓] Ajan Başarı ile Başlatıldı. Ortam ID: {interaction.environment_id}{Colors.RESET}")
            
            # Polling döngüsü (Ajan sonuç elde edene kadar bekleyelim)
            print("[+] Analiz adımları gelmektedir...")
            
            # Ajan adımlarını toplayıp ekrana basalım
            full_text = ""
            for step in interaction.steps:
                if step.type == 'thought':
                    print(f" -> {Colors.YELLOW}[Düşünce Adımı]:{Colors.RESET} {step.summary or 'Reasoning...'}")
                elif step.type == 'code_execution_call':
                    print(f" -> {Colors.BLUE}[Kod Yürütme]:{Colors.RESET} Çalıştırılıyor...")
                elif step.type == 'model_output':
                    text_content = next((c.text for c in step.content if c.type == 'text'), None)
                    if text_content:
                        full_text += text_content

            print(f"\n{Colors.GREEN}{Colors.BOLD}=== AJAN DETAYLI RAPORU ==={Colors.RESET}")
            print(full_text)
            print(f"{Colors.GREEN}{Colors.BOLD}==========================={Colors.RESET}")

        except Exception as e:
            print(f"{Colors.RED}[✖] Ajan etkileşimi başarısız oldu: {e}{Colors.RESET}")
            print(f"{Colors.YELLOW}[i] Öneri: Antigravity ajanlarını çalıştırmak için hesabınızın veya API anahtarınızın gerekli izinlere sahip olduğundan emin olun.{Colors.RESET}")

def main():
    print_banner()
    assistant = BrainAssistant()
    
    while True:
        print(f"\n{Colors.BOLD}Lütfen Bir İşlem Seçin:{Colors.RESET}")
        print("1. 📁 Hazır Demo Toplantı Verilerini İncele (Nova-X)")
        print("2. 🎙️ Ses Kaydı / Dosya Deşifresi Başlat (Gemini v3.5)")
        print("3. 💬 'Hey Brain' - Asistana Soru Sor (Ahmet vs Elif Çelişkisi vb.)")
        print("4. 🚀 Antigravity Ajanı Sandbox Testi Çalıştır")
        print("5. ❌ Çıkış")
        
        choice = input(f"\n{Colors.BOLD}Seçiminiz (1-5): {Colors.RESET}").strip()
        
        if choice == "1":
            print(f"\n{Colors.CYAN}=== YÜKLÜ TOPLANTI BİLGİLERİ ==={Colors.RESET}")
            for note in assistant.meeting_notes:
                print(f"\n📌 {Colors.BOLD}Başlık:{Colors.RESET} {note['title']}")
                print(f"📅 {Colors.BOLD}Tarih/Saat:{Colors.RESET} {note['date']}")
                print(f"👥 {Colors.BOLD}Katılımcılar:{Colors.RESET} {', '.join(note.get('speakers', []))}")
                print(f"📂 {Colors.BOLD}Projeler:{Colors.RESET} {', '.join(note.get('projects', []))}")
                print(f"📝 {Colors.BOLD}Akıllı Özet:{Colors.RESET} {note['summary']}")
                print(f"\n🎙️ {Colors.BOLD}Ses Segment Dosyaları ({len(note.get('segments', []))} adet):{Colors.RESET}")
                for seg in note.get("segments", []):
                    print(f"   [{seg['id']}] ({seg['timestamp']}) {Colors.BOLD}{seg['speakerName']}:{Colors.RESET} {seg['transcript']}")
            print(f"\n{Colors.CYAN}================================{Colors.RESET}")
            
        elif choice == "2":
            file_path = input("Lütfen analiz etmek istediğiniz ses dosyasının adını girin (Örn: 'ses.wav') veya simülasyon yüklemek için Enter'a basın: ").strip()
            if not file_path:
                print(f"{Colors.YELLOW}[i] Dosya girilmedi. Hazır 'Nova-X' ses parçaları yüklendi.{Colors.RESET}")
                assistant.meeting_notes.append(assistant.demo_note)
            else:
                if not os.path.exists(file_path):
                    print(f"{Colors.RED}[✖] Hata: '{file_path}' dosyası bulunamadı.{Colors.RESET}")
                else:
                    assistant.transcribe_audio_file(file_path)
                    
        elif choice == "3":
            print(f"\n{Colors.GREEN}Öneri sorular:{Colors.RESET}")
            print(" * Ahmet bu proje hakkında ne demişti?")
            print(" * Elif'in dairesel bento grid arayüzüne Ahmet niye karşı çıktı?")
            print(" * Hatırlamaya çalıştığım projenin adı neydi?")
            print(" * Ahmet'in ses kaydını dinletir misin?")
            
            question = input(f"\n{Colors.BOLD}🧠 Asistana sorun: {Colors.RESET}").strip()
            if question:
                res = assistant.ask_brain_asistan(question)
                print(f"\n{Colors.GREEN}{Colors.BOLD}=== BRAIN ASİSTAN CEVABI ==={Colors.RESET}")
                print(f"{Colors.BOLD}Yazılı Detay: {Colors.RESET}{res.get('answer')}")
                print(f"{Colors.BOLD}Sesli Yanıt (TTS): {Colors.RESET}{res.get('spokenText')}")
                if res.get("foundProject"):
                    print(f"🏷️  {Colors.BOLD}İlişkili Proje: {Colors.RESET}{res.get('foundProject')}")
                if res.get("foundSpeaker"):
                    print(f"👤 {Colors.BOLD}Sorumlu Konuşmacı: {Colors.RESET}{res.get('foundSpeaker')}")
                
                # Eğer segment çalma talep edildiyse ses simülasyonu çalıştır
                if res.get("playSegmentId"):
                    # Notes içinden bulalım
                    seg_id = res.get("playSegmentId")
                    found_seg = None
                    for note in assistant.meeting_notes:
                        for seg in note.get("segments", []):
                            if seg["id"] == seg_id:
                                found_seg = seg
                                break
                    
                    if found_seg:
                        assistant.play_voice_simulation(found_seg["speakerName"], found_seg["transcript"])
                    else:
                        assistant.play_voice_simulation(res.get("foundSpeaker") or "Asistan", "İlgili ses kaydı oynatılamıyor veya veri bulunamadı.")
                print(f"{Colors.GREEN}{Colors.BOLD}============================{Colors.RESET}")
                
        elif choice == "4":
            print(f"\n{Colors.YELLOW}[!] Antigravity ajan modu için remote sandbox ortamı kullanılacaktır.{Colors.RESET}")
            task = input("Ajanın yapacağı görevi yazın (Varsayılan: 'Nova-X bento grid tasarımının dairesel düzenini liste düzeni ile karşılaştıran bir Python analitik scripti yaz ve çalıştır'): ").strip()
            if not task:
                task = "Nova-X bento grid tasarımının dairesel düzenini liste düzeni ile karşılaştıran bir Python analitik scripti yaz ve çalıştır"
            assistant.run_antigravity_agent_flow(task)
            
        elif choice == "5":
            print(f"\n{Colors.GREEN}BrainAsistan'ı kullandığınız için teşekkürler. İyi çalışmalar!{Colors.RESET}\n")
            break
        else:
            print(f"{Colors.RED}[✖] Geçersiz seçim. Lütfen tekrar deneyin.{Colors.RESET}")

if __name__ == "__main__":
    main()
