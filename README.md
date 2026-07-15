# Dev Adım Spor Kulübü Portalı

Bağımsız Drive klasörü: https://drive.google.com/drive/folders/1mqsFIlNXvyE69KOlfryQiz1jcxD5e31l

## Dev Adım veri girişi

- Duyuru ve anketler: `Dev Adım - Duyurular ve Anketler` dosyasındaki `Duyurular` sekmesi.
- Ürün, stok ve rezervasyonlar: `Dev Adım - Ürünler Stoklar ve Rezervasyonlar` dosyasındaki aynı adlı sekmeler.
- Sezon etkinlikleri: `Dev Adım - Sezon Takvimi` dosyasındaki `Manuel Tatiller` sekmesi.
- Grup eşleştirmesi: `Dev Adım - Grup Eşleştirmeleri ve Puan Durumu` dosyasındaki `Grup Eslestirmeleri` sekmesi.
- Takım, sporcu, antrenör ve maç katılımı: `apps-script/Code.gs` için yeni Dev Adım Apps Script projesinde `setup()` çalıştırıldıktan sonra oluşan kulüp çalışma kitabı.

Başlık satırlarını değiştirmeyin. Canlı takım, sporcu, antrenör, maç ve katılım girişleri `Dev Adım - Canlı Takım Sporcu ve Katılım Verileri` dosyasından; duyuru ve ürün girişleri kendi Dev Adım dosyalarından okunur. Üç servis bağlantısı `assets/config.js` içinde etkinleştirilmiştir.

GitHub Pages üzerinde çalışan, Google Sheets ve Drive ile entegre sezon/takım takip uygulaması. Arayüz HTML5, CSS3 ve saf JavaScript ile hazırlanmıştır; derleme adımı gerektirmez.

## Özellikler

- Sezon özeti, takım kartları ve takım detay sayfaları
- Sporcu kadrosu, fotoğraflar, antrenör ve lig bilgileri
- Google Sheets'ten otomatik fikstür, maç günü ve sonuç okuma
- Panelden takım, sporcu, antrenör ve maç katılımı kaydetme
- Görselleri Google Drive klasörüne yükleme
- Mobil menü ve responsive kart/tablo düzeni
- Maç, fikstür ve sonuç için panelde yazma uç noktası yoktur

## Google Drive kurulumu

1. [script.google.com](https://script.google.com) üzerinde yeni proje oluşturun.
2. `apps-script/Code.gs` içeriğini editöre kopyalayın. Proje ayarlarında manifest görünümünü açıp `appsscript.json` içeriğini ekleyin.
3. Editörde `setup()` fonksiyonunu bir kez çalıştırın ve Drive/Sheets izinlerini onaylayın. Fonksiyon, bir çalışma kitabı ile görsel klasörü oluşturur.
4. **Dağıt > Yeni dağıtım > Web uygulaması** seçin. Yürüten: siz; erişim: bağlantıya sahip herkes.
5. Dağıtım URL'sini `assets/config.js` içindeki `API_URL` alanına yazın.

### Gerçek fikstür kaynağı

Uygulama, Dev Adım Drive alanındaki `Dev Adım - Lig Fikstür ve Sonuç Kaynağı (Salt Okunur)` çalışma kitabını (`1sf4pQqZZcBhnRcEDZXZK2QYucW0BpYz0wqfire2zk8A`) kullanır.

Yerel ön izleme ve Apps Script kurulmadan yapılan GitHub Pages testi için `data/google-sheets-snapshot.js` gerçek verinin salt okunur anlık görüntüsünü içerir. Uygulama açılış sırası:

1. Gerçek Google Sheets anlık görüntüsü gösterilir.
2. `API_URL` tanımlıysa Apps Script'ten canlı veri istenir.
3. Canlı istek başarılı olursa anlık görüntü otomatik olarak canlı veriyle değiştirilir.

- `Sayfa1`: birincil maç ve sonuç kaynağı
- `Eksik Maçlar`: yalnızca ana sekmede bulunmayan maçları tamamlayan ikincil kaynak
- Takım/grup anahtarı: `Küme | Ktg | Tür | Gr`
- Kulüp filtresi: ev sahibi veya misafir adında `Dev Adım`, `Dev Adım A`, `Dev Adım B` veya `Dev Adım İstanbul`

`Eksik Maçlar` sekmesinde veri satırlarının B ve C sütunları görünür başlıktan farklı olarak sırasıyla **Saat** ve **Salon** içerir. Entegrasyon bu farkı özel olarak düzeltir. Aynı maç iki sekmede bulunursa `Sayfa1` kaydı kullanılır.

### Takım ve sporcu kadro kaynağı

`Dev Adım - Kadro Kaynağı (Salt Okunur)` (`1rLdv8K-VBVoVWF9HA23tgvYNfRayF23I1wGu2LYCpkc`) ikinci salt-okunur kaynaktır. Dosyalara portal tarafından veri yazılmaz; iki kaynak yalnızca `Grup Adı` ile `Küme | Ktg | Tür | Gr` anahtarı üzerinden birleştirilir.

Kadro dosyasındaki tekrar eden başlıklar ve “AD / mevki” yer tutucuları atlanır. Takım adı, grup ve antrenör bilgisi blok başından alt oyuncu satırlarına taşınır.

Oluşturulan çalışma kitabındaki sekmeler: `teams`, `athletes`, `coaches`, `leagues`, `matches`, `attendance`. İlk satır başlıklarını değiştirmeyin. `matches` sayfası maç günleri, fikstür ve sonuçlar için dış veri kaynağıdır ve web panelinden değiştirilemez.

Maç durumu için `status` hücresinde `upcoming` veya `completed`, sonuç için `score` hücresinde örneğin `3 - 1` kullanın. Tarih değeri ISO biçiminde (`2026-09-18T14:00:00`) önerilir.

## GitHub Pages yayını

Bu klasörü GitHub deposuna gönderin. Depoda **Settings > Pages > Deploy from a branch** seçip ana dalı ve `/ (root)` klasörünü belirleyin. Uygulama, `index.html` üzerinden doğrudan çalışır.

## Tema

Kulüp adı, sezon ve renkler `assets/config.js` dosyasındaki `CLUB_NAME`, `SEASON` ve `THEME` alanlarından değiştirilebilir.

## Güvenlik notu

GitHub Pages statik olduğu için yönetici kimlik doğrulamasını tek başına güvenli biçimde sağlayamaz. Apps Script dağıtımı `ANYONE_ANONYMOUS` olarak bırakılırsa URL'yi bilen biri yazma isteği gönderebilir. Canlı kullanımda Google Workspace hesabıyla erişim sınırı, Apps Script tarafında kullanıcı doğrulaması veya ayrı bir kimlik doğrulamalı API katmanı önerilir.
