// Ön yüz (frontend) veri yönetim katmanı:
// Merkezi başlangıç verilerini js/varsayilan-veriler.js dosyasından alır ve tarayıcının localStorage alanında yönetir.
// Böylece hem Live Server (http://) hem de doğrudan çift tıklama (file://) üzerinde birebir aynı şekilde çalışır.

(function (global) {
    "use strict";

    // localStorage anahtar sabitleri
    const DEPO_ANAHTARLARI = {
        kategoriler: "tbd_kategoriler",
        haberler: "tbd_haberler",
        kullanicilar: "tbd_kullanicilar",
        aktifKullanici: "tbd_aktif_kullanici",
        bildirimler: "tbd_bildirimler", // Üye bildirimleri (okunmamış haber, yazar atama, revize isteği)
        etiketler: "tbd_etiketler",     // Admin tarafından yönetilen sistem etiketleri
        iletisimMesajlari: "tbd_iletisim_mesajlari",
        bultenAboneleri: "tbd_bulten_aboneleri"
    };

    // js/varsayilan-veriler.js yüklenemediği olağanüstü durumda kullanılacak acil durum minimal yedek verisi
    const YEDEK_VERILER = {
        kategoriler: [
            { id: "yapay-zeka", slug: "yapay-zeka", ad: "Yapay Zeka", aciklama: "Yapay zeka haberleri", ikon: "bi-cpu", oneCikan: true, navbarGoster: true, sira: 1 },
            { id: "uzay", slug: "uzay", ad: "Uzay", aciklama: "Uzay ve astronomi", ikon: "bi-stars", oneCikan: true, navbarGoster: true, sira: 2 },
            { id: "biyoteknoloji", slug: "biyoteknoloji", ad: "Biyoteknoloji", aciklama: "Biyoteknoloji ve tıp", ikon: "bi-heart-pulse", oneCikan: true, navbarGoster: true, sira: 3 },
            { id: "donanim", slug: "donanim", ad: "Donanım", aciklama: "Donanım ve çipler", ikon: "bi-motherboard", oneCikan: true, navbarGoster: true, sira: 4 }
        ],
        kullanicilar: [
            {
                id: "kullanici-admin",
                adSoyad: "Buğra Demir Cihangir",
                kullaniciAdi: "admin",
                eposta: "admin@teknobilim.com",
                sifre: "admin123",
                rol: "admin",
                yazarMi: true,
                engelliMi: false,
                basHarf: "BDC",
                ilgiAlani: "yapay-zeka",
                kayitTarihi: "2026-10-01"
            },
            {
                id: "kullanici-uye-1",
                adSoyad: "Kaan Öz",
                kullaniciAdi: "kaanoz",
                eposta: "uye@teknobilim.com",
                sifre: "123456",
                rol: "uye",
                yazarMi: true,
                engelliMi: false,
                basHarf: "KO",
                ilgiAlani: "uzay",
                kayitTarihi: "2026-11-10"
            },
            {
                id: "kullanici-uye-2",
                adSoyad: "Muhammed Özbek",
                kullaniciAdi: "muhammedozbek",
                eposta: "muhammed@teknobilim.com",
                sifre: "123456",
                rol: "uye",
                yazarMi: true,
                engelliMi: false,
                basHarf: "MÖ",
                ilgiAlani: "donanim",
                kayitTarihi: "2026-10-15"
            },
            {
                id: "kullanici-uye-3",
                adSoyad: "Furkan Uğurlu",
                kullaniciAdi: "furkanugurlu",
                eposta: "furkan@teknobilim.com",
                sifre: "123456",
                rol: "uye",
                yazarMi: true,
                engelliMi: false,
                basHarf: "FU",
                ilgiAlani: "yazilim",
                kayitTarihi: "2026-10-22"
            },
            {
                id: "kullanici-uye-4",
                adSoyad: "Üzeyir Çavuşoğlu",
                kullaniciAdi: "uzeyircavusoglu",
                eposta: "uzeyir@teknobilim.com",
                sifre: "123456",
                rol: "uye",
                yazarMi: true,
                engelliMi: false,
                basHarf: "ÜÇ",
                ilgiAlani: "guvenlik",
                kayitTarihi: "2026-11-02"
            }
        ],
        haberler: [
            {
                id: "haber-001",
                slug: "kuantum-destekli-yapay-zeka-modelleri",
                baslik: "Kuantum Destekli Yapay Zeka Modelleri Bilimsel Keşifleri Hızlandırıyor",
                ozet: "Yeni hibrit mimari sayesinde aylarca süren moleküler simülasyonlar artık dakikalar içinde tamamlanabiliyor.",
                kategoriId: "yapay-zeka",
                kategoriAdi: "Yapay Zeka",
                yazar: { id: "kullanici-admin", ad: "Buğra Demir Cihangir", basHarf: "BDC" },
                yayinTarihi: "2026-12-06",
                yayinTarihiMetin: "6 Aralık 2026",
                goreceliTarih: "2 gün önce",
                okumaSuresi: "5 dk okuma",
                goruntulenme: 428,
                durum: "yayinda",
                yerlesim: { manset: true, mansetOncelik: 1, editorSecimi: true, sonYazilar: true },
                kapakGorsel: {
                    kaynakTipi: "yerel",
                    deger: "img/teknoloji_resim1.jpg",
                    alt: "Teknoloji ve yapay zeka",
                    aciklama: "Hibrit modeller bilimsel araştırmalarda hız kazandırıyor."
                },
                etiketler: ["YapayZeka", "Kuantum"],
                icerikBloklari: [
                    {
                        tip: "paragraf",
                        metin: "Ana veri paketi (js/varsayilan-veriler.js) yüklenemediği için acil durum örnek kaydı gösteriliyor."
                    },
                    {
                        tip: "gorsel",
                        gorsel: {
                            kaynakTipi: "yerel",
                            deger: "img/chip_resim1.jpg",
                            alt: "İşlemci yongası",
                            aciklama: "Yerel img/ klasöründen yüklenen örnek görsel."
                        },
                        hizalama: "tam"
                    }
                ],
                yorumlar: []
            },
            {
                id: "haber-onay-001",
                slug: "acik-kaynak-yapay-zeka-ajanlarinda-guvenlik-denetimi",
                baslik: "Açık Kaynak Yapay Zeka Ajanlarında Güvenlik Denetimi Standartları",
                ozet: "Araştırmacılar, otonom araç çağıran açık kaynaklı dil modellerinin izin sınırlarını doğrulayan yeni bir test paketi yayınladı.",
                kategoriId: "yapay-zeka",
                kategoriAdi: "Yapay Zeka",
                yazar: { id: "kullanici-uye-4", ad: "Üzeyir Çavuşoğlu", basHarf: "ÜÇ" },
                yayinTarihi: "2026-12-12",
                yayinTarihiMetin: "12 Aralık 2026",
                goreceliTarih: "Onay bekliyor",
                okumaSuresi: "4 dk okuma",
                goruntulenme: 0,
                durum: "onay_bekliyor",
                revizeMesaji: "",
                yerlesim: { manset: false, mansetOncelik: 99, editorSecimi: false, sonYazilar: true },
                kapakGorsel: {
                    kaynakTipi: "yerel",
                    deger: "img/teknoloji_resim1.jpg",
                    alt: "Açık kaynak yapay zeka ajanları",
                    aciklama: "Ajan tabanlı sistemlerde güvenlik doğrulama mimarisi."
                },
                etiketler: ["YapayZeka", "AçıkKaynak", "Araştırma"],
                icerikBloklari: [
                    {
                        tip: "paragraf",
                        metin: "Otonom ajanların yetki sınırlarını doğrulayan test paketi yayına hazırlanıyor."
                    }
                ],
                yorumlar: []
            }
        ],
        bildirimler: [
            {
                id: "bildirim-yedek-1",
                kullaniciId: "kullanici-uye-1",
                tur: "okunmamis_haber",
                tip: "yeni_haber",
                baslik: "Kuantum Destekli Yapay Zeka Modelleri Bilimsel Keşifleri Hızlandırıyor",
                ozet: "Yeni haber yayınlandı — okumak için tıklayın.",
                mesaj: "Yeni haber yayınlandı — okumak için tıklayın.",
                kategoriAdi: "Yapay Zeka",
                haberId: "haber-001",
                haberSlug: "kuantum-destekli-yapay-zeka-modelleri",
                gorsel: "img/teknoloji_resim1.jpg",
                yazar: { ad: "Buğra Demir Cihangir", basHarf: "BDC" },
                hedefUrl: "pages/haber-detay.html?id=haber-001",
                tarih: "2026-12-12",
                tarihMetin: "12 Aralık 2026",
                goreceliTarih: "1 saat önce",
                olusturmaZamani: "2026-12-12T06:00:00.000Z",
                _olusturmaMs: 1797055200000,
                okundu: false
            },
            {
                id: "bildirim-yedek-2",
                kullaniciId: "kullanici-uye-1",
                tur: "yazar_atama",
                tip: "yazar_atandi",
                baslik: "Yazar olarak atandınız",
                ozet: "Yönetici tarafından Tekno Bilim Dünyası yazarı olarak atandınız.",
                mesaj: "Yönetici tarafından Tekno Bilim Dünyası yazarı olarak atandınız.",
                kategoriAdi: "Yazarlık",
                haberId: null,
                haberSlug: "",
                gorsel: null,
                yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                hedefUrl: "pages/profil.html",
                tarih: "2026-12-11",
                tarihMetin: "11 Aralık 2026",
                goreceliTarih: "1 gün önce",
                olusturmaZamani: "2026-12-11T11:30:00.000Z",
                _olusturmaMs: 1796988600000,
                okundu: false
            }
        ],
        etiketler: [
            { id: "yapayzeka", ad: "YapayZeka" },
            { id: "kuantum", ad: "Kuantum" },
            { id: "uzay", ad: "Uzay" },
            { id: "donanim", ad: "Donanım" }
        ]
    };

    const VARSAYILAN_GORSEL = "img/teknoloji_resim1.jpg";

    // Yardımcı metin fonksiyonları
    function turkceKucult(metin) {
        return String(metin || "").toLocaleLowerCase("tr-TR");
    }

    function slugOlustur(metin) {
        const donusum = {
            "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u",
            "Ç": "c", "Ğ": "g", "İ": "i", "I": "i", "Ö": "o", "Ş": "s", "Ü": "u"
        };
        return String(metin || "")
            .replace(/[çğıöşüÇĞİIÖŞÜ]/g, (karakter) => donusum[karakter] || karakter)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || ("icerik-" + Date.now());
    }

    function basHarfUret(adSoyad) {
        const parcalar = String(adSoyad || "Kullanıcı").trim().split(/\s+/).filter(Boolean);
        if (parcalar.length === 0) return "TB";
        if (parcalar.length === 1) return parcalar[0].substring(0, 2).toLocaleUpperCase("tr-TR");
        return (parcalar[0][0] + parcalar[parcalar.length - 1][0]).toLocaleUpperCase("tr-TR");
    }

    function bugununTarihiMetin(tarihObjesi) {
        const aylar = [
            "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
            "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
        ];
        const t = tarihObjesi || new Date();
        return `${t.getDate()} ${aylar[t.getMonth()]} ${t.getFullYear()}`;
    }

    function isoTarih(tarihObjesi) {
        const t = tarihObjesi || new Date();
        const y = t.getFullYear();
        const a = String(t.getMonth() + 1).padStart(2, "0");
        const g = String(t.getDate()).padStart(2, "0");
        return `${y}-${a}-${g}`;
    }

    function derinKopyala(veri) {
        return JSON.parse(JSON.stringify(veri));
    }

    // JSON dosyasındaki içerik değişikliklerini sürüm artırılmasa bile algılamak için deterministik imza üretir
    function metinImzasi(metin) {
        let hash = 5381;
        const str = String(metin || "");
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
        }
        return (hash >>> 0).toString(16);
    }

    // VeriYoneticisi tekil sınıfı
    class VeriYoneticisiSinifi {
        constructor() {
            this._hazirlikPromise = null;
            this.hazirMi = false;
            this.yedekModda = false;
        }

        // localStorage'dan JSON okuma ve yazma yardımcıları
        _oku(anahtar, varsayilanDeger) {
            try {
                const ham = localStorage.getItem(anahtar);
                if (!ham) return derinKopyala(varsayilanDeger);
                return JSON.parse(ham);
            } catch (hata) {
                console.warn("localStorage okuma hatası:", anahtar, hata);
                return derinKopyala(varsayilanDeger);
            }
        }

        _yaz(anahtar, veri) {
            try {
                localStorage.setItem(anahtar, JSON.stringify(veri));
                return true;
            } catch (hata) {
                console.error("localStorage yazma hatası (kapasite dolmuş olabilir):", anahtar, hata);
                return false;
            }
        }

        _surumAnahtari(anahtar) {
            return `tbd_surum_${anahtar}`;
        }

        _imzaAnahtari(anahtar) {
            return `tbd_imza_${anahtar}`;
        }

        _seedIdAnahtari(anahtar) {
            return `tbd_seed_idleri_${anahtar}`;
        }

        _yedekListeyiAl(paketAnahtari, minimalListe) {
            const paket = global.TBD_VARSAYILAN_VERILER && global.TBD_VARSAYILAN_VERILER[paketAnahtari];
            if (paket && Array.isArray(paket.veriler)) {
                return paket.veriler;
            }
            return minimalListe;
        }

        // Gelen seed verisini sürüm/imza kontrolüyle localStorage'a uygular; çalışma zamanı kayıtlarını korur
        _seedVerisiniUygula(anahtar, gelenSurum, gelenVeriler, gelenImza) {
            const mevcutHam = localStorage.getItem(anahtar);
            const mevcutSurum = Number(localStorage.getItem(this._surumAnahtari(anahtar)) || 0);
            const mevcutImza = localStorage.getItem(this._imzaAnahtari(anahtar)) || "";

            if (!mevcutHam || gelenSurum > mevcutSurum || gelenImza !== mevcutImza) {
                const mevcutListe = mevcutHam ? this._oku(anahtar, []) : [];
                const eskiSeedIdleri = this._oku(this._seedIdAnahtari(anahtar), []);
                const eskiSeedSet = new Set(Array.isArray(eskiSeedIdleri) ? eskiSeedIdleri : []);
                const yeniSeedIdleri = gelenVeriler.map((o) => o && o.id).filter(Boolean);
                const yeniSeedSet = new Set(yeniSeedIdleri);

                // Tarayıcı üzerinden sonradan eklenen kayıtları (ör. yeni kayıt olan kullanıcılar veya admin eklemeleri) koru
                const calismaZamaniKayitlari = Array.isArray(mevcutListe)
                    ? mevcutListe
                        .filter((oge) =>
                            oge && oge.id && !yeniSeedSet.has(oge.id) &&
                            (eskiSeedSet.size === 0 || !eskiSeedSet.has(oge.id))
                        )
                        .map((oge) => {
                            if (anahtar !== DEPO_ANAHTARLARI.kullanicilar) return oge;
                            return {
                                ...oge,
                                yazarMi: typeof oge.yazarMi === "boolean" ? oge.yazarMi : false,
                                engelliMi: Boolean(oge.engelliMi)
                            };
                        })
                    : [];

                const birlesikListe = [...gelenVeriler, ...calismaZamaniKayitlari];
                this._yaz(anahtar, birlesikListe);
                localStorage.setItem(this._surumAnahtari(anahtar), String(gelenSurum));
                localStorage.setItem(this._imzaAnahtari(anahtar), gelenImza);
                this._yaz(this._seedIdAnahtari(anahtar), yeniSeedIdleri);

                // Kullanıcı listesi güncellendiyse açık oturumdaki kullanıcı bilgisini de senkronize et
                if (anahtar === DEPO_ANAHTARLARI.kullanicilar) {
                    const aktif = this.aktifKullaniciyiGetir();
                    if (aktif && aktif.id) {
                        const guncelAktif = birlesikListe.find((k) => k && k.id === aktif.id);
                        if (guncelAktif && guncelAktif.engelliMi !== true) {
                            this._yaz(DEPO_ANAHTARLARI.aktifKullanici, this._guvenliKullaniciOzeti(guncelAktif));
                        } else {
                            localStorage.removeItem(DEPO_ANAHTARLARI.aktifKullanici);
                        }
                    }
                }
            }
        }

        // Tek kaynaklı başlangıç veri paketini (js/varsayilan-veriler.js) sürüm/imza kontrolüyle localStorage'a senkronize eder
        _seedYukle(anahtar, yedekListe, paketAnahtari) {
            const tamPaket = global.TBD_VARSAYILAN_VERILER && global.TBD_VARSAYILAN_VERILER[paketAnahtari];
            if (tamPaket && Array.isArray(tamPaket.veriler)) {
                const paketSurum = Number(tamPaket.surum || 1);
                const paketImza = metinImzasi(JSON.stringify(tamPaket));
                this._seedVerisiniUygula(anahtar, paketSurum, tamPaket.veriler, paketImza);
                return;
            }

            // En son çare: js/varsayilan-veriler.js bulunamazsa acil durum minimal yedek veriyi kullan
            this.yedekModda = true;
            if (!localStorage.getItem(anahtar)) {
                this._yaz(anahtar, yedekListe);
                localStorage.setItem(this._surumAnahtari(anahtar), "1");
            }
        }

        // Tüm başlangıç veri tablolarını (TBD_VARSAYILAN_VERILER) bir kez kontrol edip localStorage ile senkronize eder
        hazirla() {
            if (this._hazirlikPromise) {
                return this._hazirlikPromise;
            }

            this._seedYukle(DEPO_ANAHTARLARI.kategoriler, YEDEK_VERILER.kategoriler, "kategoriler");
            this._seedYukle(DEPO_ANAHTARLARI.kullanicilar, YEDEK_VERILER.kullanicilar, "kullanicilar");
            this._seedYukle(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler, "haberler");
            this._seedYukle(DEPO_ANAHTARLARI.bildirimler, YEDEK_VERILER.bildirimler, "bildirimler");
            this._seedYukle(DEPO_ANAHTARLARI.etiketler, YEDEK_VERILER.etiketler, "etiketler");

            // Açık oturumdaki kullanıcı engellenmişse oturumu sonlandır
            const aktif = this.aktifKullaniciyiGetir();
            if (aktif && aktif.id) {
                const guncel = this.kullanicilariGetir().find((k) => k && k.id === aktif.id);
                if (!guncel || guncel.engelliMi === true) {
                    localStorage.removeItem(DEPO_ANAHTARLARI.aktifKullanici);
                }
            }

            // İletişim ve bülten dizileri yoksa boş dizi olarak başlat
            if (!localStorage.getItem(DEPO_ANAHTARLARI.iletisimMesajlari)) {
                this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, []);
            }
            if (!localStorage.getItem(DEPO_ANAHTARLARI.bultenAboneleri)) {
                this._yaz(DEPO_ANAHTARLARI.bultenAboneleri, []);
            }

            this.hazirMi = true;
            this._hazirlikPromise = Promise.resolve(true);
            return this._hazirlikPromise;
        }

        // ==================== GÖRSEL YARDIMCILARI ====================

        // Görsel nesnesini ({ kaynakTipi, deger }) veya düz string'i geçerli src adresine çevirir
        gorselUrlCoz(gorsel) {
            if (!gorsel) return VARSAYILAN_GORSEL;
            if (typeof gorsel === "string") {
                return gorsel.trim() || VARSAYILAN_GORSEL;
            }
            const deger = String(gorsel.deger || "").trim();
            if (!deger) return VARSAYILAN_GORSEL;
            return deger;
        }

        // Admin panelinde bilgisayardan seçilen görseli localStorage boyut limitine uygun Base64 Data URL'e dönüştürür
        dosyayiGorselVerisineCevir(dosya, maxGenislik = 1200, kalite = 0.82) {
            return new Promise((resolve, reject) => {
                if (!dosya || !dosya.type || !dosya.type.startsWith("image/")) {
                    reject(new Error("Lütfen geçerli bir görsel dosyası seçin (JPG, PNG, WebP)."));
                    return;
                }

                const okuyucu = new FileReader();
                okuyucu.onerror = () => reject(new Error("Dosya okunamadı."));
                okuyucu.onload = () => {
                    const kaynakDataUrl = okuyucu.result;
                    const resim = new Image();

                    resim.onerror = () => {
                        // SVG veya canvas'a çizilemeyen görselde ham Data URL döndür
                        resolve({
                            kaynakTipi: "yukleme",
                            deger: kaynakDataUrl,
                            dosyaAdi: dosya.name
                        });
                    };

                    resim.onload = () => {
                        let genislik = resim.width;
                        let yukseklik = resim.height;

                        if (genislik > maxGenislik) {
                            yukseklik = Math.round((yukseklik * maxGenislik) / genislik);
                            genislik = maxGenislik;
                        }

                        const tuval = document.createElement("canvas");
                        tuval.width = genislik;
                        tuval.height = yukseklik;
                        const baglam = tuval.getContext("2d");
                        baglam.drawImage(resim, 0, 0, genislik, yukseklik);

                        const ciktiTuru = dosya.type === "image/png" ? "image/png" : "image/jpeg";
                        const sikistirilmisUrl = tuval.toDataURL(ciktiTuru, kalite);

                        resolve({
                            kaynakTipi: "yukleme",
                            deger: sikistirilmisUrl,
                            dosyaAdi: dosya.name
                        });
                    };

                    resim.src = kaynakDataUrl;
                };

                okuyucu.readAsDataURL(dosya);
            });
        }

        // ==================== KATEGORİ İŞLEMLERİ ====================

        kategorileriGetir() {
            const liste = this._oku(DEPO_ANAHTARLARI.kategoriler, this._yedekListeyiAl("kategoriler", YEDEK_VERILER.kategoriler));
            return liste.sort((a, b) => Number(a.sira || 99) - Number(b.sira || 99));
        }

        // Admin tarafından öne çıkarılmış (navbar ve footer'da gösterilen) kategorileri sırasıyla döndürür
        oneCikanKategorileriGetir() {
            const tumu = this.kategorileriGetir();
            const secililer = tumu.filter((k) =>
                k.oneCikan === true || (k.oneCikan === undefined && k.navbarGoster === true)
            );
            return secililer.length > 0 ? secililer : tumu.slice(0, 4);
        }

        kategoriGetir(idVeyaSlug) {
            const hedef = String(idVeyaSlug || "").trim();
            return this.kategorileriGetir().find((k) => k.id === hedef || k.slug === hedef) || null;
        }

        kategoriEkle(veri) {
            const liste = this.kategorileriGetir();
            const ad = String(veri.ad || "").trim();
            if (!ad) {
                return { basarili: false, mesaj: "Kategori adı boş olamaz." };
            }
            const slug = slugOlustur(veri.slug || ad);
            if (liste.some((k) => k.id === slug || k.slug === slug)) {
                return { basarili: false, mesaj: "Bu isimde bir kategori zaten mevcut." };
            }
            const oneCikanMi = Boolean(
                veri.oneCikan !== undefined ? veri.oneCikan : veri.navbarGoster
            );
            const yeniKategori = {
                id: slug,
                slug: slug,
                ad: ad,
                aciklama: String(veri.aciklama || "").trim(),
                ikon: String(veri.ikon || "bi-tag").trim(),
                oneCikan: oneCikanMi,
                navbarGoster: oneCikanMi,
                sira: Number(veri.sira || liste.length + 1)
            };
            liste.push(yeniKategori);
            this._yaz(DEPO_ANAHTARLARI.kategoriler, liste);
            global.dispatchEvent(new CustomEvent("tbd:kategorilerDegisti"));
            return { basarili: true, veri: yeniKategori };
        }

        kategoriGuncelle(id, guncelVeri) {
            const liste = this.kategorileriGetir();
            const indeks = liste.findIndex((k) => k.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Kategori bulunamadı." };
            }
            const oncekiAd = liste[indeks].ad;
            const birlesik = { ...liste[indeks], ...guncelVeri, id: liste[indeks].id };
            if (guncelVeri.oneCikan !== undefined) {
                birlesik.oneCikan = Boolean(guncelVeri.oneCikan);
                birlesik.navbarGoster = birlesik.oneCikan;
            } else if (guncelVeri.navbarGoster !== undefined) {
                birlesik.navbarGoster = Boolean(guncelVeri.navbarGoster);
                birlesik.oneCikan = birlesik.navbarGoster;
            }
            liste[indeks] = birlesik;
            this._yaz(DEPO_ANAHTARLARI.kategoriler, liste);

            // Kategori adı değiştiyse bağlı haberlerin kategoriAdi ve kategoriAdlari alanlarını da senkronize et
            if (birlesik.ad && birlesik.ad !== oncekiAd) {
                const haberler = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
                let haberDegisti = false;
                const guncelHaberler = haberler.map((h) => {
                    if (!h) return h;
                    let degisti = false;
                    const guncel = { ...h };
                    if (h.kategoriId === id && h.kategoriAdi !== birlesik.ad) {
                        guncel.kategoriAdi = birlesik.ad;
                        degisti = true;
                    }
                    if (Array.isArray(h.kategoriIdler) && h.kategoriIdler.includes(id)) {
                        const mevcutAdlar = Array.isArray(h.kategoriAdlari) ? h.kategoriAdlari : [];
                        guncel.kategoriAdlari = h.kategoriIdler.map((kid, idx) =>
                            kid === id ? birlesik.ad : (mevcutAdlar[idx] || (this.kategoriGetir(kid)?.ad || ""))
                        );
                        if (h.kategoriId === id || h.kategoriIdler[0] === id) {
                            guncel.kategoriAdi = birlesik.ad;
                        }
                        degisti = true;
                    }
                    if (degisti) haberDegisti = true;
                    return degisti ? guncel : h;
                });
                if (haberDegisti) {
                    this._yaz(DEPO_ANAHTARLARI.haberler, guncelHaberler);
                    global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", { detail: { islem: "kategoriGuncelle", kategoriId: id } }));
                }
            }

            global.dispatchEvent(new CustomEvent("tbd:kategorilerDegisti"));
            return { basarili: true, veri: liste[indeks] };
        }

        // Admin panelinden bir kategorinin öne çıkan (navbar/footer) durumunu tek çağrıda değiştirir
        kategoriOneCikanDegistir(id, oneCikanMi) {
            return this.kategoriGuncelle(id, {
                oneCikan: Boolean(oneCikanMi),
                navbarGoster: Boolean(oneCikanMi)
            });
        }

        kategoriSil(id) {
            const liste = this.kategorileriGetir();
            const yeniListe = liste.filter((k) => k.id !== id);
            if (yeniListe.length === liste.length) {
                return { basarili: false, mesaj: "Silinecek kategori bulunamadı." };
            }
            this._yaz(DEPO_ANAHTARLARI.kategoriler, yeniListe);
            global.dispatchEvent(new CustomEvent("tbd:kategorilerDegisti"));
            return { basarili: true };
        }

        // ==================== HABER VE ESNEK BLOK İŞLEMLERİ ====================

        // Çoklu kategori dizisini (kategoriIdler/kategoriAdlari) tek kategori alanlarıyla geriye uyumlu biçimde eşitler
        _kategorileriNormalizeEt(veri, varsayilanKat = null) {
            const gelenIdler = (veri && Array.isArray(veri.kategoriIdler))
                ? veri.kategoriIdler.map((id) => String(id || "").trim()).filter(Boolean)
                : [];
            const hamTekId = veri && veri.kategoriId ? String(veri.kategoriId).trim() : "";
            const hamIdler = gelenIdler.length > 0
                ? gelenIdler
                : (hamTekId ? [hamTekId] : (varsayilanKat && varsayilanKat.id ? [varsayilanKat.id] : []));

            // Tekrarlayan kategori kimliklerini eler ve her ID için güncel kategori adını çözer
            const gorulen = new Set();
            const kategoriIdler = [];
            const kategoriAdlari = [];
            const gelenAdlar = (veri && Array.isArray(veri.kategoriAdlari)) ? veri.kategoriAdlari : [];

            hamIdler.forEach((kid, idx) => {
                if (!kid || gorulen.has(kid)) return;
                gorulen.add(kid);
                const katKayit = this.kategoriGetir(kid);
                const ad = (katKayit && katKayit.ad) ||
                    (gelenAdlar[idx] ? String(gelenAdlar[idx]).trim() : "") ||
                    (idx === 0 && veri && veri.kategoriAdi ? String(veri.kategoriAdi).trim() : "") ||
                    (varsayilanKat && varsayilanKat.id === kid && varsayilanKat.ad ? varsayilanKat.ad : "") ||
                    "Genel";
                kategoriIdler.push(kid);
                kategoriAdlari.push(ad);
            });

            if (kategoriIdler.length === 0) {
                const ilkKat = varsayilanKat || this.kategorileriGetir()[0];
                const kid = (ilkKat && ilkKat.id) || "yapay-zeka";
                const kad = (ilkKat && ilkKat.ad) || "Yapay Zeka";
                return { kategoriId: kid, kategoriAdi: kad, kategoriIdler: [kid], kategoriAdlari: [kad] };
            }

            return {
                kategoriId: kategoriIdler[0],
                kategoriAdi: kategoriAdlari[0],
                kategoriIdler,
                kategoriAdlari
            };
        }

        // Tüm haberleri tarih sırasıyla getirir; sadeceYayinda=true iken yalnızca yayındaki haberler döner
        tumHaberleriGetir(sadeceYayinda = true) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            // Normal sayfalarda yalnızca durumu "yayinda" ve görünür olan haberleri göster
            const suzulmus = sadeceYayinda
                ? liste.filter((h) => (h.durum || "yayinda") === "yayinda" && h.gorunurMu !== false)
                : liste;
            return suzulmus.sort((a, b) => String(b.yayinTarihi || "").localeCompare(String(a.yayinTarihi || "")));
        }

        // ID veya slug değerine göre tek bir haberi (önizleme ve detay sayfası için tüm durumlar dahil) bulur
        haberGetir(idVeyaSlug) {
            const hedef = String(idVeyaSlug || "").trim();
            if (!hedef) return null;
            const liste = this.tumHaberleriGetir(false);
            return liste.find((h) => h.id === hedef || h.slug === hedef) || null;
        }

        // Yayında olmayan haberlere yalnızca kendi yazarı ve engelli olmayan adminler erişebilir
        haberErisimYetkisiVarMi(haber) {
            if (!haber) return false;
            const yayindaMi = (haber.durum || "yayinda") === "yayinda" && haber.gorunurMu !== false;
            if (yayindaMi) return true;

            const aktif = this.aktifKullaniciyiGetir();
            if (!aktif || !aktif.id) return false;

            const kayit = this.kullanicilariGetir().find((k) => k.id === aktif.id);
            if (!kayit || kayit.engelliMi === true) return false;

            return kayit.rol === "admin" || Boolean(haber.yazar && haber.yazar.id === kayit.id);
        }

        _icerikBlokMetniniTopla(bloklar) {
            if (!Array.isArray(bloklar)) return "";
            const parcalar = [];
            bloklar.forEach((b) => {
                if (!b || typeof b !== "object") return;
                if (b.metin) parcalar.push(b.metin);
                if (b.baslik) parcalar.push(b.baslik);
                if (b.kaynak) parcalar.push(b.kaynak);
                if (b.icerik) parcalar.push(b.icerik);
                if (b.etiket) parcalar.push(b.etiket);
                if (b.gorsel && typeof b.gorsel === "object") {
                    if (b.gorsel.alt) parcalar.push(b.gorsel.alt);
                    if (b.gorsel.aciklama) parcalar.push(b.gorsel.aciklama);
                }
                if (Array.isArray(b.basliklar)) parcalar.push(...b.basliklar);
                if (Array.isArray(b.satirlar)) {
                    b.satirlar.forEach((s) => {
                        if (Array.isArray(s)) parcalar.push(...s);
                    });
                }
                if (Array.isArray(b.ogeler)) {
                    b.ogeler.forEach((o) => {
                        if (typeof o === "string") {
                            parcalar.push(o);
                        } else if (o && typeof o === "object") {
                            if (o.metin) parcalar.push(o.metin);
                            if (o.alt) parcalar.push(o.alt);
                            if (o.aciklama) parcalar.push(o.aciklama);
                            if (Array.isArray(o.altBloklar) && o.altBloklar.length > 0) {
                                parcalar.push(this._icerikBlokMetniniTopla(o.altBloklar));
                            }
                        }
                    });
                }
                if (Array.isArray(b.altBloklar) && b.altBloklar.length > 0) {
                    parcalar.push(this._icerikBlokMetniniTopla(b.altBloklar));
                }
            });
            return parcalar.filter(Boolean).join(" ");
        }

        // Haberleri çoklu kategori (kategoriIdler/kategoriAdlari), etiket ve arama metnine göre filtreler
        haberleriFiltrele(filtre = {}) {
            const { kategoriId = "tumu", arama = "", etiket = "", sadeceYayinda = true } = filtre;
            let liste = this.tumHaberleriGetir(sadeceYayinda);

            // Çoklu kategori atanmış haberlerin seçilen herhangi bir kategori filtresinde görünmesini sağlar
            if (kategoriId && kategoriId !== "tumu") {
                const arananKat = turkceKucult(kategoriId);
                liste = liste.filter((h) =>
                    turkceKucult(h.kategoriId) === arananKat ||
                    turkceKucult(h.kategoriAdi) === arananKat ||
                    (Array.isArray(h.kategoriIdler) && h.kategoriIdler.some((kid) => turkceKucult(kid) === arananKat)) ||
                    (Array.isArray(h.kategoriAdlari) && h.kategoriAdlari.some((kad) => turkceKucult(kad) === arananKat))
                );
            }

            if (etiket) {
                const arananEtiket = turkceKucult(etiket.replace(/^#/, ""));
                liste = liste.filter((h) =>
                    Array.isArray(h.etiketler) &&
                    h.etiketler.some((e) => turkceKucult(e).includes(arananEtiket))
                );
            }

            const sorgu = turkceKucult(arama).trim();
            if (sorgu) {
                liste = liste.filter((h) => {
                    const blokMetinleri = this._icerikBlokMetniniTopla(h.icerikBloklari);
                    const aranacakMetin = turkceKucult([
                        h.baslik,
                        h.ozet,
                        h.kategoriAdi,
                        Array.isArray(h.kategoriAdlari) ? h.kategoriAdlari.join(" ") : "",
                        h.yazar && h.yazar.ad,
                        Array.isArray(h.etiketler) ? h.etiketler.join(" ") : "",
                        blokMetinleri
                    ].join(" "));
                    return aranacakMetin.includes(sorgu);
                });
            }

            return liste;
        }

        // Admin panelinde yeni içerik bloğu eklerken kullanılacak hazır blok şablonları
        blokSablonuOlustur(tip) {
            switch (tip) {
                case "alt_baslik":
                    return { tip: "alt_baslik", metin: "Yeni Alt Başlık" };
                case "gorsel":
                    return {
                        tip: "gorsel",
                        gorsel: { kaynakTipi: "url", deger: "", alt: "", aciklama: "" },
                        hizalama: "tam"
                    };
                case "alinti":
                    return { tip: "alinti", metin: "", kaynak: "" };
                case "liste":
                    return { tip: "liste", listeTipi: "madde", ogeler: [""] };
                case "bilgi_kutusu":
                    return { tip: "bilgi_kutusu", stil: "info", baslik: "Bilgi Notu", metin: "" };
                case "kod":
                    return { tip: "kod", baslik: "Kod Örneği", icerik: "" };
                case "galeri":
                    return {
                        tip: "galeri",
                        ogeler: [
                            { kaynakTipi: "url", deger: "", alt: "", aciklama: "" },
                            { kaynakTipi: "url", deger: "", alt: "", aciklama: "" }
                        ]
                    };
                case "paragraf":
                default:
                    return { tip: "paragraf", metin: "" };
            }
        }

        // Yeni haber kaydını tekli/çoklu kategori ve düzenleme onayı alanlarıyla depolar ve olay tetikler
        haberEkle(haberVerisi) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const baslik = String(haberVerisi.baslik || "").trim();
            if (!baslik) {
                return { basarili: false, mesaj: "Haber başlığı boş olamaz." };
            }

            const ilkKat = this.kategoriGetir(
                haberVerisi.kategoriId || (Array.isArray(haberVerisi.kategoriIdler) && haberVerisi.kategoriIdler[0])
            ) || this.kategorileriGetir()[0];
            const normKat = this._kategorileriNormalizeEt(haberVerisi, ilkKat);
            const aktif = this.aktifKullaniciyiGetir();
            const simdi = new Date();
            const yeniId = haberVerisi.id || ("haber-" + Date.now());
            const temelSlug = slugOlustur(haberVerisi.slug || baslik);
            const slug = liste.some((h) => h.slug === temelSlug) ? `${temelSlug}-${Date.now().toString().slice(-4)}` : temelSlug;

            let secilenYazar = haberVerisi.yazar;
            if (!secilenYazar && haberVerisi.yazarId) {
                const hedefYazar = this.kullanicilariGetir().find((k) => k.id === haberVerisi.yazarId);
                if (!hedefYazar) {
                    return { basarili: false, mesaj: "Seçilen yazar bulunamadı." };
                }
                if (hedefYazar.yazarMi !== true) {
                    return { basarili: false, mesaj: "Seçilen kullanıcı yazar yetkisine sahip değil." };
                }
                secilenYazar = {
                    id: hedefYazar.id,
                    ad: hedefYazar.adSoyad,
                    basHarf: hedefYazar.basHarf || basHarfUret(hedefYazar.adSoyad)
                };
            }
            if (!secilenYazar) {
                secilenYazar = {
                    id: aktif ? aktif.id : "kullanici-admin",
                    ad: aktif ? aktif.adSoyad : "Tekno Bilim",
                    basHarf: aktif ? aktif.basHarf : "TB"
                };
            }

            const yeniHaber = {
                id: yeniId,
                slug: slug,
                baslik: baslik,
                ozet: String(haberVerisi.ozet || "").trim(),
                kategoriId: normKat.kategoriId,
                kategoriAdi: normKat.kategoriAdi,
                kategoriIdler: normKat.kategoriIdler,
                kategoriAdlari: normKat.kategoriAdlari,
                yazar: secilenYazar,
                yayinTarihi: haberVerisi.yayinTarihi || isoTarih(simdi),
                yayinTarihiMetin: haberVerisi.yayinTarihiMetin || bugununTarihiMetin(simdi),
                goreceliTarih: haberVerisi.goreceliTarih || "Az önce",
                okumaSuresi: haberVerisi.okumaSuresi || "3 dk okuma",
                goruntulenme: Number(haberVerisi.goruntulenme || 1),
                durum: haberVerisi.durum || "yayinda",
                duzenlemeOnayBekliyor: Boolean(haberVerisi.duzenlemeOnayBekliyor),
                bekleyenDuzenleme: haberVerisi.bekleyenDuzenleme || null,
                revizeMesaji: String(haberVerisi.revizeMesaji || "").trim(),
                yerlesim: {
                    manset: Boolean(haberVerisi.yerlesim && haberVerisi.yerlesim.manset),
                    mansetOncelik: Number((haberVerisi.yerlesim && haberVerisi.yerlesim.mansetOncelik) || 99),
                    editorSecimi: Boolean(haberVerisi.yerlesim && haberVerisi.yerlesim.editorSecimi),
                    sonYazilar: haberVerisi.yerlesim && haberVerisi.yerlesim.sonYazilar !== undefined
                        ? Boolean(haberVerisi.yerlesim.sonYazilar)
                        : true
                },
                kapakGorsel: haberVerisi.kapakGorsel || {
                    kaynakTipi: "yerel",
                    deger: VARSAYILAN_GORSEL,
                    alt: baslik,
                    aciklama: ""
                },
                etiketler: Array.isArray(haberVerisi.etiketler) ? haberVerisi.etiketler : [],
                icerikBloklari: Array.isArray(haberVerisi.icerikBloklari) && haberVerisi.icerikBloklari.length > 0
                    ? haberVerisi.icerikBloklari
                    : [{ tip: "paragraf", metin: String(haberVerisi.ozet || "") }],
                yorumlar: Array.isArray(haberVerisi.yorumlar) ? haberVerisi.yorumlar : []
            };

            liste.unshift(yeniHaber);
            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Tarayıcı depolama alanı dolu olduğu için haber kaydedilemedi." };
            }
            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id: yeniHaber.id, islem: "ekle" }
            }));
            return { basarili: true, veri: yeniHaber };
        }

        // Mevcut haber kaydını güncellerken çoklu kategori ve yerleşim alanlarını tutarlı biçimde birleştirir
        haberGuncelle(id, guncelVeri) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Güncellenecek haber bulunamadı." };
            }

            const mevcut = liste[indeks];
            let katGuncel = {};
            if (Array.isArray(guncelVeri.kategoriIdler) && guncelVeri.kategoriIdler.length > 0) {
                katGuncel = this._kategorileriNormalizeEt(guncelVeri, { id: mevcut.kategoriId, ad: mevcut.kategoriAdi });
            } else if (guncelVeri.kategoriId) {
                const kat = this.kategoriGetir(guncelVeri.kategoriId);
                const kategoriAdi = kat ? kat.ad : (guncelVeri.kategoriAdi || mevcut.kategoriAdi);
                katGuncel = { kategoriId: guncelVeri.kategoriId, kategoriAdi };
                if (!Array.isArray(mevcut.kategoriIdler) || mevcut.kategoriIdler.length <= 1) {
                    katGuncel.kategoriIdler = [guncelVeri.kategoriId];
                    katGuncel.kategoriAdlari = [kategoriAdi];
                }
            } else if (guncelVeri.kategoriAdi) {
                katGuncel = { kategoriAdi: guncelVeri.kategoriAdi };
            }

            liste[indeks] = {
                ...mevcut,
                ...guncelVeri,
                ...katGuncel,
                id: mevcut.id,
                yerlesim: {
                    ...mevcut.yerlesim,
                    ...(guncelVeri.yerlesim || {})
                }
            };

            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle haber güncellenemedi." };
            }
            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id, islem: "guncelle" }
            }));
            return { basarili: true, veri: liste[indeks] };
        }

        // Belirtilen ID'ye sahip haberi kalıcı olarak siler ve değişiklik olayı yayınlar
        haberSil(id) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const yeniListe = liste.filter((h) => h.id !== id);
            if (yeniListe.length === liste.length) {
                return { basarili: false, mesaj: "Silinecek haber bulunamadı." };
            }
            this._yaz(DEPO_ANAHTARLARI.haberler, yeniListe);
            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id, islem: "sil" }
            }));
            return { basarili: true };
        }

        // İlk kez onay bekleyenleri ve yayındayken/gizliyken düzenleme onayı bekleyen haberleri döndürür
        onayBekleyenHaberleriGetir() {
            return this.tumHaberleriGetir(false).filter((h) =>
                h && (h.durum === "onay_bekliyor" || Boolean(h.duzenlemeOnayBekliyor && h.bekleyenDuzenleme))
            );
        }

        // Admin onayı: haberi ya da bekleyen düzenlemeyi "gizli" olarak onaylar; görünürlük açılınca yayına alınır
        haberOnayla(id) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Haber onaylama işlemi yalnızca admin yetkisiyle yapılabilir." };
            }

            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Onaylanacak haber bulunamadı." };
            }

            const mevcut = liste[indeks];
            const simdi = new Date();
            const duzenlemeOnayiMi = Boolean(mevcut.duzenlemeOnayBekliyor && mevcut.bekleyenDuzenleme);

            let guncelHaber;
            let oncekiYayindaMi = false;
            if (duzenlemeOnayiMi) {
                oncekiYayindaMi = (mevcut.durum || "yayinda") === "yayinda" && mevcut.gorunurMu !== false;
                // Yayındaki haberin düzenlemesi onaylandığında yayında kalır; gizli haberdeki düzenleme gizli kalır
                const bekleyen = { ...mevcut.bekleyenDuzenleme };
                delete bekleyen.gonderimTarihi;
                const normKat = this._kategorileriNormalizeEt(bekleyen, { id: mevcut.kategoriId, ad: mevcut.kategoriAdi });

                guncelHaber = {
                    ...mevcut,
                    ...bekleyen,
                    id: mevcut.id,
                    kategoriId: normKat.kategoriId,
                    kategoriAdi: normKat.kategoriAdi,
                    kategoriIdler: normKat.kategoriIdler,
                    kategoriAdlari: normKat.kategoriAdlari,
                    durum: oncekiYayindaMi ? "yayinda" : "gizli",
                    gorunurMu: oncekiYayindaMi,
                    onaylandiMi: true,
                    duzenlemeOnayBekliyor: false,
                    duzenlemeDurumu: null,
                    bekleyenDuzenleme: null,
                    goreceliTarih: "Güncellendi",
                    revizeMesaji: "",
                    onayTarihi: simdi.toISOString(),
                    yerlesim: {
                        ...mevcut.yerlesim,
                        ...(bekleyen.yerlesim || {})
                    }
                };
            } else {
                // İlk onayda haber "gizli" durumda başlar; görünürlük admin tarafından açıldığında yayına geçer
                guncelHaber = {
                    ...mevcut,
                    durum: "gizli",
                    gorunurMu: false,
                    onaylandiMi: true,
                    duzenlemeOnayBekliyor: false,
                    duzenlemeDurumu: null,
                    bekleyenDuzenleme: null,
                    yayinTarihi: mevcut.yayinTarihi || isoTarih(simdi),
                    yayinTarihiMetin: mevcut.yayinTarihiMetin || bugununTarihiMetin(simdi),
                    goreceliTarih: mevcut.goreceliTarih || "Az önce",
                    revizeMesaji: "",
                    onayTarihi: simdi.toISOString()
                };
            }

            liste[indeks] = guncelHaber;
            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return {
                    basarili: false,
                    mesaj: duzenlemeOnayiMi
                        ? "Depolama hatası nedeniyle düzenleme onaylanamadı."
                        : "Depolama hatası nedeniyle haber onaylanamadı."
                };
            }

            // Onaylanan haber yayında kaldıysa veya gizli başlatıldıysa yazara uygun bildirimi gönder
            if (guncelHaber.yazar && guncelHaber.yazar.id) {
                const onayMesaji = duzenlemeOnayiMi
                    ? (oncekiYayindaMi
                        ? "Haber düzenlemeniz admin tarafından onaylandı ve yayındaki sürüm güncellendi."
                        : "Haber düzenlemeniz admin tarafından onaylandı (görünürlük şu an kapalı). Yayına alındığında okuyuculara açılacaktır.")
                    : "Haberiniz admin tarafından onaylandı (görünürlük şu an kapalı). Yayına alındığında okuyuculara açılacaktır.";
                this.bildirimOlustur({
                    kullaniciId: guncelHaber.yazar.id,
                    tur: oncekiYayindaMi ? "haber_yayinlandi" : "haber_onaylandi",
                    tip: oncekiYayindaMi ? "haber_yayinlandi" : "haber_onaylandi",
                    baslik: oncekiYayindaMi ? `"${guncelHaber.baslik}" düzenlemesi yayınlandı` : `"${guncelHaber.baslik}" onaylandı`,
                    mesaj: onayMesaji,
                    ozet: onayMesaji,
                    kategoriAdi: guncelHaber.kategoriAdi || "Haber",
                    haberId: guncelHaber.id,
                    haberSlug: guncelHaber.slug || "",
                    gorsel: this.gorselUrlCoz(guncelHaber.kapakGorsel),
                    yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                    hedefUrl: `pages/haber-detay.html?id=${encodeURIComponent(guncelHaber.id)}`
                });
            }

            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id, islem: duzenlemeOnayiMi ? "duzenlemeOnayla" : "onayla" }
            }));

            return duzenlemeOnayiMi
                ? {
                    basarili: true,
                    duzenlemeOnayiMi: true,
                    yayindaKaldiMi: oncekiYayindaMi,
                    veri: guncelHaber,
                    mesaj: oncekiYayindaMi
                        ? "Haber düzenlemesi onaylandı ve yayındaki sürüm güncellendi."
                        : "Haber düzenlemesi onaylandı ve gizli olarak kaydedildi."
                }
                : {
                    basarili: true,
                    veri: guncelHaber,
                    mesaj: "Haber onaylandı ve gizli olarak kaydedildi. Görünürlüğü açıldığında yayına alınacaktır."
                };
        }

        // Onaylı haberin görünürlüğünü açar ("yayinda") veya kapatır ("gizli"); yazara durum bildirimi, ilk açılışta okuyuculara yeni haber bildirimi üretir
        haberGorunurlukDegistir(id, gorunurMu) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Haber görünürlüğü yalnızca admin yetkisiyle değiştirilebilir." };
            }

            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Görünürlüğü güncellenecek haber bulunamadı." };
            }

            const mevcut = liste[indeks];
            const simdi = new Date();
            const oncekiDurum = mevcut.durum || "yayinda";
            const acik = Boolean(gorunurMu);
            const ilkYayinMi = acik && !mevcut.bildirimGonderildiMi;

            const guncelKayit = {
                ...mevcut,
                durum: acik ? "yayinda" : "gizli",
                gorunurMu: acik,
                onaylandiMi: true,
                revizeMesaji: acik ? "" : (mevcut.revizeMesaji || ""),
                bildirimGonderildiMi: acik ? true : Boolean(mevcut.bildirimGonderildiMi),
                yayinTarihi: mevcut.yayinTarihi || isoTarih(simdi),
                yayinTarihiMetin: mevcut.yayinTarihiMetin || bugununTarihiMetin(simdi),
                goreceliTarih: ilkYayinMi ? "Az önce" : (mevcut.goreceliTarih || "Az önce")
            };
            if (!mevcut.bekleyenDuzenleme) {
                guncelKayit.duzenlemeOnayBekliyor = false;
                guncelKayit.duzenlemeDurumu = null;
            }
            liste[indeks] = guncelKayit;

            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle haber görünürlüğü güncellenemedi." };
            }

            const guncel = liste[indeks];
            if (acik && oncekiDurum !== "yayinda" && guncel.yazar && guncel.yazar.id) {
                this.bildirimOlustur({
                    kullaniciId: guncel.yazar.id,
                    tur: "haber_yayinlandi",
                    tip: "haber_yayinlandi",
                    baslik: `"${guncel.baslik}" yayına alındı!`,
                    mesaj: "Haberinizin görünürlüğü açıldı ve artık tüm okuyucular tarafından görüntülenebiliyor.",
                    ozet: "Haberinizin görünürlüğü açıldı ve artık tüm okuyucular tarafından görüntülenebiliyor.",
                    kategoriAdi: guncel.kategoriAdi || "Yayında",
                    haberId: guncel.id,
                    haberSlug: guncel.slug || "",
                    gorsel: this.gorselUrlCoz(guncel.kapakGorsel),
                    yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                    hedefUrl: `pages/haber-detay.html?id=${encodeURIComponent(guncel.id)}`
                });
            } else if (!acik && oncekiDurum === "yayinda" && guncel.yazar && guncel.yazar.id) {
                this.bildirimOlustur({
                    kullaniciId: guncel.yazar.id,
                    tur: "haber_gizlendi",
                    tip: "haber_gizlendi",
                    baslik: `"${guncel.baslik}" görünürlüğü kapatıldı`,
                    ozet: "Haberiniz yönetici tarafından geçici olarak gizlendi. Gerekirse yazar panelinden düzenleyebilirsiniz.",
                    mesaj: "Haberiniz yönetici tarafından geçici olarak gizlendi. Gerekirse yazar panelinden düzenleyebilirsiniz.",
                    kategoriAdi: guncel.kategoriAdi || "Haber",
                    haberId: guncel.id,
                    haberSlug: guncel.slug || "",
                    gorsel: this.gorselUrlCoz(guncel.kapakGorsel),
                    yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                    hedefUrl: `pages/yazar-panel.html?duzenle=${encodeURIComponent(guncel.id)}`
                });
            }

            // İlk kez görünür yapıldığında engelli olmayan diğer okuyuculara yeni haber bildirimi gönder
            if (ilkYayinMi) {
                this.yeniHaberBildirimiOlustur(guncel);
            }

            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id, islem: "gorunurluk", gorunurMu: acik }
            }));

            return {
                basarili: true,
                veri: guncel,
                mesaj: acik ? "Haber görünürlüğü açıldı ve yayına alındı." : "Haber gizlendi."
            };
        }

        // Admin tarafından haberi "revize" durumuna alır ve yazara revize notu bildirimi gönderir
        haberRevizeVer(id, revizeMesaji = "") {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Revize işlemi yalnızca admin yetkisiyle yapılabilir." };
            }

            const temizMesaj = String(revizeMesaji || "").trim();
            if (temizMesaj.length < 3) {
                return { basarili: false, mesaj: "Lütfen en az 3 karakterlik bir revize açıklaması girin." };
            }

            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Revize verilecek haber bulunamadı." };
            }

            const mevcut = liste[indeks];
            const yayindaMi = (mevcut.durum || "yayinda") === "yayinda" && mevcut.gorunurMu !== false;

            if (yayindaMi) {
                // Yayındaki haber için revize istendiğinde yayındaki sürüm ve görünürlüğü korunur; revize bekleyenDuzenleme üzerinde tutulur
                const yedekTaslak = (mevcut.bekleyenDuzenleme && typeof mevcut.bekleyenDuzenleme === "object")
                    ? mevcut.bekleyenDuzenleme
                    : {
                        baslik: mevcut.baslik,
                        ozet: mevcut.ozet,
                        okumaSuresi: mevcut.okumaSuresi,
                        kategoriId: mevcut.kategoriId,
                        kategoriAdi: mevcut.kategoriAdi,
                        kategoriIdler: mevcut.kategoriIdler,
                        kategoriAdlari: mevcut.kategoriAdlari,
                        etiketler: mevcut.etiketler,
                        kapakGorsel: mevcut.kapakGorsel,
                        icerikBloklari: mevcut.icerikBloklari
                    };

                liste[indeks] = {
                    ...mevcut,
                    durum: "yayinda",
                    gorunurMu: true,
                    revizeMesaji: temizMesaj,
                    revizeTarihi: new Date().toISOString(),
                    duzenlemeOnayBekliyor: false,
                    duzenlemeDurumu: "revize",
                    bekleyenDuzenleme: yedekTaslak
                };
            } else {
                let birlesikKayit = { ...mevcut };
                if (mevcut.bekleyenDuzenleme && typeof mevcut.bekleyenDuzenleme === "object") {
                    const bekleyen = { ...mevcut.bekleyenDuzenleme };
                    delete bekleyen.gonderimTarihi;
                    const normKat = this._kategorileriNormalizeEt(bekleyen, { id: mevcut.kategoriId, ad: mevcut.kategoriAdi });
                    birlesikKayit = {
                        ...mevcut,
                        ...bekleyen,
                        id: mevcut.id,
                        kategoriId: normKat.kategoriId,
                        kategoriAdi: normKat.kategoriAdi,
                        kategoriIdler: normKat.kategoriIdler,
                        kategoriAdlari: normKat.kategoriAdlari,
                        yerlesim: {
                            ...mevcut.yerlesim,
                            ...(bekleyen.yerlesim || {})
                        }
                    };
                }

                liste[indeks] = {
                    ...birlesikKayit,
                    durum: "revize",
                    gorunurMu: false,
                    revizeMesaji: temizMesaj,
                    revizeTarihi: new Date().toISOString(),
                    duzenlemeOnayBekliyor: false,
                    duzenlemeDurumu: null,
                    bekleyenDuzenleme: null
                };
            }

            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle revize kaydedilemedi." };
            }

            const guncel = liste[indeks];
            if (guncel.yazar && guncel.yazar.id) {
                this.bildirimOlustur({
                    kullaniciId: guncel.yazar.id,
                    tur: "revize_istegi",
                    tip: "revize_istegi",
                    baslik: `"${guncel.baslik}" için revize istendi`,
                    ozet: temizMesaj,
                    mesaj: temizMesaj,
                    kategoriAdi: guncel.kategoriAdi || "Editör Notu",
                    haberId: guncel.id,
                    haberSlug: guncel.slug || "",
                    gorsel: this.gorselUrlCoz(guncel.kapakGorsel),
                    yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                    hedefUrl: `pages/yazar-panel.html?duzenle=${encodeURIComponent(guncel.id)}`
                });
            }

            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id, islem: "revize", durum: "revize" }
            }));

            return {
                basarili: true,
                veri: guncel,
                mesaj: "Revize talebi kaydedildi ve yazara bildirim gönderildi."
            };
        }

        // Admin reddi: düzenleme talebi varsa yayındaki sürümü koruyup talebi temizler; yeni haberde taslağa/reddedildi'ye çeker
        haberReddet(id, ikinciArg = "", ucuncuArg = "") {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Haber reddetme veya revize işlemi yalnızca admin yetkisiyle yapılabilir." };
            }

            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "İşlem yapılacak haber bulunamadı." };
            }

            // Parametrelerin nesne veya (id, hedefDurum/revizeMesaji) biçimindeki tüm çağrı şekillerini çözer
            let temizRevize = "";
            let yeniDurum = "reddedildi";

            if (ikinciArg && typeof ikinciArg === "object") {
                const secilenDurum = String(ikinciArg.hedefDurum || ikinciArg.durum || "reddedildi").trim().toLowerCase();
                yeniDurum = secilenDurum === "taslak" ? "taslak" : "reddedildi";
                temizRevize = String(ikinciArg.revizeMesaji || "").trim();
            } else {
                const arg2Str = String(ikinciArg || "").trim();
                const arg2Kucuk = arg2Str.toLowerCase();
                if (arg2Kucuk === "taslak" || arg2Kucuk === "reddedildi") {
                    yeniDurum = arg2Kucuk;
                    temizRevize = String(ucuncuArg || "").trim();
                } else {
                    temizRevize = arg2Str;
                    const arg3Kucuk = String(ucuncuArg || "").trim().toLowerCase();
                    yeniDurum = arg3Kucuk === "taslak" ? "taslak" : "reddedildi";
                }
            }

            const mevcut = liste[indeks];

            // Revize mesajı girildiğinde yazarın doğrudan ilgili düzenleme formuna gidebilmesi için yazar-panel linki üretir
            const revizeBildirimiGonder = (haber, baslikMetni) => {
                if (temizRevize && haber.yazar && haber.yazar.id) {
                    this.bildirimOlustur({
                        kullaniciId: haber.yazar.id,
                        tur: "revize_istegi",
                        tip: "revize_istegi",
                        baslik: baslikMetni,
                        mesaj: temizRevize,
                        ozet: temizRevize,
                        kategoriAdi: haber.kategoriAdi || "Revize",
                        haberId: haber.id,
                        haberSlug: haber.slug || "",
                        gorsel: this.gorselUrlCoz(haber.kapakGorsel),
                        yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                        hedefUrl: `pages/yazar-panel.html?duzenle=${encodeURIComponent(haber.id)}`
                    });
                }
            };

            // Bekleyen düzenleme varsa yayındaki/mevcut sürümü koruyup düzenlemeyi iptal durumuyla sakla
            if (mevcut.duzenlemeOnayBekliyor) {
                liste[indeks] = {
                    ...mevcut,
                    duzenlemeOnayBekliyor: false,
                    duzenlemeDurumu: "reddedildi",
                    revizeMesaji: temizRevize,
                    revizeTarihi: new Date().toISOString()
                };

                if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                    return { basarili: false, mesaj: "Depolama hatası nedeniyle düzenleme reddedilemedi." };
                }

                const guncelHaber = liste[indeks];
                revizeBildirimiGonder(guncelHaber, `Düzenleme için revize istendi: ${guncelHaber.baslik}`);

                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                    detail: { id, islem: "duzenlemeReddet" }
                }));

                return {
                    basarili: true,
                    duzenlemeReddiMi: true,
                    veri: guncelHaber,
                    mesaj: "Bekleyen düzenleme reddedildi, yayındaki haber korundu."
                };
            }

            liste[indeks] = {
                ...mevcut,
                durum: yeniDurum,
                duzenlemeOnayBekliyor: false,
                bekleyenDuzenleme: null,
                revizeMesaji: temizRevize,
                revizeTarihi: new Date().toISOString()
            };

            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle haber durumu güncellenemedi." };
            }

            // Revize notu yazıldıysa yazar kullanıcıya bildirim gönder
            const guncelHaber = liste[indeks];
            revizeBildirimiGonder(guncelHaber, `Revize istendi: ${guncelHaber.baslik}`);

            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id, islem: "reddet", durum: yeniDurum }
            }));

            return {
                basarili: true,
                veri: guncelHaber,
                mesaj: temizRevize
                    ? "Haber için revize mesajı gönderildi."
                    : (yeniDurum === "reddedildi" ? "Haber iptal edildi." : "Haber taslağa çekildi.")
            };
        }

        goruntulenmeArtir(id) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) return null;
            liste[indeks].goruntulenme = Number(liste[indeks].goruntulenme || 0) + 1;
            this._yaz(DEPO_ANAHTARLARI.haberler, liste);
            return liste[indeks].goruntulenme;
        }

        // ==================== YORUM İŞLEMLERİ ====================

        yorumEkle(haberId, yorumVerisi) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === haberId);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Haber bulunamadı." };
            }
            const aktif = this.aktifKullaniciyiGetir();
            const yeniYorum = {
                id: "yorum-" + Date.now(),
                kullaniciId: yorumVerisi.kullaniciId || (aktif ? aktif.id : null),
                yazar: String(yorumVerisi.yazar || "Okuyucu").trim(),
                eposta: String(yorumVerisi.eposta || "").trim(),
                tarih: "Az önce",
                metin: String(yorumVerisi.metin || "").trim()
            };
            if (!Array.isArray(liste[indeks].yorumlar)) {
                liste[indeks].yorumlar = [];
            }
            liste[indeks].yorumlar.unshift(yeniYorum);
            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle yorum eklenemedi." };
            }
            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id: haberId, islem: "yorumEkle", yorumId: yeniYorum.id }
            }));
            return { basarili: true, veri: yeniYorum, yorumlar: liste[indeks].yorumlar };
        }

        // Yorum silme: yalnızca yorum sahibi veya admin kendi/uygun yorumu kalıcı olarak kaldırabilir
        yorumSil(haberId, yorumId) {
            const aktif = this.aktifKullaniciyiGetir();
            if (!aktif) {
                return { basarili: false, mesaj: "Yorum silmek için giriş yapmalısınız." };
            }

            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const indeks = liste.findIndex((h) => h.id === haberId);
            if (indeks === -1) return { basarili: false, mesaj: "Haber bulunamadı." };

            const yorumlar = Array.isArray(liste[indeks].yorumlar) ? liste[indeks].yorumlar : [];
            const hedefYorum = yorumlar.find((y) => y && y.id === yorumId);
            if (!hedefYorum) {
                return { basarili: false, mesaj: "Yorum bulunamadı." };
            }

            const adminMi = aktif.rol === "admin";
            const kendiYorumuMu = Boolean(
                (hedefYorum.kullaniciId && hedefYorum.kullaniciId === aktif.id) ||
                (hedefYorum.eposta && aktif.eposta && String(hedefYorum.eposta).toLowerCase() === String(aktif.eposta).toLowerCase())
            );
            if (!kendiYorumuMu && !adminMi) {
                return { basarili: false, mesaj: "Yalnızca kendi yorumunuzu silebilirsiniz." };
            }

            liste[indeks].yorumlar = yorumlar.filter((y) => y && y.id !== yorumId);
            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle yorum silinemedi." };
            }

            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id: haberId, islem: "yorumSil", yorumId }
            }));

            return { basarili: true, yorumlar: liste[indeks].yorumlar };
        }

        // Ortak admin yorum moderasyon güncelleyicisi (soft-delete ve geri alma akışlarında kullanılır)
        _adminYorumModerasyonGuncelle(haberId, yorumId, islem, donusturucuFn) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Bu yorum işlemi yalnızca admin yetkisiyle yapılabilir." };
            }

            const liste = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            const haberIndeks = liste.findIndex((h) => h.id === haberId);
            if (haberIndeks === -1) {
                return { basarili: false, mesaj: "Haber bulunamadı." };
            }

            const haber = liste[haberIndeks];
            const yorumlar = Array.isArray(haber.yorumlar) ? [...haber.yorumlar] : [];
            const yorumIndeks = yorumlar.findIndex((y) => y && y.id === yorumId);
            if (yorumIndeks === -1) {
                return { basarili: false, mesaj: "Yorum bulunamadı." };
            }

            const guncelYorum = donusturucuFn(yorumlar[yorumIndeks], haber);
            yorumlar[yorumIndeks] = guncelYorum;
            liste[haberIndeks] = { ...haber, yorumlar };

            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle yorum güncellenemedi." };
            }

            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                detail: { id: haberId, islem, yorumId }
            }));

            return { basarili: true, veri: guncelYorum, yorumlar, haber };
        }

        // Admin yorum kaldırma (soft-delete): yorum kaydını koruyup adminTarafindanSilindi, silinmeNedeni ve silinmeTarihi alanlarını işler
        adminYorumSil(haberId, yorumId, neden = "") {
            const temizNeden = String(neden || "").trim();
            let oncekiYorum = null;

            const sonuc = this._adminYorumModerasyonGuncelle(haberId, yorumId, "adminYorumSil", (mevcutYorum) => {
                oncekiYorum = mevcutYorum;
                return {
                    ...mevcutYorum,
                    adminTarafindanSilindi: true,
                    silinmeNedeni: temizNeden,
                    silinmeTarihi: bugununTarihiMetin(new Date()),
                    silinenOncekiMetin: mevcutYorum.silinenOncekiMetin || mevcutYorum.metin || ""
                };
            });

            if (!sonuc.basarili) {
                return sonuc;
            }

            // Yorum sahibi kayıtlı kullanıcıysa moderasyon gerekçesini içeren bildirim oluştur
            if (oncekiYorum && oncekiYorum.kullaniciId && sonuc.haber) {
                const bildirimMesaji = temizNeden
                    ? `Gerekçe: ${temizNeden}`
                    : "Yorumunuz topluluk kuralları kapsamında admin tarafından kaldırıldı.";
                this.bildirimOlustur({
                    kullaniciId: oncekiYorum.kullaniciId,
                    tur: "yorum_silindi",
                    tip: "yorum_silindi",
                    baslik: `"${sonuc.haber.baslik}" haberindeki yorumunuz admin tarafından silindi`,
                    mesaj: bildirimMesaji,
                    ozet: bildirimMesaji,
                    kategoriAdi: "Moderasyon",
                    haberId: sonuc.haber.id,
                    haberSlug: sonuc.haber.slug || "",
                    gorsel: this.gorselUrlCoz(sonuc.haber.kapakGorsel),
                    yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                    hedefUrl: `pages/haber-detay.html?id=${encodeURIComponent(sonuc.haber.id)}`
                });
            }

            return { basarili: true, veri: sonuc.veri, yorumlar: sonuc.yorumlar };
        }

        // Admin tarafından silinmiş yorumu eski metniyle geri yükler ve silinme metadata alanlarını temizler
        adminYorumGeriAl(haberId, yorumId) {
            const sonuc = this._adminYorumModerasyonGuncelle(haberId, yorumId, "adminYorumGeriAl", (mevcutYorum) => ({
                ...mevcutYorum,
                adminTarafindanSilindi: false,
                metin: mevcutYorum.silinenOncekiMetin || mevcutYorum.metin || "",
                silinmeNedeni: "",
                silinmeTarihi: ""
            }));

            if (!sonuc.basarili) {
                return sonuc;
            }

            return { basarili: true, veri: sonuc.veri, yorumlar: sonuc.yorumlar };
        }

        // ==================== KULLANICI & OTURUM İŞLEMLERİ ====================

        // Tüm kayıtlı kullanıcıları yazarMi ve engelliMi boolean alanlarını normalize ederek döndürür
        kullanicilariGetir() {
            const liste = this._oku(DEPO_ANAHTARLARI.kullanicilar, this._yedekListeyiAl("kullanicilar", YEDEK_VERILER.kullanicilar));
            return Array.isArray(liste)
                ? liste.map((k) => ({ ...k, yazarMi: Boolean(k.yazarMi), engelliMi: Boolean(k.engelliMi) }))
                : [];
        }

        // Belirli bir kullanıcının şifresiz güvenli özet nesnesini getirir
        kullaniciGetir(id) {
            const hedef = String(id || "").trim();
            if (!hedef) return null;
            const bulunan = this.kullanicilariGetir().find((k) => k.id === hedef);
            return bulunan ? this._guvenliKullaniciOzeti(bulunan) : null;
        }

        kayitOl({ adSoyad, kullaniciAdi, eposta, sifre, ilgiAlani, yazarMi }) {
            const liste = this.kullanicilariGetir();
            const temizAd = String(adSoyad || "").trim();
            const temizKullaniciAdi = String(kullaniciAdi || "").trim().toLowerCase();
            const temizEposta = String(eposta || "").trim().toLowerCase();
            const temizSifre = String(sifre || "");

            if (temizAd.length < 3) {
                return { basarili: false, alan: "adSoyad", mesaj: "Ad soyad en az 3 karakter olmalıdır." };
            }

            if (temizKullaniciAdi.length < 3) {
                return { basarili: false, alan: "kullaniciAdi", mesaj: "Kullanıcı adı en az 3 karakter olmalıdır." };
            }

            if (!temizEposta || !temizEposta.includes("@")) {
                return { basarili: false, alan: "eposta", mesaj: "Geçerli bir e-posta adresi girin." };
            }

            if (temizSifre.length < 6) {
                return { basarili: false, alan: "sifre", mesaj: "Şifre en az 6 karakter olmalıdır." };
            }

            if (liste.some((k) => String(k.eposta || "").toLowerCase() === temizEposta)) {
                return { basarili: false, alan: "eposta", mesaj: "Bu e-posta adresi ile zaten bir hesap kayıtlı." };
            }

            if (liste.some((k) => String(k.kullaniciAdi || "").toLowerCase() === temizKullaniciAdi)) {
                return { basarili: false, alan: "kullaniciAdi", mesaj: "Bu kullanıcı adı başka bir üye tarafından kullanılıyor." };
            }

            const yeniKullanici = {
                id: "kullanici-" + Date.now(),
                adSoyad: temizAd,
                kullaniciAdi: temizKullaniciAdi,
                eposta: temizEposta,
                sifre: temizSifre,
                rol: "uye",
                yazarMi: Boolean(yazarMi),
                engelliMi: false,
                basHarf: basHarfUret(temizAd),
                ilgiAlani: ilgiAlani || "yapay-zeka",
                kayitTarihi: isoTarih(new Date())
            };

            liste.push(yeniKullanici);
            if (!this._yaz(DEPO_ANAHTARLARI.kullanicilar, liste)) {
                return { basarili: false, mesaj: "Tarayıcı depolama alanı dolu olduğu için kayıt oluşturulamadı." };
            }

            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id: yeniKullanici.id, islem: "ekle" }
            }));

            return { basarili: true, veri: this._guvenliKullaniciOzeti(yeniKullanici) };
        }

        // Kullanıcı girişini doğrular; hesabı engelli (engelliMi === true) olanların oturum açmasını engeller
        girisYap(epostaVeyaKullaniciAdi, sifre) {
            const girisMetni = String(epostaVeyaKullaniciAdi || "").trim().toLowerCase();
            const girisSifresi = String(sifre || "");
            const liste = this.kullanicilariGetir();

            const eslesen = liste.find((k) =>
                (String(k.eposta || "").toLowerCase() === girisMetni ||
                    String(k.kullaniciAdi || "").toLowerCase() === girisMetni) &&
                String(k.sifre || "") === girisSifresi
            );

            if (!eslesen) {
                return { basarili: false, mesaj: "E-posta / kullanıcı adı veya şifre hatalı." };
            }

            // Admin tarafından engellenen kullanıcı şifresi doğru olsa bile giriş yapamaz
            if (eslesen.engelliMi === true) {
                return {
                    basarili: false,
                    engelli: true,
                    mesaj: "Hesabınız yönetici tarafından engellenmiştir. Giriş yapamazsınız."
                };
            }

            const oturumVerisi = this._guvenliKullaniciOzeti(eslesen);
            this._yaz(DEPO_ANAHTARLARI.aktifKullanici, oturumVerisi);
            return { basarili: true, veri: oturumVerisi };
        }

        // Aktif oturumda ve dış API dönüşlerinde şifre alanı hariç güvenli kullanıcı özeti üretir
        _guvenliKullaniciOzeti(k) {
            return {
                id: k.id,
                adSoyad: k.adSoyad,
                kullaniciAdi: k.kullaniciAdi,
                eposta: k.eposta,
                rol: k.rol,
                yazarMi: Boolean(k.yazarMi),
                engelliMi: Boolean(k.engelliMi),
                basHarf: k.basHarf || basHarfUret(k.adSoyad),
                ilgiAlani: k.ilgiAlani || "yapay-zeka",
                kayitTarihi: k.kayitTarihi || ""
            };
        }

        aktifKullaniciyiGetir() {
            return this._oku(DEPO_ANAHTARLARI.aktifKullanici, null);
        }

        aktifKullaniciAdminMi() {
            const aktif = this.aktifKullaniciyiGetir();
            return Boolean(aktif && aktif.rol === "admin");
        }

        cikisYap() {
            localStorage.removeItem(DEPO_ANAHTARLARI.aktifKullanici);
            return true;
        }

        yazarlariGetir() {
            return this.kullanicilariGetir()
                .filter((k) => Boolean(k.yazarMi))
                .map((k) => this._guvenliKullaniciOzeti(k));
        }

        // Üyenin profil bilgilerini ve şifresini doğrularak günceller (rol/yazar/engel yetkileri değiştirilemez)
        profilGuncelle(idVeyaVeri, guncelVeri) {
            const aktif = this.aktifKullaniciyiGetir();
            let hedefId = aktif ? aktif.id : null;
            let veri = {};

            // Hem profilGuncelle(id, paket) hem profilGuncelle({ id, ...paket }) çağrı imzalarını destekler
            if (typeof idVeyaVeri === "string") {
                hedefId = idVeyaVeri;
                veri = guncelVeri && typeof guncelVeri === "object" ? guncelVeri : {};
            } else if (idVeyaVeri && typeof idVeyaVeri === "object") {
                veri = idVeyaVeri;
                if (veri.id && (!aktif || aktif.rol === "admin" || veri.id === aktif.id)) {
                    hedefId = veri.id;
                }
            }

            if (!hedefId) {
                return { basarili: false, mesaj: "Profil güncellemek için oturum açmanız gerekiyor." };
            }

            // Admin olmayan kullanıcı başkasının profilini güncelleyemez
            if (aktif && aktif.id !== hedefId && aktif.rol !== "admin") {
                return { basarili: false, mesaj: "Başka bir kullanıcının profilini güncelleme yetkiniz yok." };
            }

            const liste = this.kullanicilariGetir();
            const indeks = liste.findIndex((k) => k.id === hedefId);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            }

            const mevcut = liste[indeks];
            const yeniAdSoyad = veri.adSoyad !== undefined ? String(veri.adSoyad).trim() : mevcut.adSoyad;
            const yeniKullaniciAdi = veri.kullaniciAdi !== undefined
                ? String(veri.kullaniciAdi).trim().toLowerCase()
                : mevcut.kullaniciAdi;
            const yeniEposta = veri.eposta !== undefined
                ? String(veri.eposta).trim().toLowerCase()
                : mevcut.eposta;
            const yeniIlgiAlani = veri.ilgiAlani !== undefined
                ? String(veri.ilgiAlani || "yapay-zeka").trim()
                : (mevcut.ilgiAlani || "yapay-zeka");

            if (yeniAdSoyad.length < 3) {
                return { basarili: false, alan: "adSoyad", mesaj: "Ad soyad en az 3 karakter olmalıdır." };
            }

            if (yeniKullaniciAdi.length < 3) {
                return { basarili: false, alan: "kullaniciAdi", mesaj: "Kullanıcı adı en az 3 karakter olmalıdır." };
            }

            if (!yeniEposta || !yeniEposta.includes("@")) {
                return { basarili: false, alan: "eposta", mesaj: "Geçerli bir e-posta adresi girin." };
            }

            if (liste.some((k) => k.id !== hedefId && String(k.eposta || "").toLowerCase() === yeniEposta)) {
                return { basarili: false, alan: "eposta", mesaj: "Bu e-posta adresi başka bir üye tarafından kullanılıyor." };
            }

            if (liste.some((k) => k.id !== hedefId && String(k.kullaniciAdi || "").toLowerCase() === yeniKullaniciAdi)) {
                return { basarili: false, alan: "kullaniciAdi", mesaj: "Bu kullanıcı adı başka bir üye tarafından kullanılıyor." };
            }

            // Şifre değişikliği istenmişse mevcut şifreyi doğrula ve yeni şifre uzunluğunu denetle
            let yeniSifreKaydi = mevcut.sifre;
            const girilenYeniSifre = veri.yeniSifre !== undefined
                ? String(veri.yeniSifre)
                : (veri.sifre !== undefined ? String(veri.sifre) : "");

            if (girilenYeniSifre.length > 0) {
                if (veri.mevcutSifre !== undefined && String(veri.mevcutSifre) !== String(mevcut.sifre || "")) {
                    return { basarili: false, alan: "mevcutSifre", mesaj: "Mevcut şifreniz hatalı." };
                }
                if (veri.mevcutSifre === undefined && veri.yeniSifre !== undefined && (!aktif || aktif.rol !== "admin" || aktif.id === hedefId)) {
                    return { basarili: false, alan: "mevcutSifre", mesaj: "Şifre değiştirmek için mevcut şifrenizi girin." };
                }
                if (girilenYeniSifre.length < 6) {
                    return { basarili: false, alan: "yeniSifre", mesaj: "Yeni şifre en az 6 karakter olmalıdır." };
                }
                yeniSifreKaydi = girilenYeniSifre;
            }

            // Yetki alanları (rol, yazarMi, engelliMi) profil güncellemesiyle değiştirilemez
            liste[indeks] = {
                ...mevcut,
                id: mevcut.id,
                rol: mevcut.rol,
                yazarMi: Boolean(mevcut.yazarMi),
                engelliMi: Boolean(mevcut.engelliMi),
                adSoyad: yeniAdSoyad,
                kullaniciAdi: yeniKullaniciAdi,
                eposta: yeniEposta,
                ilgiAlani: yeniIlgiAlani,
                sifre: yeniSifreKaydi,
                basHarf: basHarfUret(yeniAdSoyad)
            };

            if (!this._yaz(DEPO_ANAHTARLARI.kullanicilar, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle profil güncellenemedi." };
            }

            const guvenliOzet = this._guvenliKullaniciOzeti(liste[indeks]);
            if (aktif && aktif.id === hedefId) {
                this._yaz(DEPO_ANAHTARLARI.aktifKullanici, guvenliOzet);
                if (typeof document !== "undefined") {
                    document.dispatchEvent(new CustomEvent("tbd:oturumDegisti", { detail: { kullanici: guvenliOzet } }));
                }
            }

            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id: hedefId, islem: "profilGuncelle" }
            }));

            return {
                basarili: true,
                veri: guvenliOzet,
                mesaj: "Profil bilgileriniz güncellendi."
            };
        }

        // profil.js uyumluluğu için takma ad (alias) metodu
        kullaniciProfilGuncelle(id, guncelVeri) {
            return this.profilGuncelle(id, guncelVeri);
        }

        // Kullanıcının yazar yetkisini günceller, aktif oturumu eşitler ve yazar atandığında bildirim üretir
        kullaniciYazarDurumuDegistir(id, yazarMi) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Yazar atama veya çıkarma işlemi yalnızca admin yetkisiyle yapılabilir." };
            }
            const liste = this.kullanicilariGetir();
            const indeks = liste.findIndex((k) => k.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            }

            const oncekiDurum = Boolean(liste[indeks].yazarMi);
            const yeniDurum = Boolean(yazarMi);
            liste[indeks].yazarMi = yeniDurum;
            if (!this._yaz(DEPO_ANAHTARLARI.kullanicilar, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle yazar durumu güncellenemedi." };
            }

            // Değişen kişi açık oturumdaki kullanıcıysa üst menü dropdown ve rozet anında güncellenir
            const aktif = this.aktifKullaniciyiGetir();
            const guvenliOzet = this._guvenliKullaniciOzeti(liste[indeks]);
            if (aktif && aktif.id === id) {
                this._yaz(DEPO_ANAHTARLARI.aktifKullanici, guvenliOzet);
                if (typeof document !== "undefined") {
                    document.dispatchEvent(new CustomEvent("tbd:oturumDegisti", { detail: { kullanici: guvenliOzet } }));
                }
            }

            // Kullanıcı yeni yazar olarak atandıysa otomatik bildirim oluştur
            if (yeniDurum && !oncekiDurum) {
                this.yazarAtandiBildirimiOlustur(id);
            }

            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id, yazarMi: yeniDurum }
            }));

            return {
                basarili: true,
                veri: guvenliOzet,
                mesaj: yeniDurum
                    ? `${liste[indeks].adSoyad} yazar olarak atandı.`
                    : `${liste[indeks].adSoyad} yazarlıktan çıkarıldı.`
            };
        }

        // Kullanıcıya yazar yetkisi vermek için kısa yardımcı
        yazarOlarakAta(id) {
            return this.kullaniciYazarDurumuDegistir(id, true);
        }

        // Kullanıcının yazar yetkisini kaldırmak için kısa yardımcı
        yazarliktanCikar(id) {
            return this.kullaniciYazarDurumuDegistir(id, false);
        }

        // Kullanıcının admin/üye rolünü değiştirir; adminin kendi yetkisini kaldırmasını engeller
        kullaniciRolDegistir(id, yeniRol) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Rol değişikliği yalnızca admin yetkisiyle yapılabilir." };
            }
            const aktif = this.aktifKullaniciyiGetir();
            if (aktif && aktif.id === id && yeniRol !== "admin") {
                return { basarili: false, mesaj: "Kendi admin yetkinizi kaldıramazsınız." };
            }

            const liste = this.kullanicilariGetir();
            const indeks = liste.findIndex((k) => k.id === id);
            if (indeks === -1) return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            liste[indeks].rol = yeniRol === "admin" ? "admin" : "uye";
            if (!this._yaz(DEPO_ANAHTARLARI.kullanicilar, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle rol güncellenemedi." };
            }

            const guvenliOzet = this._guvenliKullaniciOzeti(liste[indeks]);
            if (aktif && aktif.id === id) {
                this._yaz(DEPO_ANAHTARLARI.aktifKullanici, guvenliOzet);
                if (typeof document !== "undefined") {
                    document.dispatchEvent(new CustomEvent("tbd:oturumDegisti", { detail: { kullanici: guvenliOzet } }));
                }
            }

            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id, rol: liste[indeks].rol }
            }));

            return { basarili: true, veri: guvenliOzet };
        }

        // Kullanıcının engellenme durumunu değiştirir; yalnızca admin çalışır ve kendi hesabını engellemeye karşı korur
        kullaniciEngelDurumuDegistir(id, engelliMi) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Kullanıcı engelleme veya engel kaldırma işlemi yalnızca admin yetkisiyle yapılabilir." };
            }
            const aktif = this.aktifKullaniciyiGetir();
            const yeniDurum = Boolean(engelliMi);
            if (aktif && aktif.id === id && yeniDurum) {
                return { basarili: false, mesaj: "Kendi hesabınızı engelleyemezsiniz." };
            }

            const liste = this.kullanicilariGetir();
            const indeks = liste.findIndex((k) => k.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            }

            liste[indeks].engelliMi = yeniDurum;
            if (!this._yaz(DEPO_ANAHTARLARI.kullanicilar, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle engel durumu güncellenemedi." };
            }

            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id, engelliMi: yeniDurum }
            }));

            return {
                basarili: true,
                veri: this._guvenliKullaniciOzeti(liste[indeks]),
                mesaj: yeniDurum
                    ? `${liste[indeks].adSoyad} engellendi.`
                    : `${liste[indeks].adSoyad} üzerindeki engel kaldırıldı.`
            };
        }

        // Kullanıcıyı engellemek için kısa yardımcı
        kullaniciEngelle(id) {
            return this.kullaniciEngelDurumuDegistir(id, true);
        }

        // Kullanıcının engelini kaldırmak için kısa yardımcı
        kullaniciEngelKaldir(id) {
            return this.kullaniciEngelDurumuDegistir(id, false);
        }

        // Kullanıcıyı sistemden siler; aktif oturumdaki hesabın silinmesini engeller
        kullaniciSil(id) {
            const aktif = this.aktifKullaniciyiGetir();
            if (aktif && aktif.id === id) {
                return { basarili: false, mesaj: "Kendi hesabınızı silemezsiniz." };
            }
            const liste = this.kullanicilariGetir();
            const yeniListe = liste.filter((k) => k.id !== id);
            if (yeniListe.length === liste.length) return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            this._yaz(DEPO_ANAHTARLARI.kullanicilar, yeniListe);
            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id, islem: "sil" }
            }));
            return { basarili: true };
        }

        // ==================== BİLDİRİM İŞLEMLERİ ====================

        // Depodaki tüm bildirim kayıtlarını ham dizi olarak getirir
        tumBildirimleriGetir() {
            const liste = this._oku(
                DEPO_ANAHTARLARI.bildirimler,
                this._yedekListeyiAl("bildirimler", YEDEK_VERILER.bildirimler)
            );
            return Array.isArray(liste) ? liste : [];
        }

        // Belirli kullanıcıya (veya tüm üyelere gönderilen "*" kayıtlarına) ait bildirimleri en yeniden eskiye sıralar
        bildirimleriGetir(kullaniciId = null) {
            const aktif = this.aktifKullaniciyiGetir();
            const hedefId = kullaniciId || (aktif && aktif.id);
            if (!hedefId) return [];

            return this.tumBildirimleriGetir()
                .filter((b) => b && (b.kullaniciId === hedefId || b.kullaniciId === "*"))
                .sort((a, b) => {
                    const zB = Number(b._olusturmaMs || (b.olusturmaZamani ? Date.parse(b.olusturmaZamani) : 0) || 0);
                    const zA = Number(a._olusturmaMs || (a.olusturmaZamani ? Date.parse(a.olusturmaZamani) : 0) || 0);
                    if (zB !== zA) return zB - zA;
                    return String(b.olusturmaZamani || b.tarih || "").localeCompare(String(a.olusturmaZamani || a.tarih || ""));
                });
        }

        // Üst menü bildirim rozeti için aktif kullanıcının okunmamış bildirim sayısını hesaplar
        okunmamisBildirimSayisiGetir(kullaniciId = null) {
            return this.bildirimleriGetir(kullaniciId).filter((b) => !b.okundu && !b.okunduMu).length;
        }

        // admin-ortak.js uyumluluğu için okunmamisBildirimSayisiGetir takma adı
        okunmamisBildirimSayisi(kullaniciId = null) {
            return this.okunmamisBildirimSayisiGetir(kullaniciId);
        }

        // Yeni bildirim kaydı oluşturur; 2 saniye içi mükerrer engelleme ve tur/tip alan eşitlemesi uygular
        bildirimOlustur(veri) {
            if (!veri || !veri.kullaniciId) {
                return { basarili: false, mesaj: "Bildirim için hedef kullanıcı belirtilmelidir." };
            }

            // Farklı modüllerin kullandığı tur (yazar_atama) ve tip (yazar_atandi) isimlerini tek yapıda birleştirir
            const hamTur = String(veri.tur || veri.tip || "genel");
            let tur = hamTur;
            let tip = String(veri.tip || hamTur);
            if (hamTur === "yazar_atama" || veri.tip === "yazar_atandi") {
                tur = "yazar_atama";
                tip = "yazar_atandi";
            } else if (hamTur === "okunmamis_haber" || veri.tip === "yeni_haber") {
                tur = "okunmamis_haber";
                tip = "yeni_haber";
            }

            const simdi = new Date();
            const simdiMs = Number(veri._olusturmaMs || simdi.getTime());
            const liste = this.tumBildirimleriGetir();

            // Aynı kullanıcıya 2 saniye içinde aynı tür/haber için mükerrer bildirim oluşmasını önle
            const mukerrer = liste.find((b) =>
                b &&
                b.kullaniciId === String(veri.kullaniciId) &&
                (b.tur || b.tip) === tur &&
                (b.haberId || null) === (veri.haberId || null) &&
                Number(b._olusturmaMs || 0) > simdiMs - 2000
            );
            if (mukerrer) {
                return { basarili: true, tekrarEngellendi: true, veri: mukerrer };
            }

            const ozetMetni = String(veri.ozet !== undefined ? veri.ozet : (veri.mesaj || "")).trim();
            const mesajMetni = String(veri.mesaj !== undefined ? veri.mesaj : ozetMetni).trim();
            const duzenlemeTurleri = ["revize_istegi", "haber_reddedildi", "duzenleme_reddedildi", "haber_gizlendi"];
            let varsayilanHedef = "pages/bildirimler.html";
            if (tur === "yazar_atama") {
                varsayilanHedef = "pages/yazar-panel.html";
            } else if (duzenlemeTurleri.includes(tur) && veri.haberId) {
                varsayilanHedef = `pages/yazar-panel.html?duzenle=${encodeURIComponent(veri.haberId)}`;
            } else if (tur === "yorum_silindi" && veri.haberId) {
                varsayilanHedef = `pages/haber-detay.html?id=${encodeURIComponent(veri.haberId)}#yorumlar`;
            } else if (veri.haberId) {
                varsayilanHedef = `pages/haber-detay.html?id=${encodeURIComponent(veri.haberId)}`;
            }

            const yeniBildirim = {
                id: veri.id || (`bildirim-${simdiMs}-${Math.random().toString(36).slice(2, 6)}`),
                kullaniciId: String(veri.kullaniciId),
                tur: tur,
                tip: tip,
                baslik: String(veri.baslik || "Yeni Bildirim").trim(),
                ozet: ozetMetni,
                mesaj: mesajMetni,
                kategoriAdi: String(veri.kategoriAdi || (tur === "yazar_atama" ? "Yazarlık" : "Bildirim")).trim(),
                haberId: veri.haberId || null,
                haberSlug: String(veri.haberSlug || ""),
                gorsel: veri.gorsel !== undefined ? veri.gorsel : (veri.haberId ? VARSAYILAN_GORSEL : null),
                yazar: veri.yazar || (tur === "yazar_atama"
                    ? { ad: "Site Yönetimi", basHarf: "SY" }
                    : { ad: "Tekno Bilim Dünyası", basHarf: "TB" }),
                hedefUrl: String(veri.hedefUrl || varsayilanHedef),
                tarih: veri.tarih || isoTarih(simdi),
                tarihMetin: veri.tarihMetin || bugununTarihiMetin(simdi),
                goreceliTarih: veri.goreceliTarih || "Az önce",
                olusturmaZamani: veri.olusturmaZamani || simdi.toISOString(),
                _olusturmaMs: simdiMs,
                okundu: Boolean(veri.okundu)
            };

            liste.unshift(yeniBildirim);
            if (!this._yaz(DEPO_ANAHTARLARI.bildirimler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle bildirim kaydedilemedi." };
            }

            global.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti", {
                detail: { id: yeniBildirim.id, kullaniciId: yeniBildirim.kullaniciId, islem: "olustur" }
            }));

            return { basarili: true, veri: yeniBildirim };
        }

        // admin-ortak.js uyumluluğu için bildirimOlustur takma adı
        bildirimEkle(veri) {
            return this.bildirimOlustur(veri);
        }

        // Kullanıcı yazar olarak atandığında "Yazar olarak atandınız" bildirimi üretir
        yazarAtandiBildirimiOlustur(kullaniciId) {
            return this.bildirimOlustur({
                kullaniciId,
                tur: "yazar_atama",
                tip: "yazar_atandi",
                baslik: "Yazar olarak atandınız",
                ozet: "Tebrikler! Yönetici tarafından yazar olarak atandınız. Artık içerik oluşturabilirsiniz.",
                mesaj: "Tebrikler! Yönetici tarafından yazar olarak atandınız. Artık içerik oluşturabilirsiniz.",
                kategoriAdi: "Yazarlık",
                haberId: null,
                haberSlug: "",
                gorsel: null,
                yazar: { ad: "Site Yönetimi", basHarf: "SY" },
                hedefUrl: "pages/yazar-panel.html"
            });
        }

        // Yeni haber onaylandığında engelli olmayan diğer tüm kullanıcılara toplu okunmamış haber bildirimi gönderir
        yeniHaberBildirimiOlustur(haber) {
            if (!haber || !haber.id) {
                return { basarili: false, mesaj: "Bildirim oluşturulacak haber geçersiz." };
            }

            const aktif = this.aktifKullaniciyiGetir();
            const yazarId = haber.yazar && haber.yazar.id ? haber.yazar.id : null;
            const hedefKullanicilar = this.kullanicilariGetir().filter((k) =>
                k &&
                k.id &&
                k.engelliMi !== true &&
                (!aktif || k.id !== aktif.id) &&
                (!yazarId || k.id !== yazarId)
            );
            if (hedefKullanicilar.length === 0) {
                return { basarili: true, veri: [] };
            }

            const simdi = new Date();
            const simdiMs = simdi.getTime();
            const gorselUrl = this.gorselUrlCoz(haber.kapakGorsel);
            const ozetMetni = haber.ozet || "Yeni bir haber yayınlandı — okumak için tıklayın.";
            const liste = this.tumBildirimleriGetir();
            const olusturulanlar = hedefKullanicilar.map((k, indeks) => ({
                id: `bildirim-${simdiMs}-${indeks}-${Math.random().toString(36).slice(2, 6)}`,
                kullaniciId: k.id,
                tur: "okunmamis_haber",
                tip: "yeni_haber",
                baslik: haber.baslik || "Yeni Haber Yayında",
                ozet: ozetMetni,
                mesaj: ozetMetni,
                kategoriAdi: haber.kategoriAdi || "Genel",
                haberId: haber.id,
                haberSlug: haber.slug || "",
                gorsel: gorselUrl,
                yazar: haber.yazar || { ad: "Tekno Bilim", basHarf: "TB" },
                hedefUrl: `pages/haber-detay.html?id=${encodeURIComponent(haber.id)}`,
                tarih: isoTarih(simdi),
                tarihMetin: bugununTarihiMetin(simdi),
                goreceliTarih: "Az önce",
                olusturmaZamani: simdi.toISOString(),
                _olusturmaMs: simdiMs,
                okundu: false
            }));

            const guncelListe = [...olusturulanlar, ...liste];
            if (!this._yaz(DEPO_ANAHTARLARI.bildirimler, guncelListe)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle bildirimler kaydedilemedi." };
            }

            global.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti", {
                detail: { haberId: haber.id, islem: "topluOlustur", adet: olusturulanlar.length }
            }));

            return { basarili: true, veri: olusturulanlar };
        }

        // Tek bir bildirimi okundu/okunmadı durumuna çevirir ve rozet sayacını yeniler
        bildirimOkunduIsaretle(bildirimId, okundu = true) {
            const liste = this.tumBildirimleriGetir();
            const indeks = liste.findIndex((b) => b && b.id === bildirimId);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Bildirim bulunamadı." };
            }

            liste[indeks] = {
                ...liste[indeks],
                okundu: Boolean(okundu)
            };

            if (!this._yaz(DEPO_ANAHTARLARI.bildirimler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle bildirim güncellenemedi." };
            }

            global.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti", {
                detail: { id: bildirimId, okundu: Boolean(okundu), islem: "okundu" }
            }));

            return { basarili: true, veri: liste[indeks] };
        }

        // Bildirimi yeniden okunmamış (yeni) durumuna döndürür
        bildirimOkunmadiIsaretle(bildirimId) {
            return this.bildirimOkunduIsaretle(bildirimId, false);
        }

        // Kullanıcının tüm bildirimlerini tek seferde okundu olarak işaretler
        tumBildirimleriOkunduIsaretle(kullaniciId = null) {
            const aktif = this.aktifKullaniciyiGetir();
            const hedefId = kullaniciId || (aktif && aktif.id);
            if (!hedefId) {
                return { basarili: false, mesaj: "Aktif kullanıcı bulunamadı." };
            }

            const liste = this.tumBildirimleriGetir();
            let guncellenenSayi = 0;
            const guncelListe = liste.map((b) => {
                if (b && (b.kullaniciId === hedefId || b.kullaniciId === "*") && !b.okundu && !b.okunduMu) {
                    guncellenenSayi += 1;
                    return { ...b, okundu: true };
                }
                return b;
            });

            this._yaz(DEPO_ANAHTARLARI.bildirimler, guncelListe);
            global.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti", {
                detail: { kullaniciId: hedefId, islem: "tumuOkundu", adet: guncellenenSayi }
            }));

            return { basarili: true, adet: guncellenenSayi };
        }

        // Seçilen bildirimi depodan kaldırır ve rozet güncelleme olayını tetikler
        bildirimSil(bildirimId) {
            const liste = this.tumBildirimleriGetir();
            const yeniListe = liste.filter((b) => b && b.id !== bildirimId);
            if (yeniListe.length === liste.length) {
                return { basarili: false, mesaj: "Silinecek bildirim bulunamadı." };
            }
            this._yaz(DEPO_ANAHTARLARI.bildirimler, yeniListe);
            global.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti", {
                detail: { id: bildirimId, islem: "sil" }
            }));
            return { basarili: true };
        }

        // Hedef kullanıcının tüm bildirimlerini temizler
        tumBildirimleriSil(kullaniciId = null) {
            const aktif = this.aktifKullaniciyiGetir();
            const hedefId = kullaniciId || (aktif && aktif.id);
            if (!hedefId) {
                return { basarili: false, mesaj: "Aktif kullanıcı bulunamadı." };
            }
            const liste = this.tumBildirimleriGetir();
            const yeniListe = liste.filter((b) => b && b.kullaniciId !== hedefId);
            const silinenSayi = liste.length - yeniListe.length;
            this._yaz(DEPO_ANAHTARLARI.bildirimler, yeniListe);
            global.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti", {
                detail: { kullaniciId: hedefId, islem: "tumuSil", adet: silinenSayi }
            }));
            return { basarili: true, adet: silinenSayi };
        }

        // ==================== ETİKET YÖNETİMİ İŞLEMLERİ ====================

        // Kayıtlı etiketlerle haberlerde geçen etiketleri birleştirip her etiket için kullanım sayısını döndürür
        etiketleriGetir() {
            const kayitliEtiketler = this._oku(
                DEPO_ANAHTARLARI.etiketler,
                this._yedekListeyiAl("etiketler", YEDEK_VERILER.etiketler)
            );
            const tumHaberler = this.tumHaberleriGetir(false);
            const etiketHaritasi = new Map();

            // Önce etiketler deposunda tanımlı etiketleri haritaya yerleştirir
            if (Array.isArray(kayitliEtiketler)) {
                kayitliEtiketler.forEach((oge) => {
                    const hamAd = typeof oge === "string" ? oge : (oge && oge.ad);
                    const temizAd = String(hamAd || "").replace(/^#/, "").trim();
                    if (!temizAd) return;
                    const anahtar = turkceKucult(temizAd);
                    if (!etiketHaritasi.has(anahtar)) {
                        const slug = (oge && oge.slug) || slugOlustur(temizAd);
                        etiketHaritasi.set(anahtar, {
                            id: (oge && oge.id) || slug,
                            ad: temizAd,
                            slug: slug,
                            haberSayisi: 0,
                            kullanimSayisi: 0,
                            yayindaHaberSayisi: 0
                        });
                    }
                });
            }

            // Ardından tüm haberlerdeki etiketleri tarayarak kullanım ve yayındaki haber sayılarını artırır
            tumHaberler.forEach((haber) => {
                if (!haber || !Array.isArray(haber.etiketler)) return;
                const yayindaMi = (haber.durum || "yayinda") === "yayinda";
                const haberdekiTekil = new Set();

                haber.etiketler.forEach((hamEtiket) => {
                    const temizAd = String(hamEtiket || "").replace(/^#/, "").trim();
                    if (!temizAd) return;
                    const anahtar = turkceKucult(temizAd);
                    if (haberdekiTekil.has(anahtar)) return;
                    haberdekiTekil.add(anahtar);

                    if (!etiketHaritasi.has(anahtar)) {
                        const slug = slugOlustur(temizAd);
                        etiketHaritasi.set(anahtar, {
                            id: slug,
                            ad: temizAd,
                            slug: slug,
                            haberSayisi: 0,
                            kullanimSayisi: 0,
                            yayindaHaberSayisi: 0
                        });
                    }
                    const kayit = etiketHaritasi.get(anahtar);
                    kayit.haberSayisi += 1;
                    kayit.kullanimSayisi = kayit.haberSayisi;
                    if (yayindaMi) {
                        kayit.yayindaHaberSayisi += 1;
                    }
                });
            });

            return Array.from(etiketHaritasi.values()).sort((a, b) =>
                a.ad.localeCompare(b.ad, "tr-TR")
            );
        }

        // Yeni etiket ekler; büyük/küçük harf duyarsız mükerrer kontrolü yapar
        etiketEkle(etiketVerisi) {
            const hamAd = typeof etiketVerisi === "string" ? etiketVerisi : (etiketVerisi && etiketVerisi.ad);
            const temizAd = String(hamAd || "").replace(/^#/, "").trim();
            if (!temizAd) {
                return { basarili: false, mesaj: "Etiket adı boş olamaz." };
            }

            const mevcutlar = this.etiketleriGetir();
            const yeniAnahtar = turkceKucult(temizAd);
            if (mevcutlar.some((e) => turkceKucult(e.ad) === yeniAnahtar)) {
                return { basarili: false, mesaj: "Bu etiket zaten mevcut." };
            }

            const kayitli = this._oku(
                DEPO_ANAHTARLARI.etiketler,
                this._yedekListeyiAl("etiketler", YEDEK_VERILER.etiketler)
            );
            const liste = Array.isArray(kayitli) ? kayitli : [];
            const yeniEtiket = {
                id: slugOlustur(temizAd),
                ad: temizAd
            };
            liste.push(yeniEtiket);

            if (!this._yaz(DEPO_ANAHTARLARI.etiketler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle etiket eklenemedi." };
            }

            global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti", {
                detail: { islem: "ekle", etiket: yeniEtiket }
            }));

            return {
                basarili: true,
                veri: { ...yeniEtiket, haberSayisi: 0, yayindaHaberSayisi: 0 },
                mesaj: `"${temizAd}" etiketi eklendi.`
            };
        }

        // Etiket adını hem etiket deposunda hem de bu etiketi kullanan tüm haberlerde günceller
        etiketGuncelle(eskiAdVeyaId, yeniAdVeyaVeri) {
            const eskiTemiz = String(eskiAdVeyaId || "").replace(/^#/, "").trim();
            const hamYeni = typeof yeniAdVeyaVeri === "string"
                ? yeniAdVeyaVeri
                : (yeniAdVeyaVeri && yeniAdVeyaVeri.ad);
            const yeniTemiz = String(hamYeni || "").replace(/^#/, "").trim();

            if (!eskiTemiz) {
                return { basarili: false, mesaj: "Güncellenecek etiket belirtilmelidir." };
            }
            if (!yeniTemiz) {
                return { basarili: false, mesaj: "Yeni etiket adı boş olamaz." };
            }

            const tumEtiketler = this.etiketleriGetir();
            const hedef = tumEtiketler.find((e) =>
                turkceKucult(e.ad) === turkceKucult(eskiTemiz) || e.id === eskiTemiz
            );
            if (!hedef) {
                return { basarili: false, mesaj: "Güncellenecek etiket bulunamadı." };
            }

            const eskiAnahtar = turkceKucult(hedef.ad);
            const yeniAnahtar = turkceKucult(yeniTemiz);
            if (tumEtiketler.some((e) => turkceKucult(e.ad) === yeniAnahtar && turkceKucult(e.ad) !== eskiAnahtar)) {
                return { basarili: false, mesaj: "Bu isimde başka bir etiket zaten mevcut." };
            }

            // 1. Etiket deposunu güncelle
            const kayitli = this._oku(
                DEPO_ANAHTARLARI.etiketler,
                this._yedekListeyiAl("etiketler", YEDEK_VERILER.etiketler)
            );
            const temizEtiketListesi = (Array.isArray(kayitli) ? kayitli : []).filter((oge) => {
                const ad = typeof oge === "string" ? oge : (oge && oge.ad);
                const kucuk = turkceKucult(String(ad || "").replace(/^#/, "").trim());
                return kucuk !== eskiAnahtar && kucuk !== yeniAnahtar && (!oge || oge.id !== hedef.id);
            });
            const guncelEtiket = { id: slugOlustur(yeniTemiz), ad: yeniTemiz };
            temizEtiketListesi.push(guncelEtiket);

            if (!this._yaz(DEPO_ANAHTARLARI.etiketler, temizEtiketListesi)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle etiket güncellenemedi." };
            }

            // 2. Tüm haberlerdeki ilgili etiketleri senkronize et
            const haberler = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            let guncellenenHaberSayisi = 0;
            const guncelHaberler = haberler.map((haber) => {
                if (!haber || !Array.isArray(haber.etiketler)) return haber;
                let degisti = false;
                const gorulenler = new Set();
                const yeniHaberEtiketleri = [];

                haber.etiketler.forEach((hamEt) => {
                    const etStr = String(hamEt || "").replace(/^#/, "").trim();
                    if (!etStr) return;
                    const etAnahtar = turkceKucult(etStr);
                    const nihaiAd = etAnahtar === eskiAnahtar ? yeniTemiz : etStr;
                    if (etAnahtar === eskiAnahtar) degisti = true;
                    const nihaiAnahtar = turkceKucult(nihaiAd);
                    if (!gorulenler.has(nihaiAnahtar)) {
                        gorulenler.add(nihaiAnahtar);
                        yeniHaberEtiketleri.push(nihaiAd);
                    }
                });

                if (degisti) {
                    guncellenenHaberSayisi += 1;
                    return { ...haber, etiketler: yeniHaberEtiketleri };
                }
                return haber;
            });

            if (guncellenenHaberSayisi > 0) {
                this._yaz(DEPO_ANAHTARLARI.haberler, guncelHaberler);
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                    detail: { islem: "etiketGuncelle", eskiAd: hedef.ad, yeniAd: yeniTemiz }
                }));
            }

            global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti", {
                detail: { islem: "guncelle", eskiAd: hedef.ad, yeniAd: yeniTemiz }
            }));

            const guncelOzet = this.etiketleriGetir().find((e) => turkceKucult(e.ad) === yeniAnahtar) || {
                ...guncelEtiket,
                haberSayisi: guncellenenHaberSayisi,
                yayindaHaberSayisi: 0
            };

            return {
                basarili: true,
                veri: guncelOzet,
                guncellenenHaberSayisi,
                mesaj: `"${hedef.ad}" etiketi "${yeniTemiz}" olarak güncellendi.`
            };
        }

        // Etiketi etiket deposundan ve bağlı olduğu bütün haberlerin etiket listesinden temizler
        etiketSil(etiketAdVeyaId) {
            const temizHedef = String(etiketAdVeyaId || "").replace(/^#/, "").trim();
            if (!temizHedef) {
                return { basarili: false, mesaj: "Silinecek etiket belirtilmelidir." };
            }

            const tumEtiketler = this.etiketleriGetir();
            const hedef = tumEtiketler.find((e) =>
                turkceKucult(e.ad) === turkceKucult(temizHedef) || e.id === temizHedef
            );
            if (!hedef) {
                return { basarili: false, mesaj: "Silinecek etiket bulunamadı." };
            }

            const hedefAnahtar = turkceKucult(hedef.ad);

            // 1. Etiket deposundan çıkar
            const kayitli = this._oku(
                DEPO_ANAHTARLARI.etiketler,
                this._yedekListeyiAl("etiketler", YEDEK_VERILER.etiketler)
            );
            const guncelEtiketDeposu = (Array.isArray(kayitli) ? kayitli : []).filter((oge) => {
                const ad = typeof oge === "string" ? oge : (oge && oge.ad);
                const kucuk = turkceKucult(String(ad || "").replace(/^#/, "").trim());
                return kucuk !== hedefAnahtar && (!oge || oge.id !== hedef.id);
            });
            this._yaz(DEPO_ANAHTARLARI.etiketler, guncelEtiketDeposu);

            // 2. Haberlerdeki ilgili etiketi temizle
            const haberler = this._oku(DEPO_ANAHTARLARI.haberler, this._yedekListeyiAl("haberler", YEDEK_VERILER.haberler));
            let etkilenenHaberSayisi = 0;
            const guncelHaberler = haberler.map((haber) => {
                if (!haber || !Array.isArray(haber.etiketler)) return haber;
                const filtrelenmis = haber.etiketler.filter((hamEt) => {
                    const etAnahtar = turkceKucult(String(hamEt || "").replace(/^#/, "").trim());
                    return etAnahtar !== hedefAnahtar;
                });
                if (filtrelenmis.length !== haber.etiketler.length) {
                    etkilenenHaberSayisi += 1;
                    return { ...haber, etiketler: filtrelenmis };
                }
                return haber;
            });

            if (etkilenenHaberSayisi > 0) {
                this._yaz(DEPO_ANAHTARLARI.haberler, guncelHaberler);
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti", {
                    detail: { islem: "etiketSil", etiket: hedef.ad }
                }));
            }

            global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti", {
                detail: { islem: "sil", etiket: hedef.ad }
            }));

            return {
                basarili: true,
                etkilenenHaberSayisi,
                mesaj: `"${hedef.ad}" etiketi silindi.`
            };
        }

        // ==================== İLETİŞİM & BÜLTEN İŞLEMLERİ ====================

        _iletisimZamanDamgasi(tarihObj = new Date()) {
            const t = tarihObj instanceof Date ? tarihObj : new Date();
            const saat = String(t.getHours()).padStart(2, "0");
            const dakika = String(t.getMinutes()).padStart(2, "0");
            return `${bugununTarihiMetin(t)} ${saat}:${dakika}`;
        }

        _iletisimKaydiniNormalizeEt(kayit) {
            if (!kayit || typeof kayit !== "object") return null;
            const takipEdilebilir = kayit.takipEdilebilir !== undefined
                ? Boolean(kayit.takipEdilebilir)
                : Boolean(kayit.takipKodu || kayit.takipSifresi);
            const gecerliDurumlar = ["beklemede", "inceleniyor", "yanitlandi", "kapatildi", "arsivlendi", "spam"];
            const durum = gecerliDurumlar.includes(kayit.durum) ? kayit.durum : "beklemede";
            return {
                id: String(kayit.id || ("mesaj-" + Date.now())),
                adSoyad: String(kayit.adSoyad || "").trim(),
                eposta: String(kayit.eposta || "").trim(),
                konu: String(kayit.konu || "diger").trim(),
                oncelik: String(kayit.oncelik || "normal"),
                mesaj: String(kayit.mesaj || "").trim(),
                tarih: String(kayit.tarih || bugununTarihiMetin(new Date())),
                guncellemeTarihi: String(kayit.guncellemeTarihi || kayit.tarih || bugununTarihiMetin(new Date())),
                olusturmaZamani: kayit.olusturmaZamani || new Date().toISOString(),
                kullaniciId: kayit.kullaniciId ? String(kayit.kullaniciId) : null,
                takipEdilebilir,
                takipKodu: takipEdilebilir ? String(kayit.takipKodu || "").trim().toUpperCase() : "",
                takipSifresi: takipEdilebilir ? String(kayit.takipSifresi || "") : "",
                durum,
                okundu: Boolean(kayit.okundu),
                yanitlar: Array.isArray(kayit.yanitlar) ? kayit.yanitlar : [],
                islemGecmisi: Array.isArray(kayit.islemGecmisi) ? kayit.islemGecmisi : []
            };
        }

        _benzersizTakipKoduUret(liste) {
            const mevcutKodlar = new Set(
                (Array.isArray(liste) ? liste : [])
                    .map((m) => String((m && m.takipKodu) || "").toUpperCase())
                    .filter(Boolean)
            );
            for (let i = 0; i < 30; i += 1) {
                const kod = "TBD-" + String(100000 + Math.floor(Math.random() * 900000));
                if (!mevcutKodlar.has(kod)) return kod;
            }
            return "TBD-" + Date.now().toString().slice(-6);
        }

        iletisimMesajiEkle(mesajVerisi) {
            const liste = this.iletisimMesajlariniGetir();
            const aktif = this.aktifKullaniciyiGetir();
            const takipEdilebilir = mesajVerisi && mesajVerisi.takipEdilebilir !== false;
            const simdi = new Date();
            const bugunMetin = bugununTarihiMetin(simdi);
            const zamanDamgasi = this._iletisimZamanDamgasi(simdi);
            const adSoyad = String(mesajVerisi.adSoyad || "").trim();

            const kayit = {
                id: "mesaj-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
                adSoyad,
                eposta: String(mesajVerisi.eposta || "").trim(),
                konu: String(mesajVerisi.konu || "diger").trim(),
                oncelik: String(mesajVerisi.oncelik || "normal"),
                mesaj: String(mesajVerisi.mesaj || "").trim(),
                tarih: bugunMetin,
                guncellemeTarihi: bugunMetin,
                olusturmaZamani: simdi.toISOString(),
                kullaniciId: aktif && aktif.id ? String(aktif.id) : null,
                takipEdilebilir,
                takipKodu: takipEdilebilir ? this._benzersizTakipKoduUret(liste) : "",
                takipSifresi: takipEdilebilir ? String(mesajVerisi.takipSifresi || "") : "",
                durum: "beklemede",
                okundu: false,
                yanitlar: [],
                islemGecmisi: [
                    {
                        tarih: zamanDamgasi,
                        islem: "Talep oluşturuldu",
                        yapan: adSoyad || "Kullanıcı",
                        durum: "beklemede"
                    }
                ]
            };
            liste.unshift(kayit);
            this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, liste);
            global.dispatchEvent(new CustomEvent("tbd:iletisimDegisti", {
                detail: { id: kayit.id, islem: "ekle" }
            }));
            return { basarili: true, veri: kayit };
        }

        iletisimMesajlariniGetir() {
            const hamListe = this._oku(DEPO_ANAHTARLARI.iletisimMesajlari, []);
            if (!Array.isArray(hamListe)) return [];
            return hamListe.map((k) => this._iletisimKaydiniNormalizeEt(k)).filter(Boolean);
        }

        iletisimMesajiSorgula(kimlik, sifre) {
            const temizKimlik = String(kimlik || "").trim().toLowerCase();
            const hamSifre = String(sifre || "");
            if (!temizKimlik || !hamSifre) {
                return { basarili: false, veriler: [], mesaj: "Lütfen talep kodu/e-posta ve takip şifresini girin." };
            }

            const liste = this.iletisimMesajlariniGetir();
            const kimlikEslesenler = liste.filter((m) =>
                m.takipKodu.toLowerCase() === temizKimlik ||
                m.eposta.toLowerCase() === temizKimlik
            );

            if (kimlikEslesenler.length === 0) {
                return { basarili: false, veriler: [], mesaj: "Bu talep kodu veya e-posta adresi ile eşleşen bir kayıt bulunamadı." };
            }

            const takipEdilebilirOlanlar = kimlikEslesenler.filter((m) => m.takipEdilebilir);
            if (takipEdilebilirOlanlar.length === 0) {
                return { basarili: false, veriler: [], mesaj: "Bu iletişim kaydı 'takip edilemez' olarak gönderildiği için durum sorgulaması yapılamaz." };
            }

            const dogrulananlar = takipEdilebilirOlanlar.filter((m) => m.takipSifresi === hamSifre);
            if (dogrulananlar.length === 0) {
                return { basarili: false, veriler: [], mesaj: "Talep takip şifresi hatalı. Lütfen şifrenizi kontrol edin." };
            }

            return { basarili: true, veriler: dogrulananlar };
        }

        kullanicininIletisimMesajlariniGetir(kullaniciId) {
            const hedefId = String(kullaniciId || "").trim();
            if (!hedefId) return [];
            return this.iletisimMesajlariniGetir().filter((m) => m.kullaniciId === hedefId);
        }

        iletisimMesajiGuncelle(id, guncelVeri) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Bu işlem için admin yetkisi gerekir." };
            }
            const liste = this.iletisimMesajlariniGetir();
            const indeks = liste.findIndex((m) => m.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "İletişim talebi bulunamadı." };
            }

            const mevcut = liste[indeks];
            const aktifAdmin = this.aktifKullaniciyiGetir();
            const adminAd = (aktifAdmin && aktifAdmin.adSoyad) || "Site Yönetimi";
            const adminId = (aktifAdmin && aktifAdmin.id) || "admin";
            const simdi = new Date();
            const zamanDamgasi = this._iletisimZamanDamgasi(simdi);

            const gecerliDurumlar = ["beklemede", "inceleniyor", "yanitlandi", "kapatildi", "arsivlendi", "spam"];
            const yeniDurum = (guncelVeri && gecerliDurumlar.includes(guncelVeri.durum))
                ? guncelVeri.durum
                : mevcut.durum;
            const yeniOkundu = guncelVeri && guncelVeri.okundu !== undefined ? Boolean(guncelVeri.okundu) : mevcut.okundu;

            const gecmis = [...(Array.isArray(mevcut.islemGecmisi) ? mevcut.islemGecmisi : [])];
            if (yeniDurum !== mevcut.durum) {
                gecmis.push({
                    tarih: zamanDamgasi,
                    islem: "Durum değiştirildi",
                    yapan: adminAd,
                    adminId,
                    oncekiDurum: mevcut.durum,
                    durum: yeniDurum
                });
            } else if (!mevcut.okundu && yeniOkundu) {
                gecmis.push({
                    tarih: zamanDamgasi,
                    islem: "Talep görüntülendi (okundu)",
                    yapan: adminAd,
                    adminId,
                    durum: yeniDurum
                });
            }

            liste[indeks] = {
                ...mevcut,
                durum: yeniDurum,
                okundu: yeniOkundu,
                guncellemeTarihi: bugununTarihiMetin(simdi),
                islemGecmisi: gecmis
            };

            this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, liste);
            global.dispatchEvent(new CustomEvent("tbd:iletisimDegisti", {
                detail: { id, islem: "guncelle" }
            }));
            return { basarili: true, veri: liste[indeks] };
        }

        iletisimMesajiYanitla(id, yanitMetni, yeniDurum = "yanitlandi") {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Talepleri yalnızca adminler yanıtlayabilir." };
            }
            const temizYanit = String(yanitMetni || "").trim();
            if (temizYanit.length < 3) {
                return { basarili: false, mesaj: "Lütfen en az 3 karakterlik bir yanıt yazın." };
            }

            const liste = this.iletisimMesajlariniGetir();
            const indeks = liste.findIndex((m) => m.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "İletişim talebi bulunamadı." };
            }

            const mevcut = liste[indeks];
            const kapaliDurumlar = ["kapatildi", "arsivlendi", "spam"];
            if (kapaliDurumlar.includes(mevcut.durum)) {
                return {
                    basarili: false,
                    mesaj: "Kapatılmış, arşivlenmiş veya spam olarak işaretlenmiş taleplere yanıt verilemez. Yanıt vermek için önce talebin durumunu yeniden açmalısınız."
                };
            }

            const aktifAdmin = this.aktifKullaniciyiGetir();
            const adminAd = aktifAdmin ? aktifAdmin.adSoyad : "Site Yönetimi";
            const adminId = aktifAdmin ? aktifAdmin.id : "admin";
            const simdi = new Date();
            const bugunMetin = bugununTarihiMetin(simdi);
            const zamanDamgasi = this._iletisimZamanDamgasi(simdi);
            const gecerliDurumlar = ["beklemede", "inceleniyor", "yanitlandi", "kapatildi", "arsivlendi", "spam"];
            const hedefDurum = gecerliDurumlar.includes(yeniDurum) ? yeniDurum : "yanitlandi";

            const yeniYanit = {
                id: "yanit-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
                gonderenTipi: "admin",
                adminId,
                adminAd,
                metin: temizYanit,
                tarih: bugunMetin
            };

            const guncelYanitlar = [...(Array.isArray(mevcut.yanitlar) ? mevcut.yanitlar : []), yeniYanit];
            const gecmis = [
                ...(Array.isArray(mevcut.islemGecmisi) ? mevcut.islemGecmisi : []),
                {
                    tarih: zamanDamgasi,
                    islem: "Yanıt gönderildi",
                    yapan: adminAd,
                    adminId,
                    oncekiDurum: mevcut.durum,
                    durum: hedefDurum
                }
            ];
            liste[indeks] = {
                ...mevcut,
                durum: hedefDurum,
                okundu: true,
                guncellemeTarihi: bugunMetin,
                yanitlar: guncelYanitlar,
                islemGecmisi: gecmis
            };

            this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, liste);

            if (mevcut.kullaniciId) {
                const kodEk = mevcut.takipKodu ? ` (${mevcut.takipKodu})` : "";
                const hedefUrl = mevcut.takipKodu
                    ? `pages/iletisim.html?takip=${encodeURIComponent(mevcut.takipKodu)}`
                    : "pages/iletisim.html#sorgula";
                this.bildirimOlustur({
                    kullaniciId: mevcut.kullaniciId,
                    tur: "iletisim_yanit",
                    tip: "iletisim_yanit",
                    baslik: `İletişim talebiniz yanıtlandı${kodEk}`,
                    ozet: temizYanit.length > 140 ? `${temizYanit.slice(0, 140)}…` : temizYanit,
                    mesaj: temizYanit,
                    kategoriAdi: "Destek Yanıtı",
                    haberId: null,
                    gorsel: null,
                    yazar: { ad: adminAd, basHarf: "SY" },
                    hedefUrl
                });
            }

            global.dispatchEvent(new CustomEvent("tbd:iletisimDegisti", {
                detail: { id, islem: "yanitla" }
            }));
            return { basarili: true, veri: liste[indeks] };
        }

        iletisimMesajiKullaniciYanitla(id, yanitMetni, dogrulama = {}) {
            const temizYanit = String(yanitMetni || "").trim();
            if (temizYanit.length < 3) {
                return { basarili: false, mesaj: "Lütfen en az 3 karakterlik bir cevap yazın." };
            }
            if (temizYanit.length > 500) {
                return { basarili: false, mesaj: "Cevabınız en fazla 500 karakter olabilir." };
            }

            const liste = this.iletisimMesajlariniGetir();
            const indeks = liste.findIndex((m) => m.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "İletişim talebi bulunamadı." };
            }

            const mevcut = liste[indeks];
            const kapaliDurumlar = ["kapatildi", "arsivlendi", "spam"];
            if (kapaliDurumlar.includes(mevcut.durum)) {
                return { basarili: false, mesaj: "Bu talep kapatıldığı için yeni cevap gönderilemez." };
            }

            if (!Array.isArray(mevcut.yanitlar) || mevcut.yanitlar.length === 0) {
                return { basarili: false, mesaj: "Önce yönetim yanıtı geldikten sonra cevap yazabilirsiniz." };
            }

            const aktif = this.aktifKullaniciyiGetir();
            const sahipUyeMi = Boolean(aktif && aktif.id && mevcut.kullaniciId && aktif.id === mevcut.kullaniciId);
            const takipSifresiDogruMu = Boolean(
                mevcut.takipEdilebilir &&
                dogrulama &&
                typeof dogrulama.takipSifresi === "string" &&
                dogrulama.takipSifresi === mevcut.takipSifresi
            );

            if (!sahipUyeMi && !takipSifresiDogruMu) {
                return { basarili: false, mesaj: "Bu talebe cevap yazmak için yetkiniz bulunmuyor." };
            }

            const simdi = new Date();
            const bugunMetin = bugununTarihiMetin(simdi);
            const zamanDamgasi = this._iletisimZamanDamgasi(simdi);
            const gonderenAd = (aktif && aktif.adSoyad) || mevcut.adSoyad || "Kullanıcı";

            const yeniYanit = {
                id: "yanit-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
                gonderenTipi: "kullanici",
                yazarId: (aktif && aktif.id) || mevcut.kullaniciId || null,
                adminId: null,
                adminAd: gonderenAd,
                metin: temizYanit,
                tarih: bugunMetin
            };

            const guncelYanitlar = [...mevcut.yanitlar, yeniYanit];
            const gecmis = [
                ...(Array.isArray(mevcut.islemGecmisi) ? mevcut.islemGecmisi : []),
                {
                    tarih: zamanDamgasi,
                    islem: "Kullanıcı yanıt gönderdi",
                    yapan: gonderenAd,
                    oncekiDurum: mevcut.durum,
                    durum: "beklemede"
                }
            ];

            liste[indeks] = {
                ...mevcut,
                durum: "beklemede",
                okundu: false,
                guncellemeTarihi: bugunMetin,
                yanitlar: guncelYanitlar,
                islemGecmisi: gecmis
            };

            this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, liste);

            // Adminlere yeni kullanıcı cevabı bildirimi gönder
            const kodEk = mevcut.takipKodu ? ` (${mevcut.takipKodu})` : "";
            const basHarf = basHarfUret(gonderenAd);
            this.kullanicilariGetir()
                .filter((k) => k && k.rol === "admin" && k.engelliMi !== true && (!aktif || k.id !== aktif.id))
                .forEach((admin) => {
                    this.bildirimOlustur({
                        kullaniciId: admin.id,
                        tur: "iletisim_kullanici_yanit",
                        tip: "iletisim_kullanici_yanit",
                        baslik: `İletişim talebine kullanıcı cevabı geldi${kodEk}`,
                        ozet: temizYanit.length > 140 ? `${temizYanit.slice(0, 140)}…` : temizYanit,
                        mesaj: temizYanit,
                        kategoriAdi: "İletişim Takibi",
                        haberId: null,
                        gorsel: null,
                        yazar: { ad: gonderenAd, basHarf },
                        hedefUrl: "admin/iletisim.html"
                    });
                });

            global.dispatchEvent(new CustomEvent("tbd:iletisimDegisti", {
                detail: { id, islem: "kullaniciYanitla" }
            }));
            return { basarili: true, veri: liste[indeks] };
        }

        iletisimMesajiSil() {
            return {
                basarili: false,
                mesaj: "Denetim ve hesap verebilirlik gereği iletişim talepleri kalıcı olarak silinemez. Bunun yerine 'Arşivlendi', 'Kapatıldı' veya 'Spam / Geçersiz' durumuna alabilirsiniz."
            };
        }

        bultenAboneEkle(eposta) {
            const temizEposta = String(eposta || "").trim().toLowerCase();
            if (!temizEposta) {
                return { basarili: false, mesaj: "Geçerli bir e-posta adresi girin." };
            }
            const liste = this.bultenAboneleriniGetir();
            if (liste.some((a) => a.eposta === temizEposta)) {
                return { basarili: false, mesaj: "Bu e-posta adresi haftalık bültenimize zaten kayıtlı." };
            }
            const kayit = { id: "abone-" + Date.now(), eposta: temizEposta, tarih: isoTarih(new Date()) };
            liste.push(kayit);
            this._yaz(DEPO_ANAHTARLARI.bultenAboneleri, liste);
            return { basarili: true, veri: kayit };
        }

        bultenAboneleriniGetir() {
            return this._oku(DEPO_ANAHTARLARI.bultenAboneleri, []);
        }

        // ==================== YEDEKLEME / JSON DIŞA-İÇE AKTARMA ====================

        // Bildirim ve etiket depoları dahil tüm uygulama verilerini tek JSON yedek paketinde dışa aktarır
        verileriDisaAktar() {
            const kayitliEtiketler = this._oku(
                DEPO_ANAHTARLARI.etiketler,
                this._yedekListeyiAl("etiketler", YEDEK_VERILER.etiketler)
            );
            return {
                disaAktarimTarihi: new Date().toISOString(),
                kategoriler: { surum: 1, veriler: this.kategorileriGetir() },
                haberler: { surum: 1, veriler: this.tumHaberleriGetir(false) },
                kullanicilar: { surum: 1, veriler: this.kullanicilariGetir() },
                bildirimler: { surum: 1, veriler: this.tumBildirimleriGetir() },
                etiketler: { surum: 1, veriler: Array.isArray(kayitliEtiketler) ? kayitliEtiketler : [] },
                iletisimMesajlari: this.iletisimMesajlariniGetir(),
                bultenAboneleri: this.bultenAboneleriniGetir()
            };
        }

        // JSON yedek paketindeki tüm depoları (bildirimler ve etiketler dahil) localStorage'a geri yükler
        verileriIceAktar(paket) {
            if (!paket || typeof paket !== "object") {
                return { basarili: false, mesaj: "Geçersiz yedek paketi." };
            }
            if (paket.kategoriler && Array.isArray(paket.kategoriler.veriler)) {
                this._yaz(DEPO_ANAHTARLARI.kategoriler, paket.kategoriler.veriler);
            }
            if (paket.haberler && Array.isArray(paket.haberler.veriler)) {
                this._yaz(DEPO_ANAHTARLARI.haberler, paket.haberler.veriler);
            }
            if (paket.kullanicilar && Array.isArray(paket.kullanicilar.veriler)) {
                this._yaz(DEPO_ANAHTARLARI.kullanicilar, paket.kullanicilar.veriler);
            }
            if (paket.bildirimler && Array.isArray(paket.bildirimler.veriler)) {
                this._yaz(DEPO_ANAHTARLARI.bildirimler, paket.bildirimler.veriler);
            } else if (Array.isArray(paket.bildirimler)) {
                this._yaz(DEPO_ANAHTARLARI.bildirimler, paket.bildirimler);
            }
            if (paket.etiketler && Array.isArray(paket.etiketler.veriler)) {
                this._yaz(DEPO_ANAHTARLARI.etiketler, paket.etiketler.veriler);
            } else if (Array.isArray(paket.etiketler)) {
                this._yaz(DEPO_ANAHTARLARI.etiketler, paket.etiketler);
            }
            if (Array.isArray(paket.iletisimMesajlari)) {
                this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, paket.iletisimMesajlari);
            }
            if (Array.isArray(paket.bultenAboneleri)) {
                this._yaz(DEPO_ANAHTARLARI.bultenAboneleri, paket.bultenAboneleri);
            }
            return { basarili: true };
        }

        async varsayilanaSifirla() {
            Object.values(DEPO_ANAHTARLARI).forEach((anahtar) => {
                localStorage.removeItem(anahtar);
                localStorage.removeItem(this._surumAnahtari(anahtar));
                localStorage.removeItem(this._imzaAnahtari(anahtar));
                localStorage.removeItem(this._seedIdAnahtari(anahtar));
            });
            this._hazirlikPromise = null;
            this.hazirMi = false;
            return this.hazirla();
        }
    }

    global.VeriYoneticisi = new VeriYoneticisiSinifi();
})(window);
