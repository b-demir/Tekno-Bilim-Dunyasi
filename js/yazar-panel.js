// Yazar Paneli denetleyicisi:
// Yazarların çoklu kategorili ve checkbox + elle etiketli haber yazmasını,
// onay bekleyen haberlerini iptal etmesini ve mevcut haberlerini düzenleyip yeniden onaya göndermesini yönetir.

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

    const listeSayacEl = document.getElementById("yazar_liste_sayac");
    const filtreBtnler = document.querySelectorAll("[data-yazar-filtre]");
    const listeAramaInput = document.getElementById("yazar_liste_arama");
    const haberlerListesiEl = document.getElementById("yazar_haberler_listesi");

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
    let yuklenenGorselObj = null;
    let icerikBloklari = [];
    const seciliEtiketler = new Set();
    const ozelEklenenEtiketler = [];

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

    function mesajGoster(tur, metin) {
        if (!formMesajEl) return;
        formMesajEl.className = `alert alert-${tur} py-2 px-3 small mb-4`;
        formMesajEl.textContent = metin;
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
                return { tip: "alt_baslik", metin: "" };
            case "gorsel":
                return { tip: "gorsel", hizalama: "tam", gorsel: varsayilanGorselVerisi("img/teknoloji_resim1.jpg") };
            case "galeri":
                return {
                    tip: "galeri",
                    ogeler: [
                        varsayilanGorselVerisi("img/teknoloji_resim1.jpg"),
                        varsayilanGorselVerisi("img/chip_resim1.jpg")
                    ]
                };
            case "alinti":
                return { tip: "alinti", metin: "", kaynak: "" };
            case "liste":
                return { tip: "liste", listeTipi: "madde", ogeler: [""] };
            case "bilgi_kutusu":
                return { tip: "bilgi_kutusu", stil: "info", baslik: "", metin: "" };
            case "kod":
                return { tip: "kod", baslik: "", icerik: "" };
            case "tablo":
                return { tip: "tablo", baslik: "", basliklar: ["Özellik", "Değer"], satirlar: [["", ""]] };
            case "ayirici":
                return { tip: "ayirici", etiket: "" };
            case "paragraf":
            default:
                return { tip: "paragraf", metin: "" };
        }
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

    function blokGovdesiOlustur(blok) {
        const govde = document.createElement("div");
        govde.className = "d-flex flex-column gap-2";

        switch (blok.tip) {
            case "paragraf": {
                const ta = document.createElement("textarea");
                ta.rows = 4;
                ta.className = "form-control form-control-sm YazarInput";
                ta.placeholder = "Paragraf metnini yazın...";
                ta.value = blok.metin || "";
                ta.addEventListener("input", () => { blok.metin = ta.value; });
                govde.appendChild(ta);
                break;
            }

            case "alt_baslik": {
                const inp = document.createElement("input");
                inp.type = "text";
                inp.className = "form-control form-control-sm YazarInput fw-bold";
                inp.placeholder = "Bölüm alt başlığı yazın...";
                inp.value = blok.metin || "";
                inp.addEventListener("input", () => { blok.metin = inp.value; });
                govde.appendChild(inp);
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
                const ta = document.createElement("textarea");
                ta.rows = 3;
                ta.className = "form-control form-control-sm YazarInput fst-italic";
                ta.placeholder = "Alıntı sözünü yazın...";
                ta.value = blok.metin || "";
                ta.addEventListener("input", () => { blok.metin = ta.value; });

                const kaynakInp = document.createElement("input");
                kaynakInp.type = "text";
                kaynakInp.className = "form-control form-control-sm YazarInput";
                kaynakInp.placeholder = "Kaynak veya kişi adı (örn: Prof. Dr. ..., 2026)";
                kaynakInp.value = blok.kaynak || "";
                kaynakInp.addEventListener("input", () => { blok.kaynak = kaynakInp.value; });

                govde.appendChild(ta);
                govde.appendChild(kaynakInp);
                break;
            }

            case "liste": {
                const tipSelect = document.createElement("select");
                tipSelect.className = "form-select form-select-sm YazarInput";
                tipSelect.style.maxWidth = "220px";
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
                tipSelect.addEventListener("change", () => { blok.listeTipi = tipSelect.value; });

                const ta = document.createElement("textarea");
                ta.rows = 4;
                ta.className = "form-control form-control-sm YazarInput";
                ta.placeholder = "Her satıra bir liste maddesi yazın...";
                ta.value = Array.isArray(blok.ogeler) ? blok.ogeler.join("\n") : "";
                ta.addEventListener("input", () => {
                    blok.ogeler = ta.value.split(/\r?\n/);
                });

                govde.appendChild(tipSelect);
                govde.appendChild(ta);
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

                const ta = document.createElement("textarea");
                ta.rows = 3;
                ta.className = "form-control form-control-sm YazarInput";
                ta.placeholder = "Bilgi kutusu metni...";
                ta.value = blok.metin || "";
                ta.addEventListener("input", () => { blok.metin = ta.value; });

                govde.appendChild(ust);
                govde.appendChild(ta);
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
                const baslikInp = document.createElement("input");
                baslikInp.type = "text";
                baslikInp.className = "form-control form-control-sm YazarInput";
                baslikInp.placeholder = "Tablo başlığı (isteğe bağlı)";
                baslikInp.value = blok.baslik || "";
                baslikInp.addEventListener("input", () => { blok.baslik = baslikInp.value; });

                const sutunInp = document.createElement("input");
                sutunInp.type = "text";
                sutunInp.className = "form-control form-control-sm YazarInput";
                sutunInp.placeholder = "Sütun başlıklarını | işaretiyle ayırın (örn: Model | Parametre | Hız)";
                sutunInp.value = Array.isArray(blok.basliklar) ? blok.basliklar.join(" | ") : "";
                sutunInp.addEventListener("input", () => {
                    blok.basliklar = sutunInp.value.split("|").map((s) => s.trim());
                });

                const satirTa = document.createElement("textarea");
                satirTa.rows = 4;
                satirTa.className = "form-control form-control-sm YazarInput font-monospace";
                satirTa.placeholder = "Her satıra bir kayıt yazın, hücreleri | ile ayırın:\nKuantum-A | 64 Kübit | 1.2 ms\nHibrit-B | 128 Kübit | 0.9 ms";
                satirTa.value = Array.isArray(blok.satirlar)
                    ? blok.satirlar.map((s) => Array.isArray(s) ? s.join(" | ") : "").join("\n")
                    : "";
                satirTa.addEventListener("input", () => {
                    blok.satirlar = satirTa.value
                        .split(/\r?\n/)
                        .map((satir) => satir.split("|").map((h) => h.trim()));
                });

                govde.appendChild(baslikInp);
                govde.appendChild(sutunInp);
                govde.appendChild(satirTa);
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

    function bloklariCiz() {
        if (!bloklarListesiEl) return;
        bloklarListesiEl.replaceChildren();

        if (!Array.isArray(icerikBloklari) || icerikBloklari.length === 0) {
            const bos = document.createElement("div");
            bos.className = "YazarBlokKart text-center py-4 small opacity-75";
            bos.textContent = "Henüz içerik bileşeni eklenmedi. Yukarıdaki butonlardan paragraf, görsel veya diğer bileşenleri ekleyebilirsiniz.";
            bloklarListesiEl.appendChild(bos);
            return;
        }

        icerikBloklari.forEach((blok, indeks) => {
            const meta = BLOK_TIPLERI.find((t) => t.tip === blok.tip) || { ad: blok.tip, ikon: "bi-square" };
            const kart = document.createElement("div");
            kart.className = "YazarBlokKart";

            const ust = document.createElement("div");
            ust.className = "YazarBlokBaslik d-flex flex-wrap justify-content-between align-items-center gap-2";

            const sol = document.createElement("div");
            sol.className = "d-inline-flex align-items-center gap-2 small fw-bold";
            sol.innerHTML = `<span class="badge rounded-pill YazarOzetCip">#${indeks + 1}</span><i class="bi ${meta.ikon}"></i><span>${meta.ad}</span>`;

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
                icerikBloklari.splice(indeks + 1, 0, varsayilanBlokOlustur(altinaSelect.value));
                bloklariCiz();
            });

            const yukariBtn = document.createElement("button");
            yukariBtn.type = "button";
            yukariBtn.className = "btn btn-sm KayitButonu py-0 px-2";
            yukariBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
            yukariBtn.title = "Yukarı Taşı";
            yukariBtn.disabled = indeks === 0;
            yukariBtn.addEventListener("click", () => {
                if (indeks === 0) return;
                [icerikBloklari[indeks - 1], icerikBloklari[indeks]] = [icerikBloklari[indeks], icerikBloklari[indeks - 1]];
                bloklariCiz();
            });

            const asagiBtn = document.createElement("button");
            asagiBtn.type = "button";
            asagiBtn.className = "btn btn-sm KayitButonu py-0 px-2";
            asagiBtn.innerHTML = '<i class="bi bi-arrow-down"></i>';
            asagiBtn.title = "Aşağı Taşı";
            asagiBtn.disabled = indeks === icerikBloklari.length - 1;
            asagiBtn.addEventListener("click", () => {
                if (indeks >= icerikBloklari.length - 1) return;
                [icerikBloklari[indeks + 1], icerikBloklari[indeks]] = [icerikBloklari[indeks], icerikBloklari[indeks + 1]];
                bloklariCiz();
            });

            const kopyaBtn = document.createElement("button");
            kopyaBtn.type = "button";
            kopyaBtn.className = "btn btn-sm KayitButonu py-0 px-2";
            kopyaBtn.innerHTML = '<i class="bi bi-copy"></i>';
            kopyaBtn.title = "Bileşeni Çoğalt";
            kopyaBtn.addEventListener("click", () => {
                const kopya = JSON.parse(JSON.stringify(blok));
                icerikBloklari.splice(indeks + 1, 0, kopya);
                bloklariCiz();
            });

            const silBtn = document.createElement("button");
            silBtn.type = "button";
            silBtn.className = "btn btn-sm btn-outline-danger py-0 px-2";
            silBtn.innerHTML = '<i class="bi bi-trash3"></i>';
            silBtn.title = "Bileşeni Sil";
            silBtn.addEventListener("click", () => {
                icerikBloklari.splice(indeks, 1);
                if (icerikBloklari.length === 0) {
                    icerikBloklari.push(varsayilanBlokOlustur("paragraf"));
                }
                bloklariCiz();
            });

            sag.appendChild(altinaSelect);
            sag.appendChild(yukariBtn);
            sag.appendChild(asagiBtn);
            sag.appendChild(kopyaBtn);
            sag.appendChild(silBtn);

            ust.appendChild(sol);
            ust.appendChild(sag);

            kart.appendChild(ust);
            kart.appendChild(blokGovdesiOlustur(blok));
            bloklarListesiEl.appendChild(kart);
        });
    }

    function bloklariTemizleVeDogrula(zorunluMu = true) {
        const temiz = [];
        (icerikBloklari || []).forEach((b) => {
            if (!b || !b.tip) return;
            switch (b.tip) {
                case "paragraf":
                case "alt_baslik": {
                    const metin = String(b.metin || "").trim();
                    if (metin) temiz.push({ tip: b.tip, metin });
                    break;
                }
                case "gorsel": {
                    const g = b.gorsel || {};
                    const deger = String(g.deger || "").trim();
                    if (deger) {
                        temiz.push({
                            tip: "gorsel",
                            hizalama: ["tam", "orta", "sol", "sag"].includes(b.hizalama) ? b.hizalama : "tam",
                            gorsel: {
                                kaynakTipi: g.kaynakTipi || (deger.startsWith("http") ? "url" : "yerel"),
                                deger,
                                alt: String(g.alt || "").trim(),
                                aciklama: String(g.aciklama || "").trim()
                            }
                        });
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
                    if (ogeler.length > 0) temiz.push({ tip: "galeri", ogeler });
                    break;
                }
                case "alinti": {
                    const metin = String(b.metin || "").trim();
                    if (metin) temiz.push({ tip: "alinti", metin, kaynak: String(b.kaynak || "").trim() });
                    break;
                }
                case "liste": {
                    const ogeler = (Array.isArray(b.ogeler) ? b.ogeler : [])
                        .map((x) => String(x || "").trim())
                        .filter(Boolean);
                    if (ogeler.length > 0) {
                        temiz.push({ tip: "liste", listeTipi: b.listeTipi === "numarali" ? "numarali" : "madde", ogeler });
                    }
                    break;
                }
                case "bilgi_kutusu": {
                    const metin = String(b.metin || "").trim();
                    const baslik = String(b.baslik || "").trim();
                    if (metin || baslik) {
                        temiz.push({
                            tip: "bilgi_kutusu",
                            stil: ["info", "warning", "success"].includes(b.stil) ? b.stil : "info",
                            baslik,
                            metin
                        });
                    }
                    break;
                }
                case "kod": {
                    const icerik = String(b.icerik || "").trim();
                    if (icerik) temiz.push({ tip: "kod", baslik: String(b.baslik || "").trim(), icerik });
                    break;
                }
                case "tablo": {
                    const basliklar = (Array.isArray(b.basliklar) ? b.basliklar : []).map((x) => String(x || "").trim()).filter(Boolean);
                    const satirlar = (Array.isArray(b.satirlar) ? b.satirlar : [])
                        .map((s) => Array.isArray(s) ? s.map((c) => String(c || "").trim()) : [])
                        .filter((s) => s.some(Boolean));
                    if (basliklar.length > 0 || satirlar.length > 0) {
                        temiz.push({ tip: "tablo", baslik: String(b.baslik || "").trim(), basliklar, satirlar });
                    }
                    break;
                }
                case "ayirici": {
                    temiz.push({ tip: "ayirici", etiket: String(b.etiket || "").trim() });
                    break;
                }
            }
        });

        const gercekIcerikVarMi = temiz.some((b) => b.tip !== "ayirici");
        if (zorunluMu && !gercekIcerikVarMi) {
            return { gecerli: false, mesaj: "Lütfen en az bir paragraf, görsel veya içerik bileşeni doldurun." };
        }
        return { gecerli: true, bloklar: temiz };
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
                bloklar.forEach((b) => {
                    if (b.tip === "paragraf") {
                        const p = document.createElement("p");
                        p.className = "lh-lg mb-0";
                        p.textContent = b.metin;
                        blokAlan.appendChild(p);
                    } else if (b.tip === "alt_baslik") {
                        const h = document.createElement("h3");
                        h.className = "h5 fw-bold mt-2 mb-0";
                        h.textContent = b.metin;
                        blokAlan.appendChild(h);
                    } else if (b.tip === "gorsel") {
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
                        blokAlan.appendChild(fig);
                    } else if (b.tip === "galeri") {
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
                        blokAlan.appendChild(row);
                    } else if (b.tip === "alinti") {
                        const bq = document.createElement("blockquote");
                        bq.className = "border-start border-4 border-primary ps-3 py-1 fst-italic mb-0";
                        bq.textContent = `"${b.metin}"${b.kaynak ? " — " + b.kaynak : ""}`;
                        blokAlan.appendChild(bq);
                    } else if (b.tip === "liste") {
                        const lst = document.createElement(b.listeTipi === "numarali" ? "ol" : "ul");
                        lst.className = "mb-0 ps-4";
                        b.ogeler.forEach((m) => {
                            const li = document.createElement("li");
                            li.textContent = m;
                            lst.appendChild(li);
                        });
                        blokAlan.appendChild(lst);
                    } else if (b.tip === "bilgi_kutusu") {
                        const box = document.createElement("div");
                        box.className = `alert alert-${b.stil || "info"} mb-0 small`;
                        if (b.baslik) {
                            const st = document.createElement("strong");
                            st.className = "d-block mb-1";
                            st.textContent = b.baslik;
                            box.appendChild(st);
                        }
                        box.appendChild(document.createTextNode(b.metin || ""));
                        blokAlan.appendChild(box);
                    } else if (b.tip === "kod") {
                        const pre = document.createElement("pre");
                        pre.className = "p-3 rounded-3 border small mb-0";
                        pre.style.backgroundColor = "var(--arka-plan)";
                        pre.textContent = (b.baslik ? `// ${b.baslik}\n` : "") + b.icerik;
                        blokAlan.appendChild(pre);
                    } else if (b.tip === "tablo") {
                        const wrap = document.createElement("div");
                        wrap.className = "table-responsive";
                        const tbl = document.createElement("table");
                        tbl.className = "table table-bordered table-sm mb-0 small";
                        if (b.basliklar.length > 0) {
                            const thd = document.createElement("thead");
                            const tr = document.createElement("tr");
                            b.basliklar.forEach((h) => {
                                const th = document.createElement("th");
                                th.textContent = h;
                                tr.appendChild(th);
                            });
                            thd.appendChild(tr);
                            tbl.appendChild(thd);
                        }
                        if (b.satirlar.length > 0) {
                            const tbd = document.createElement("tbody");
                            b.satirlar.forEach((s) => {
                                const tr = document.createElement("tr");
                                s.forEach((c) => {
                                    const td = document.createElement("td");
                                    td.textContent = c;
                                    tr.appendChild(td);
                                });
                                tbd.appendChild(tr);
                            });
                            tbl.appendChild(tbd);
                        }
                        wrap.appendChild(tbl);
                        blokAlan.appendChild(wrap);
                    } else if (b.tip === "ayirici") {
                        const d = document.createElement("div");
                        d.className = "text-center small opacity-75 border-top pt-2";
                        d.textContent = b.etiket ? `— ${b.etiket} —` : "— Bölüm Sonu —";
                        blokAlan.appendChild(d);
                    }
                });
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

    function haberiFormaYukle(haber) {
        if (!haber) return;
        mesajiTemizle();

        // Bekleyen düzenlemesi varsa son düzenlenmiş taslağı, yoksa mevcut haberi yükle
        const kaynak = (haber.duzenlemeOnayBekliyor && haber.bekleyenDuzenleme)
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
            formAltBilgiEl.textContent = (haber.durum === "yayinda" || haber.durum === "gizli")
                ? "Bu haber onaylı durumda. Yaptığınız değişiklikler admin onayına gidecek, onaylanana kadar mevcut sürüm korunacaktır."
                : "Değişiklikleri taslak olarak kaydedebilir veya doğrudan admin onayına gönderebilirsiniz.";
        }
        if (formTaslakBtn) {
            formTaslakBtn.classList.toggle("d-none", haber.durum === "yayinda" || haber.durum === "gizli");
        }
        if (formGonderBtn) {
            formGonderBtn.innerHTML = '<i class="bi bi-send-check me-1"></i>Düzenlemeyi Onaya Gönder';
        }
        if (duzenlemeIptalBtn) duzenlemeIptalBtn.classList.remove("d-none");

        formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function yazarHaberleriniGetir() {
        return window.VeriYoneticisi.tumHaberleriGetir(false)
            .filter((h) => h.yazar && h.yazar.id === aktifKullanici.id);
    }

    function ozetVeListeyiCiz() {
        const yazarHaberleri = yazarHaberleriniGetir();
        const bekleyenYeni = yazarHaberleri.filter((h) => h.durum === "onay_bekliyor").length;
        const bekleyenDuzenleme = yazarHaberleri.filter((h) => Boolean(h.duzenlemeOnayBekliyor)).length;
        const yayinda = yazarHaberleri.filter((h) => h.durum === "yayinda").length;
        const gizli = yazarHaberleri.filter((h) => h.durum === "gizli").length;
        const revize = yazarHaberleri.filter((h) => h.durum === "revize").length;
        const taslak = yazarHaberleri.filter((h) => h.durum === "taslak").length;
        const iptal = yazarHaberleri.filter((h) => h.durum === "reddedildi").length;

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

        const sorgu = turkceKucult(listeAramaInput ? listeAramaInput.value : "").trim();
        const suzulmus = yazarHaberleri.filter((h) => {
            const onayBekliyorMu = h.durum === "onay_bekliyor" || Boolean(h.duzenlemeOnayBekliyor);
            if (aktifFiltre === "onay" && !onayBekliyorMu) return false;
            if (aktifFiltre === "yayinda" && h.durum !== "yayinda") return false;
            if (aktifFiltre === "gizli" && h.durum !== "gizli") return false;
            if (aktifFiltre === "revize" && h.durum !== "revize") return false;
            if (aktifFiltre === "taslak" && h.durum !== "taslak") return false;
            if (aktifFiltre === "reddedildi" && h.durum !== "reddedildi") return false;
            if (!sorgu) return true;
            const birlesik = [
                h.baslik,
                h.ozet,
                ...haberKategoriAdlariniAl(h),
                ...(h.etiketler || [])
            ].join(" ");
            return turkceKucult(birlesik).includes(sorgu);
        });

        if (listeSayacEl) {
            listeSayacEl.textContent = `${suzulmus.length} Haber`;
        }

        if (!haberlerListesiEl) return;
        haberlerListesiEl.replaceChildren();

        if (suzulmus.length === 0) {
            const bos = document.createElement("div");
            bos.className = "YazarKart p-4 p-md-5 text-center opacity-75";
            bos.innerHTML = '<i class="bi bi-journal-text fs-2 d-block mb-2"></i>Bu kritere uygun haberiniz bulunmuyor.';
            haberlerListesiEl.appendChild(bos);
            return;
        }

        suzulmus.forEach((haber) => {
            const gosterilen = (haber.duzenlemeOnayBekliyor && haber.bekleyenDuzenleme)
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
            if (haber.duzenlemeOnayBekliyor) {
                durumRozet.className = "badge text-bg-warning text-dark";
                durumRozet.textContent = haber.durum === "gizli"
                    ? "Gizli (Düzenleme Onay Bekliyor)"
                    : "Yayında (Düzenleme Onay Bekliyor)";
            } else if (haber.durum === "onay_bekliyor") {
                durumRozet.className = "badge text-bg-warning text-dark";
                durumRozet.textContent = "Onay Bekliyor";
            } else if (haber.durum === "yayinda") {
                durumRozet.className = "badge text-bg-success";
                durumRozet.textContent = "Yayında";
            } else if (haber.durum === "gizli") {
                durumRozet.className = "badge text-bg-info text-dark";
                durumRozet.textContent = "Gizli";
            } else if (haber.durum === "revize") {
                durumRozet.className = "badge text-bg-danger";
                durumRozet.textContent = "Revize İstendi";
            } else if (haber.durum === "reddedildi") {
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

            if (haber.durum === "revize" && haber.revizeMesaji) {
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

            if (haber.durum === "onay_bekliyor" || haber.duzenlemeOnayBekliyor) {
                const iptalBtn = document.createElement("button");
                iptalBtn.type = "button";
                iptalBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold btn-outline-warning";
                iptalBtn.innerHTML = haber.duzenlemeOnayBekliyor
                    ? '<i class="bi bi-x-circle me-1"></i>Düzenlemeyi Geri Çek'
                    : '<i class="bi bi-arrow-counterclockwise me-1"></i>Onaydan Geri Çek';
                iptalBtn.addEventListener("click", () => {
                    if (haber.duzenlemeOnayBekliyor) {
                        window.VeriYoneticisi.haberGuncelle(haber.id, {
                            duzenlemeOnayBekliyor: false,
                            bekleyenDuzenleme: null
                        });
                        mesajGoster("info", `"${haber.baslik}" için düzenleme onayı geri çekildi. Yayındaki sürüm korundu.`);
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

            if (haber.durum === "taslak" || haber.durum === "revize" || haber.durum === "reddedildi") {
                const tekrarBtn = document.createElement("button");
                tekrarBtn.type = "button";
                tekrarBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold GirisButonu";
                tekrarBtn.innerHTML = haber.durum === "taslak"
                    ? '<i class="bi bi-send me-1"></i>Onaya Gönder'
                    : '<i class="bi bi-send me-1"></i>Tekrar Onaya Gönder';
                tekrarBtn.addEventListener("click", () => {
                    const baslikGecerli = String(haber.baslik || "").trim().length >= 5;
                    const ozetGecerli = String(haber.ozet || "").trim().length >= 10;
                    const katGecerli = haberKategoriIdleriniAl(haber).length > 0;
                    const icerikGecerli = Array.isArray(haber.icerikBloklari) && haber.icerikBloklari.some((b) => {
                        if (!b || !b.tip || b.tip === "ayirici") return false;
                        if (b.tip === "gorsel") return Boolean(b.gorsel && String(b.gorsel.deger || "").trim());
                        if (b.tip === "galeri" || b.tip === "liste") return Array.isArray(b.ogeler) && b.ogeler.length > 0;
                        if (b.tip === "tablo") return (Array.isArray(b.basliklar) && b.basliklar.length > 0) || (Array.isArray(b.satirlar) && b.satirlar.length > 0);
                        return Boolean(String(b.metin || b.icerik || b.baslik || "").trim());
                    });

                    if (!baslikGecerli || !ozetGecerli || !katGecerli || !icerikGecerli) {
                        haberiFormaYukle(haber);
                        mesajGoster("warning", "Onaya göndermeden önce başlık (en az 5 karakter), kısa özet (en az 10 karakter), en az bir kategori ve içerik alanlarını tamamlayın.");
                        return;
                    }

                    window.VeriYoneticisi.haberGuncelle(haber.id, {
                        durum: "onay_bekliyor",
                        revizeMesaji: ""
                    });
                    window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    mesajGoster("success", `"${haber.baslik}" admin onayına gönderildi.`);
                    ozetVeListeyiCiz();
                });
                aksiyonlar.appendChild(tekrarBtn);
            }

            if (haber.durum === "yayinda") {
                const goruntuleLink = document.createElement("a");
                goruntuleLink.href = `pages/haber-detay.html?id=${encodeURIComponent(haber.id)}`;
                goruntuleLink.className = "btn btn-sm rounded-pill px-3 fw-semibold DevaminiOkuBtn text-center";
                goruntuleLink.innerHTML = '<i class="bi bi-box-arrow-up-right me-1"></i>Habere Git';
                aksiyonlar.appendChild(goruntuleLink);
            } else {
                const silBtn = document.createElement("button");
                silBtn.type = "button";
                silBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold btn-outline-danger";
                silBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Sil';
                silBtn.addEventListener("click", () => {
                    if (!window.confirm(`"${gosterilen.baslik}" haberini silmek istiyor musunuz?`)) return;
                    window.VeriYoneticisi.haberSil(haber.id);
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
                baslikInput.focus();
                return;
            }
        } else {
            if (baslik.length < 5) {
                mesajGoster("danger", "Haber başlığı en az 5 karakter olmalıdır.");
                baslikInput.focus();
                return;
            }
            if (ozet.length < 10) {
                mesajGoster("danger", "Kısa özet en az 10 karakter olmalıdır.");
                ozetInput.focus();
                return;
            }
        }

        const { idler: kategoriIdler, adlar: kategoriAdlari } = seciliKategorileriAl();
        if (!taslakMi && kategoriIdler.length === 0) {
            mesajGoster("danger", "Lütfen en az bir kategori seçin.");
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

            if (taslakMi && mevcut.durum !== "yayinda" && mevcut.durum !== "gizli") {
                const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, {
                    ...ortakPaket,
                    durum: "taslak",
                    duzenlemeOnayBekliyor: false,
                    bekleyenDuzenleme: null
                });
                if (!sonuc.basarili) {
                    mesajGoster("danger", sonuc.mesaj || "Taslak kaydedilemedi.");
                    return;
                }
                mesajGoster("success", "Haberiniz taslak olarak kaydedildi.");
            } else if (mevcut.durum === "yayinda" || mevcut.durum === "gizli") {
                // HER DÜZENLEME ONAYA GİDER:
                // Yayındaki/onaylı haberlerde mevcut sürüm korunur, yeni sürüm bekleyenDuzenleme içine alınır.
                const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, {
                    duzenlemeOnayBekliyor: true,
                    bekleyenDuzenleme: {
                        ...ortakPaket,
                        gonderimTarihi: bugununTarihiMetin()
                    }
                });
                if (!sonuc.basarili) {
                    mesajGoster("danger", sonuc.mesaj || "Düzenleme gönderilemedi.");
                    return;
                }
                mesajGoster("success", "Düzenleme talebiniz admin onayına gönderildi. Onaylanana kadar mevcut sürüm korunacaktır.");
            } else {
                const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, {
                    ...ortakPaket,
                    durum: "onay_bekliyor",
                    duzenlemeOnayBekliyor: false,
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
            filtreBtnler.forEach((b) => b.classList.toggle("Aktif", b === btn));
            ozetVeListeyiCiz();
        });
    });

    if (listeAramaInput) {
        listeAramaInput.addEventListener("input", ozetVeListeyiCiz);
    }

    window.addEventListener("tbd:haberlerDegisti", ozetVeListeyiCiz);
    window.addEventListener("tbd:kategorilerDegisti", () => {
        const secililer = seciliKategorileriAl().idler;
        kategoriCheckboxlariniCiz(secililer);
    });
    window.addEventListener("tbd:etiketlerDegisti", etiketCheckboxlariniCiz);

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
    ozetVeListeyiCiz();

    const duzenleParamId = new URLSearchParams(window.location.search).get("duzenle");
    if (duzenleParamId) {
        const hedefHaber = window.VeriYoneticisi.haberGetir(duzenleParamId);
        if (hedefHaber && ((hedefHaber.yazar && hedefHaber.yazar.id === aktifKullanici.id) || aktifKullanici.rol === "admin")) {
            haberiFormaYukle(hedefHaber);
            if (hedefHaber.revizeMesaji) {
                mesajGoster("warning", `Admin Revize Notu: ${hedefHaber.revizeMesaji}`);
            } else {
                mesajGoster("info", `"${hedefHaber.baslik}" düzenleme için yüklendi.`);
            }
        }
    }
});
