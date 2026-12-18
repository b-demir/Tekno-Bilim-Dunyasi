// Yazar Paneli denetleyicisi:
// Yazarların çoklu kategorili, checkbox + elle etiketli, esnek blok/tablo ve zengin metin düzenleyicili haber yazmasını,
// taslak kaydetmesini, onaydaki gönderiyi veya düzenlemeyi geri çekmesini, yazar içi arama/filtreleme yapmasını
// ve onaylanmış (yayında veya gizli) haberlerde silme koruması altında önizleme/düzenleme işlemlerini yönetir.

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    if (!window.VeriYoneticisi) return;
    await window.VeriYoneticisi.hazirla();

    const ETIKET_DEPO_ANAHTARI = "tbd_etiketler";

    const yetkiUyariEl = document.getElementById("yazar_yetki_uyari");
    const yetkiBaslikEl = document.getElementById("yazar_yetki_baslik");
    const yetkiMetinEl = document.getElementById("yazar_yetki_metin");
    const panelIcerikEl = document.getElementById("yazar_panel_icerik");

    const ozetAlani = document.getElementById("yazar_ozet_alani");
    const formBaslikEl = document.getElementById("yazar_form_baslik");
    const formAltBilgiEl = document.getElementById("yazar_form_alt_bilgi");
    const duzenlemeIptalBtn = document.getElementById("yazar_duzenleme_iptal_btn");
    const formMesajEl = document.getElementById("yazar_form_mesaj");
    const formEl = document.getElementById("yazar_haber_formu");

    const baslikInput = document.getElementById("yazar_haber_baslik");
    const okumaInput = document.getElementById("yazar_haber_okuma");
    const ozetInput = document.getElementById("yazar_haber_ozet");
    const kategoriAlan = document.getElementById("yazar_kategori_checkboxlari");
    const seciliKatSayacEl = document.getElementById("yazar_secili_kat_sayac");
    const yeniEtiketInput = document.getElementById("yazar_yeni_etiket_input");
    const yeniEtiketEkleBtn = document.getElementById("yazar_yeni_etiket_ekle_btn");
    const etiketAlan = document.getElementById("yazar_etiket_checkboxlari");

    const gorselHazirSelect = document.getElementById("yazar_gorsel_hazir");
    const gorselUrlInput = document.getElementById("yazar_gorsel_url");
    const gorselDosyaInput = document.getElementById("yazar_gorsel_dosya");
    const gorselOnizlemeImg = document.getElementById("yazar_gorsel_onizleme");
    const gorselBilgiEl = document.getElementById("yazar_gorsel_bilgi");
    const bloklarListesiEl = document.getElementById("yazar_bloklar_listesi");
    const blokEkleBtnler = document.querySelectorAll("[data-blok-ekle]");
    const onizlemeBtn = document.getElementById("yazar_onizleme_btn");

    const formTemizleBtn = document.getElementById("yazar_form_temizle_btn");
    const formTaslakBtn = document.getElementById("yazar_form_taslak_btn");
    const formGonderBtn = document.getElementById("yazar_form_gonder_btn");

    const haberlerimBolumEl = document.getElementById("yazar_haberlerim_bolum");
    const listeSayacEl = document.getElementById("yazar_liste_sayac");
    const filtreBtnler = document.querySelectorAll("[data-yazar-filtre]");
    const listeAramaInput = document.getElementById("yazar_liste_arama");
    const listeKategoriSelect = document.getElementById("yazar_liste_kategori");
    const listeSiralaSelect = document.getElementById("yazar_liste_sirala");
    const filtreSifirlaBtn = document.getElementById("yazar_filtre_sifirla_btn");
    const haberlerListesiEl = document.getElementById("yazar_haberler_listesi");
    const listeSayfalamaEl = document.getElementById("yazar_liste_sayfalama");

    let aktifKullanici = window.VeriYoneticisi.aktifKullaniciyiGetir();
    if (aktifKullanici && aktifKullanici.id) {
        const guncelKayit = window.VeriYoneticisi.kullanicilariGetir().find((k) => k.id === aktifKullanici.id);
        if (guncelKayit) {
            const guncelYazarMi = Boolean(guncelKayit.yazarMi);
            if (Boolean(aktifKullanici.yazarMi) !== guncelYazarMi || aktifKullanici.rol !== guncelKayit.rol) {
                aktifKullanici = {
                    ...aktifKullanici,
                    adSoyad: guncelKayit.adSoyad,
                    kullaniciAdi: guncelKayit.kullaniciAdi,
                    eposta: guncelKayit.eposta,
                    rol: guncelKayit.rol,
                    yazarMi: guncelYazarMi,
                    basHarf: guncelKayit.basHarf || aktifKullanici.basHarf
                };
                try {
                    localStorage.setItem("tbd_aktif_kullanici", JSON.stringify(aktifKullanici));
                    window.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti"));
                } catch {
                    // sessiz geç
                }
            }
        }
    }

    if (!aktifKullanici || (!aktifKullanici.yazarMi && aktifKullanici.rol !== "admin")) {
        if (yetkiUyariEl) yetkiUyariEl.classList.remove("d-none");
        if (panelIcerikEl) panelIcerikEl.classList.add("d-none");
        if (aktifKullanici && yetkiBaslikEl && yetkiMetinEl) {
            yetkiBaslikEl.textContent = "Yazar Yetkiniz Bulunmuyor";
            yetkiMetinEl.textContent = "Bu alanı kullanabilmek için admin tarafından yazar olarak atanmanız gerekir.";
        }
        window.location.replace(new URL("index.html", document.baseURI).href);
        return;
    }

    function yetkiVeOturumKontrolEt() {
        const guncelAktif = window.VeriYoneticisi ? window.VeriYoneticisi.aktifKullaniciyiGetir() : null;
        if (!guncelAktif || !guncelAktif.id) {
            if (panelIcerikEl) panelIcerikEl.classList.add("d-none");
            window.location.replace(new URL("index.html", document.baseURI).href);
            return false;
        }
        const kayit = window.VeriYoneticisi.kullanicilariGetir().find((k) => k.id === guncelAktif.id);
        const birlesik = kayit ? { ...guncelAktif, rol: kayit.rol, yazarMi: Boolean(kayit.yazarMi), engelliMi: Boolean(kayit.engelliMi) } : guncelAktif;
        if (birlesik.engelliMi || (!birlesik.yazarMi && birlesik.rol !== "admin")) {
            if (panelIcerikEl) panelIcerikEl.classList.add("d-none");
            window.location.replace(new URL("index.html", document.baseURI).href);
            return false;
        }
        aktifKullanici = birlesik;
        return true;
    }

    document.addEventListener("tbd:oturumDegisti", yetkiVeOturumKontrolEt);
    window.addEventListener("tbd:kullanicilarDegisti", yetkiVeOturumKontrolEt);
    window.addEventListener("storage", (olay) => {
        if (!olay || !olay.key || olay.key === "tbd_aktif_kullanici" || olay.key === "tbd_kullanicilar") {
            yetkiVeOturumKontrolEt();
        }
    });

    if (yetkiUyariEl) yetkiUyariEl.classList.add("d-none");
    if (panelIcerikEl) panelIcerikEl.classList.remove("d-none");

    let duzenlenenHaberId = null;
    let aktifFiltre = "tumu";
    let aktifKategoriFiltre = "tumu";
    let aktifSiralama = "yeni";
    let aktifSayfa = 1;
    const SAYFA_BOYUTU = 10;
    let yuklenenGorselObj = null;
    let icerikBloklari = [];
    const seciliEtiketler = new Set();
    const ozelEklenenEtiketler = [];
    const MAX_BLOK_DERINLIK = 3;

    const HAZIR_GORSELLER = [
        { yol: "img/teknoloji_resim1.jpg", ad: "Teknoloji" },
        { yol: "img/chip_resim1.jpg", ad: "Donanım / Çip" },
        { yol: "img/kod_resim1.jpg", ad: "Yazılım / Kod" },
        { yol: "img/uzay_resim1.jpg", ad: "Uzay" },
        { yol: "img/james_web_teleskopu_resim1.jpg", ad: "James Webb Teleskobu" }
    ];

    const BLOK_TIPLERI = [
        { tip: "paragraf", ad: "Paragraf", ikon: "bi-text-paragraph" },
        { tip: "alt_baslik", ad: "Alt Başlık", ikon: "bi-type-h2" },
        { tip: "gorsel", ad: "Görsel", ikon: "bi-image" },
        { tip: "galeri", ad: "Galeri", ikon: "bi-images" },
        { tip: "alinti", ad: "Alıntı", ikon: "bi-quote" },
        { tip: "liste", ad: "Liste", ikon: "bi-list-ul" },
        { tip: "bilgi_kutusu", ad: "Bilgi Kutusu", ikon: "bi-info-square" },
        { tip: "kod", ad: "Kod Bloğu", ikon: "bi-code-square" },
        { tip: "tablo", ad: "Tablo", ikon: "bi-table" },
        { tip: "ayirici", ad: "Ayırıcı", ikon: "bi-hr" }
    ];

    function turkceKucult(metin) {
        return String(metin || "").toLocaleLowerCase("tr-TR");
    }

    function slugOlustur(metin) {
        const donusum = {
            "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u",
            "Ç": "c", "Ğ": "g", "İ": "i", "I": "i", "Ö": "o", "Ş": "s", "Ü": "u"
        };
        return String(metin || "")
            .replace(/[çğıöşüÇĞİIÖŞÜ]/g, (k) => donusum[k] || k)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || ("etiket-" + Date.now());
    }

    function bugununTarihiMetin() {
        const aylar = [
            "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
            "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
        ];
        const t = new Date();
        return `${t.getDate()} ${aylar[t.getMonth()]} ${t.getFullYear()}`;
    }

    function haberKategoriIdleriniAl(haber) {
        if (Array.isArray(haber.kategoriIdler) && haber.kategoriIdler.length > 0) {
            return haber.kategoriIdler;
        }
        return haber.kategoriId ? [haber.kategoriId] : [];
    }

    function haberKategoriAdlariniAl(haber) {
        if (Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0) {
            return haber.kategoriAdlari;
        }
        return haber.kategoriAdi ? [haber.kategoriAdi] : [];
    }

    function sistemEtiketleriniGetir() {
        const harita = new Map();
        const ekle = (ham) => {
            const temiz = String(ham || "").replace(/^#/, "").trim();
            if (!temiz) return;
            const anahtar = turkceKucult(temiz);
            if (!harita.has(anahtar)) harita.set(anahtar, temiz);
        };

        try {
            const hamDepo = localStorage.getItem(ETIKET_DEPO_ANAHTARI);
            const depoListe = hamDepo ? JSON.parse(hamDepo) : [];
            if (Array.isArray(depoListe)) {
                depoListe.forEach((e) => ekle(typeof e === "string" ? e : (e && (e.ad || e.etiket))));
            }
        } catch {
            // sessiz geç
        }

        window.VeriYoneticisi.tumHaberleriGetir(false).forEach((h) => {
            (h.etiketler || []).forEach(ekle);
            if (h.bekleyenDuzenleme && Array.isArray(h.bekleyenDuzenleme.etiketler)) {
                h.bekleyenDuzenleme.etiketler.forEach(ekle);
            }
        });

        ozelEklenenEtiketler.forEach(ekle);

        return Array.from(harita.values()).sort((a, b) => a.localeCompare(b, "tr-TR"));
    }

    function depoEtiketlerineEkle(etiketListesi) {
        if (!Array.isArray(etiketListesi) || etiketListesi.length === 0) return;
        let kayitlar = [];
        try {
            const ham = localStorage.getItem(ETIKET_DEPO_ANAHTARI);
            kayitlar = ham ? JSON.parse(ham) : [];
            if (!Array.isArray(kayitlar)) kayitlar = [];
        } catch {
            kayitlar = [];
        }
        const mevcutAnahtarlar = new Set(
            kayitlar.map((e) => turkceKucult(typeof e === "string" ? e : (e && e.ad)))
        );
        let degisti = false;
        etiketListesi.forEach((et) => {
            const temiz = String(et || "").replace(/^#/, "").trim();
            if (!temiz) return;
            const anahtar = turkceKucult(temiz);
            if (!mevcutAnahtarlar.has(anahtar)) {
                mevcutAnahtarlar.add(anahtar);
                kayitlar.push({
                    id: "etiket-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
                    ad: temiz,
                    slug: slugOlustur(temiz),
                    olusturmaTarihi: bugununTarihiMetin()
                });
                degisti = true;
            }
        });
        if (degisti) {
            try {
                localStorage.setItem(ETIKET_DEPO_ANAHTARI, JSON.stringify(kayitlar));
                window.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
            } catch {
                // sessiz geç
            }
        }
    }

    function mesajGoster(tur, metin, kaydir = true) {
        if (!formMesajEl) return;
        formMesajEl.className = `alert alert-${tur} py-2 px-3 small mb-4`;
        formMesajEl.textContent = metin;
        if (kaydir) {
            formMesajEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }

    function mesajiTemizle() {
        if (!formMesajEl) return;
        formMesajEl.className = "alert d-none mb-4";
        formMesajEl.textContent = "";
    }

    function kategoriCheckboxlariniCiz(seciliIdler = []) {
        if (!kategoriAlan) return;
        const seciliSet = new Set(seciliIdler);
        const kategoriler = window.VeriYoneticisi.kategorileriGetir();
        kategoriAlan.replaceChildren();

        kategoriler.forEach((kat) => {
            const label = document.createElement("label");
            label.className = `YazarCheckboxCip${seciliSet.has(kat.id) ? " Secili" : ""}`;

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.name = "yazar_kategoriler";
            cb.value = kat.id;
            cb.checked = seciliSet.has(kat.id);
            cb.addEventListener("change", () => {
                label.classList.toggle("Secili", cb.checked);
                seciliKategoriSayisiniGuncelle();
            });

            const ikon = document.createElement("i");
            ikon.className = `bi ${kat.ikon || "bi-tag"}`;

            const span = document.createElement("span");
            span.textContent = kat.ad;

            label.appendChild(cb);
            label.appendChild(ikon);
            label.appendChild(span);
            kategoriAlan.appendChild(label);
        });

        seciliKategoriSayisiniGuncelle();
    }

    function seciliKategoriSayisiniGuncelle() {
        if (!seciliKatSayacEl || !kategoriAlan) return;
        const adet = kategoriAlan.querySelectorAll('input[type="checkbox"]:checked').length;
        seciliKatSayacEl.textContent = `${adet} seçili`;
    }

    function seciliKategorileriAl() {
        if (!kategoriAlan) return { idler: [], adlar: [] };
        const kategoriler = window.VeriYoneticisi.kategorileriGetir();
        const harita = new Map(kategoriler.map((k) => [k.id, k.ad]));
        const idler = [...kategoriAlan.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value);
        const adlar = idler.map((id) => harita.get(id) || id);
        return { idler, adlar };
    }

    function etiketCheckboxlariniCiz() {
        if (!etiketAlan) return;
        const tumEtiketler = sistemEtiketleriniGetir();
        etiketAlan.replaceChildren();

        if (tumEtiketler.length === 0) {
            const span = document.createElement("span");
            span.className = "small opacity-75";
            span.textContent = "Henüz kayıtlı etiket yok. Yukarıdan yeni etiket ekleyebilirsiniz.";
            etiketAlan.appendChild(span);
            return;
        }

        tumEtiketler.forEach((et) => {
            const anahtar = turkceKucult(et);
            const seciliMi = seciliEtiketler.has(anahtar);

            const label = document.createElement("label");
            label.className = `YazarCheckboxCip${seciliMi ? " Secili" : ""}`;

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.value = et;
            cb.checked = seciliMi;
            cb.addEventListener("change", () => {
                if (cb.checked) seciliEtiketler.add(anahtar);
                else seciliEtiketler.delete(anahtar);
                label.classList.toggle("Secili", cb.checked);
            });

            const span = document.createElement("span");
            span.textContent = `#${et}`;

            label.appendChild(cb);
            label.appendChild(span);
            etiketAlan.appendChild(label);
        });
    }

    function yeniEtiketleriEkleVeSec(hamMetin) {
        const parcalar = String(hamMetin || "")
            .split(",")
            .map((e) => e.replace(/^#/, "").trim())
            .filter(Boolean);

        if (parcalar.length === 0) return [];

        parcalar.forEach((et) => {
            const anahtar = turkceKucult(et);
            if (!ozelEklenenEtiketler.some((x) => turkceKucult(x) === anahtar)) {
                ozelEklenenEtiketler.push(et);
            }
            seciliEtiketler.add(anahtar);
        });

        depoEtiketlerineEkle(parcalar);
        etiketCheckboxlariniCiz();
        return parcalar;
    }

    function gorselOnizlemeyiGuncelle(url, bilgi) {
        if (gorselOnizlemeImg) {
            gorselOnizlemeImg.src = url || "img/teknoloji_resim1.jpg";
        }
        if (gorselBilgiEl && bilgi) {
            gorselBilgiEl.textContent = bilgi;
        }
    }

    function seciliKapakGorseliniAl() {
        if (yuklenenGorselObj) {
            return {
                kaynakTipi: "yukleme",
                deger: yuklenenGorselObj.deger,
                alt: baslikInput.value.trim() || "Haber kapak görseli",
                aciklama: yuklenenGorselObj.dosyaAdi || ""
            };
        }
        const urlDeger = (gorselUrlInput && gorselUrlInput.value.trim()) || "";
        if (urlDeger) {
            return {
                kaynakTipi: urlDeger.startsWith("http") ? "url" : "yerel",
                deger: urlDeger,
                alt: baslikInput.value.trim() || "Haber kapak görseli",
                aciklama: ""
            };
        }
        const hazirDeger = (gorselHazirSelect && gorselHazirSelect.value) || "img/teknoloji_resim1.jpg";
        return {
            kaynakTipi: "yerel",
            deger: hazirDeger,
            alt: baslikInput.value.trim() || "Haber kapak görseli",
            aciklama: ""
        };
    }

    function varsayilanGorselVerisi(deger = "img/teknoloji_resim1.jpg") {
        return {
            kaynakTipi: String(deger).startsWith("data:") ? "yukleme" : (String(deger).startsWith("http") ? "url" : "yerel"),
            deger,
            alt: "",
            aciklama: ""
        };
    }

    function varsayilanBlokOlustur(tip) {
        switch (tip) {
            case "alt_baslik":
                return { tip: "alt_baslik", metin: "", altBloklar: [] };
            case "gorsel":
                return { tip: "gorsel", hizalama: "tam", gorsel: varsayilanGorselVerisi("img/teknoloji_resim1.jpg"), altBloklar: [] };
            case "galeri":
                return {
                    tip: "galeri",
                    ogeler: [
                        varsayilanGorselVerisi("img/teknoloji_resim1.jpg"),
                        varsayilanGorselVerisi("img/chip_resim1.jpg")
                    ],
                    altBloklar: []
                };
            case "alinti":
                return { tip: "alinti", metin: "", kaynak: "", altBloklar: [] };
            case "liste":
                return { tip: "liste", listeTipi: "madde", ogeler: [{ metin: "", altBloklar: [] }], altBloklar: [] };
            case "bilgi_kutusu":
                return { tip: "bilgi_kutusu", stil: "info", baslik: "", metin: "", altBloklar: [] };
            case "kod":
                return { tip: "kod", baslik: "", icerik: "", altBloklar: [] };
            case "tablo":
                return {
                    tip: "tablo",
                    baslik: "",
                    ilkSatirBaslikMi: true,
                    baslikSutunlari: [],
                    basliklar: ["Sütun 1", "Sütun 2", "Sütun 3"],
                    satirlar: [["", "", ""], ["", "", ""]],
                    altBloklar: []
                };
            case "ayirici":
                return { tip: "ayirici", etiket: "" };
            case "paragraf":
            default:
                return { tip: "paragraf", metin: "", altBloklar: [] };
        }
    }

    function listeOgeleriniNormalizeEt(blok) {
        const ham = Array.isArray(blok.ogeler) ? blok.ogeler : [];
        const sonuc = ham.map((o) => {
            if (o && typeof o === "object") {
                return {
                    metin: String(o.metin || ""),
                    altBloklar: Array.isArray(o.altBloklar) ? o.altBloklar : []
                };
            }
            return { metin: String(o || ""), altBloklar: [] };
        });
        if (sonuc.length === 0) {
            sonuc.push({ metin: "", altBloklar: [] });
        }
        blok.ogeler = sonuc;
        return sonuc;
    }

    function tabloVerisiniNormalizeEt(blok) {
        const hamBaslik = Array.isArray(blok.basliklar) ? blok.basliklar : [];
        const hamBaslikHtml = Array.isArray(blok.basliklarHtml) ? blok.basliklarHtml : [];
        const hamSatirlar = Array.isArray(blok.satirlar) ? blok.satirlar : [];
        const hamSatirlarHtml = Array.isArray(blok.satirlarHtml) ? blok.satirlarHtml : [];
        const maxSatirSutun = hamSatirlar.reduce(
            (enBuyuk, s) => Math.max(enBuyuk, Array.isArray(s) ? s.length : 0),
            0
        );
        const sutunSayisi = Math.min(10, Math.max(1, hamBaslik.length, maxSatirSutun, (hamBaslik.length === 0 && hamSatirlar.length === 0) ? 3 : 1));
        const satirSayisi = Math.min(20, Math.max(1, hamSatirlar.length || 2));

        if (blok.ilkSatirBaslikMi === undefined) {
            blok.ilkSatirBaslikMi = hamBaslik.length > 0;
        } else {
            blok.ilkSatirBaslikMi = Boolean(blok.ilkSatirBaslikMi);
        }

        const basliklar = [];
        const basliklarHtml = [];
        for (let c = 0; c < sutunSayisi; c++) {
            const bas = hamBaslik[c] !== undefined ? String(hamBaslik[c]) : `Sütun ${c + 1}`;
            const basHtml = hamBaslikHtml[c] !== undefined ? String(hamBaslikHtml[c]) : bas;
            basliklar.push(bas);
            basliklarHtml.push(basHtml);
        }
        blok.basliklar = basliklar;
        blok.basliklarHtml = basliklarHtml;

        const satirlar = [];
        const satirlarHtml = [];
        for (let r = 0; r < satirSayisi; r++) {
            const mevcutSatir = Array.isArray(hamSatirlar[r]) ? hamSatirlar[r] : [];
            const mevcutSatirHtml = Array.isArray(hamSatirlarHtml[r]) ? hamSatirlarHtml[r] : [];
            const yeniSatir = [];
            const yeniSatirHtml = [];
            for (let c = 0; c < sutunSayisi; c++) {
                const deger = mevcutSatir[c] !== undefined ? String(mevcutSatir[c]) : "";
                const degerHtml = mevcutSatirHtml[c] !== undefined ? String(mevcutSatirHtml[c]) : deger;
                yeniSatir.push(deger);
                yeniSatirHtml.push(degerHtml);
            }
            satirlar.push(yeniSatir);
            satirlarHtml.push(yeniSatirHtml);
        }
        blok.satirlar = satirlar;
        blok.satirlarHtml = satirlarHtml;

        const gecerliSutunlar = Array.isArray(blok.baslikSutunlari)
            ? blok.baslikSutunlari.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n < sutunSayisi)
            : [];
        blok.baslikSutunlari = [...new Set(gecerliSutunlar)].sort((a, b) => a - b);

        return { satirSayisi, sutunSayisi };
    }

    function tabloBoyutunuGuncelle(blok, hedefSatir, hedefSutun) {
        const { satirSayisi, sutunSayisi } = tabloVerisiniNormalizeEt(blok);
        const yeniSatir = Math.min(20, Math.max(1, Number(hedefSatir) || satirSayisi));
        const yeniSutun = Math.min(10, Math.max(1, Number(hedefSutun) || sutunSayisi));

        while (blok.basliklar.length < yeniSutun) {
            const etiket = `Sütun ${blok.basliklar.length + 1}`;
            blok.basliklar.push(etiket);
            blok.basliklarHtml.push(etiket);
        }
        blok.basliklar = blok.basliklar.slice(0, yeniSutun);
        blok.basliklarHtml = blok.basliklarHtml.slice(0, yeniSutun);

        while (blok.satirlar.length < yeniSatir) {
            blok.satirlar.push(new Array(yeniSutun).fill(""));
            blok.satirlarHtml.push(new Array(yeniSutun).fill(""));
        }
        blok.satirlar = blok.satirlar.slice(0, yeniSatir).map((satir) => {
            const kopya = [...satir];
            while (kopya.length < yeniSutun) kopya.push("");
            return kopya.slice(0, yeniSutun);
        });
        blok.satirlarHtml = blok.satirlarHtml.slice(0, yeniSatir).map((satir) => {
            const kopya = [...satir];
            while (kopya.length < yeniSutun) kopya.push("");
            return kopya.slice(0, yeniSutun);
        });

        blok.baslikSutunlari = (blok.baslikSutunlari || []).filter((c) => c < yeniSutun);
    }

    function gorselSeciciAlaniOlustur(gorselVeri, onGuncelle) {
        const veri = gorselVeri || varsayilanGorselVerisi();
        const sarma = document.createElement("div");
        sarma.className = "row g-2 align-items-center";

        const solCol = document.createElement("div");
        solCol.className = "col-md-8 d-flex flex-column gap-2";

        const ustSatir = document.createElement("div");
        ustSatir.className = "input-group input-group-sm";

        const hazirSelect = document.createElement("select");
        hazirSelect.className = "form-select YazarInput";
        hazirSelect.style.maxWidth = "175px";
        const bosOpt = document.createElement("option");
        bosOpt.value = "";
        bosOpt.textContent = "Hazır Görsel...";
        hazirSelect.appendChild(bosOpt);
        HAZIR_GORSELLER.forEach((hg) => {
            const opt = document.createElement("option");
            opt.value = hg.yol;
            opt.textContent = hg.ad;
            hazirSelect.appendChild(opt);
        });
        if (HAZIR_GORSELLER.some((hg) => hg.yol === veri.deger)) {
            hazirSelect.value = veri.deger;
        }

        const urlInput = document.createElement("input");
        urlInput.type = "text";
        urlInput.className = "form-control YazarInput";
        urlInput.placeholder = "https://... veya img/...";
        urlInput.value = veri.kaynakTipi === "yukleme" ? "" : (veri.deger || "");

        const dosyaId = "blok_dosya_" + Math.random().toString(36).slice(2, 9);
        const dosyaLabel = document.createElement("label");
        dosyaLabel.className = "btn YazarDosyaBtn d-inline-flex align-items-center";
        dosyaLabel.setAttribute("for", dosyaId);
        dosyaLabel.title = "Bilgisayardan görsel yükle";
        dosyaLabel.innerHTML = '<i class="bi bi-upload me-1"></i>Yükle';

        const dosyaInput = document.createElement("input");
        dosyaInput.type = "file";
        dosyaInput.id = dosyaId;
        dosyaInput.className = "d-none";
        dosyaInput.accept = "image/*";

        ustSatir.appendChild(hazirSelect);
        ustSatir.appendChild(urlInput);
        ustSatir.appendChild(dosyaLabel);
        ustSatir.appendChild(dosyaInput);

        const altSatir = document.createElement("div");
        altSatir.className = "row g-2";

        const altCol = document.createElement("div");
        altCol.className = "col-sm-6";
        const altInput = document.createElement("input");
        altInput.type = "text";
        altInput.className = "form-control form-control-sm YazarInput";
        altInput.placeholder = "Görsel alt metni (SEO / erişilebilirlik)";
        altInput.value = veri.alt || "";
        altCol.appendChild(altInput);

        const aciklamaCol = document.createElement("div");
        aciklamaCol.className = "col-sm-6";
        const aciklamaInput = document.createElement("input");
        aciklamaInput.type = "text";
        aciklamaInput.className = "form-control form-control-sm YazarInput";
        aciklamaInput.placeholder = "Görsel altı açıklaması (isteğe bağlı)";
        aciklamaInput.value = veri.aciklama || "";
        aciklamaCol.appendChild(aciklamaInput);

        altSatir.appendChild(altCol);
        altSatir.appendChild(aciklamaCol);

        solCol.appendChild(ustSatir);
        solCol.appendChild(altSatir);

        const sagCol = document.createElement("div");
        sagCol.className = "col-md-4 text-md-end";
        const onizImg = document.createElement("img");
        onizImg.src = window.VeriYoneticisi.gorselUrlCoz(veri);
        onizImg.alt = veri.alt || "Görsel önizlemesi";
        onizImg.className = "YazarBlokOnizlemeImg";
        sagCol.appendChild(onizImg);

        hazirSelect.addEventListener("change", () => {
            if (!hazirSelect.value) return;
            veri.kaynakTipi = "yerel";
            veri.deger = hazirSelect.value;
            urlInput.value = hazirSelect.value;
            onizImg.src = window.VeriYoneticisi.gorselUrlCoz(veri);
            if (onGuncelle) onGuncelle(veri);
        });

        urlInput.addEventListener("input", () => {
            const val = urlInput.value.trim();
            veri.kaynakTipi = val.startsWith("http") ? "url" : "yerel";
            veri.deger = val;
            onizImg.src = window.VeriYoneticisi.gorselUrlCoz(val ? veri : "img/teknoloji_resim1.jpg");
            if (onGuncelle) onGuncelle(veri);
        });

        dosyaInput.addEventListener("change", async () => {
            const dosya = dosyaInput.files && dosyaInput.files[0];
            if (!dosya) return;
            try {
                const yuklenen = await window.VeriYoneticisi.dosyayiGorselVerisineCevir(dosya);
                veri.kaynakTipi = "yukleme";
                veri.deger = yuklenen.deger;
                if (!veri.aciklama) veri.aciklama = yuklenen.dosyaAdi || "";
                urlInput.value = "";
                hazirSelect.value = "";
                onizImg.src = window.VeriYoneticisi.gorselUrlCoz(veri);
                if (onGuncelle) onGuncelle(veri);
            } catch (hata) {
                mesajGoster("danger", hata.message || "Görsel yüklenemedi.");
            }
        });

        altInput.addEventListener("input", () => {
            veri.alt = altInput.value;
            if (onGuncelle) onGuncelle(veri);
        });

        aciklamaInput.addEventListener("input", () => {
            veri.aciklama = aciklamaInput.value;
            if (onGuncelle) onGuncelle(veri);
        });

        sarma.appendChild(solCol);
        sarma.appendChild(sagCol);
        return sarma;
    }

    function blokGovdesiOlustur(blok, derinlik = 0, yenidenCizFn = bloklariCiz) {
        const govde = document.createElement("div");
        govde.className = "d-flex flex-column gap-2";

        const zenginMetinAlaniOlustur = (baslangicDeger, placeholder, minYukseklik, onDegis) => {
            if (window.ZenginMetin && typeof window.ZenginMetin.editorOlustur === "function") {
                return window.ZenginMetin.editorOlustur({
                    deger: baslangicDeger,
                    placeholder,
                    minYukseklik,
                    onDegis
                });
            }
            const ta = document.createElement("textarea");
            ta.rows = minYukseklik <= 65 ? 2 : 4;
            ta.className = "form-control form-control-sm YazarInput";
            ta.placeholder = placeholder;
            ta.value = baslangicDeger || "";
            ta.addEventListener("input", () => onDegis({ html: "", metin: ta.value }));
            return ta;
        };

        switch (blok.tip) {
            case "paragraf": {
                const baslangic = blok.metinHtml || blok.metin || "";
                govde.appendChild(zenginMetinAlaniOlustur(baslangic, "Paragraf metnini yazın (kelime seçip stil/renk/boyut verebilirsiniz)...", 105, ({ html, metin }) => {
                    blok.metinHtml = html;
                    blok.metin = metin;
                }));
                break;
            }

            case "alt_baslik": {
                const baslangic = blok.metinHtml || blok.metin || "";
                govde.appendChild(zenginMetinAlaniOlustur(baslangic, "Bölüm alt başlığını yazın (kelime bazlı stil verebilirsiniz)...", 54, ({ html, metin }) => {
                    blok.metinHtml = html;
                    blok.metin = metin;
                }));
                break;
            }

            case "gorsel": {
                if (!blok.gorsel) blok.gorsel = varsayilanGorselVerisi();
                const hizaRow = document.createElement("div");
                hizaRow.className = "d-flex flex-wrap align-items-center gap-2";

                const hizaLabel = document.createElement("label");
                hizaLabel.className = "small fw-semibold mb-0";
                hizaLabel.textContent = "Hizalama:";

                const hizaSelect = document.createElement("select");
                hizaSelect.className = "form-select form-select-sm YazarInput";
                hizaSelect.style.maxWidth = "230px";
                [
                    { val: "tam", ad: "Tam Genişlik" },
                    { val: "orta", ad: "Ortalanmış (%78)" },
                    { val: "sol", ad: "Sola Yaslı (Metin akar)" },
                    { val: "sag", ad: "Sağa Yaslı (Metin akar)" }
                ].forEach((h) => {
                    const opt = document.createElement("option");
                    opt.value = h.val;
                    opt.textContent = h.ad;
                    hizaSelect.appendChild(opt);
                });
                hizaSelect.value = blok.hizalama || "tam";
                hizaSelect.addEventListener("change", () => { blok.hizalama = hizaSelect.value; });

                hizaRow.appendChild(hizaLabel);
                hizaRow.appendChild(hizaSelect);
                govde.appendChild(hizaRow);
                govde.appendChild(gorselSeciciAlaniOlustur(blok.gorsel, (g) => { blok.gorsel = g; }));
                break;
            }

            case "galeri": {
                if (!Array.isArray(blok.ogeler) || blok.ogeler.length === 0) {
                    blok.ogeler = [varsayilanGorselVerisi("img/teknoloji_resim1.jpg")];
                }
                const ogelerKutusu = document.createElement("div");
                ogelerKutusu.className = "d-flex flex-column gap-2";

                const galeriOgeleriniYenile = () => {
                    ogelerKutusu.replaceChildren();
                    blok.ogeler.forEach((oge, gIndeks) => {
                        const ogeKart = document.createElement("div");
                        ogeKart.className = "YazarGaleriOgeKart";

                        const ust = document.createElement("div");
                        ust.className = "d-flex justify-content-between align-items-center mb-2";
                        const bas = document.createElement("span");
                        bas.className = "small fw-bold";
                        bas.textContent = `Galeri Görseli #${gIndeks + 1}`;
                        ust.appendChild(bas);

                        if (blok.ogeler.length > 1) {
                            const kaldirBtn = document.createElement("button");
                            kaldirBtn.type = "button";
                            kaldirBtn.className = "btn btn-sm btn-outline-danger py-0 px-2";
                            kaldirBtn.innerHTML = '<i class="bi bi-x-lg"></i>';
                            kaldirBtn.title = "Görseli çıkar";
                            kaldirBtn.addEventListener("click", () => {
                                blok.ogeler.splice(gIndeks, 1);
                                galeriOgeleriniYenile();
                            });
                            ust.appendChild(kaldirBtn);
                        }

                        ogeKart.appendChild(ust);
                        ogeKart.appendChild(gorselSeciciAlaniOlustur(oge, (g) => { blok.ogeler[gIndeks] = g; }));
                        ogelerKutusu.appendChild(ogeKart);
                    });
                };

                galeriOgeleriniYenile();
                const yeniImgBtn = document.createElement("button");
                yeniImgBtn.type = "button";
                yeniImgBtn.className = "btn btn-sm align-self-start YazarBlokEkleBtn";
                yeniImgBtn.innerHTML = '<i class="bi bi-plus-circle me-1"></i>Galeriye Görsel Ekle';
                yeniImgBtn.addEventListener("click", () => {
                    const siradaki = HAZIR_GORSELLER[blok.ogeler.length % HAZIR_GORSELLER.length].yol;
                    blok.ogeler.push(varsayilanGorselVerisi(siradaki));
                    galeriOgeleriniYenile();
                });

                govde.appendChild(ogelerKutusu);
                govde.appendChild(yeniImgBtn);
                break;
            }

            case "alinti": {
                const baslangic = blok.metinHtml || blok.metin || "";
                govde.appendChild(zenginMetinAlaniOlustur(baslangic, "Alıntı sözünü yazın...", 80, ({ html, metin }) => {
                    blok.metinHtml = html;
                    blok.metin = metin;
                }));

                const kaynakInp = document.createElement("input");
                kaynakInp.type = "text";
                kaynakInp.className = "form-control form-control-sm YazarInput";
                kaynakInp.placeholder = "Kaynak veya kişi adı (örn: Prof. Dr. ..., 2026)";
                kaynakInp.value = blok.kaynak || "";
                kaynakInp.addEventListener("input", () => { blok.kaynak = kaynakInp.value; });

                govde.appendChild(kaynakInp);
                break;
            }

            case "liste": {
                const ogeler = listeOgeleriniNormalizeEt(blok);

                const ustSatir = document.createElement("div");
                ustSatir.className = "d-flex flex-wrap align-items-center justify-content-between gap-2";

                const tipSelect = document.createElement("select");
                tipSelect.className = "form-select form-select-sm YazarInput";
                tipSelect.style.maxWidth = "230px";
                [
                    { val: "madde", ad: "Madde İşaretli Liste (•)" },
                    { val: "numarali", ad: "Numaralı Liste (1, 2, 3)" }
                ].forEach((t) => {
                    const opt = document.createElement("option");
                    opt.value = t.val;
                    opt.textContent = t.ad;
                    tipSelect.appendChild(opt);
                });
                tipSelect.value = blok.listeTipi === "numarali" ? "numarali" : "madde";
                tipSelect.addEventListener("change", () => {
                    blok.listeTipi = tipSelect.value;
                    yenidenCizFn();
                });

                const bilgiSpan = document.createElement("span");
                bilgiSpan.className = "small opacity-75";
                bilgiSpan.textContent = "Her kutu tek bir maddedir; kutu içinde Enter/Shift+Enter yeni satır açar.";

                ustSatir.appendChild(tipSelect);
                ustSatir.appendChild(bilgiSpan);
                govde.appendChild(ustSatir);

                const maddelerAlani = document.createElement("div");
                maddelerAlani.className = "d-flex flex-column gap-2";

                ogeler.forEach((oge, mIndeks) => {
                    const maddeKart = document.createElement("div");
                    maddeKart.className = "YazarListeMaddeKart d-flex flex-column gap-2";

                    const maddeUst = document.createElement("div");
                    maddeUst.className = "d-flex flex-wrap justify-content-between align-items-center gap-2";

                    const maddeEtiket = document.createElement("span");
                    maddeEtiket.className = "small fw-bold";
                    maddeEtiket.textContent = blok.listeTipi === "numarali"
                        ? `${mIndeks + 1}. Madde`
                        : `• Madde #${mIndeks + 1}`;

                    const maddeAksiyon = document.createElement("div");
                    maddeAksiyon.className = "d-flex flex-wrap align-items-center gap-1";

                    if (derinlik < MAX_BLOK_DERINLIK) {
                        const icineSelect = document.createElement("select");
                        icineSelect.className = "form-select form-select-sm YazarInput";
                        icineSelect.style.width = "auto";
                        icineSelect.setAttribute("aria-label", "Madde içine bileşen ekle");
                        const varsOpt = document.createElement("option");
                        varsOpt.value = "";
                        varsOpt.textContent = "+ Madde içine ekle...";
                        icineSelect.appendChild(varsOpt);
                        BLOK_TIPLERI.forEach((t) => {
                            const opt = document.createElement("option");
                            opt.value = t.tip;
                            opt.textContent = t.ad;
                            icineSelect.appendChild(opt);
                        });
                        icineSelect.addEventListener("change", () => {
                            if (!icineSelect.value) return;
                            if (!Array.isArray(oge.altBloklar)) oge.altBloklar = [];
                            oge.altBloklar.push(varsayilanBlokOlustur(icineSelect.value));
                            yenidenCizFn();
                        });
                        maddeAksiyon.appendChild(icineSelect);
                    }

                    const mYukariBtn = document.createElement("button");
                    mYukariBtn.type = "button";
                    mYukariBtn.className = "btn btn-sm KayitButonu py-0 px-2";
                    mYukariBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
                    mYukariBtn.title = "Maddeyi Yukarı Taşı";
                    mYukariBtn.disabled = mIndeks === 0;
                    mYukariBtn.addEventListener("click", () => {
                        if (mIndeks === 0) return;
                        [ogeler[mIndeks - 1], ogeler[mIndeks]] = [ogeler[mIndeks], ogeler[mIndeks - 1]];
                        yenidenCizFn();
                    });

                    const mAsagiBtn = document.createElement("button");
                    mAsagiBtn.type = "button";
                    mAsagiBtn.className = "btn btn-sm KayitButonu py-0 px-2";
                    mAsagiBtn.innerHTML = '<i class="bi bi-arrow-down"></i>';
                    mAsagiBtn.title = "Maddeyi Aşağı Taşı";
                    mAsagiBtn.disabled = mIndeks >= ogeler.length - 1;
                    mAsagiBtn.addEventListener("click", () => {
                        if (mIndeks >= ogeler.length - 1) return;
                        [ogeler[mIndeks + 1], ogeler[mIndeks]] = [ogeler[mIndeks], ogeler[mIndeks + 1]];
                        yenidenCizFn();
                    });

                    const mSilBtn = document.createElement("button");
                    mSilBtn.type = "button";
                    mSilBtn.className = "btn btn-sm btn-outline-danger py-0 px-2";
                    mSilBtn.innerHTML = '<i class="bi bi-x-lg"></i>';
                    mSilBtn.title = "Maddeyi Sil";
                    mSilBtn.disabled = ogeler.length <= 1 && (!Array.isArray(oge.altBloklar) || oge.altBloklar.length === 0);
                    mSilBtn.addEventListener("click", () => {
                        ogeler.splice(mIndeks, 1);
                        if (ogeler.length === 0) {
                            ogeler.push({ metin: "", altBloklar: [] });
                        }
                        yenidenCizFn();
                    });

                    maddeAksiyon.appendChild(mYukariBtn);
                    maddeAksiyon.appendChild(mAsagiBtn);
                    maddeAksiyon.appendChild(mSilBtn);

                    maddeUst.appendChild(maddeEtiket);
                    maddeUst.appendChild(maddeAksiyon);

                    const maddeEd = zenginMetinAlaniOlustur(
                        oge.metinHtml || oge.metin || "",
                        "Bu madde metnini yazın (Enter / Shift+Enter ile madde içi alt satıra geçebilirsiniz)...",
                        68,
                        ({ html, metin }) => {
                            oge.metinHtml = html;
                            oge.metin = metin;
                        }
                    );

                    maddeKart.appendChild(maddeUst);
                    maddeKart.appendChild(maddeEd);

                    if (Array.isArray(oge.altBloklar) && oge.altBloklar.length > 0 && derinlik < MAX_BLOK_DERINLIK) {
                        const maddeAltEl = document.createElement("div");
                        maddeAltEl.className = "YazarAltBlokAlani d-flex flex-column gap-2";
                        blokListesiCiz(maddeAltEl, oge.altBloklar, derinlik + 1, false);
                        maddeKart.appendChild(maddeAltEl);
                    }

                    maddelerAlani.appendChild(maddeKart);
                });

                const yeniMaddeBtn = document.createElement("button");
                yeniMaddeBtn.type = "button";
                yeniMaddeBtn.className = "btn btn-sm align-self-start YazarBlokEkleBtn";
                yeniMaddeBtn.innerHTML = '<i class="bi bi-plus-circle me-1"></i>Madde Ekle';
                yeniMaddeBtn.addEventListener("click", () => {
                    ogeler.push({ metin: "", altBloklar: [] });
                    yenidenCizFn();
                });

                govde.appendChild(maddelerAlani);
                govde.appendChild(yeniMaddeBtn);
                break;
            }

            case "bilgi_kutusu": {
                const ust = document.createElement("div");
                ust.className = "row g-2";

                const stilCol = document.createElement("div");
                stilCol.className = "col-sm-4";
                const stilSelect = document.createElement("select");
                stilSelect.className = "form-select form-select-sm YazarInput";
                [
                    { val: "info", ad: "Bilgi (Mavi)" },
                    { val: "warning", ad: "Uyarı (Sarı)" },
                    { val: "success", ad: "Önemli / Başarı (Yeşil)" }
                ].forEach((s) => {
                    const opt = document.createElement("option");
                    opt.value = s.val;
                    opt.textContent = s.ad;
                    stilSelect.appendChild(opt);
                });
                stilSelect.value = blok.stil || "info";
                stilSelect.addEventListener("change", () => { blok.stil = stilSelect.value; });
                stilCol.appendChild(stilSelect);

                const baslikCol = document.createElement("div");
                baslikCol.className = "col-sm-8";
                const baslikInp = document.createElement("input");
                baslikInp.type = "text";
                baslikInp.className = "form-control form-control-sm YazarInput";
                baslikInp.placeholder = "Kutu başlığı (örn: Öne Çıkan Bulgu)";
                baslikInp.value = blok.baslik || "";
                baslikInp.addEventListener("input", () => { blok.baslik = baslikInp.value; });
                baslikCol.appendChild(baslikInp);

                ust.appendChild(stilCol);
                ust.appendChild(baslikCol);

                const bilgiEd = zenginMetinAlaniOlustur(
                    blok.metinHtml || blok.metin || "",
                    "Bilgi kutusu metni...",
                    84,
                    ({ html, metin }) => {
                        blok.metinHtml = html;
                        blok.metin = metin;
                    }
                );

                govde.appendChild(ust);
                govde.appendChild(bilgiEd);
                break;
            }

            case "kod": {
                const baslikInp = document.createElement("input");
                baslikInp.type = "text";
                baslikInp.className = "form-control form-control-sm YazarInput";
                baslikInp.placeholder = "Kod başlığı / dil (örn: Python Örneği)";
                baslikInp.value = blok.baslik || "";
                baslikInp.addEventListener("input", () => { blok.baslik = baslikInp.value; });

                const ta = document.createElement("textarea");
                ta.rows = 5;
                ta.className = "form-control form-control-sm YazarInput font-monospace";
                ta.placeholder = "Kod satırlarını yazın...";
                ta.value = blok.icerik || "";
                ta.addEventListener("input", () => { blok.icerik = ta.value; });

                govde.appendChild(baslikInp);
                govde.appendChild(ta);
                break;
            }

            case "tablo": {
                const { satirSayisi, sutunSayisi } = tabloVerisiniNormalizeEt(blok);

                const baslikInp = document.createElement("input");
                baslikInp.type = "text";
                baslikInp.className = "form-control form-control-sm YazarInput";
                baslikInp.placeholder = "Tablo başlığı (isteğe bağlı)";
                baslikInp.value = blok.baslik || "";
                baslikInp.addEventListener("input", () => { blok.baslik = baslikInp.value; });

                const ayarSatiri = document.createElement("div");
                ayarSatiri.className = "d-flex flex-wrap align-items-center gap-3 p-2 rounded-3 border small";
                ayarSatiri.style.borderColor = "var(--kenarlik)";
                ayarSatiri.style.backgroundColor = "var(--header-alt)";

                // Satır sayısı seçici
                const satirGrup = document.createElement("div");
                satirGrup.className = "d-inline-flex align-items-center gap-1";
                const satirLbl = document.createElement("span");
                satirLbl.className = "fw-semibold me-1";
                satirLbl.textContent = "Satır:";
                const satirEksi = document.createElement("button");
                satirEksi.type = "button";
                satirEksi.className = "btn btn-sm KayitButonu py-0 px-2";
                satirEksi.textContent = "-";
                satirEksi.disabled = satirSayisi <= 1;
                const satirInp = document.createElement("input");
                satirInp.type = "number";
                satirInp.min = "1";
                satirInp.max = "20";
                satirInp.className = "form-control form-control-sm YazarInput text-center";
                satirInp.style.width = "62px";
                satirInp.value = String(satirSayisi);
                const satirArti = document.createElement("button");
                satirArti.type = "button";
                satirArti.className = "btn btn-sm KayitButonu py-0 px-2";
                satirArti.textContent = "+";
                satirArti.disabled = satirSayisi >= 20;

                satirEksi.addEventListener("click", () => {
                    tabloBoyutunuGuncelle(blok, satirSayisi - 1, sutunSayisi);
                    yenidenCizFn();
                });
                satirArti.addEventListener("click", () => {
                    tabloBoyutunuGuncelle(blok, satirSayisi + 1, sutunSayisi);
                    yenidenCizFn();
                });
                satirInp.addEventListener("change", () => {
                    tabloBoyutunuGuncelle(blok, satirInp.value, sutunSayisi);
                    yenidenCizFn();
                });
                satirGrup.append(satirLbl, satirEksi, satirInp, satirArti);

                // Sütun sayısı seçici
                const sutunGrup = document.createElement("div");
                sutunGrup.className = "d-inline-flex align-items-center gap-1";
                const sutunLbl = document.createElement("span");
                sutunLbl.className = "fw-semibold me-1";
                sutunLbl.textContent = "Sütun:";
                const sutunEksi = document.createElement("button");
                sutunEksi.type = "button";
                sutunEksi.className = "btn btn-sm KayitButonu py-0 px-2";
                sutunEksi.textContent = "-";
                sutunEksi.disabled = sutunSayisi <= 1;
                const sutunInp = document.createElement("input");
                sutunInp.type = "number";
                sutunInp.min = "1";
                sutunInp.max = "10";
                sutunInp.className = "form-control form-control-sm YazarInput text-center";
                sutunInp.style.width = "62px";
                sutunInp.value = String(sutunSayisi);
                const sutunArti = document.createElement("button");
                sutunArti.type = "button";
                sutunArti.className = "btn btn-sm KayitButonu py-0 px-2";
                sutunArti.textContent = "+";
                sutunArti.disabled = sutunSayisi >= 10;

                sutunEksi.addEventListener("click", () => {
                    tabloBoyutunuGuncelle(blok, satirSayisi, sutunSayisi - 1);
                    yenidenCizFn();
                });
                sutunArti.addEventListener("click", () => {
                    tabloBoyutunuGuncelle(blok, satirSayisi, sutunSayisi + 1);
                    yenidenCizFn();
                });
                sutunInp.addEventListener("change", () => {
                    tabloBoyutunuGuncelle(blok, satirSayisi, sutunInp.value);
                    yenidenCizFn();
                });
                sutunGrup.append(sutunLbl, sutunEksi, sutunInp, sutunArti);

                // İlk satır başlık olsun mu checkbox
                const ilkSatirWrap = document.createElement("div");
                ilkSatirWrap.className = "form-check mb-0";
                const ilkSatirCbId = "tablo_ilk_satir_" + Math.random().toString(36).slice(2, 8);
                const ilkSatirCb = document.createElement("input");
                ilkSatirCb.type = "checkbox";
                ilkSatirCb.className = "form-check-input";
                ilkSatirCb.id = ilkSatirCbId;
                ilkSatirCb.checked = Boolean(blok.ilkSatirBaslikMi);
                ilkSatirCb.addEventListener("change", () => {
                    blok.ilkSatirBaslikMi = ilkSatirCb.checked;
                    yenidenCizFn();
                });
                const ilkSatirLbl = document.createElement("label");
                ilkSatirLbl.className = "form-check-label fw-semibold";
                ilkSatirLbl.setAttribute("for", ilkSatirCbId);
                ilkSatirLbl.textContent = "İlk satır başlık olsun";
                ilkSatirWrap.append(ilkSatirCb, ilkSatirLbl);

                ayarSatiri.append(satirGrup, sutunGrup, ilkSatirWrap);

                const tabloZengin = (window.ZenginMetin && typeof window.ZenginMetin.paylasimliToolbarOlustur === "function")
                    ? window.ZenginMetin.paylasimliToolbarOlustur()
                    : null;
                if (tabloZengin) {
                    tabloZengin.toolbar.classList.add("YazarTabloZenginToolbar", "rounded-3", "border");
                }

                // Etkileşimli görsel tablo
                const tabloResp = document.createElement("div");
                tabloResp.className = "table-responsive";
                const tbl = document.createElement("table");
                tbl.className = "table table-bordered table-sm align-middle mb-0 YazarTabloEdit";

                const thead = document.createElement("thead");

                // Sütun başlık hücresi seçim satırı
                const secimTr = document.createElement("tr");
                const koseTh = document.createElement("th");
                koseTh.className = "small opacity-75 text-center";
                koseTh.style.width = "64px";
                koseTh.textContent = "#";
                secimTr.appendChild(koseTh);

                for (let c = 0; c < sutunSayisi; c++) {
                    const th = document.createElement("th");
                    th.className = "small text-nowrap";
                    if (blok.baslikSutunlari.includes(c)) {
                        th.classList.add("YazarTabloBaslikHucre");
                    }

                    const wrap = document.createElement("div");
                    wrap.className = "d-flex align-items-center justify-content-between gap-2";

                    const sutunAd = document.createElement("span");
                    sutunAd.textContent = `Sütun ${c + 1}`;

                    const cbWrap = document.createElement("div");
                    cbWrap.className = "form-check mb-0";
                    const cbId = `tablo_baslik_sutun_${c}_` + Math.random().toString(36).slice(2, 7);
                    const cb = document.createElement("input");
                    cb.type = "checkbox";
                    cb.className = "form-check-input";
                    cb.id = cbId;
                    cb.checked = blok.baslikSutunlari.includes(c);
                    cb.title = "Bu sütunun hücrelerini başlık hücresi olarak biçimlendir";
                    cb.addEventListener("change", () => {
                        const set = new Set(blok.baslikSutunlari || []);
                        if (cb.checked) set.add(c);
                        else set.delete(c);
                        blok.baslikSutunlari = [...set].sort((a, b) => a - b);
                        yenidenCizFn();
                    });
                    const cbLbl = document.createElement("label");
                    cbLbl.className = "form-check-label small fw-normal";
                    cbLbl.setAttribute("for", cbId);
                    cbLbl.textContent = "Başlık sütunu";
                    cbWrap.append(cb, cbLbl);

                    wrap.append(sutunAd, cbWrap);
                    th.appendChild(wrap);
                    secimTr.appendChild(th);
                }
                thead.appendChild(secimTr);

                if (blok.ilkSatirBaslikMi) {
                    const baslikTr = document.createElement("tr");
                    const baslikEtiketTh = document.createElement("th");
                    baslikEtiketTh.className = "small text-center YazarTabloBaslikHucre";
                    baslikEtiketTh.textContent = "Başlık";
                    baslikTr.appendChild(baslikEtiketTh);

                    for (let c = 0; c < sutunSayisi; c++) {
                        const th = document.createElement("th");
                        th.className = "YazarTabloBaslikHucre";
                        if (tabloZengin) {
                            const hucreEd = document.createElement("div");
                            hucreEd.className = "form-control form-control-sm YazarInput YazarTabloHucreInput YazarZenginHucre fw-bold";
                            tabloZengin.hucreBagla(hucreEd, {
                                deger: blok.basliklarHtml[c] || blok.basliklar[c] || "",
                                placeholder: `Sütun ${c + 1} başlığı`,
                                onDegis: ({ html, metin }) => {
                                    blok.basliklar[c] = metin;
                                    blok.basliklarHtml[c] = html;
                                }
                            });
                            th.appendChild(hucreEd);
                        } else {
                            const inp = document.createElement("input");
                            inp.type = "text";
                            inp.className = "form-control form-control-sm YazarInput YazarTabloHucreInput fw-bold";
                            inp.placeholder = `Sütun ${c + 1} başlığı`;
                            inp.value = blok.basliklar[c] || "";
                            inp.addEventListener("input", () => {
                                blok.basliklar[c] = inp.value;
                            });
                            th.appendChild(inp);
                        }
                        baslikTr.appendChild(th);
                    }
                    thead.appendChild(baslikTr);
                }
                tbl.appendChild(thead);

                const tbody = document.createElement("tbody");
                for (let r = 0; r < satirSayisi; r++) {
                    const tr = document.createElement("tr");
                    const rowTh = document.createElement("th");
                    rowTh.className = "small opacity-75 text-center";
                    rowTh.textContent = `${r + 1}`;
                    tr.appendChild(rowTh);

                    for (let c = 0; c < sutunSayisi; c++) {
                        const baslikSutunuMu = blok.baslikSutunlari.includes(c);
                        const td = document.createElement("td");
                        if (baslikSutunuMu) td.className = "YazarTabloBaslikHucre";

                        if (tabloZengin) {
                            const hucreEd = document.createElement("div");
                            hucreEd.className = `form-control form-control-sm YazarInput YazarTabloHucreInput YazarZenginHucre${baslikSutunuMu ? " fw-bold" : ""}`;
                            tabloZengin.hucreBagla(hucreEd, {
                                deger: (blok.satirlarHtml[r] && blok.satirlarHtml[r][c]) || (blok.satirlar[r] && blok.satirlar[r][c]) || "",
                                placeholder: baslikSutunuMu ? "Başlık hücresi..." : "Değer...",
                                onDegis: ({ html, metin }) => {
                                    if (!Array.isArray(blok.satirlar[r])) blok.satirlar[r] = new Array(sutunSayisi).fill("");
                                    if (!Array.isArray(blok.satirlarHtml[r])) blok.satirlarHtml[r] = new Array(sutunSayisi).fill("");
                                    blok.satirlar[r][c] = metin;
                                    blok.satirlarHtml[r][c] = html;
                                }
                            });
                            td.appendChild(hucreEd);
                        } else {
                            const inp = document.createElement("input");
                            inp.type = "text";
                            inp.className = `form-control form-control-sm YazarInput YazarTabloHucreInput${baslikSutunuMu ? " fw-bold" : ""}`;
                            inp.placeholder = baslikSutunuMu ? "Başlık hücresi..." : "Değer...";
                            inp.value = (blok.satirlar[r] && blok.satirlar[r][c]) || "";
                            inp.addEventListener("input", () => {
                                if (!Array.isArray(blok.satirlar[r])) blok.satirlar[r] = new Array(sutunSayisi).fill("");
                                blok.satirlar[r][c] = inp.value;
                            });
                            td.appendChild(inp);
                        }
                        tr.appendChild(td);
                    }
                    tbody.appendChild(tr);
                }
                tbl.appendChild(tbody);
                tabloResp.appendChild(tbl);

                govde.appendChild(baslikInp);
                govde.appendChild(ayarSatiri);
                if (tabloZengin) {
                    govde.appendChild(tabloZengin.toolbar);
                }
                govde.appendChild(tabloResp);
                break;
            }

            case "ayirici": {
                const etiketInp = document.createElement("input");
                etiketInp.type = "text";
                etiketInp.className = "form-control form-control-sm YazarInput";
                etiketInp.placeholder = "Bölüm ayırıcı yazısı (isteğe bağlı, boş bırakılabilir)";
                etiketInp.value = blok.etiket || "";
                etiketInp.addEventListener("input", () => { blok.etiket = etiketInp.value; });
                govde.appendChild(etiketInp);
                break;
            }
        }

        return govde;
    }

    function blokListesiCiz(hedefEl, blokDizisi, derinlik = 0, bosVarsayilanEkle = true) {
        if (!hedefEl) return;
        hedefEl.replaceChildren();

        if (!Array.isArray(blokDizisi) || blokDizisi.length === 0) {
            if (derinlik === 0) {
                const bos = document.createElement("div");
                bos.className = "YazarBlokKart text-center py-4 small opacity-75";
                bos.textContent = "Henüz içerik bileşeni eklenmedi. Yukarıdaki butonlardan paragraf, görsel veya diğer bileşenleri ekleyebilirsiniz.";
                hedefEl.appendChild(bos);
            }
            return;
        }

        const yenidenCiz = () => blokListesiCiz(hedefEl, blokDizisi, derinlik, bosVarsayilanEkle);

        blokDizisi.forEach((blok, indeks) => {
            const meta = BLOK_TIPLERI.find((t) => t.tip === blok.tip) || { ad: blok.tip, ikon: "bi-square" };
            const kart = document.createElement("div");
            kart.className = "YazarBlokKart";

            const ust = document.createElement("div");
            ust.className = "YazarBlokBaslik d-flex flex-wrap justify-content-between align-items-center gap-2";

            const sol = document.createElement("div");
            sol.className = "d-inline-flex align-items-center gap-2 small fw-bold";
            const siraEtiket = derinlik === 0 ? `#${indeks + 1}` : `İç #${indeks + 1}`;
            sol.innerHTML = `<span class="badge rounded-pill YazarOzetCip">${siraEtiket}</span><i class="bi ${meta.ikon}"></i><span>${meta.ad}</span>`;

            const sag = document.createElement("div");
            sag.className = "d-flex flex-wrap align-items-center gap-1";

            const altinaSelect = document.createElement("select");
            altinaSelect.className = "form-select form-select-sm YazarInput";
            altinaSelect.style.width = "auto";
            altinaSelect.setAttribute("aria-label", "Altına bileşen ekle");
            const varsOpt = document.createElement("option");
            varsOpt.value = "";
            varsOpt.textContent = "+ Altına Ekle...";
            altinaSelect.appendChild(varsOpt);
            BLOK_TIPLERI.forEach((t) => {
                const opt = document.createElement("option");
                opt.value = t.tip;
                opt.textContent = t.ad;
                altinaSelect.appendChild(opt);
            });
            altinaSelect.addEventListener("change", () => {
                if (!altinaSelect.value) return;
                blokDizisi.splice(indeks + 1, 0, varsayilanBlokOlustur(altinaSelect.value));
                yenidenCiz();
            });
            sag.appendChild(altinaSelect);

            if (blok.tip !== "ayirici" && derinlik < MAX_BLOK_DERINLIK) {
                const icineSelect = document.createElement("select");
                icineSelect.className = "form-select form-select-sm YazarInput";
                icineSelect.style.width = "auto";
                icineSelect.setAttribute("aria-label", "Kutunun içine bileşen ekle");
                const icOpt = document.createElement("option");
                icOpt.value = "";
                icOpt.textContent = "+ İçine Ekle...";
                icineSelect.appendChild(icOpt);
                BLOK_TIPLERI.forEach((t) => {
                    const opt = document.createElement("option");
                    opt.value = t.tip;
                    opt.textContent = t.ad;
                    icineSelect.appendChild(opt);
                });
                icineSelect.addEventListener("change", () => {
                    if (!icineSelect.value) return;
                    if (!Array.isArray(blok.altBloklar)) blok.altBloklar = [];
                    blok.altBloklar.push(varsayilanBlokOlustur(icineSelect.value));
                    yenidenCiz();
                });
                sag.appendChild(icineSelect);
            }

            const yukariBtn = document.createElement("button");
            yukariBtn.type = "button";
            yukariBtn.className = "btn btn-sm KayitButonu py-0 px-2";
            yukariBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
            yukariBtn.title = "Yukarı Taşı";
            yukariBtn.disabled = indeks === 0;
            yukariBtn.addEventListener("click", () => {
                if (indeks === 0) return;
                [blokDizisi[indeks - 1], blokDizisi[indeks]] = [blokDizisi[indeks], blokDizisi[indeks - 1]];
                yenidenCiz();
            });

            const asagiBtn = document.createElement("button");
            asagiBtn.type = "button";
            asagiBtn.className = "btn btn-sm KayitButonu py-0 px-2";
            asagiBtn.innerHTML = '<i class="bi bi-arrow-down"></i>';
            asagiBtn.title = "Aşağı Taşı";
            asagiBtn.disabled = indeks === blokDizisi.length - 1;
            asagiBtn.addEventListener("click", () => {
                if (indeks >= blokDizisi.length - 1) return;
                [blokDizisi[indeks + 1], blokDizisi[indeks]] = [blokDizisi[indeks], blokDizisi[indeks + 1]];
                yenidenCiz();
            });

            const kopyaBtn = document.createElement("button");
            kopyaBtn.type = "button";
            kopyaBtn.className = "btn btn-sm KayitButonu py-0 px-2";
            kopyaBtn.innerHTML = '<i class="bi bi-copy"></i>';
            kopyaBtn.title = "Bileşeni Çoğalt";
            kopyaBtn.addEventListener("click", () => {
                const kopya = JSON.parse(JSON.stringify(blok));
                blokDizisi.splice(indeks + 1, 0, kopya);
                yenidenCiz();
            });

            const silBtn = document.createElement("button");
            silBtn.type = "button";
            silBtn.className = "btn btn-sm btn-outline-danger py-0 px-2";
            silBtn.innerHTML = '<i class="bi bi-trash3"></i>';
            silBtn.title = "Bileşeni Sil";
            silBtn.addEventListener("click", () => {
                blokDizisi.splice(indeks, 1);
                if (bosVarsayilanEkle && blokDizisi.length === 0) {
                    blokDizisi.push(varsayilanBlokOlustur("paragraf"));
                }
                yenidenCiz();
            });

            sag.appendChild(yukariBtn);
            sag.appendChild(asagiBtn);
            sag.appendChild(kopyaBtn);
            sag.appendChild(silBtn);

            ust.appendChild(sol);
            ust.appendChild(sag);

            kart.appendChild(ust);
            kart.appendChild(blokGovdesiOlustur(blok, derinlik, yenidenCiz));

            if (blok.tip !== "ayirici" && Array.isArray(blok.altBloklar) && blok.altBloklar.length > 0 && derinlik < MAX_BLOK_DERINLIK) {
                const altAlan = document.createElement("div");
                altAlan.className = "YazarAltBlokAlani d-flex flex-column gap-2";
                blokListesiCiz(altAlan, blok.altBloklar, derinlik + 1, false);
                kart.appendChild(altAlan);
            }

            hedefEl.appendChild(kart);
        });
    }

    function bloklariCiz() {
        blokListesiCiz(bloklarListesiEl, icerikBloklari, 0, true);
    }

    function metinVeHtmlTemizle(hamHtml, hamMetin) {
        if (window.ZenginMetin) {
            const temizHtml = hamHtml ? window.ZenginMetin.temizle(hamHtml) : "";
            const duzMetin = temizHtml
                ? window.ZenginMetin.duzMetneCevir(temizHtml).trim()
                : String(hamMetin || "").trim();
            return { metin: duzMetin, metinHtml: temizHtml };
        }
        return { metin: String(hamMetin || "").trim(), metinHtml: "" };
    }

    function metinVeyaHtmlYaz(el, metinHtml, metin) {
        if (!el) return;
        if (window.ZenginMetin && metinHtml) {
            window.ZenginMetin.hedefeRenderEt(el, metinHtml, metin);
        } else {
            el.style.whiteSpace = "pre-line";
            el.textContent = metin || "";
        }
    }

    function blokDizisiniTemizle(dizi, derinlik = 0) {
        const temiz = [];
        (Array.isArray(dizi) ? dizi : []).forEach((b) => {
            if (!b || !b.tip) return;
            const altBloklar = (b.tip !== "ayirici" && derinlik < MAX_BLOK_DERINLIK && Array.isArray(b.altBloklar))
                ? blokDizisiniTemizle(b.altBloklar, derinlik + 1)
                : [];

            switch (b.tip) {
                case "paragraf":
                case "alt_baslik": {
                    const { metin, metinHtml } = metinVeHtmlTemizle(b.metinHtml, b.metin);
                    if (metin || altBloklar.length > 0) {
                        const obj = { tip: b.tip, metin };
                        if (metinHtml) obj.metinHtml = metinHtml;
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "gorsel": {
                    const g = b.gorsel || {};
                    const deger = String(g.deger || "").trim();
                    if (deger || altBloklar.length > 0) {
                        const obj = {
                            tip: "gorsel",
                            hizalama: ["tam", "orta", "sol", "sag"].includes(b.hizalama) ? b.hizalama : "tam",
                            gorsel: {
                                kaynakTipi: g.kaynakTipi || (deger.startsWith("http") ? "url" : "yerel"),
                                deger,
                                alt: String(g.alt || "").trim(),
                                aciklama: String(g.aciklama || "").trim()
                            }
                        };
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "galeri": {
                    const ogeler = (Array.isArray(b.ogeler) ? b.ogeler : [])
                        .map((o) => {
                            const deger = String((o && o.deger) || "").trim();
                            if (!deger) return null;
                            return {
                                kaynakTipi: o.kaynakTipi || (deger.startsWith("http") ? "url" : "yerel"),
                                deger,
                                alt: String(o.alt || "").trim(),
                                aciklama: String(o.aciklama || "").trim()
                            };
                        })
                        .filter(Boolean);
                    if (ogeler.length > 0 || altBloklar.length > 0) {
                        const obj = { tip: "galeri", ogeler };
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "alinti": {
                    const { metin, metinHtml } = metinVeHtmlTemizle(b.metinHtml, b.metin);
                    if (metin || altBloklar.length > 0) {
                        const obj = { tip: "alinti", metin, kaynak: String(b.kaynak || "").trim() };
                        if (metinHtml) obj.metinHtml = metinHtml;
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "liste": {
                    const ogeler = (Array.isArray(b.ogeler) ? b.ogeler : [])
                        .map((x) => {
                            if (x && typeof x === "object") {
                                const { metin, metinHtml } = metinVeHtmlTemizle(x.metinHtml, x.metin);
                                const maddeAlt = derinlik < MAX_BLOK_DERINLIK && Array.isArray(x.altBloklar)
                                    ? blokDizisiniTemizle(x.altBloklar, derinlik + 1)
                                    : [];
                                if (!metin && maddeAlt.length === 0) return null;
                                const ogeObj = { metin };
                                if (metinHtml) ogeObj.metinHtml = metinHtml;
                                if (maddeAlt.length > 0) ogeObj.altBloklar = maddeAlt;
                                return ogeObj;
                            }
                            const metin = String(x || "").trim();
                            return metin ? { metin } : null;
                        })
                        .filter(Boolean);
                    if (ogeler.length > 0 || altBloklar.length > 0) {
                        const obj = {
                            tip: "liste",
                            listeTipi: b.listeTipi === "numarali" ? "numarali" : "madde",
                            ogeler
                        };
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "bilgi_kutusu": {
                    const { metin, metinHtml } = metinVeHtmlTemizle(b.metinHtml, b.metin);
                    const baslik = String(b.baslik || "").trim();
                    if (metin || baslik || altBloklar.length > 0) {
                        const obj = {
                            tip: "bilgi_kutusu",
                            stil: ["info", "warning", "success"].includes(b.stil) ? b.stil : "info",
                            baslik,
                            metin
                        };
                        if (metinHtml) obj.metinHtml = metinHtml;
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "kod": {
                    const icerik = String(b.icerik || "").trim();
                    if (icerik || altBloklar.length > 0) {
                        const obj = { tip: "kod", baslik: String(b.baslik || "").trim(), icerik };
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "tablo": {
                    const ilkSatirBaslikMi = b.ilkSatirBaslikMi !== undefined
                        ? Boolean(b.ilkSatirBaslikMi)
                        : (Array.isArray(b.basliklar) && b.basliklar.length > 0);
                    const hamBaslikHtml = Array.isArray(b.basliklarHtml) ? b.basliklarHtml : [];
                    const basliklar = [];
                    const basliklarHtml = [];
                    let herhangiHtmlVar = false;

                    if (ilkSatirBaslikMi) {
                        (Array.isArray(b.basliklar) ? b.basliklar : []).forEach((x, idx) => {
                            const { metin, metinHtml } = metinVeHtmlTemizle(hamBaslikHtml[idx], x);
                            basliklar.push(metin);
                            basliklarHtml.push(metinHtml || metin);
                            if (metinHtml && metinHtml !== metin) herhangiHtmlVar = true;
                        });
                    }

                    const hamSatirlarHtml = Array.isArray(b.satirlarHtml) ? b.satirlarHtml : [];
                    const satirlar = [];
                    const satirlarHtml = [];
                    (Array.isArray(b.satirlar) ? b.satirlar : []).forEach((s, rIdx) => {
                        if (!Array.isArray(s)) return;
                        const htmlSatir = Array.isArray(hamSatirlarHtml[rIdx]) ? hamSatirlarHtml[rIdx] : [];
                        const temizMetinSatir = [];
                        const temizHtmlSatir = [];
                        s.forEach((c, cIdx) => {
                            const { metin, metinHtml } = metinVeHtmlTemizle(htmlSatir[cIdx], c);
                            temizMetinSatir.push(metin);
                            temizHtmlSatir.push(metinHtml || metin);
                            if (metinHtml && metinHtml !== metin) herhangiHtmlVar = true;
                        });
                        if (temizMetinSatir.some(Boolean)) {
                            satirlar.push(temizMetinSatir);
                            satirlarHtml.push(temizHtmlSatir);
                        }
                    });

                    const baslikDoluMu = basliklar.some(Boolean);
                    const tabloBaslik = String(b.baslik || "").trim();
                    const baslikSutunlari = Array.isArray(b.baslikSutunlari)
                        ? [...new Set(b.baslikSutunlari.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0))].sort((a, x) => a - x)
                        : [];

                    if (baslikDoluMu || satirlar.length > 0 || altBloklar.length > 0) {
                        const obj = {
                            tip: "tablo",
                            baslik: tabloBaslik,
                            ilkSatirBaslikMi,
                            baslikSutunlari,
                            basliklar: ilkSatirBaslikMi ? basliklar : [],
                            satirlar
                        };
                        if (herhangiHtmlVar) {
                            if (ilkSatirBaslikMi) obj.basliklarHtml = basliklarHtml;
                            obj.satirlarHtml = satirlarHtml;
                        }
                        if (altBloklar.length > 0) obj.altBloklar = altBloklar;
                        temiz.push(obj);
                    }
                    break;
                }
                case "ayirici": {
                    temiz.push({ tip: "ayirici", etiket: String(b.etiket || "").trim() });
                    break;
                }
            }
        });
        return temiz;
    }

    function gercekIcerikVarMiKontrolEt(dizi) {
        return (Array.isArray(dizi) ? dizi : []).some((b) => {
            if (!b || !b.tip) return false;
            if (b.tip !== "ayirici") return true;
            return false;
        });
    }

    function bloklariTemizleVeDogrula(zorunluMu = true) {
        const temiz = blokDizisiniTemizle(icerikBloklari, 0);
        if (zorunluMu && !gercekIcerikVarMiKontrolEt(temiz)) {
            return { gecerli: false, mesaj: "Lütfen en az bir paragraf, görsel veya içerik bileşeni doldurun." };
        }
        return { gecerli: true, bloklar: temiz };
    }

    function onizlemeBloklariniCiz(hedefEl, bloklar, derinlik = 0) {
        if (!hedefEl || !Array.isArray(bloklar)) return;

        bloklar.forEach((b) => {
            if (!b || !b.tip) return;
            let altKonteyner = hedefEl;

            if (b.tip === "paragraf") {
                if (b.metin || b.metinHtml) {
                    const p = document.createElement("p");
                    p.className = "lh-lg mb-0";
                    metinVeyaHtmlYaz(p, b.metinHtml, b.metin);
                    hedefEl.appendChild(p);
                }
            } else if (b.tip === "alt_baslik") {
                if (b.metin || b.metinHtml) {
                    const h = document.createElement("h3");
                    h.className = "h5 fw-bold mt-2 mb-0";
                    metinVeyaHtmlYaz(h, b.metinHtml, b.metin);
                    hedefEl.appendChild(h);
                }
            } else if (b.tip === "gorsel") {
                if (b.gorsel && b.gorsel.deger) {
                    const fig = document.createElement("figure");
                    fig.className = "mb-0";
                    const img = document.createElement("img");
                    img.src = window.VeriYoneticisi.gorselUrlCoz(b.gorsel);
                    img.alt = b.gorsel.alt || "";
                    img.className = "img-fluid rounded-3 border w-100";
                    img.style.maxHeight = "340px";
                    img.style.objectFit = "cover";
                    fig.appendChild(img);
                    if (b.gorsel.aciklama) {
                        const cap = document.createElement("figcaption");
                        cap.className = "small opacity-75 text-center mt-1";
                        cap.textContent = `${b.gorsel.aciklama} (Hizalama: ${b.hizalama || "tam"})`;
                        fig.appendChild(cap);
                    }
                    hedefEl.appendChild(fig);
                }
            } else if (b.tip === "galeri") {
                if (Array.isArray(b.ogeler) && b.ogeler.length > 0) {
                    const row = document.createElement("div");
                    row.className = "row g-2";
                    b.ogeler.forEach((o) => {
                        const col = document.createElement("div");
                        col.className = b.ogeler.length === 1 ? "col-12" : "col-6";
                        const img = document.createElement("img");
                        img.src = window.VeriYoneticisi.gorselUrlCoz(o);
                        img.alt = o.alt || "";
                        img.className = "w-100 rounded-3 border";
                        img.style.height = "160px";
                        img.style.objectFit = "cover";
                        col.appendChild(img);
                        row.appendChild(col);
                    });
                    hedefEl.appendChild(row);
                }
            } else if (b.tip === "alinti") {
                const bq = document.createElement("blockquote");
                bq.className = "border-start border-4 border-primary ps-3 py-1 fst-italic mb-0";
                if (b.metin || b.metinHtml) {
                    const met = document.createElement("div");
                    const icMetin = document.createElement("span");
                    metinVeyaHtmlYaz(icMetin, b.metinHtml, b.metin);
                    met.appendChild(document.createTextNode('"'));
                    met.appendChild(icMetin);
                    met.appendChild(document.createTextNode(`"${b.kaynak ? " — " + b.kaynak : ""}`));
                    bq.appendChild(met);
                }
                hedefEl.appendChild(bq);
                altKonteyner = bq;
            } else if (b.tip === "liste") {
                const lst = document.createElement(b.listeTipi === "numarali" ? "ol" : "ul");
                lst.className = "mb-0 ps-4";
                (b.ogeler || []).forEach((m) => {
                    const li = document.createElement("li");
                    li.className = "mb-2";
                    if (m && typeof m === "object") {
                        if (m.metin || m.metinHtml) {
                            const div = document.createElement("div");
                            metinVeyaHtmlYaz(div, m.metinHtml, m.metin);
                            li.appendChild(div);
                        }
                        if (Array.isArray(m.altBloklar) && m.altBloklar.length > 0 && derinlik < MAX_BLOK_DERINLIK) {
                            const ic = document.createElement("div");
                            ic.className = "YazarAltBlokAlani d-flex flex-column gap-2 mt-2";
                            onizlemeBloklariniCiz(ic, m.altBloklar, derinlik + 1);
                            li.appendChild(ic);
                        }
                    } else {
                        li.style.whiteSpace = "pre-line";
                        li.textContent = String(m || "");
                    }
                    lst.appendChild(li);
                });
                hedefEl.appendChild(lst);
            } else if (b.tip === "bilgi_kutusu") {
                const box = document.createElement("div");
                box.className = `alert alert-${b.stil || "info"} mb-0 small`;
                if (b.baslik) {
                    const st = document.createElement("strong");
                    st.className = "d-block mb-1";
                    st.textContent = b.baslik;
                    box.appendChild(st);
                }
                if (b.metin || b.metinHtml) {
                    const p = document.createElement("div");
                    metinVeyaHtmlYaz(p, b.metinHtml, b.metin);
                    box.appendChild(p);
                }
                hedefEl.appendChild(box);
                altKonteyner = box;
            } else if (b.tip === "kod") {
                const pre = document.createElement("pre");
                pre.className = "p-3 rounded-3 border small mb-0";
                pre.style.backgroundColor = "var(--arka-plan)";
                pre.textContent = (b.baslik ? `// ${b.baslik}\n` : "") + (b.icerik || "");
                hedefEl.appendChild(pre);
            } else if (b.tip === "tablo") {
                const wrap = document.createElement("div");
                if (b.baslik) {
                    const tbBaslik = document.createElement("div");
                    tbBaslik.className = "small fw-bold mb-1 opacity-75";
                    tbBaslik.textContent = b.baslik;
                    wrap.appendChild(tbBaslik);
                }
                const resp = document.createElement("div");
                resp.className = "table-responsive";
                const tbl = document.createElement("table");
                tbl.className = "table table-bordered table-sm mb-0 small";
                const baslikSutunlari = Array.isArray(b.baslikSutunlari) ? b.baslikSutunlari : [];
                const ilkSatirBaslikMi = b.ilkSatirBaslikMi !== undefined
                    ? Boolean(b.ilkSatirBaslikMi)
                    : (Array.isArray(b.basliklar) && b.basliklar.length > 0);

                const basliklarHtml = Array.isArray(b.basliklarHtml) ? b.basliklarHtml : [];
                const satirlarHtml = Array.isArray(b.satirlarHtml) ? b.satirlarHtml : [];
                if (ilkSatirBaslikMi && Array.isArray(b.basliklar) && b.basliklar.length > 0) {
                    const thd = document.createElement("thead");
                    const tr = document.createElement("tr");
                    b.basliklar.forEach((h, cIdx) => {
                        const th = document.createElement("th");
                        metinVeyaHtmlYaz(th, basliklarHtml[cIdx], h);
                        tr.appendChild(th);
                    });
                    thd.appendChild(tr);
                    tbl.appendChild(thd);
                }
                if (Array.isArray(b.satirlar) && b.satirlar.length > 0) {
                    const tbd = document.createElement("tbody");
                    b.satirlar.forEach((s, rIdx) => {
                        const tr = document.createElement("tr");
                        const htmlSatir = Array.isArray(satirlarHtml[rIdx]) ? satirlarHtml[rIdx] : [];
                        (Array.isArray(s) ? s : []).forEach((c, cIdx) => {
                            const hucre = baslikSutunlari.includes(cIdx)
                                ? document.createElement("th")
                                : document.createElement("td");
                            if (baslikSutunlari.includes(cIdx)) {
                                hucre.setAttribute("scope", "row");
                                hucre.className = "YazarTabloBaslikHucre";
                            }
                            metinVeyaHtmlYaz(hucre, htmlSatir[cIdx], c);
                            tr.appendChild(hucre);
                        });
                        tbd.appendChild(tr);
                    });
                    tbl.appendChild(tbd);
                }
                resp.appendChild(tbl);
                wrap.appendChild(resp);
                hedefEl.appendChild(wrap);
            } else if (b.tip === "ayirici") {
                const d = document.createElement("div");
                d.className = "text-center small opacity-75 border-top pt-2";
                d.textContent = b.etiket ? `— ${b.etiket} —` : "— Bölüm Sonu —";
                hedefEl.appendChild(d);
            }

            if (Array.isArray(b.altBloklar) && b.altBloklar.length > 0 && derinlik < MAX_BLOK_DERINLIK) {
                const altAlan = document.createElement("div");
                altAlan.className = "YazarAltBlokAlani d-flex flex-column gap-2 mt-2";
                onizlemeBloklariniCiz(altAlan, b.altBloklar, derinlik + 1);
                altKonteyner.appendChild(altAlan);
            }
        });
    }

    function canliOnizlemeAc() {
        const modalEl = document.getElementById("yazar_onizleme_modal");
        if (!modalEl || typeof window.bootstrap === "undefined") return;

        const baslikEl = document.getElementById("yazar_onizleme_baslik");
        const katAlan = document.getElementById("yazar_onizleme_kategoriler");
        const kapakEl = document.getElementById("yazar_onizleme_kapak");
        const ozetEl = document.getElementById("yazar_onizleme_ozet");
        const blokAlan = document.getElementById("yazar_onizleme_bloklar");

        const { adlar } = seciliKategorileriAl();
        if (katAlan) {
            katAlan.replaceChildren();
            adlar.forEach((ad) => {
                const sp = document.createElement("span");
                sp.className = "badge EditorRozet text-uppercase";
                sp.textContent = ad;
                katAlan.appendChild(sp);
            });
        }
        if (baslikEl) baslikEl.textContent = baslikInput.value.trim() || "Başlıksız Haber Önizlemesi";
        if (ozetEl) ozetEl.textContent = ozetInput.value.trim() || "";
        if (kapakEl) kapakEl.src = window.VeriYoneticisi.gorselUrlCoz(seciliKapakGorseliniAl());

        if (blokAlan) {
            blokAlan.replaceChildren();
            const dogrulama = bloklariTemizleVeDogrula();
            const bloklar = dogrulama.gecerli ? dogrulama.bloklar : [];
            if (bloklar.length === 0) {
                const p = document.createElement("p");
                p.className = "small opacity-75 mb-0";
                p.textContent = "Henüz görüntülenecek içerik bileşeni bulunmuyor.";
                blokAlan.appendChild(p);
            } else {
                onizlemeBloklariniCiz(blokAlan, bloklar, 0);
            }
        }

        window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    function formuSifirla() {
        duzenlenenHaberId = null;
        yuklenenGorselObj = null;
        seciliEtiketler.clear();
        icerikBloklari = [varsayilanBlokOlustur("paragraf")];

        if (formEl) formEl.reset();
        if (okumaInput) okumaInput.value = "4 dk okuma";
        if (gorselHazirSelect) gorselHazirSelect.value = "img/teknoloji_resim1.jpg";
        if (gorselUrlInput) gorselUrlInput.value = "";
        gorselOnizlemeyiGuncelle("img/teknoloji_resim1.jpg", "Varsayılan görsel seçili: img/teknoloji_resim1.jpg");

        if (formBaslikEl) {
            formBaslikEl.innerHTML = '<i class="bi bi-plus-circle me-2"></i>Yeni Haber Yaz';
        }
        if (formAltBilgiEl) {
            formAltBilgiEl.textContent = "Yeni haberinizi henüz hazır değilse taslak olarak kaydedebilir veya doğrudan admin onayına gönderebilirsiniz. Yapılan her düzenleme yayınlanmadan önce admin onayından geçer.";
        }
        if (formTaslakBtn) formTaslakBtn.classList.remove("d-none");
        if (formGonderBtn) {
            formGonderBtn.innerHTML = '<i class="bi bi-send-check me-1"></i>Onaya Gönder';
        }
        if (duzenlemeIptalBtn) duzenlemeIptalBtn.classList.add("d-none");

        kategoriCheckboxlariniCiz([]);
        etiketCheckboxlariniCiz();
        bloklariCiz();
    }

    function etkinHaberDurumu(haber) {
        if (!haber) return "taslak";
        if (haber.durum === "yayinda" && haber.gorunurMu === false) return "gizli";
        return haber.durum || "yayinda";
    }

    function bekleyenDuzenlemeOnayiVarMi(haber) {
        return Boolean(haber && haber.duzenlemeOnayBekliyor && haber.bekleyenDuzenleme);
    }

    function bekleyenDuzenlemeDurumuAl(haber) {
        if (!haber || !haber.bekleyenDuzenleme) return null;
        return haber.duzenlemeDurumu || null;
    }

    function haberiFormaYukle(haber) {
        if (!haber) return;
        mesajiTemizle();

        const etkinDurum = etkinHaberDurumu(haber);
        const duzDurum = bekleyenDuzenlemeDurumuAl(haber);

        // Bekleyen düzenleme/taslak/revize varsa onu, yoksa mevcut haberi yükle
        const bekleyenDuzModu = Boolean(
            haber.bekleyenDuzenleme &&
            (bekleyenDuzenlemeOnayiVarMi(haber) ||
                duzDurum === "taslak" ||
                duzDurum === "revize" ||
                duzDurum === "reddedildi")
        );
        const kaynak = bekleyenDuzModu
            ? { ...haber, ...haber.bekleyenDuzenleme }
            : haber;

        duzenlenenHaberId = haber.id;
        baslikInput.value = kaynak.baslik || "";
        okumaInput.value = kaynak.okumaSuresi || "4 dk okuma";
        ozetInput.value = kaynak.ozet || "";

        const katIdler = haberKategoriIdleriniAl(kaynak);
        kategoriCheckboxlariniCiz(katIdler);

        seciliEtiketler.clear();
        (kaynak.etiketler || []).forEach((et) => {
            const temiz = String(et || "").replace(/^#/, "").trim();
            if (!temiz) return;
            const anahtar = turkceKucult(temiz);
            if (!ozelEklenenEtiketler.some((x) => turkceKucult(x) === anahtar)) {
                ozelEklenenEtiketler.push(temiz);
            }
            seciliEtiketler.add(anahtar);
        });
        etiketCheckboxlariniCiz();

        // Görsel
        yuklenenGorselObj = null;
        const gorselSrc = window.VeriYoneticisi.gorselUrlCoz(kaynak.kapakGorsel);
        if (kaynak.kapakGorsel && kaynak.kapakGorsel.kaynakTipi === "yukleme") {
            yuklenenGorselObj = { deger: kaynak.kapakGorsel.deger, dosyaAdi: kaynak.kapakGorsel.aciklama || "Yüklü görsel" };
            gorselUrlInput.value = "";
            gorselOnizlemeyiGuncelle(gorselSrc, "Özel yüklenmiş görsel kullanılıyor.");
        } else if ([...gorselHazirSelect.options].some((o) => o.value === gorselSrc)) {
            gorselHazirSelect.value = gorselSrc;
            gorselUrlInput.value = "";
            gorselOnizlemeyiGuncelle(gorselSrc, `Hazır görsel seçili: ${gorselSrc}`);
        } else {
            gorselUrlInput.value = gorselSrc;
            gorselOnizlemeyiGuncelle(gorselSrc, `Görsel URL'si: ${gorselSrc}`);
        }

        // İçerik bileşenlerini forma yükle
        if (Array.isArray(kaynak.icerikBloklari) && kaynak.icerikBloklari.length > 0) {
            icerikBloklari = JSON.parse(JSON.stringify(kaynak.icerikBloklari));
        } else {
            icerikBloklari = [varsayilanBlokOlustur("paragraf")];
        }
        bloklariCiz();

        if (formBaslikEl) {
            formBaslikEl.innerHTML = '<i class="bi bi-pencil-square me-2"></i>Haberi Düzenle (Onaya Gider)';
        }
        if (formAltBilgiEl) {
            formAltBilgiEl.textContent = (etkinDurum === "yayinda" || etkinDurum === "gizli")
                ? "Bu haber onaylı durumda. Değişiklikleri taslak olarak kaydedebilir veya admin onayına gönderebilirsiniz; onaylanana kadar mevcut sürüm korunacaktır."
                : "Değişiklikleri taslak olarak kaydedebilir veya doğrudan admin onayına gönderebilirsiniz.";
        }
        if (formTaslakBtn) {
            formTaslakBtn.classList.remove("d-none");
        }
        if (formGonderBtn) {
            formGonderBtn.innerHTML = '<i class="bi bi-send-check me-1"></i>Düzenlemeyi Onaya Gönder';
        }
        if (duzenlemeIptalBtn) duzenlemeIptalBtn.classList.remove("d-none");

        if ((etkinDurum === "revize" || duzDurum === "revize") && haber.revizeMesaji) {
            mesajGoster("warning", `Admin Revize Notu: ${haber.revizeMesaji}`, false);
        }

        formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function yazarHaberleriniGetir() {
        return window.VeriYoneticisi.tumHaberleriGetir(false)
            .filter((h) => h.yazar && h.yazar.id === aktifKullanici.id);
    }

    function listeKategoriFiltresiniDoldur() {
        if (!listeKategoriSelect) return;
        const oncekiDeger = listeKategoriSelect.value || aktifKategoriFiltre || "tumu";
        const kategoriler = window.VeriYoneticisi.kategorileriGetir();
        listeKategoriSelect.replaceChildren();

        const tumOpt = document.createElement("option");
        tumOpt.value = "tumu";
        tumOpt.textContent = "Tüm Kategoriler";
        listeKategoriSelect.appendChild(tumOpt);

        kategoriler.forEach((kat) => {
            const opt = document.createElement("option");
            opt.value = kat.id;
            opt.textContent = kat.ad;
            listeKategoriSelect.appendChild(opt);
        });

        const gecerliMi = oncekiDeger === "tumu" || kategoriler.some((k) => k.id === oncekiDeger);
        aktifKategoriFiltre = gecerliMi ? oncekiDeger : "tumu";
        listeKategoriSelect.value = aktifKategoriFiltre;
    }

    function sayfaDugmeleriDizisi(sayfa, toplamSayfa) {
        if (toplamSayfa <= 7) {
            return Array.from({ length: toplamSayfa }, (_, i) => i + 1);
        }
        const dugmeler = [1];
        const sol = Math.max(2, sayfa - 1);
        const sag = Math.min(toplamSayfa - 1, sayfa + 1);
        if (sol > 2) dugmeler.push("...");
        for (let i = sol; i <= sag; i++) dugmeler.push(i);
        if (sag < toplamSayfa - 1) dugmeler.push("...");
        dugmeler.push(toplamSayfa);
        return dugmeler;
    }

    function sayfalamaCiz(toplamEleman, toplamSayfa, baslangic, bitis) {
        if (!listeSayfalamaEl) return;
        listeSayfalamaEl.replaceChildren();

        if (toplamEleman <= 0) {
            listeSayfalamaEl.classList.add("d-none");
            return;
        }

        listeSayfalamaEl.classList.remove("d-none");
        const sarma = document.createElement("div");
        sarma.className = "d-flex flex-wrap justify-content-between align-items-center gap-2";

        const bilgi = document.createElement("span");
        bilgi.className = "small opacity-75";
        bilgi.textContent = `${baslangic + 1}–${bitis} / Toplam ${toplamEleman} haber (Sayfa ${aktifSayfa} / ${toplamSayfa})`;
        sarma.appendChild(bilgi);

        if (toplamSayfa > 1) {
            const nav = document.createElement("nav");
            nav.className = "d-flex flex-wrap align-items-center gap-1";
            nav.setAttribute("aria-label", "Yazar haberleri sayfalama");

            const dugmeOlustur = (etiketHtml, hedefSayfa, devreDisi, aktifMi, ariaEtiket) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = `YazarSayfaBtn${aktifMi ? " Aktif" : ""}`;
                btn.innerHTML = etiketHtml;
                btn.disabled = Boolean(devreDisi);
                if (ariaEtiket) btn.setAttribute("aria-label", ariaEtiket);
                if (aktifMi) btn.setAttribute("aria-current", "page");
                if (!devreDisi && !aktifMi) {
                    btn.addEventListener("click", () => {
                        aktifSayfa = hedefSayfa;
                        ozetVeListeyiCiz();
                        if (haberlerimBolumEl) {
                            haberlerimBolumEl.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                    });
                }
                return btn;
            };

            nav.appendChild(dugmeOlustur('<i class="bi bi-chevron-left"></i>', aktifSayfa - 1, aktifSayfa <= 1, false, "Önceki sayfa"));

            sayfaDugmeleriDizisi(aktifSayfa, toplamSayfa).forEach((oge) => {
                if (oge === "...") {
                    const nokta = document.createElement("span");
                    nokta.className = "px-1 small opacity-75";
                    nokta.textContent = "…";
                    nav.appendChild(nokta);
                } else {
                    nav.appendChild(dugmeOlustur(String(oge), oge, false, oge === aktifSayfa, `Sayfa ${oge}`));
                }
            });

            nav.appendChild(dugmeOlustur('<i class="bi bi-chevron-right"></i>', aktifSayfa + 1, aktifSayfa >= toplamSayfa, false, "Sonraki sayfa"));
            sarma.appendChild(nav);
        }

        listeSayfalamaEl.appendChild(sarma);
    }

    function filtreSifirlaBtnGuncelle() {
        if (!filtreSifirlaBtn) return;
        const sorgu = listeAramaInput ? listeAramaInput.value.trim() : "";
        const filtreAktif = aktifFiltre !== "tumu" ||
            aktifKategoriFiltre !== "tumu" ||
            aktifSiralama !== "yeni" ||
            sorgu.length > 0;
        filtreSifirlaBtn.classList.toggle("d-none", !filtreAktif);
    }

    function ozetVeListeyiCiz() {
        const yazarHaberleri = yazarHaberleriniGetir();
        const bekleyenYeni = yazarHaberleri.filter((h) => etkinHaberDurumu(h) === "onay_bekliyor").length;
        const bekleyenDuzenleme = yazarHaberleri.filter((h) => bekleyenDuzenlemeOnayiVarMi(h)).length;
        const yayinda = yazarHaberleri.filter((h) => etkinHaberDurumu(h) === "yayinda").length;
        const gizli = yazarHaberleri.filter((h) => etkinHaberDurumu(h) === "gizli").length;
        const revize = yazarHaberleri.filter((h) => etkinHaberDurumu(h) === "revize" || bekleyenDuzenlemeDurumuAl(h) === "revize").length;
        const taslak = yazarHaberleri.filter((h) => etkinHaberDurumu(h) === "taslak" || bekleyenDuzenlemeDurumuAl(h) === "taslak").length;
        const iptal = yazarHaberleri.filter((h) => etkinHaberDurumu(h) === "reddedildi" || bekleyenDuzenlemeDurumuAl(h) === "reddedildi").length;

        if (ozetAlani) {
            ozetAlani.replaceChildren();
            [
                `Toplam Haberim: ${yazarHaberleri.length}`,
                `Onay Bekleyen: ${bekleyenYeni + bekleyenDuzenleme}`,
                `Yayında: ${yayinda}`,
                `Gizli: ${gizli}`,
                `Revize İstendi: ${revize}`,
                `Taslak: ${taslak}`,
                `İptal Edildi: ${iptal}`
            ].forEach((metin) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 YazarOzetCip";
                cip.textContent = metin;
                ozetAlani.appendChild(cip);
            });
        }

        filtreSifirlaBtnGuncelle();

        const sorgu = turkceKucult(listeAramaInput ? listeAramaInput.value : "").trim();
        const suzulmus = yazarHaberleri.filter((h) => {
            const etkinDurum = etkinHaberDurumu(h);
            const duzDurum = bekleyenDuzenlemeDurumuAl(h);
            const onayBekliyorMu = etkinDurum === "onay_bekliyor" || bekleyenDuzenlemeOnayiVarMi(h);
            if (aktifFiltre === "onay" && !onayBekliyorMu) return false;
            if (aktifFiltre === "yayinda" && etkinDurum !== "yayinda") return false;
            if (aktifFiltre === "gizli" && etkinDurum !== "gizli") return false;
            if (aktifFiltre === "revize" && etkinDurum !== "revize" && duzDurum !== "revize") return false;
            if (aktifFiltre === "taslak" && etkinDurum !== "taslak" && duzDurum !== "taslak") return false;
            if (aktifFiltre === "reddedildi" && etkinDurum !== "reddedildi" && duzDurum !== "reddedildi") return false;

            if (aktifKategoriFiltre !== "tumu") {
                const mevcutKatlar = haberKategoriIdleriniAl(h);
                const bekleyenKatlar = h.bekleyenDuzenleme ? haberKategoriIdleriniAl(h.bekleyenDuzenleme) : [];
                if (!mevcutKatlar.includes(aktifKategoriFiltre) && !bekleyenKatlar.includes(aktifKategoriFiltre)) {
                    return false;
                }
            }

            if (!sorgu) return true;
            const blokMetniFn = typeof window.VeriYoneticisi._icerikBlokMetniniTopla === "function"
                ? (bloklar) => window.VeriYoneticisi._icerikBlokMetniniTopla(bloklar)
                : () => "";
            const birlesik = [
                h.baslik,
                h.ozet,
                h.bekleyenDuzenleme && h.bekleyenDuzenleme.baslik,
                h.bekleyenDuzenleme && h.bekleyenDuzenleme.ozet,
                ...haberKategoriAdlariniAl(h),
                ...(h.bekleyenDuzenleme ? haberKategoriAdlariniAl(h.bekleyenDuzenleme) : []),
                ...(h.etiketler || []),
                ...(h.bekleyenDuzenleme && Array.isArray(h.bekleyenDuzenleme.etiketler) ? h.bekleyenDuzenleme.etiketler : []),
                blokMetniFn(h.icerikBloklari),
                h.bekleyenDuzenleme ? blokMetniFn(h.bekleyenDuzenleme.icerikBloklari) : ""
            ].join(" ");
            return turkceKucult(birlesik).includes(sorgu);
        });

        suzulmus.sort((a, b) => {
            if (aktifSiralama === "eski") {
                return String(a.yayinTarihi || "").localeCompare(String(b.yayinTarihi || ""));
            }
            if (aktifSiralama === "baslik_az") {
                const bA = (a.bekleyenDuzenleme && a.bekleyenDuzenleme.baslik) || a.baslik || "";
                const bB = (b.bekleyenDuzenleme && b.bekleyenDuzenleme.baslik) || b.baslik || "";
                return bA.localeCompare(bB, "tr-TR");
            }
            if (aktifSiralama === "baslik_za") {
                const bA = (a.bekleyenDuzenleme && a.bekleyenDuzenleme.baslik) || a.baslik || "";
                const bB = (b.bekleyenDuzenleme && b.bekleyenDuzenleme.baslik) || b.baslik || "";
                return bB.localeCompare(bA, "tr-TR");
            }
            return String(b.yayinTarihi || "").localeCompare(String(a.yayinTarihi || ""));
        });

        if (listeSayacEl) {
            listeSayacEl.textContent = `${suzulmus.length} Haber`;
        }

        const toplamSayfa = Math.max(1, Math.ceil(suzulmus.length / SAYFA_BOYUTU));
        if (aktifSayfa > toplamSayfa) aktifSayfa = toplamSayfa;
        if (aktifSayfa < 1) aktifSayfa = 1;
        const baslangic = (aktifSayfa - 1) * SAYFA_BOYUTU;
        const gosterilecek = suzulmus.slice(baslangic, baslangic + SAYFA_BOYUTU);
        const bitis = baslangic + gosterilecek.length;

        sayfalamaCiz(suzulmus.length, toplamSayfa, baslangic, bitis);

        if (!haberlerListesiEl) return;
        haberlerListesiEl.replaceChildren();

        if (suzulmus.length === 0) {
            const bos = document.createElement("div");
            bos.className = "YazarKart p-4 p-md-5 text-center opacity-75";
            bos.innerHTML = '<i class="bi bi-journal-text fs-2 d-block mb-2"></i>Bu kritere uygun haberiniz bulunmuyor.';
            haberlerListesiEl.appendChild(bos);
            return;
        }

        gosterilecek.forEach((haber) => {
            const etkinDurum = etkinHaberDurumu(haber);
            const duzOnayBekliyor = bekleyenDuzenlemeOnayiVarMi(haber);
            const duzDurum = bekleyenDuzenlemeDurumuAl(haber);
            const duzenlemeVarMi = Boolean(
                haber.bekleyenDuzenleme &&
                (duzOnayBekliyor ||
                    duzDurum === "taslak" ||
                    duzDurum === "revize" ||
                    duzDurum === "reddedildi")
            );
            const gosterilen = duzenlemeVarMi
                ? { ...haber, ...haber.bekleyenDuzenleme }
                : haber;

            const satir = document.createElement("article");
            satir.className = "YazarHaberSatir d-flex flex-column flex-md-row gap-3 align-items-md-center";

            const img = document.createElement("img");
            img.src = window.VeriYoneticisi.gorselUrlCoz(gosterilen.kapakGorsel);
            img.alt = gosterilen.baslik || "Haber görseli";
            img.className = "YazarHaberGorsel";
            satir.appendChild(img);

            const icerik = document.createElement("div");
            icerik.className = "flex-grow-1";

            // Durum + Kategoriler satırı
            const ustRozetler = document.createElement("div");
            ustRozetler.className = "d-flex flex-wrap align-items-center gap-1 mb-2";

            const durumRozet = document.createElement("span");
            const anaDurumOnEk = etkinDurum === "gizli" ? "Gizli" : "Yayında";
            if (duzOnayBekliyor) {
                durumRozet.className = "badge text-bg-warning text-dark";
                durumRozet.textContent = `${anaDurumOnEk} (Düzenleme Onay Bekliyor)`;
            } else if (duzDurum === "taslak") {
                durumRozet.className = "badge text-bg-secondary";
                durumRozet.textContent = `${anaDurumOnEk} (Düzenleme Taslağı)`;
            } else if (duzDurum === "revize") {
                durumRozet.className = "badge text-bg-danger";
                durumRozet.textContent = `${anaDurumOnEk} (Düzenleme Revizesi)`;
            } else if (duzDurum === "reddedildi") {
                durumRozet.className = "badge text-bg-dark";
                durumRozet.textContent = `${anaDurumOnEk} (Düzenleme İptal Edildi)`;
            } else if (etkinDurum === "onay_bekliyor") {
                durumRozet.className = "badge text-bg-warning text-dark";
                durumRozet.textContent = "Onay Bekliyor";
            } else if (etkinDurum === "yayinda") {
                durumRozet.className = "badge text-bg-success";
                durumRozet.textContent = "Yayında";
            } else if (etkinDurum === "gizli") {
                durumRozet.className = "badge text-bg-info text-dark";
                durumRozet.textContent = "Gizli";
            } else if (etkinDurum === "revize") {
                durumRozet.className = "badge text-bg-danger";
                durumRozet.textContent = "Revize İstendi";
            } else if (etkinDurum === "reddedildi") {
                durumRozet.className = "badge text-bg-dark";
                durumRozet.textContent = "İptal Edildi";
            } else {
                durumRozet.className = "badge text-bg-secondary";
                durumRozet.textContent = "Taslak";
            }
            ustRozetler.appendChild(durumRozet);

            haberKategoriAdlariniAl(gosterilen).forEach((katAd) => {
                const katBadge = document.createElement("span");
                katBadge.className = "badge EditorRozet text-uppercase";
                katBadge.textContent = katAd;
                ustRozetler.appendChild(katBadge);
            });

            const baslikH3 = document.createElement("h3");
            baslikH3.className = "h6 fw-bold mb-1";
            baslikH3.textContent = gosterilen.baslik || "";

            const ozetP = document.createElement("p");
            ozetP.className = "small opacity-75 mb-2";
            ozetP.textContent = gosterilen.ozet || "";

            const etiketSatiri = document.createElement("div");
            etiketSatiri.className = "d-flex flex-wrap align-items-center gap-1 small";
            (gosterilen.etiketler || []).forEach((et) => {
                const sp = document.createElement("span");
                sp.className = "badge rounded-pill text-bg-secondary";
                sp.textContent = `#${et}`;
                etiketSatiri.appendChild(sp);
            });
            const tarihSpan = document.createElement("span");
            tarihSpan.className = "opacity-75 ms-1";
            tarihSpan.textContent = `• ${haber.yayinTarihiMetin || haber.yayinTarihi || ""}`;
            etiketSatiri.appendChild(tarihSpan);

            icerik.appendChild(ustRozetler);
            icerik.appendChild(baslikH3);
            icerik.appendChild(ozetP);

            if ((etkinDurum === "revize" || duzDurum === "revize") && haber.revizeMesaji) {
                const revizeKutu = document.createElement("div");
                revizeKutu.className = "alert alert-warning py-2 px-3 small mb-2";
                const ikon = document.createElement("i");
                ikon.className = "bi bi-exclamation-triangle me-1";
                const etiket = document.createElement("strong");
                etiket.textContent = "Admin Revize Notu: ";
                const notMetni = document.createElement("span");
                notMetni.textContent = haber.revizeMesaji;
                revizeKutu.appendChild(ikon);
                revizeKutu.appendChild(etiket);
                revizeKutu.appendChild(notMetni);
                icerik.appendChild(revizeKutu);
            }

            icerik.appendChild(etiketSatiri);
            satir.appendChild(icerik);

            // İşlem butonları
            const aksiyonlar = document.createElement("div");
            aksiyonlar.className = "d-flex flex-wrap gap-2 flex-md-column align-items-stretch flex-shrink-0";

            const duzenleBtn = document.createElement("button");
            duzenleBtn.type = "button";
            duzenleBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold KayitButonu";
            duzenleBtn.innerHTML = '<i class="bi bi-pencil me-1"></i>Düzenle';
            duzenleBtn.addEventListener("click", () => haberiFormaYukle(haber));
            aksiyonlar.appendChild(duzenleBtn);

            if (etkinDurum === "onay_bekliyor" || duzOnayBekliyor) {
                const iptalBtn = document.createElement("button");
                iptalBtn.type = "button";
                iptalBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold btn-outline-warning";
                iptalBtn.innerHTML = duzOnayBekliyor
                    ? '<i class="bi bi-x-circle me-1"></i>Düzenlemeyi Geri Çek'
                    : '<i class="bi bi-arrow-counterclockwise me-1"></i>Onaydan Geri Çek';
                iptalBtn.addEventListener("click", () => {
                    if (duzOnayBekliyor) {
                        window.VeriYoneticisi.haberGuncelle(haber.id, {
                            duzenlemeOnayBekliyor: false,
                            duzenlemeDurumu: "taslak"
                        });
                        mesajGoster("info", `"${haber.baslik}" için düzenleme onayı geri çekildi ve taslak olarak saklandı. Yayındaki sürüm korundu.`);
                    } else {
                        window.VeriYoneticisi.haberGuncelle(haber.id, {
                            durum: "taslak"
                        });
                        mesajGoster("info", `"${haber.baslik}" onay kuyruğundan geri çekildi ve Taslak bölümüne alındı.`);
                    }
                    window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    ozetVeListeyiCiz();
                });
                aksiyonlar.appendChild(iptalBtn);
            }

            const onayliDuzenlemeTaslakMi = (etkinDurum === "yayinda" || etkinDurum === "gizli") &&
                (duzDurum === "taslak" || duzDurum === "revize" || duzDurum === "reddedildi") &&
                haber.bekleyenDuzenleme;

            if (etkinDurum === "taslak" || etkinDurum === "revize" || etkinDurum === "reddedildi" || onayliDuzenlemeTaslakMi) {
                const tekrarBtn = document.createElement("button");
                tekrarBtn.type = "button";
                tekrarBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold GirisButonu";
                tekrarBtn.innerHTML = onayliDuzenlemeTaslakMi
                    ? '<i class="bi bi-send me-1"></i>Düzenlemeyi Onaya Gönder'
                    : (etkinDurum === "taslak"
                        ? '<i class="bi bi-send me-1"></i>Onaya Gönder'
                        : '<i class="bi bi-send me-1"></i>Tekrar Onaya Gönder');
                tekrarBtn.addEventListener("click", () => {
                    const kontrolHedef = onayliDuzenlemeTaslakMi ? gosterilen : haber;
                    const baslikGecerli = String(kontrolHedef.baslik || "").trim().length >= 5;
                    const ozetGecerli = String(kontrolHedef.ozet || "").trim().length >= 10;
                    const katGecerli = haberKategoriIdleriniAl(kontrolHedef).length > 0;
                    const icerikGecerli = gercekIcerikVarMiKontrolEt(
                        blokDizisiniTemizle(kontrolHedef.icerikBloklari, 0)
                    );

                    if (!baslikGecerli || !ozetGecerli || !katGecerli || !icerikGecerli) {
                        haberiFormaYukle(haber);
                        mesajGoster("warning", "Onaya göndermeden önce başlık (en az 5 karakter), kısa özet (en az 10 karakter), en az bir kategori ve içerik alanlarını tamamlayın.");
                        return;
                    }

                    if (onayliDuzenlemeTaslakMi) {
                        window.VeriYoneticisi.haberGuncelle(haber.id, {
                            duzenlemeOnayBekliyor: true,
                            duzenlemeDurumu: "onay_bekliyor",
                            revizeMesaji: ""
                        });
                        mesajGoster("success", `"${kontrolHedef.baslik}" düzenlemesi admin onayına gönderildi.`);
                    } else {
                        window.VeriYoneticisi.haberGuncelle(haber.id, {
                            durum: "onay_bekliyor",
                            revizeMesaji: ""
                        });
                        mesajGoster("success", `"${haber.baslik}" admin onayına gönderildi.`);
                    }
                    window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    ozetVeListeyiCiz();
                });
                aksiyonlar.appendChild(tekrarBtn);
            }

            if (onayliDuzenlemeTaslakMi) {
                const taslakTemizleBtn = document.createElement("button");
                taslakTemizleBtn.type = "button";
                taslakTemizleBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold btn-outline-secondary";
                taslakTemizleBtn.innerHTML = '<i class="bi bi-eraser me-1"></i>Düzenlemeyi At';
                taslakTemizleBtn.addEventListener("click", () => {
                    if (!window.confirm("Bekleyen düzenleme taslağını silip yayındaki sürümü olduğu gibi bırakmak istiyor musunuz?")) return;
                    window.VeriYoneticisi.haberGuncelle(haber.id, {
                        duzenlemeOnayBekliyor: false,
                        duzenlemeDurumu: null,
                        bekleyenDuzenleme: null,
                        revizeMesaji: ""
                    });
                    if (duzenlenenHaberId === haber.id) formuSifirla();
                    window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    mesajGoster("info", "Bekleyen düzenleme temizlendi, yayındaki/onaylı sürüm korundu.");
                    ozetVeListeyiCiz();
                });
                aksiyonlar.appendChild(taslakTemizleBtn);
            }

            // Onaylanmış (yayında veya gizli) haberlerde silme butonu gizlenir; yayında olanlar açılır, gizliler önizlenir
            const onayliHaberMi = etkinDurum === "yayinda" || etkinDurum === "gizli" || haber.onaylandiMi === true;

            if (onayliHaberMi) {
                const goruntuleLink = document.createElement("a");
                goruntuleLink.href = `pages/haber-detay.html?id=${encodeURIComponent(haber.id)}`;
                goruntuleLink.className = "btn btn-sm rounded-pill px-3 fw-semibold DevaminiOkuBtn text-center";
                goruntuleLink.innerHTML = etkinDurum === "yayinda"
                    ? '<i class="bi bi-box-arrow-up-right me-1"></i>Habere Git'
                    : '<i class="bi bi-eye me-1"></i>Haberi Önizle';
                aksiyonlar.appendChild(goruntuleLink);
            } else {
                const silBtn = document.createElement("button");
                silBtn.type = "button";
                silBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold btn-outline-danger";
                silBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Sil';
                silBtn.addEventListener("click", () => {
                    if (!window.confirm(`"${gosterilen.baslik}" haberini silmek istiyor musunuz?`)) return;
                    const sonuc = window.VeriYoneticisi.haberSil(haber.id);
                    if (sonuc && sonuc.basarili === false) {
                        mesajGoster("danger", sonuc.mesaj || "Haber silinemedi.");
                        return;
                    }
                    if (duzenlenenHaberId === haber.id) formuSifirla();
                    window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    mesajGoster("warning", "Haber silindi.");
                    ozetVeListeyiCiz();
                });
                aksiyonlar.appendChild(silBtn);
            }

            satir.appendChild(aksiyonlar);
            haberlerListesiEl.appendChild(satir);
        });
    }

    // Etiket ekleme olayları
    if (yeniEtiketEkleBtn && yeniEtiketInput) {
        yeniEtiketEkleBtn.addEventListener("click", () => {
            const eklenenler = yeniEtiketleriEkleVeSec(yeniEtiketInput.value);
            if (eklenenler.length > 0) {
                yeniEtiketInput.value = "";
            }
        });
        yeniEtiketInput.addEventListener("keydown", (olay) => {
            if (olay.key === "Enter") {
                olay.preventDefault();
                const eklenenler = yeniEtiketleriEkleVeSec(yeniEtiketInput.value);
                if (eklenenler.length > 0) {
                    yeniEtiketInput.value = "";
                }
            }
        });
    }

    // Kapak görseli olayları
    if (gorselHazirSelect) {
        gorselHazirSelect.addEventListener("change", () => {
            yuklenenGorselObj = null;
            if (!gorselUrlInput.value.trim()) {
                gorselOnizlemeyiGuncelle(gorselHazirSelect.value, `Hazır görsel seçili: ${gorselHazirSelect.value}`);
            }
        });
    }
    if (gorselUrlInput) {
        gorselUrlInput.addEventListener("input", () => {
            yuklenenGorselObj = null;
            const val = gorselUrlInput.value.trim();
            if (val) {
                gorselOnizlemeyiGuncelle(val, `Görsel URL'si: ${val}`);
            } else {
                gorselOnizlemeyiGuncelle(gorselHazirSelect.value, `Hazır görsel seçili: ${gorselHazirSelect.value}`);
            }
        });
    }
    if (gorselDosyaInput) {
        gorselDosyaInput.addEventListener("change", async () => {
            const dosya = gorselDosyaInput.files && gorselDosyaInput.files[0];
            if (!dosya) return;
            try {
                const sonuc = await window.VeriYoneticisi.dosyayiGorselVerisineCevir(dosya);
                yuklenenGorselObj = sonuc;
                gorselUrlInput.value = "";
                gorselOnizlemeyiGuncelle(sonuc.deger, `Yüklenen dosya: ${sonuc.dosyaAdi}`);
            } catch (hata) {
                mesajGoster("danger", hata.message || "Görsel yüklenemedi.");
            }
        });
    }

    if (duzenlemeIptalBtn) {
        duzenlemeIptalBtn.addEventListener("click", () => {
            formuSifirla();
            mesajiTemizle();
        });
    }

    if (formTemizleBtn) {
        formTemizleBtn.addEventListener("click", () => {
            formuSifirla();
            mesajiTemizle();
        });
    }

    function formuKaydet(taslakMi) {
        mesajiTemizle();

        const baslik = baslikInput.value.trim();
        const ozet = ozetInput.value.trim();
        const okumaSuresi = okumaInput.value.trim() || "4 dk okuma";

        if (taslakMi) {
            if (baslik.length < 3) {
                mesajGoster("danger", "Taslak kaydetmek için haber başlığı en az 3 karakter olmalıdır.");
                baslikInput.focus({ preventScroll: true });
                return;
            }
        } else {
            if (baslik.length < 5) {
                mesajGoster("danger", "Haber başlığı en az 5 karakter olmalıdır.");
                baslikInput.focus({ preventScroll: true });
                return;
            }
            if (ozet.length < 10) {
                mesajGoster("danger", "Kısa özet en az 10 karakter olmalıdır.");
                ozetInput.focus({ preventScroll: true });
                return;
            }
        }

        const { idler: kategoriIdler, adlar: kategoriAdlari } = seciliKategorileriAl();
        if (!taslakMi && kategoriIdler.length === 0) {
            mesajGoster("danger", "Lütfen en az bir kategori seçin.");
            const ilkKatCb = kategoriAlan && kategoriAlan.querySelector('input[type="checkbox"]');
            if (ilkKatCb) ilkKatCb.focus({ preventScroll: true });
            return;
        }

        const blokDogrulama = bloklariTemizleVeDogrula(!taslakMi);
        if (!blokDogrulama.gecerli) {
            mesajGoster("danger", blokDogrulama.mesaj);
            return;
        }

        // Input kutusunda eklenmemiş yazılı etiket kaldıysa onu da al
        if (yeniEtiketInput && yeniEtiketInput.value.trim()) {
            yeniEtiketleriEkleVeSec(yeniEtiketInput.value);
            yeniEtiketInput.value = "";
        }

        const etiketler = [...etiketAlan.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value);
        depoEtiketlerineEkle(etiketler);

        const temizBloklar = blokDogrulama.bloklar;
        const kapakGorsel = seciliKapakGorseliniAl();

        const ortakPaket = {
            baslik,
            ozet,
            okumaSuresi,
            kategoriId: kategoriIdler[0] || "",
            kategoriAdi: kategoriAdlari[0] || "",
            kategoriIdler,
            kategoriAdlari,
            etiketler,
            kapakGorsel,
            icerikBloklari: temizBloklar
        };

        if (duzenlenenHaberId) {
            const mevcut = window.VeriYoneticisi.haberGetir(duzenlenenHaberId);
            if (!mevcut) {
                mesajGoster("danger", "Düzenlenecek haber bulunamadı.");
                return;
            }

            const mevcutEtkinDurum = etkinHaberDurumu(mevcut);
            if (mevcutEtkinDurum === "yayinda" || mevcutEtkinDurum === "gizli") {
                if (taslakMi) {
                    const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, {
                        duzenlemeOnayBekliyor: false,
                        duzenlemeDurumu: "taslak",
                        bekleyenDuzenleme: {
                            ...ortakPaket,
                            gonderimTarihi: bugununTarihiMetin()
                        }
                    });
                    if (!sonuc.basarili) {
                        mesajGoster("danger", sonuc.mesaj || "Düzenleme taslağı kaydedilemedi.");
                        return;
                    }
                    mesajGoster("success", "Düzenlemeniz taslak olarak kaydedildi. Mevcut yayındaki/onaylı sürüm korundu.");
                } else {
                    // HER DÜZENLEME ONAYA GİDER:
                    // Yayındaki/onaylı haberlerde mevcut sürüm korunur, yeni sürüm bekleyenDuzenleme içine alınır.
                    const guncelleme = {
                        duzenlemeOnayBekliyor: true,
                        duzenlemeDurumu: "onay_bekliyor",
                        revizeMesaji: "",
                        bekleyenDuzenleme: {
                            ...ortakPaket,
                            gonderimTarihi: bugununTarihiMetin()
                        }
                    };
                    if (mevcut.durum === "yayinda" && mevcut.gorunurMu === false) {
                        guncelleme.gorunurMu = false;
                    } else if (mevcut.durum === "yayinda") {
                        guncelleme.gorunurMu = true;
                    }
                    const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, guncelleme);
                    if (!sonuc.basarili) {
                        mesajGoster("danger", sonuc.mesaj || "Düzenleme gönderilemedi.");
                        return;
                    }
                    mesajGoster("success", "Düzenleme talebiniz admin onayına gönderildi. Onaylanana kadar mevcut sürüm korunacaktır.");
                }
            } else if (taslakMi) {
                const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, {
                    ...ortakPaket,
                    durum: "taslak",
                    duzenlemeOnayBekliyor: false,
                    duzenlemeDurumu: null,
                    bekleyenDuzenleme: null
                });
                if (!sonuc.basarili) {
                    mesajGoster("danger", sonuc.mesaj || "Taslak kaydedilemedi.");
                    return;
                }
                mesajGoster("success", "Haberiniz taslak olarak kaydedildi.");
            } else {
                const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, {
                    ...ortakPaket,
                    durum: "onay_bekliyor",
                    duzenlemeOnayBekliyor: false,
                    duzenlemeDurumu: null,
                    bekleyenDuzenleme: null,
                    revizeMesaji: ""
                });
                if (!sonuc.basarili) {
                    mesajGoster("danger", sonuc.mesaj || "Haber güncellenemedi.");
                    return;
                }
                mesajGoster("success", "Haberiniz güncellendi ve admin onayına gönderildi.");
            }
        } else {
            const ekleSonuc = window.VeriYoneticisi.haberEkle({
                ...ortakPaket,
                durum: taslakMi ? "taslak" : "onay_bekliyor",
                yazarId: aktifKullanici.id,
                yazar: {
                    id: aktifKullanici.id,
                    ad: aktifKullanici.adSoyad,
                    basHarf: aktifKullanici.basHarf || "TB"
                }
            });
            if (!ekleSonuc.basarili || !ekleSonuc.veri) {
                mesajGoster("danger", ekleSonuc.mesaj || (taslakMi ? "Taslak kaydedilemedi." : "Haber gönderilemedi."));
                return;
            }
            if (kategoriIdler.length > 0) {
                window.VeriYoneticisi.haberGuncelle(ekleSonuc.veri.id, {
                    kategoriIdler,
                    kategoriAdlari
                });
            }
            mesajGoster(
                "success",
                taslakMi
                    ? "Yeni haberiniz taslak olarak kaydedildi. Hazır olduğunuzda onaya gönderebilirsiniz."
                    : "Yeni haberiniz başarıyla oluşturuldu ve admin onayına gönderildi."
            );
        }

        window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
        formuSifirla();
        ozetVeListeyiCiz();
    }

    if (formTaslakBtn) {
        formTaslakBtn.addEventListener("click", () => formuKaydet(true));
    }

    if (formEl) {
        formEl.addEventListener("submit", (olay) => {
            olay.preventDefault();
            formuKaydet(false);
        });
    }

    filtreBtnler.forEach((btn) => {
        btn.addEventListener("click", () => {
            aktifFiltre = btn.getAttribute("data-yazar-filtre") || "tumu";
            aktifSayfa = 1;
            filtreBtnler.forEach((b) => b.classList.toggle("Aktif", b === btn));
            ozetVeListeyiCiz();
        });
    });

    if (listeAramaInput) {
        listeAramaInput.addEventListener("input", () => {
            aktifSayfa = 1;
            ozetVeListeyiCiz();
        });
    }

    if (listeKategoriSelect) {
        listeKategoriSelect.addEventListener("change", () => {
            aktifKategoriFiltre = listeKategoriSelect.value || "tumu";
            aktifSayfa = 1;
            ozetVeListeyiCiz();
        });
    }

    if (listeSiralaSelect) {
        listeSiralaSelect.addEventListener("change", () => {
            aktifSiralama = listeSiralaSelect.value || "yeni";
            aktifSayfa = 1;
            ozetVeListeyiCiz();
        });
    }

    if (filtreSifirlaBtn) {
        filtreSifirlaBtn.addEventListener("click", () => {
            aktifFiltre = "tumu";
            aktifKategoriFiltre = "tumu";
            aktifSiralama = "yeni";
            aktifSayfa = 1;
            if (listeAramaInput) listeAramaInput.value = "";
            if (listeKategoriSelect) listeKategoriSelect.value = "tumu";
            if (listeSiralaSelect) listeSiralaSelect.value = "yeni";
            filtreBtnler.forEach((b) => b.classList.toggle("Aktif", (b.getAttribute("data-yazar-filtre") || "tumu") === "tumu"));
            ozetVeListeyiCiz();
        });
    }

    window.addEventListener("tbd:haberlerDegisti", ozetVeListeyiCiz);
    window.addEventListener("tbd:kategorilerDegisti", () => {
        const secililer = seciliKategorileriAl().idler;
        kategoriCheckboxlariniCiz(secililer);
        listeKategoriFiltresiniDoldur();
        ozetVeListeyiCiz();
    });
    window.addEventListener("tbd:etiketlerDegisti", etiketCheckboxlariniCiz);
    window.addEventListener("storage", (olay) => {
        if (!olay || !olay.key || olay.key === "tbd_haberler") {
            ozetVeListeyiCiz();
        } else if (olay.key === "tbd_kategoriler") {
            const secililer = seciliKategorileriAl().idler;
            kategoriCheckboxlariniCiz(secililer);
            listeKategoriFiltresiniDoldur();
            ozetVeListeyiCiz();
        } else if (olay.key === "tbd_etiketler") {
            etiketCheckboxlariniCiz();
        }
    });
    window.addEventListener("pageshow", () => {
        if (yetkiVeOturumKontrolEt()) {
            ozetVeListeyiCiz();
        }
    });
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && yetkiVeOturumKontrolEt()) {
            ozetVeListeyiCiz();
        }
    });

    blokEkleBtnler.forEach((btn) => {
        btn.addEventListener("click", () => {
            const tip = btn.getAttribute("data-blok-ekle") || "paragraf";
            icerikBloklari.push(varsayilanBlokOlustur(tip));
            bloklariCiz();
        });
    });

    if (onizlemeBtn) {
        onizlemeBtn.addEventListener("click", canliOnizlemeAc);
    }

    formuSifirla();
    listeKategoriFiltresiniDoldur();
    ozetVeListeyiCiz();

    const duzenleParamId = new URLSearchParams(window.location.search).get("duzenle");
    if (duzenleParamId) {
        const hedefHaber = window.VeriYoneticisi.haberGetir(duzenleParamId);
        if (hedefHaber && ((hedefHaber.yazar && hedefHaber.yazar.id === aktifKullanici.id) || aktifKullanici.rol === "admin")) {
            haberiFormaYukle(hedefHaber);
            if (hedefHaber.revizeMesaji) {
                mesajGoster("warning", `Admin Revize Notu: ${hedefHaber.revizeMesaji}`, false);
            } else {
                mesajGoster("info", `"${hedefHaber.baslik}" düzenleme için yüklendi.`, false);
            }
        }
    }
});
