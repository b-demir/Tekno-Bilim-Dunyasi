// Ön yüz (frontend) veri yönetim katmanı:
// Başlangıç verilerini data/*.json dosyalarından fetch ile yükler ve tarayıcının localStorage alanında yönetir.
// Böylece backend olmadan localhost üzerinde haber, kategori, kullanıcı, yorum ve iletişim verileri kalıcı olarak işlenebilir.

(function (global) {
    "use strict";

    // localStorage anahtar sabitleri
    const DEPO_ANAHTARLARI = {
        kategoriler: "tbd_kategoriler",
        haberler: "tbd_haberler",
        kullanicilar: "tbd_kullanicilar",
        aktifKullanici: "tbd_aktif_kullanici",
        iletisimMesajlari: "tbd_iletisim_mesajlari",
        bultenAboneleri: "tbd_bulten_aboneleri"
    };

    // JSON seed dosya yolları (HTML sayfalarındaki <base> etiketi sayesinde proje kökünden çözülür)
    const JSON_YOLLARI = {
        kategoriler: "data/kategoriler.json",
        haberler: "data/haberler.json",
        kullanicilar: "data/kullanicilar.json"
    };

    // Site yanlışlıkla localhost yerine doğrudan dosya sisteminden (file://) açılırsa kullanılacak minimal yedek veriler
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
                        metin: "Sayfa dosya sistemi (file://) üzerinden açıldığı için JSON dosyaları tarayıcı güvenliği nedeniyle doğrudan yüklenemedi. Tüm özellikleri görmek için projeyi localhost (örneğin VS Code Live Server) üzerinden açabilirsiniz."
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
            }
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

        // Tek bir JSON seed dosyasını fetch edip sürüm veya içerik imzası değiştiyse localStorage'ı günceller
        async _seedYukle(anahtar, dosyaYolu, yedekListe) {
            const mevcutHam = localStorage.getItem(anahtar);
            const mevcutSurum = Number(localStorage.getItem(this._surumAnahtari(anahtar)) || 0);
            const mevcutImza = localStorage.getItem(this._imzaAnahtari(anahtar)) || "";

            try {
                const yanit = await fetch(dosyaYolu, { cache: "no-store" });
                if (!yanit.ok) {
                    throw new Error(`HTTP ${yanit.status} - ${dosyaYolu}`);
                }
                const hamMetin = await yanit.text();
                const jsonVeri = JSON.parse(hamMetin);
                const gelenSurum = Number(jsonVeri.surum || 1);
                const gelenVeriler = Array.isArray(jsonVeri.veriler) ? jsonVeri.veriler : [];
                const gelenImza = metinImzasi(hamMetin);

                // İlk yüklemede, sürüm artışında veya JSON içeriği elle düzenlendiğinde önbelleği yenile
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
                            .map((oge) => (
                                anahtar === DEPO_ANAHTARLARI.kullanicilar && typeof oge.yazarMi !== "boolean"
                                    ? { ...oge, yazarMi: false }
                                    : oge
                            ))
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
                            if (guncelAktif) {
                                this._yaz(DEPO_ANAHTARLARI.aktifKullanici, this._guvenliKullaniciOzeti(guncelAktif));
                            } else {
                                localStorage.removeItem(DEPO_ANAHTARLARI.aktifKullanici);
                            }
                        }
                    }
                }
            } catch (hata) {
                // file:// veya ağ hatası durumunda mevcut veri yoksa gömülü yedek veriyi kullan
                this.yedekModda = true;
                if (!mevcutHam) {
                    this._yaz(anahtar, yedekListe);
                    localStorage.setItem(this._surumAnahtari(anahtar), "1");
                }
                console.info(
                    `[VeriYoneticisi] ${dosyaYolu} okunamadı (${hata.message}). ` +
                    "Localhost üzerinden çalıştırdığınızda JSON dosyaları doğrudan yüklenecektir."
                );
            }
        }

        // Tüm JSON veri dosyalarını bir kez yükleyip localStorage ile senkronize eder
        hazirla() {
            if (this._hazirlikPromise) {
                return this._hazirlikPromise;
            }

            this._hazirlikPromise = Promise.all([
                this._seedYukle(DEPO_ANAHTARLARI.kategoriler, JSON_YOLLARI.kategoriler, YEDEK_VERILER.kategoriler),
                this._seedYukle(DEPO_ANAHTARLARI.kullanicilar, JSON_YOLLARI.kullanicilar, YEDEK_VERILER.kullanicilar),
                this._seedYukle(DEPO_ANAHTARLARI.haberler, JSON_YOLLARI.haberler, YEDEK_VERILER.haberler)
            ]).then(() => {
                // İletişim ve bülten dizileri yoksa boş dizi olarak başlat
                if (!localStorage.getItem(DEPO_ANAHTARLARI.iletisimMesajlari)) {
                    this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, []);
                }
                if (!localStorage.getItem(DEPO_ANAHTARLARI.bultenAboneleri)) {
                    this._yaz(DEPO_ANAHTARLARI.bultenAboneleri, []);
                }
                this.hazirMi = true;
                return true;
            });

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
            const liste = this._oku(DEPO_ANAHTARLARI.kategoriler, YEDEK_VERILER.kategoriler);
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

        tumHaberleriGetir(sadeceYayinda = true) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler);
            const suzulmus = sadeceYayinda ? liste.filter((h) => h.durum !== "taslak") : liste;
            return suzulmus.sort((a, b) => String(b.yayinTarihi || "").localeCompare(String(a.yayinTarihi || "")));
        }

        haberGetir(idVeyaSlug) {
            const hedef = String(idVeyaSlug || "").trim();
            if (!hedef) return null;
            const liste = this.tumHaberleriGetir(false);
            return liste.find((h) => h.id === hedef || h.slug === hedef) || null;
        }

        haberleriFiltrele(filtre = {}) {
            const { kategoriId = "tumu", arama = "", etiket = "", sadeceYayinda = true } = filtre;
            let liste = this.tumHaberleriGetir(sadeceYayinda);

            if (kategoriId && kategoriId !== "tumu") {
                const arananKat = turkceKucult(kategoriId);
                liste = liste.filter((h) =>
                    turkceKucult(h.kategoriId) === arananKat ||
                    turkceKucult(h.kategoriAdi) === arananKat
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
                    const blokMetinleri = Array.isArray(h.icerikBloklari)
                        ? h.icerikBloklari.map((b) => [b.metin, b.baslik, ...(b.ogeler || [])].join(" ")).join(" ")
                        : "";
                    const aranacakMetin = turkceKucult([
                        h.baslik,
                        h.ozet,
                        h.kategoriAdi,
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

        haberEkle(haberVerisi) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler);
            const baslik = String(haberVerisi.baslik || "").trim();
            if (!baslik) {
                return { basarili: false, mesaj: "Haber başlığı boş olamaz." };
            }

            const kat = this.kategoriGetir(haberVerisi.kategoriId) || this.kategorileriGetir()[0];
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
                kategoriId: kat ? kat.id : "yapay-zeka",
                kategoriAdi: haberVerisi.kategoriAdi || (kat ? kat.ad : "Yapay Zeka"),
                yazar: secilenYazar,
                yayinTarihi: haberVerisi.yayinTarihi || isoTarih(simdi),
                yayinTarihiMetin: haberVerisi.yayinTarihiMetin || bugununTarihiMetin(simdi),
                goreceliTarih: haberVerisi.goreceliTarih || "Az önce",
                okumaSuresi: haberVerisi.okumaSuresi || "3 dk okuma",
                goruntulenme: Number(haberVerisi.goruntulenme || 1),
                durum: haberVerisi.durum || "yayinda",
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
            return { basarili: true, veri: yeniHaber };
        }

        haberGuncelle(id, guncelVeri) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler);
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Güncellenecek haber bulunamadı." };
            }

            const mevcut = liste[indeks];
            let kategoriAdi = guncelVeri.kategoriAdi || mevcut.kategoriAdi;
            if (guncelVeri.kategoriId && guncelVeri.kategoriId !== mevcut.kategoriId) {
                const kat = this.kategoriGetir(guncelVeri.kategoriId);
                if (kat) kategoriAdi = kat.ad;
            }

            liste[indeks] = {
                ...mevcut,
                ...guncelVeri,
                id: mevcut.id,
                kategoriAdi: kategoriAdi,
                yerlesim: {
                    ...mevcut.yerlesim,
                    ...(guncelVeri.yerlesim || {})
                }
            };

            if (!this._yaz(DEPO_ANAHTARLARI.haberler, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle haber güncellenemedi." };
            }
            return { basarili: true, veri: liste[indeks] };
        }

        haberSil(id) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler);
            const yeniListe = liste.filter((h) => h.id !== id);
            if (yeniListe.length === liste.length) {
                return { basarili: false, mesaj: "Silinecek haber bulunamadı." };
            }
            this._yaz(DEPO_ANAHTARLARI.haberler, yeniListe);
            return { basarili: true };
        }

        goruntulenmeArtir(id) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler);
            const indeks = liste.findIndex((h) => h.id === id);
            if (indeks === -1) return null;
            liste[indeks].goruntulenme = Number(liste[indeks].goruntulenme || 0) + 1;
            this._yaz(DEPO_ANAHTARLARI.haberler, liste);
            return liste[indeks].goruntulenme;
        }

        // ==================== YORUM İŞLEMLERİ ====================

        yorumEkle(haberId, yorumVerisi) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler);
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
            this._yaz(DEPO_ANAHTARLARI.haberler, liste);
            return { basarili: true, veri: yeniYorum, yorumlar: liste[indeks].yorumlar };
        }

        yorumSil(haberId, yorumId) {
            const liste = this._oku(DEPO_ANAHTARLARI.haberler, YEDEK_VERILER.haberler);
            const indeks = liste.findIndex((h) => h.id === haberId);
            if (indeks === -1) return { basarili: false, mesaj: "Haber bulunamadı." };
            const oncekiSayi = (liste[indeks].yorumlar || []).length;
            liste[indeks].yorumlar = (liste[indeks].yorumlar || []).filter((y) => y.id !== yorumId);
            if (liste[indeks].yorumlar.length === oncekiSayi) {
                return { basarili: false, mesaj: "Yorum bulunamadı." };
            }
            this._yaz(DEPO_ANAHTARLARI.haberler, liste);
            return { basarili: true };
        }

        // ==================== KULLANICI & OTURUM İŞLEMLERİ ====================

        kullanicilariGetir() {
            return this._oku(DEPO_ANAHTARLARI.kullanicilar, YEDEK_VERILER.kullanicilar);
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

            const oturumVerisi = this._guvenliKullaniciOzeti(eslesen);
            this._yaz(DEPO_ANAHTARLARI.aktifKullanici, oturumVerisi);
            return { basarili: true, veri: oturumVerisi };
        }

        _guvenliKullaniciOzeti(k) {
            return {
                id: k.id,
                adSoyad: k.adSoyad,
                kullaniciAdi: k.kullaniciAdi,
                eposta: k.eposta,
                rol: k.rol,
                yazarMi: Boolean(k.yazarMi),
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

        kullaniciYazarDurumuDegistir(id, yazarMi) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Yazar atama veya çıkarma işlemi yalnızca admin yetkisiyle yapılabilir." };
            }
            const liste = this.kullanicilariGetir();
            const indeks = liste.findIndex((k) => k.id === id);
            if (indeks === -1) {
                return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            }

            const yeniDurum = Boolean(yazarMi);
            liste[indeks].yazarMi = yeniDurum;
            if (!this._yaz(DEPO_ANAHTARLARI.kullanicilar, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle yazar durumu güncellenemedi." };
            }

            const aktif = this.aktifKullaniciyiGetir();
            if (aktif && aktif.id === id) {
                this._yaz(DEPO_ANAHTARLARI.aktifKullanici, this._guvenliKullaniciOzeti(liste[indeks]));
            }

            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id, yazarMi: yeniDurum }
            }));

            return {
                basarili: true,
                veri: this._guvenliKullaniciOzeti(liste[indeks]),
                mesaj: yeniDurum
                    ? `${liste[indeks].adSoyad} yazar olarak atandı.`
                    : `${liste[indeks].adSoyad} yazarlıktan çıkarıldı.`
            };
        }

        yazarOlarakAta(id) {
            return this.kullaniciYazarDurumuDegistir(id, true);
        }

        yazarliktanCikar(id) {
            return this.kullaniciYazarDurumuDegistir(id, false);
        }

        kullaniciRolDegistir(id, yeniRol) {
            if (!this.aktifKullaniciAdminMi()) {
                return { basarili: false, mesaj: "Rol değişikliği yalnızca admin yetkisiyle yapılabilir." };
            }
            const liste = this.kullanicilariGetir();
            const indeks = liste.findIndex((k) => k.id === id);
            if (indeks === -1) return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            liste[indeks].rol = yeniRol === "admin" ? "admin" : "uye";
            if (!this._yaz(DEPO_ANAHTARLARI.kullanicilar, liste)) {
                return { basarili: false, mesaj: "Depolama hatası nedeniyle rol güncellenemedi." };
            }

            const aktif = this.aktifKullaniciyiGetir();
            if (aktif && aktif.id === id) {
                this._yaz(DEPO_ANAHTARLARI.aktifKullanici, this._guvenliKullaniciOzeti(liste[indeks]));
            }

            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id, rol: liste[indeks].rol }
            }));

            return { basarili: true, veri: this._guvenliKullaniciOzeti(liste[indeks]) };
        }

        kullaniciSil(id) {
            const liste = this.kullanicilariGetir();
            const yeniListe = liste.filter((k) => k.id !== id);
            if (yeniListe.length === liste.length) return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
            this._yaz(DEPO_ANAHTARLARI.kullanicilar, yeniListe);
            return { basarili: true };
        }

        // ==================== İLETİŞİM & BÜLTEN İŞLEMLERİ ====================

        iletisimMesajiEkle(mesajVerisi) {
            const liste = this.iletisimMesajlariniGetir();
            const kayit = {
                id: "mesaj-" + Date.now(),
                adSoyad: String(mesajVerisi.adSoyad || "").trim(),
                eposta: String(mesajVerisi.eposta || "").trim(),
                konu: String(mesajVerisi.konu || "").trim(),
                oncelik: String(mesajVerisi.oncelik || "normal"),
                mesaj: String(mesajVerisi.mesaj || "").trim(),
                tarih: bugununTarihiMetin(new Date()),
                okundu: false
            };
            liste.unshift(kayit);
            this._yaz(DEPO_ANAHTARLARI.iletisimMesajlari, liste);
            return { basarili: true, veri: kayit };
        }

        iletisimMesajlariniGetir() {
            return this._oku(DEPO_ANAHTARLARI.iletisimMesajlari, []);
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

        verileriDisaAktar() {
            return {
                disaAktarimTarihi: new Date().toISOString(),
                kategoriler: { surum: 1, veriler: this.kategorileriGetir() },
                haberler: { surum: 1, veriler: this.tumHaberleriGetir(false) },
                kullanicilar: { surum: 1, veriler: this.kullanicilariGetir() },
                iletisimMesajlari: this.iletisimMesajlariniGetir(),
                bultenAboneleri: this.bultenAboneleriniGetir()
            };
        }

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
