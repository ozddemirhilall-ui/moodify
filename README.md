
# 🎵 Moodify – Ruh Haline Göre Müziğini Keşfet

## 1. Projenin Tanımı ve Amacı

Moodify, React Native ve Expo kullanılarak geliştirilen
kişiselleştirilmiş bir mobil müzik uygulamasıdır.

Uygulamanın temel amacı, kullanıcıların ruh hallerine
uygun müzikler keşfetmesini, favori şarkılarını
kaydetmesini, kişisel çalma listeleri oluşturmasını
ve dinleme alışkanlıklarını takip etmesini sağlamaktır.

Moodify, çevrimdışı müzik dinleme ve çevrimiçi müzik
arama özelliklerini tek bir uygulamada birleştirir.

Pastel renkler ve modern arayüz tasarımıyla kullanıcıya
sade, estetik ve kolay kullanılabilir bir deneyim sunar.

## 2. Uygulamanın Özellikleri

### 🏠 Ana Sayfa (Home)

- Kullanıcıya özel karşılama mesajı
- Öne çıkan şarkılar
- Ruh haline göre müzik keşfetme
- Müzik türlerine göre filtreleme
- Son dinlenen şarkılar
- Kişiselleştirilmiş müzik önerileri
- Kullanıcının çalma listeleri

### 🔍 Müzik Keşfetme (Explore)

- Şarkı, sanatçı ve albüm adına göre arama
- Çevrimdışı müzik arama
- Çevrimiçi müzik arama
- iTunes Search API entegrasyonu
- Gerçek sanatçı ve albüm bilgilerinin görüntülenmesi
- Mevcut müzik ön izlemelerinin dinlenmesi
- Müzik türüne göre filtreleme
- Ruh haline göre filtreleme
- Şarkıları favorilere ekleme
- Şarkıları çalma listelerine ekleme

### 🎧 Müzik Oynatıcı (Now Playing)

- Şarkı oynatma ve duraklatma
- Sonraki ve önceki şarkıya geçme
- Şarkının ilerleme durumunu görüntüleme
- Şarkının belirli bir saniyesine geçme
- Karışık çalma (Shuffle)
- Tekrar çalma (Repeat)
- Mini Player
- Albüm kapağı ve sanatçı bilgilerinin görüntülenmesi
- Favori ve çalma listesi işlemleri

### 💗 Favoriler (Favorites)

- Şarkıları favorilere ekleme
- Favorilerden şarkı çıkarma
- Favori şarkıları listeleme
- Favoriler içerisinde arama yapma
- Favori şarkıları oynatma

### 📚 Kütüphane (Library)

- Yeni çalma listesi oluşturma
- Çalma listelerini görüntüleme
- Çalma listesi bilgilerini düzenleme
- Çalma listesi silme
- Çalma listesine şarkı ekleme
- Çalma listesinden şarkı çıkarma
- Çalma listeleri içerisinde arama yapma
- Son dinlenen şarkıları görüntüleme

### 🌈 Mood Match

Kullanıcılar aşağıdaki ruh hallerine göre müzik
keşfedebilir:

- Happy – Mutlu
- Chill – Rahat
- Energetic – Enerjik
- Focus – Odaklanmış
- Sad – Üzgün
- Romantic – Romantik

### 👤 Kullanıcı Profili (Profile)

- Kullanıcı adını düzenleme
- Favori şarkı sayısını görüntüleme
- Çalma listesi sayısını görüntüleme
- Toplam dinleme sayısını görüntüleme
- En çok dinlenen şarkıyı görüntüleme
- En çok dinlenen müzik türünü görüntüleme
- Dinleme istatistiklerini grafiklerle görüntüleme
- Dinleme geçmişini görüntüleme
- Dinleme geçmişini temizleme
- Kullanıcı verilerini sıfırlama

## 3. Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| React Native | Mobil uygulama geliştirme |
| Expo | Geliştirme ve çalıştırma ortamı |
| JavaScript | Uygulamanın programlama dili |
| Expo Router | Ekranlar arası navigasyon |
| Zustand | Global durum yönetimi |
| AsyncStorage | Kalıcı veri saklama |
| Expo Audio | Ses ve müzik oynatma |
| Expo Linear Gradient | Renk geçişleri ve arayüz tasarımı |
| Ionicons | Uygulama ikonları |
| REST API | Harici servisten veri alma |
| iTunes Search API | Çevrimiçi müzik arama |

## 4. Uygulama Ekranları

Uygulama toplam 10 işlevsel ekrandan oluşmaktadır.

1. Home – Ana Sayfa
2. Explore – Müzik Keşfetme
3. Library – Kütüphane
4. Profile – Kullanıcı Profili
5. Song Details – Şarkı Detayları
6. Now Playing – Müzik Oynatıcı
7. Favorites – Favoriler
8. Playlist Details – Çalma Listesi Detayları
9. Create Playlist – Çalma Listesi Oluşturma
10. Edit Playlist – Çalma Listesi Düzenleme

## 5. Navigasyon Yapısı

Uygulamada Expo Router kullanılarak Stack Navigation
ve Tab Navigation yapıları oluşturulmuştur.

Tab Navigation sayesinde kullanıcı Home, Explore,
Library ve Profile ekranları arasında geçiş yapabilir.

Stack Navigation sayesinde şarkı detayları, müzik
oynatıcı ve çalma listesi ekranlarına ulaşabilir.

Dinamik yönlendirme için aşağıdaki rotalar kullanılmıştır:

- /song/[id]
- /playlist/[id]
- /playlist/edit/[id]

useLocalSearchParams() fonksiyonu ile ilgili şarkının
veya çalma listesinin ID bilgisi alınarak uygun
içerik görüntülenmektedir.

## 6. Durum Yönetimi (State Management)

### Local State

React useState Hook kullanılarak ekranlara özel
geçici durumlar yönetilmektedir.

Kullanım alanları:

- Arama metinleri
- Filtre seçimleri
- Form bilgileri
- Onay pencereleri
- Yüklenme durumları
- Hata mesajları

### Global State

Uygulama genelindeki ortak verilerin yönetilmesi için
Zustand kütüphanesi kullanılmıştır.

Uygulamada üç temel store bulunmaktadır:

- useMusicStore:
  Şarkı verilerini ve kaydedilen çevrimiçi şarkı
  bilgilerini yönetir.

- useLibraryStore:
  Favorileri, çalma listelerini, kullanıcı bilgilerini
  ve dinleme geçmişini yönetir.

- usePlayerStore:
  Oynatılan şarkıyı, oynatma durumunu, şarkı sırasını,
  shuffle ve repeat özelliklerini yönetir.

## 7. Kalıcı Veri Saklama

AsyncStorage ve Zustand persist middleware kullanılarak
kullanıcı verilerinin cihaz üzerinde saklanması
sağlanmıştır.

Saklanan veriler:

- Kullanıcı adı
- Favori şarkılar
- Çalma listeleri
- Dinleme geçmişi
- Dinleme sayıları
- Shuffle ve Repeat tercihleri
- Kaydedilen çevrimiçi şarkı bilgileri

Bu sayede uygulama kapatılıp tekrar açıldığında
ilgili kullanıcı verileri korunmaktadır.

## 8. CRUD İşlemleri

Uygulamada Create, Read, Update ve Delete işlemleri
uygulanmıştır.

| İşlem | Uygulamadaki Karşılığı |
|---|---|
| Create | Yeni çalma listesi oluşturma |
| Read | Şarkıları, favorileri ve çalma listelerini görüntüleme |
| Update | Çalma listesi ve kullanıcı bilgilerini düzenleme |
| Delete | Çalma listesi silme ve listelerden şarkı çıkarma |

## 9. Dinamik Listeleme, Arama ve Filtreleme

FlatList bileşeni kullanılarak şarkılar, favoriler
ve çalma listeleri dinamik olarak görüntülenmektedir.

Kullanıcılar şarkı adına, sanatçı adına veya albüm
adına göre arama yapabilmektedir.

Ayrıca müzik türüne ve ruh haline göre filtreleme
işlemleri gerçekleştirilebilmektedir.

## 10. Yeniden Kullanılabilir Bileşenler

Kod tekrarını azaltmak ve uygulamanın daha düzenli
bir yapıya sahip olmasını sağlamak amacıyla yeniden
kullanılabilir bileşenler oluşturulmuştur.

Başlıca bileşenler:

- SongRow
- SongCarousel
- OnlineSongCard
- PlaylistCard
- PlaylistForm
- MiniPlayer
- Button
- Chip
- FormField
- EmptyState
- SectionHeader
- ConfirmDialog
- AddToPlaylistSheet
- SeekBar
- Screen

Bu bileşenler farklı ekranlarda tekrar kullanılmaktadır.

## 11. Proje Klasör Yapısı

    moodify/
    ├── assets/
    │   ├── audio/
    │   └── covers/
    ├── src/
    │   ├── app/
    │   ├── components/
    │   ├── constants/
    │   ├── data/
    │   ├── services/
    │   ├── store/
    │   └── utils/
    ├── app.json
    ├── package.json
    ├── package-lock.json
    └── README.md

Klasörlerin görevleri:

- app: Uygulama ekranları ve navigasyon
- components: Yeniden kullanılabilir arayüz bileşenleri
- constants: Renkler, temalar ve sabit değerler
- data: Yerel şarkı verileri
- services: Harici API bağlantıları
- store: Zustand durum yönetimi dosyaları
- utils: Yardımcı fonksiyonlar ve algoritmalar
- assets: Ses dosyaları ve albüm kapakları

## 12. Çevrimiçi Müzik Entegrasyonu

Uygulamada iTunes Search API kullanılarak gerçek
sanatçı, şarkı ve albüm bilgilerine ulaşılmaktadır.

API üzerinden alınan veriler dinamik olarak
uygulamanın Explore ekranında görüntülenmektedir.

Kullanıcılar mevcut ses ön izlemelerini dinleyebilir.

Çevrimiçi arama ve ön izleme özellikleri için internet
bağlantısı gerekmektedir.

Çevrimiçi müzikler tam uzunlukta şarkılar değil,
servis tarafından sağlanan kısa ses ön izlemeleridir.

Ticari müzik dosyaları çevrimdışı dinleme amacıyla
cihaza indirilmemektedir.

İçeriklerin kullanılabilirliği ve kullanım hakları
ilgili servis sağlayıcısının koşullarına bağlıdır.

## 13. Müzik Öneri Sistemi

Uygulamada kullanıcının dinleme alışkanlıklarına göre
kişiselleştirilmiş müzik önerileri sunulmaktadır.

Öneri sistemi aşağıdaki verileri değerlendirmektedir:

- Dinleme geçmişi
- Favori şarkılar
- Dinleme sayıları
- Müzik türleri
- Ruh hali tercihleri

Bu veriler kullanılarak şarkılara belirli puanlar
verilmekte ve uygun şarkılar kullanıcıya önerilmektedir.

Öneri sistemi kural tabanlı bir algoritma kullanmaktadır.

## 14. Veri Doğrulama ve Hata Yönetimi

Uygulamada kullanıcı deneyimini iyileştirmek amacıyla
çeşitli doğrulama ve hata yönetimi mekanizmaları
kullanılmıştır.

- Boş form alanlarının kontrol edilmesi
- Çalma listesi adı doğrulaması
- Kullanıcı adı doğrulaması
- Boş arama sonuçlarının gösterilmesi
- Boş favori ve çalma listesi mesajları
- İnternet bağlantısı hata mesajları
- Müzik oynatma hata mesajları
- Silme işlemlerinde onay pencereleri
- API isteklerinde yüklenme göstergeleri

## 15. Kurulum ve Çalıştırma

### Gereksinimler

- Node.js
- npm
- Expo Go veya uyumlu Expo geliştirme ortamı

### Kurulum

Projeyi GitHub üzerinden bilgisayarınıza indirin.

Terminal üzerinden proje klasörüne girin.

Gerekli bağımlılıkları yüklemek için:

    npm install

Uygulamayı başlatmak için:

    npx expo start

Önbelleği temizleyerek başlatmak için:

    npx expo start --clear

Expo Go uygulaması üzerinden QR kodu okutarak
uygulamayı uyumlu bir mobil cihazda çalıştırabilirsiniz.

Desteklenen emülatörler veya web tarayıcısı üzerinden
de uygulamayı çalıştırabilirsiniz.

## 16. Yapay Zekâ Kullanımı

Projenin geliştirme sürecinde ChatGPT'den destek
alınmıştır. Yapay zekâ; proje planlaması, kod
önerileri, teknik problemlerin çözümü ve kullanılan
teknolojilerin anlaşılması amacıyla kullanılmıştır.

Alınan öneriler proje gereksinimlerine göre
değerlendirilmiş ve uygulamaya uyarlanmıştır.
Uygulamanın işlevleri geliştirme sürecinde
çalıştırılarak test edilmiştir.

## 17. Sonuç

Moodify, kullanıcıların ruh hallerine ve müzik
tercihlerine göre kişiselleştirilmiş bir müzik
deneyimi yaşamasını amaçlayan mobil bir uygulamadır.

Proje kapsamında React Native, Expo Router, dinamik
yönlendirme, CRUD işlemleri, durum yönetimi, kalıcı
veri saklama, yeniden kullanılabilir bileşenler,
dinamik listeleme ve REST API entegrasyonu
uygulanmıştır.

Uygulama, mobil uygulama geliştirme dersinde öğrenilen
teknik bilgilerin işlevsel ve kullanıcı odaklı bir
proje üzerinde uygulanmasını sağlamaktadır.

---

🎵 Moodify – Your Mood, Your Music
