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
    const icerikInput = document.getElementById("yazar_haber_icerik");

    const formTemizleBtn = document.getElementById("yazar_form_temizle_btn");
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
        return;
    }

    if (yetkiUyariEl) yetkiUyariEl.classList.add("d-none");
    if (panelIcerikEl) panelIcerikEl.classList.remove("d-none");

    let duzenlenenHaberId = null;
    let aktifFiltre = "tumu";
    let yuklenenGorselObj = null;
    const seciliEtiketler = new Set();
    const ozelEklenenEtiketler = [];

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

    function formuSifirla() {
        duzenlenenHaberId = null;
        yuklenenGorselObj = null;
        seciliEtiketler.clear();

        if (formEl) formEl.reset();
        if (okumaInput) okumaInput.value = "4 dk okuma";
        if (gorselHazirSelect) gorselHazirSelect.value = "img/teknoloji_resim1.jpg";
        if (gorselUrlInput) gorselUrlInput.value = "";
        gorselOnizlemeyiGuncelle("img/teknoloji_resim1.jpg", "Varsayılan görsel seçili: img/teknoloji_resim1.jpg");

        if (formBaslikEl) {
            formBaslikEl.innerHTML = '<i class="bi bi-plus-circle me-2"></i>Yeni Haber Yaz';
        }
        if (formAltBilgiEl) {
            formAltBilgiEl.textContent = "Gönderdiğiniz yeni haberler ve yaptığınız her düzenleme yayınlanmadan önce admin onayına gönderilir.";
        }
        if (formGonderBtn) {
            formGonderBtn.innerHTML = '<i class="bi bi-send-check me-1"></i>Onaya Gönder';
        }
        if (duzenlemeIptalBtn) duzenlemeIptalBtn.classList.add("d-none");

        kategoriCheckboxlariniCiz([]);
        etiketCheckboxlariniCiz();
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

        // İçerik paragrafları
        const paragraflar = Array.isArray(kaynak.icerikBloklari)
            ? kaynak.icerikBloklari.map((b) => b.metin || (Array.isArray(b.ogeler) ? b.ogeler.join("\n") : "")).filter(Boolean)
            : [];
        icerikInput.value = paragraflar.join("\n\n");

        if (formBaslikEl) {
            formBaslikEl.innerHTML = '<i class="bi bi-pencil-square me-2"></i>Haberi Düzenle (Onaya Gider)';
        }
        if (formAltBilgiEl) {
            formAltBilgiEl.textContent = haber.durum === "yayinda"
                ? "Bu haber şu an yayında. Yaptığınız değişiklikler admin onayına gidecek, onaylanana kadar mevcut yayındaki sürüm korunacaktır."
                : "Yaptığınız düzenlemeler kaydedilip tekrar admin onayına gönderilecektir.";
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
        const taslak = yazarHaberleri.filter((h) => h.durum === "taslak").length;

        if (ozetAlani) {
            ozetAlani.replaceChildren();
            [
                `Toplam Haberim: ${yazarHaberleri.length}`,
                `Onay Bekleyen: ${bekleyenYeni + bekleyenDuzenleme}`,
                `Yayında: ${yayinda}`,
                `Taslak / İptal: ${taslak}`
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
            if (aktifFiltre === "taslak" && h.durum !== "taslak") return false;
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
                durumRozet.textContent = "Yayında (Düzenleme Onay Bekliyor)";
            } else if (haber.durum === "onay_bekliyor") {
                durumRozet.className = "badge text-bg-warning text-dark";
                durumRozet.textContent = "Onay Bekliyor";
            } else if (haber.durum === "yayinda") {
                durumRozet.className = "badge text-bg-success";
                durumRozet.textContent = "Yayında";
            } else {
                durumRozet.className = "badge text-bg-secondary";
                durumRozet.textContent = "Taslak / İptal Edildi";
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
                iptalBtn.innerHTML = '<i class="bi bi-x-circle me-1"></i>Onayı İptal Et';
                iptalBtn.addEventListener("click", () => {
                    if (haber.duzenlemeOnayBekliyor) {
                        window.VeriYoneticisi.haberGuncelle(haber.id, {
                            duzenlemeOnayBekliyor: false,
                            bekleyenDuzenleme: null
                        });
                        mesajGoster("info", `"${haber.baslik}" için düzenleme onayı iptal edildi. Yayındaki sürüm korundu.`);
                    } else {
                        window.VeriYoneticisi.haberGuncelle(haber.id, {
                            durum: "taslak"
                        });
                        mesajGoster("info", `"${haber.baslik}" onay kuyruğundan geri çekildi (Taslak).`);
                    }
                    window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    ozetVeListeyiCiz();
                });
                aksiyonlar.appendChild(iptalBtn);
            }

            if (haber.durum === "taslak") {
                const tekrarBtn = document.createElement("button");
                tekrarBtn.type = "button";
                tekrarBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold GirisButonu";
                tekrarBtn.innerHTML = '<i class="bi bi-send me-1"></i>Tekrar Onaya Gönder';
                tekrarBtn.addEventListener("click", () => {
                    window.VeriYoneticisi.haberGuncelle(haber.id, { durum: "onay_bekliyor" });
                    window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    mesajGoster("success", `"${haber.baslik}" yeniden admin onayına gönderildi.`);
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

    if (formEl) {
        formEl.addEventListener("submit", (olay) => {
            olay.preventDefault();
            mesajiTemizle();

            const baslik = baslikInput.value.trim();
            const ozet = ozetInput.value.trim();
            const okumaSuresi = okumaInput.value.trim() || "4 dk okuma";
            const icerikMetni = icerikInput.value.trim();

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

            const { idler: kategoriIdler, adlar: kategoriAdlari } = seciliKategorileriAl();
            if (kategoriIdler.length === 0) {
                mesajGoster("danger", "Lütfen en az bir kategori seçin.");
                return;
            }

            if (!icerikMetni) {
                mesajGoster("danger", "Haber içeriği boş bırakılamaz.");
                icerikInput.focus();
                return;
            }

            // Input kutusunda eklenmemiş yazılı etiket kaldıysa onu da al
            if (yeniEtiketInput && yeniEtiketInput.value.trim()) {
                yeniEtiketleriEkleVeSec(yeniEtiketInput.value);
                yeniEtiketInput.value = "";
            }

            const etiketler = [...etiketAlan.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value);
            depoEtiketlerineEkle(etiketler);

            const paragraflar = icerikMetni
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean);
            const icerikBloklari = paragraflar.map((metin) => ({ tip: "paragraf", metin }));
            const kapakGorsel = seciliKapakGorseliniAl();

            const ortakPaket = {
                baslik,
                ozet,
                okumaSuresi,
                kategoriId: kategoriIdler[0],
                kategoriAdi: kategoriAdlari[0],
                kategoriIdler,
                kategoriAdlari,
                etiketler,
                kapakGorsel,
                icerikBloklari
            };

            if (duzenlenenHaberId) {
                const mevcut = window.VeriYoneticisi.haberGetir(duzenlenenHaberId);
                if (!mevcut) {
                    mesajGoster("danger", "Düzenlenecek haber bulunamadı.");
                    return;
                }

                // HER DÜZENLEME ONAYA GİDER:
                // Yayındaki haberlerde mevcut canlı sürüm korunur, yeni sürüm bekleyenDuzenleme içine alınır.
                if (mevcut.durum === "yayinda") {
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
                    mesajGoster("success", "Düzenleme talebiniz admin onayına gönderildi. Onaylanana kadar mevcut yayındaki haber korunacaktır.");
                } else {
                    const sonuc = window.VeriYoneticisi.haberGuncelle(mevcut.id, {
                        ...ortakPaket,
                        durum: "onay_bekliyor",
                        duzenlemeOnayBekliyor: false,
                        bekleyenDuzenleme: null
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
                    durum: "onay_bekliyor",
                    yazarId: aktifKullanici.id,
                    yazar: {
                        id: aktifKullanici.id,
                        ad: aktifKullanici.adSoyad,
                        basHarf: aktifKullanici.basHarf || "TB"
                    }
                });
                if (!ekleSonuc.basarili || !ekleSonuc.veri) {
                    mesajGoster("danger", ekleSonuc.mesaj || "Haber gönderilemedi.");
                    return;
                }
                // Mevcut veri-yoneticisi.js haberEkle içinde kategoriIdler/kategoriAdlari alanlarını doğrudan kopyalamadığı için hemen ekliyoruz
                window.VeriYoneticisi.haberGuncelle(ekleSonuc.veri.id, {
                    kategoriIdler,
                    kategoriAdlari
                });
                mesajGoster("success", "Yeni haberiniz başarıyla oluşturuldu ve admin onayına gönderildi.");
            }

            window.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
            formuSifirla();
            ozetVeListeyiCiz();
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

    formuSifirla();
    ozetVeListeyiCiz();
});
