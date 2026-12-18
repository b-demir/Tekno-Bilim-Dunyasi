// İletişim sayfasındaki form doğrulama, akıllı talep takibi, talep sorgulama ve bildirim işlemleri

const MIN_AD_UZUNLUGU = 3;
const MIN_SIFRE_UZUNLUGU = 6;
const MIN_MESAJ_UZUNLUGU = 15;
const MAX_MESAJ_UZUNLUGU = 500;
const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const KONU_ETIKETLERI = {
    haber_onerisi: "Haber / İçerik Önerisi",
    duzeltme: "Hata veya Bilgi Düzeltme",
    teknik_destek: "Teknik Destek",
    is_birligi: "İş Birliği ve Reklam",
    diger: "Diğer"
};

const ONCELIK_ETIKETLERI = {
    normal: { metin: "Normal", sinif: "text-bg-secondary" },
    acil: { metin: "Acil", sinif: "text-bg-danger" },
    bilgi: { metin: "Sadece Bilgi", sinif: "text-bg-info text-dark" }
};

const DURUM_ETIKETLERI = {
    beklemede: { metin: "Beklemede", sinif: "text-bg-warning text-dark" },
    inceleniyor: { metin: "İnceleniyor", sinif: "text-bg-info text-dark" },
    yanitlandi: { metin: "Yanıtlandı", sinif: "text-bg-success" },
    kapatildi: { metin: "Kapatıldı", sinif: "text-bg-secondary" },
    arsivlendi: { metin: "Arşivlendi", sinif: "text-bg-dark" },
    spam: { metin: "Spam / Geçersiz", sinif: "text-bg-danger" }
};
const KAPALI_DURUMLAR = new Set(["kapatildi", "arsivlendi", "spam"]);

// İletişim sayfasındaki (pages/iletisim.html) talep takip ve admin yanıt kartını DOM olarak üretir
function talepKartiOlustur(kayit, vurguluKod = "", secenekler = {}) {
    const kart = document.createElement("article");
    const kodVurguluMu = Boolean(vurguluKod && kayit.takipKodu && kayit.takipKodu.toUpperCase() === vurguluKod.toUpperCase());
    kart.className = `IletisimTakipKutu p-3 p-md-4${kodVurguluMu ? " Vurgulu" : ""}`;

    const ust = document.createElement("div");
    ust.className = "d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2";

    const rozetGrubu = document.createElement("div");
    rozetGrubu.className = "d-flex flex-wrap align-items-center gap-2";

    const durumBilgi = DURUM_ETIKETLERI[kayit.durum] || DURUM_ETIKETLERI.beklemede;
    const durumRozet = document.createElement("span");
    durumRozet.className = `badge ${durumBilgi.sinif}`;
    durumRozet.textContent = durumBilgi.metin;
    rozetGrubu.appendChild(durumRozet);

    if (kayit.takipEdilebilir && kayit.takipKodu) {
        const kodRozet = document.createElement("span");
        kodRozet.className = "badge text-bg-primary";
        kodRozet.textContent = kayit.takipKodu;
        rozetGrubu.appendChild(kodRozet);
    } else {
        const takipsizRozet = document.createElement("span");
        takipsizRozet.className = "badge text-bg-secondary";
        takipsizRozet.textContent = "Takipsiz Bilgi";
        rozetGrubu.appendChild(takipsizRozet);
    }

    const oncelikBilgi = ONCELIK_ETIKETLERI[kayit.oncelik] || ONCELIK_ETIKETLERI.normal;
    const oncelikRozet = document.createElement("span");
    oncelikRozet.className = `badge ${oncelikBilgi.sinif}`;
    oncelikRozet.textContent = oncelikBilgi.metin;
    rozetGrubu.appendChild(oncelikRozet);

    const tarihSpan = document.createElement("span");
    tarihSpan.className = "small opacity-75";
    tarihSpan.textContent = kayit.guncellemeTarihi && kayit.guncellemeTarihi !== kayit.tarih
        ? `${kayit.tarih} • Güncelleme: ${kayit.guncellemeTarihi}`
        : (kayit.tarih || "");

    ust.appendChild(rozetGrubu);
    ust.appendChild(tarihSpan);

    const baslik = document.createElement("h3");
    baslik.className = "h6 fw-bold mb-1";
    baslik.textContent = KONU_ETIKETLERI[kayit.konu] || kayit.konu || "İletişim Talebi";

    const gonderen = document.createElement("div");
    gonderen.className = "small opacity-75 mb-2";
    gonderen.textContent = `${kayit.adSoyad} (${kayit.eposta})`;

    const mesajP = document.createElement("p");
    mesajP.className = "small mb-0";
    mesajP.style.whiteSpace = "pre-line";
    mesajP.textContent = kayit.mesaj || "";

    kart.appendChild(ust);
    kart.appendChild(baslik);
    kart.appendChild(gonderen);
    kart.appendChild(mesajP);

    const yanitlar = Array.isArray(kayit.yanitlar) ? kayit.yanitlar : [];
    const yanitBaslik = document.createElement("div");
    yanitBaslik.className = "mt-3 pt-3 border-top";
    yanitBaslik.style.borderColor = "var(--kenarlik)";

    if (yanitlar.length === 0) {
        const bosYanit = document.createElement("div");
        bosYanit.className = "small opacity-75 fst-italic";
        bosYanit.innerHTML = '<i class="bi bi-hourglass-split me-1"></i>Henüz editör / admin yanıtı eklenmemiş.';
        yanitBaslik.appendChild(bosYanit);
    } else {
        const altBaslik = document.createElement("div");
        altBaslik.className = "small fw-bold mb-2";
        altBaslik.innerHTML = `<i class="bi bi-reply-all-fill me-1"></i>Yönetim Yanıtları (${yanitlar.length})`;
        yanitBaslik.appendChild(altBaslik);

        const yanitListe = document.createElement("div");
        yanitListe.className = "d-flex flex-column gap-2";

        yanitlar.forEach((y) => {
            const kullaniciMi = y.gonderenTipi === "kullanici";
            const kutu = document.createElement("div");
            kutu.className = `IletisimYanitKutu p-3 small${kullaniciMi ? " border-start border-3 border-primary" : ""}`;

            const yUst = document.createElement("div");
            yUst.className = "d-flex justify-content-between align-items-center gap-2 mb-1";
            const ySol = document.createElement("div");
            ySol.className = "d-flex align-items-center gap-2";
            const yAd = document.createElement("strong");
            yAd.textContent = kullaniciMi ? (y.adminAd || "Siz") : (y.adminAd || "Site Yönetimi");
            const yRol = document.createElement("span");
            yRol.className = kullaniciMi ? "badge text-bg-primary" : "badge text-bg-success";
            yRol.textContent = kullaniciMi ? "Sizin Yanıtınız" : "Site Yönetimi";
            ySol.append(yAd, yRol);

            const yTarih = document.createElement("span");
            yTarih.className = "opacity-75";
            yTarih.textContent = y.tarih || "";
            yUst.appendChild(ySol);
            yUst.appendChild(yTarih);

            const yMetin = document.createElement("div");
            yMetin.style.whiteSpace = "pre-line";
            yMetin.textContent = y.metin || "";

            kutu.appendChild(yUst);
            kutu.appendChild(yMetin);
            yanitListe.appendChild(kutu);
        });

        yanitBaslik.appendChild(yanitListe);
    }

    const kapaliMi = KAPALI_DURUMLAR.has(kayit.durum);
    if (kapaliMi) {
        const kapaliNot = document.createElement("div");
        kapaliNot.className = "alert alert-secondary py-2 px-3 small mt-3 mb-0";
        kapaliNot.innerHTML = '<i class="bi bi-lock-fill me-1"></i>Bu talep kapatıldığı için yeni cevap gönderilemez.';
        yanitBaslik.appendChild(kapaliNot);
    } else if (yanitlar.length > 0 && secenekler.yanitVerilebilir !== false) {
        const cevapForm = document.createElement("form");
        cevapForm.className = "mt-3 pt-3 border-top d-flex flex-column gap-2";
        cevapForm.style.borderColor = "var(--kenarlik)";

        const cevapLbl = document.createElement("label");
        cevapLbl.className = "small fw-bold";
        cevapLbl.textContent = "Gelen Yanıta Cevap Yaz";

        const cevapTa = document.createElement("textarea");
        cevapTa.rows = 3;
        cevapTa.maxLength = MAX_MESAJ_UZUNLUGU;
        cevapTa.className = "form-control form-control-sm IletisimInput";
        cevapTa.placeholder = "Yönetim yanıtına eklemek istediğiniz bilgi veya cevabı yazın (en az 3 karakter)...";

        const cevapUyari = document.createElement("div");
        cevapUyari.className = "alert d-none py-2 px-3 small mb-0";

        const altSatir = document.createElement("div");
        altSatir.className = "d-flex justify-content-between align-items-center gap-2";
        const sayacBilgi = document.createElement("span");
        sayacBilgi.className = "small opacity-75";
        sayacBilgi.textContent = `0 / ${MAX_MESAJ_UZUNLUGU}`;
        cevapTa.addEventListener("input", () => {
            sayacBilgi.textContent = `${cevapTa.value.length} / ${MAX_MESAJ_UZUNLUGU}`;
        });

        const gonderBtn = document.createElement("button");
        gonderBtn.type = "submit";
        gonderBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold IletisimGonderBtn";
        gonderBtn.innerHTML = '<i class="bi bi-reply-fill me-1"></i>Yanıt Gönder';

        altSatir.append(sayacBilgi, gonderBtn);
        cevapForm.append(cevapLbl, cevapTa, cevapUyari, altSatir);

        cevapForm.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!window.VeriYoneticisi || typeof window.VeriYoneticisi.iletisimMesajiKullaniciYanitla !== "function") return;
            const sonuc = window.VeriYoneticisi.iletisimMesajiKullaniciYanitla(
                kayit.id,
                cevapTa.value,
                { takipSifresi: secenekler.takipSifresi || "" }
            );
            if (!sonuc || !sonuc.basarili) {
                cevapUyari.className = "alert alert-danger py-2 px-3 small mb-0";
                cevapUyari.textContent = (sonuc && sonuc.mesaj) || "Yanıtınız gönderilemedi.";
                return;
            }
            cevapTa.value = "";
            cevapUyari.className = "alert d-none py-2 px-3 small mb-0";
        });

        yanitBaslik.appendChild(cevapForm);
    }

    kart.appendChild(yanitBaslik);
    return kart;
}

// İletişim sayfasının "Mesaj Gönder" sekmesindeki form doğrulama ve kayıt akışını yönetir
class IletisimFormYoneticisi {

    constructor(takipYoneticisi) {
        this.takipYoneticisi = takipYoneticisi || null;
        this.form_elemani = document.getElementById("iletisim_formu");
        this.ad_soyad_input = document.getElementById("iletisim_ad_soyad");
        this.eposta_input = document.getElementById("iletisim_eposta");
        this.konu_select = document.getElementById("iletisim_konu");
        this.takip_aktif_checkbox = document.getElementById("iletisim_takip_aktif");
        this.takip_not_el = document.getElementById("iletisim_takip_not");
        this.sifre_alan1 = document.getElementById("iletisim_sifre_alan1");
        this.sifre_alan2 = document.getElementById("iletisim_sifre_alan2");
        this.sifre_input = document.getElementById("iletisim_sifre");
        this.sifre_tekrar_input = document.getElementById("iletisim_sifre_tekrar");
        this.mesaj_textarea = document.getElementById("iletisim_mesaj");
        this.onay_checkbox = document.getElementById("iletisim_onay");

        this.karakter_sayaci = document.getElementById("mesaj_karakter_sayaci");
        this.uyari_kutusu = document.getElementById("iletisim_form_uyari");
        this.toast_kutusu = document.getElementById("iletisim_bildirim_toast");
        this.toast_metin = document.getElementById("iletisim_toast_metin");

        this.sifre_goz_buton = document.getElementById("sifre_goster_btn");
        this.sifre_tekrar_goz_buton = document.getElementById("sifre_tekrar_goster_btn");
        this.temizle_buton = document.getElementById("iletisim_temizle_btn");
    }

    // İletişim formundaki olay dinleyicilerini ve başlangıç takip durumunu sayfaya bağlar
    baslat() {
        if (!this.form_elemani) {
            return;
        }

        this.aktifKullaniciBilgisiDoldur();

        this.mesaj_textarea.addEventListener("input", () => {
            this.karakterSayaciniGuncelle();
            if (this.mesaj_textarea.classList.contains("is-invalid")) {
                this.mesajDogrula();
            }
        });

        this.ad_soyad_input.addEventListener("input", () => this.adSoyadDogrula());
        this.eposta_input.addEventListener("input", () => this.epostaDogrula());
        this.konu_select.addEventListener("change", () => this.konuDogrula());

        const oncelikRadiolar = this.form_elemani.querySelectorAll('input[name="oncelik"]');
        oncelikRadiolar.forEach((radio) => {
            radio.addEventListener("change", () => {
                if (!this.takip_aktif_checkbox) return;
                // "Sadece Bilgi" önceliğinde takip varsayılan olarak kapatılır; diğerlerinde açılır
                this.takip_aktif_checkbox.checked = radio.value !== "bilgi";
                this.takipDurumuGuncelle();
            });
        });

        if (this.takip_aktif_checkbox) {
            this.takip_aktif_checkbox.addEventListener("change", () => this.takipDurumuGuncelle());
        }

        this.sifre_input.addEventListener("input", () => {
            this.sifreDogrula();
            if (this.sifre_tekrar_input.value.length > 0) {
                this.sifreTekrarDogrula();
            }
        });
        this.sifre_tekrar_input.addEventListener("input", () => this.sifreTekrarDogrula());
        this.onay_checkbox.addEventListener("change", () => this.onayDogrula());

        this.sifreGorunurluguBagla(this.sifre_goz_buton, this.sifre_input);
        this.sifreGorunurluguBagla(this.sifre_tekrar_goz_buton, this.sifre_tekrar_input);

        this.form_elemani.addEventListener("submit", (olay) => {
            olay.preventDefault();
            this.formuGonder();
        });

        if (this.temizle_buton) {
            this.temizle_buton.addEventListener("click", () => {
                setTimeout(() => {
                    this.formGorunumunuSifirla(true);
                    this.takipDurumuGuncelle();
                    this.aktifKullaniciBilgisiDoldur();
                }, 0);
            });
        }

        this.takipDurumuGuncelle();
    }

    aktifKullaniciBilgisiDoldur() {
        if (!window.VeriYoneticisi) return;
        const aktif = window.VeriYoneticisi.aktifKullaniciyiGetir();
        if (!aktif) return;
        if (this.ad_soyad_input && !this.ad_soyad_input.value.trim() && aktif.adSoyad) {
            this.ad_soyad_input.value = aktif.adSoyad;
        }
        if (this.eposta_input && !this.eposta_input.value.trim() && aktif.eposta) {
            this.eposta_input.value = aktif.eposta;
        }
    }

    takipEdilebilirMi() {
        return !this.takip_aktif_checkbox || this.takip_aktif_checkbox.checked;
    }

    takipDurumuGuncelle() {
        const acik = this.takipEdilebilirMi();
        if (this.sifre_input) {
            this.sifre_input.disabled = !acik;
            this.sifre_input.required = acik;
            if (!acik) {
                this.sifre_input.value = "";
                this.sifre_input.classList.remove("is-valid", "is-invalid");
            }
        }
        if (this.sifre_tekrar_input) {
            this.sifre_tekrar_input.disabled = !acik;
            this.sifre_tekrar_input.required = acik;
            if (!acik) {
                this.sifre_tekrar_input.value = "";
                this.sifre_tekrar_input.classList.remove("is-valid", "is-invalid");
            }
        }
        if (this.sifre_alan1) this.sifre_alan1.classList.toggle("d-none", !acik);
        if (this.sifre_alan2) this.sifre_alan2.classList.toggle("d-none", !acik);

        if (this.takip_not_el) {
            this.takip_not_el.textContent = acik
                ? 'Takip açık: Gönderim sonrası size özel bir Talep Kodu üretilecek ve "Talep Durumu Sorgula" sekmesinden yanıtları görebileceksiniz.'
                : 'Takip kapalı: Talebiniz admin paneline iletilir ancak durum sorgulama şifresi gerekmez.';
        }
    }

    sifreGorunurluguBagla(buton_elemani, input_elemani) {
        if (!buton_elemani || !input_elemani) return;
        buton_elemani.addEventListener("click", () => {
            if (input_elemani.disabled) return;
            const acik_mi = input_elemani.type === "text";
            input_elemani.type = acik_mi ? "password" : "text";
            buton_elemani.querySelector("i").className = acik_mi ? "bi bi-eye" : "bi bi-eye-slash";
        });
    }

    karakterSayaciniGuncelle() {
        const uzunluk = this.mesaj_textarea.value.length;
        this.karakter_sayaci.textContent = `${uzunluk} / ${MAX_MESAJ_UZUNLUGU}`;
    }

    durumSinifiAyarla(eleman, gecerli_mi, hata_id, hata_mesaji) {
        eleman.classList.toggle("is-valid", gecerli_mi);
        eleman.classList.toggle("is-invalid", !gecerli_mi);
        if (!gecerli_mi && hata_id && hata_mesaji) {
            const hata_alani = document.getElementById(hata_id);
            if (hata_alani) hata_alani.textContent = hata_mesaji;
        }
        return gecerli_mi;
    }

    adSoyadDogrula() {
        const deger = this.ad_soyad_input.value.trim();
        if (deger.length === 0) {
            return this.durumSinifiAyarla(this.ad_soyad_input, false, "hata_ad_soyad", "Ad Soyad alanı boş bırakılamaz.");
        }
        if (deger.length < MIN_AD_UZUNLUGU) {
            return this.durumSinifiAyarla(this.ad_soyad_input, false, "hata_ad_soyad", `Ad Soyad en az ${MIN_AD_UZUNLUGU} karakter olmalıdır.`);
        }
        return this.durumSinifiAyarla(this.ad_soyad_input, true);
    }

    epostaDogrula() {
        const deger = this.eposta_input.value.trim();
        if (deger.length === 0) {
            return this.durumSinifiAyarla(this.eposta_input, false, "hata_eposta", "E-posta adresi boş bırakılamaz.");
        }
        if (!EPOSTA_DESENI.test(deger)) {
            return this.durumSinifiAyarla(this.eposta_input, false, "hata_eposta", "Geçerli bir e-posta formatı girin (örn: ad@site.com).");
        }
        return this.durumSinifiAyarla(this.eposta_input, true);
    }

    konuDogrula() {
        const secili_mi = this.konu_select.value !== "";
        return this.durumSinifiAyarla(this.konu_select, secili_mi, "hata_konu", "Lütfen bir konu seçiniz.");
    }

    sifreDogrula() {
        if (!this.takipEdilebilirMi()) {
            this.sifre_input.classList.remove("is-valid", "is-invalid");
            return true;
        }
        const deger = this.sifre_input.value;
        if (deger.length === 0) {
            return this.durumSinifiAyarla(this.sifre_input, false, "hata_sifre", "Talep takip şifresi boş bırakılamaz.");
        }
        if (deger.length < MIN_SIFRE_UZUNLUGU) {
            return this.durumSinifiAyarla(this.sifre_input, false, "hata_sifre", `Şifre en az ${MIN_SIFRE_UZUNLUGU} karakter olmalıdır.`);
        }
        return this.durumSinifiAyarla(this.sifre_input, true);
    }

    sifreTekrarDogrula() {
        if (!this.takipEdilebilirMi()) {
            this.sifre_tekrar_input.classList.remove("is-valid", "is-invalid");
            return true;
        }
        const ilk_sifre = this.sifre_input.value;
        const tekrar_sifre = this.sifre_tekrar_input.value;

        if (tekrar_sifre.length === 0) {
            return this.durumSinifiAyarla(this.sifre_tekrar_input, false, "hata_sifre_tekrar", "Lütfen şifrenizi tekrar girin.");
        }
        if (ilk_sifre !== tekrar_sifre) {
            return this.durumSinifiAyarla(this.sifre_tekrar_input, false, "hata_sifre_tekrar", "Girdiğiniz şifreler birbiriyle eşleşmiyor.");
        }
        return this.durumSinifiAyarla(this.sifre_tekrar_input, true);
    }

    mesajDogrula() {
        const deger = this.mesaj_textarea.value.trim();
        if (deger.length === 0) {
            return this.durumSinifiAyarla(this.mesaj_textarea, false, "hata_mesaj", "Mesaj alanı boş bırakılamaz.");
        }
        if (deger.length < MIN_MESAJ_UZUNLUGU) {
            return this.durumSinifiAyarla(this.mesaj_textarea, false, "hata_mesaj", `Mesajınız en az ${MIN_MESAJ_UZUNLUGU} karakter olmalıdır.`);
        }
        return this.durumSinifiAyarla(this.mesaj_textarea, true);
    }

    onayDogrula() {
        return this.durumSinifiAyarla(this.onay_checkbox, this.onay_checkbox.checked, "hata_onay", "Devam etmek için onay kutusunu işaretlemelisiniz.");
    }

    formuGonder() {
        const ad_gecerli = this.adSoyadDogrula();
        const eposta_gecerli = this.epostaDogrula();
        const konu_gecerli = this.konuDogrula();
        const sifre_gecerli = this.sifreDogrula();
        const sifre_tekrar_gecerli = this.sifreTekrarDogrula();
        const mesaj_gecerli = this.mesajDogrula();
        const onay_gecerli = this.onayDogrula();

        const tumu_gecerli = ad_gecerli && eposta_gecerli && konu_gecerli &&
            sifre_gecerli && sifre_tekrar_gecerli && mesaj_gecerli && onay_gecerli;

        if (!tumu_gecerli) {
            this.uyariGoster("danger", "Lütfen kırmızı ile işaretlenen eksik veya hatalı alanları düzeltin.");
            const ilk_hatali = this.form_elemani.querySelector(".is-invalid");
            if (ilk_hatali) ilk_hatali.focus();
            return;
        }

        const kullanici_adi = this.ad_soyad_input.value.trim();
        const takipAcik = this.takipEdilebilirMi();
        let olusanKayit = null;

        if (window.VeriYoneticisi) {
            const seciliOncelik = this.form_elemani.querySelector('input[name="oncelik"]:checked');
            const sonuc = window.VeriYoneticisi.iletisimMesajiEkle({
                adSoyad: kullanici_adi,
                eposta: this.eposta_input.value.trim(),
                konu: this.konu_select.value,
                oncelik: seciliOncelik ? seciliOncelik.value : "normal",
                mesaj: this.mesaj_textarea.value.trim(),
                takipEdilebilir: takipAcik,
                takipSifresi: takipAcik ? this.sifre_input.value : ""
            });
            if (sonuc && sonuc.basarili) {
                olusanKayit = sonuc.veri;
            }
        }

        if (takipAcik && olusanKayit && olusanKayit.takipKodu) {
            this.takipKodluBasariGoster(kullanici_adi, olusanKayit.takipKodu);
        } else {
            this.uyariGoster("success", `Teşekkürler ${kullanici_adi}! Mesajınız başarıyla alındı ve yönetim ekibine iletildi.`);
        }

        this.toastGoster("İletişim formunuz başarıyla gönderildi.");

        this.form_elemani.reset();
        this.formGorunumunuSifirla(false);
        this.takipDurumuGuncelle();
        this.aktifKullaniciBilgisiDoldur();
    }

    takipKodluBasariGoster(kullaniciAdi, takipKodu) {
        this.uyari_kutusu.className = "alert alert-success mb-4";
        this.uyari_kutusu.replaceChildren();

        const ustMesaj = document.createElement("div");
        ustMesaj.className = "fw-semibold mb-2";
        ustMesaj.textContent = `Teşekkürler ${kullaniciAdi}! Talebiniz alındı. Durumunu sorgulamak için aşağıdaki Talep Kodunu ve belirlediğiniz şifreyi saklayın:`;

        const kodKutu = document.createElement("div");
        kodKutu.className = "IletisimTalepKoduKutu p-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2";

        const kodMetin = document.createElement("span");
        kodMetin.className = "fw-bold fs-6";
        kodMetin.textContent = `Talep Kodu: ${takipKodu}`;

        const butonlar = document.createElement("div");
        butonlar.className = "d-flex flex-wrap gap-2";

        const kopyalaBtn = document.createElement("button");
        kopyalaBtn.type = "button";
        kopyalaBtn.className = "btn btn-sm IletisimTemizleBtn";
        kopyalaBtn.innerHTML = '<i class="bi bi-clipboard me-1"></i>Kopyala';
        kopyalaBtn.addEventListener("click", () => {
            // file:// protokolünde de güvenilir çalışan geçici textarea ile panoya kopyalar
            const geciciAlan = document.createElement("textarea");
            geciciAlan.value = takipKodu;
            geciciAlan.setAttribute("readonly", "");
            geciciAlan.style.position = "fixed";
            geciciAlan.style.opacity = "0";
            document.body.appendChild(geciciAlan);
            geciciAlan.select();
            try {
                if (document.execCommand("copy")) {
                    kopyalaBtn.innerHTML = '<i class="bi bi-check2 me-1"></i>Kopyalandı';
                }
            } catch {
                // Tarayıcı kopyalamaya izin vermezse sessizce geç
            }
            document.body.removeChild(geciciAlan);
        });

        const sorgulaBtn = document.createElement("button");
        sorgulaBtn.type = "button";
        sorgulaBtn.className = "btn btn-sm IletisimGonderBtn";
        sorgulaBtn.innerHTML = '<i class="bi bi-search-heart me-1"></i>Talebi Sorgula';
        sorgulaBtn.addEventListener("click", () => {
            if (this.takipYoneticisi) {
                this.takipYoneticisi.sekmeAc("sorgula", takipKodu);
            }
        });

        butonlar.appendChild(kopyalaBtn);
        butonlar.appendChild(sorgulaBtn);
        kodKutu.appendChild(kodMetin);
        kodKutu.appendChild(butonlar);

        this.uyari_kutusu.appendChild(ustMesaj);
        this.uyari_kutusu.appendChild(kodKutu);
    }

    uyariGoster(tur, mesaj_metni) {
        this.uyari_kutusu.className = `alert alert-${tur} mb-4`;
        this.uyari_kutusu.textContent = mesaj_metni;
    }

    toastGoster(mesaj_metni) {
        if (!this.toast_kutusu || !this.toast_metin || typeof bootstrap === "undefined") return;
        this.toast_metin.textContent = mesaj_metni;
        bootstrap.Toast.getOrCreateInstance(this.toast_kutusu, { delay: 4500 }).show();
    }

    formGorunumunuSifirla(uyariyi_gizle = true) {
        const tum_alanlar = this.form_elemani.querySelectorAll(".is-valid, .is-invalid");
        tum_alanlar.forEach((alan) => alan.classList.remove("is-valid", "is-invalid"));
        this.karakterSayaciniGuncelle();
        if (uyariyi_gizle && this.uyari_kutusu) {
            this.uyari_kutusu.className = "alert d-none mb-4";
            this.uyari_kutusu.textContent = "";
        }
    }
}

class IletisimTakipYoneticisi {

    constructor() {
        this.tabGonderBtn = document.getElementById("tab_mesaj_gonder");
        this.tabSorgulaBtn = document.getElementById("tab_talep_sorgula");
        this.gonderPanel = document.getElementById("iletisim_gonder_panel");
        this.takipPanel = document.getElementById("iletisim_takip_panel");

        this.sorguFormu = document.getElementById("talep_sorgula_formu");
        this.kimlikInput = document.getElementById("takip_sorgu_kimlik");
        this.sifreInput = document.getElementById("takip_sorgu_sifre");
        this.gozBtn = document.getElementById("takip_sorgu_goz_btn");
        this.uyariEl = document.getElementById("takip_sorgu_uyari");
        this.sonucEl = document.getElementById("takip_sorgu_sonuc");
        this.kullaniciTaleplerimEl = document.getElementById("kullanici_taleplerim_alani");

        this.vurguluTakipKodu = "";
    }

    // İletişim formundaki olay dinleyicilerini ve başlangıç takip durumunu sayfaya bağlar
    baslat() {
        if (this.tabGonderBtn) {
            this.tabGonderBtn.addEventListener("click", () => this.sekmeAc("gonder"));
        }
        if (this.tabSorgulaBtn) {
            this.tabSorgulaBtn.addEventListener("click", () => this.sekmeAc("sorgula"));
        }

        if (this.gozBtn && this.sifreInput) {
            this.gozBtn.addEventListener("click", () => {
                const acik = this.sifreInput.type === "text";
                this.sifreInput.type = acik ? "password" : "text";
                this.gozBtn.querySelector("i").className = acik ? "bi bi-eye" : "bi bi-eye-slash";
            });
        }

        if (this.sorguFormu) {
            this.sorguFormu.addEventListener("submit", (olay) => {
                olay.preventDefault();
                this.sorgulaCalistir();
            });
        }

        window.addEventListener("tbd:iletisimDegisti", () => {
            this.kullaniciTalepleriniCiz();
            if (this.sorguFormu && this.kimlikInput && this.kimlikInput.value.trim() && this.sifreInput && this.sifreInput.value) {
                this.sorgulaCalistir();
            }
        });
        window.addEventListener("storage", (olay) => {
            if (!olay || !olay.key || olay.key === "tbd_iletisim_mesajlari") {
                this.kullaniciTalepleriniCiz();
                if (this.sorguFormu && this.kimlikInput && this.kimlikInput.value.trim() && this.sifreInput && this.sifreInput.value) {
                    this.sorgulaCalistir();
                }
            }
        });
        document.addEventListener("tbd:oturumDegisti", () => this.kullaniciTalepleriniCiz());

        this.kullaniciTalepleriniCiz();

        const params = new URLSearchParams(window.location.search);
        const takipParam = params.get("takip");
        if (takipParam || window.location.hash === "#sorgula") {
            this.sekmeAc("sorgula", takipParam || "");
        }
    }

    sekmeAc(sekme, onDoldurTakipKodu = "") {
        const sorgulaMi = sekme === "sorgula";

        if (this.tabGonderBtn) {
            this.tabGonderBtn.classList.toggle("Aktif", !sorgulaMi);
            this.tabGonderBtn.setAttribute("aria-selected", String(!sorgulaMi));
        }
        if (this.tabSorgulaBtn) {
            this.tabSorgulaBtn.classList.toggle("Aktif", sorgulaMi);
            this.tabSorgulaBtn.setAttribute("aria-selected", String(sorgulaMi));
        }
        if (this.gonderPanel) this.gonderPanel.classList.toggle("d-none", sorgulaMi);
        if (this.takipPanel) this.takipPanel.classList.toggle("d-none", !sorgulaMi);

        if (onDoldurTakipKodu && this.kimlikInput) {
            this.kimlikInput.value = onDoldurTakipKodu;
            this.vurguluTakipKodu = onDoldurTakipKodu;
        }

        if (sorgulaMi) {
            this.kullaniciTalepleriniCiz();
        }
    }

    sorguUyariGoster(tur, metin) {
        if (!this.uyariEl) return;
        this.uyariEl.className = `alert alert-${tur} mb-4`;
        this.uyariEl.textContent = metin;
    }

    sorguUyariGizle() {
        if (!this.uyariEl) return;
        this.uyariEl.className = "alert d-none mb-4";
        this.uyariEl.textContent = "";
    }

    sorgulaCalistir() {
        if (!window.VeriYoneticisi || !this.sonucEl) return;
        this.sorguUyariGizle();
        this.sonucEl.replaceChildren();

        const kimlik = this.kimlikInput ? this.kimlikInput.value.trim() : "";
        const sifre = this.sifreInput ? this.sifreInput.value : "";

        const sonuc = window.VeriYoneticisi.iletisimMesajiSorgula(kimlik, sifre);
        if (!sonuc.basarili) {
            this.sorguUyariGoster("danger", sonuc.mesaj || "Talep bulunamadı.");
            return;
        }

        this.sorguUyariGoster("success", `${sonuc.veriler.length} adet eşleşen talep bulundu.`);
        sonuc.veriler.forEach((kayit) => {
            this.sonucEl.appendChild(talepKartiOlustur(kayit, this.vurguluTakipKodu, {
                takipSifresi: sifre,
                yanitVerilebilir: true
            }));
        });
    }

    kullaniciTalepleriniCiz() {
        if (!this.kullaniciTaleplerimEl || !window.VeriYoneticisi) return;
        const aktif = window.VeriYoneticisi.aktifKullaniciyiGetir();
        if (!aktif || !aktif.id) {
            this.kullaniciTaleplerimEl.classList.add("d-none");
            this.kullaniciTaleplerimEl.replaceChildren();
            return;
        }

        const talepler = window.VeriYoneticisi.kullanicininIletisimMesajlariniGetir(aktif.id);
        this.kullaniciTaleplerimEl.classList.remove("d-none");
        this.kullaniciTaleplerimEl.replaceChildren();

        const baslik = document.createElement("div");
        baslik.className = "d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3";

        const h3 = document.createElement("h3");
        h3.className = "h6 fw-bold mb-0";
        h3.innerHTML = '<i class="bi bi-person-lines-fill me-2"></i>Hesabımla Gönderdiğim Talepler';

        const sayac = document.createElement("span");
        sayac.className = "badge rounded-pill IletisimRozet";
        sayac.textContent = `${talepler.length} Talep`;

        baslik.appendChild(h3);
        baslik.appendChild(sayac);
        this.kullaniciTaleplerimEl.appendChild(baslik);

        if (talepler.length === 0) {
            const bos = document.createElement("p");
            bos.className = "small opacity-75 mb-0";
            bos.textContent = "Oturum açıkken gönderdiğiniz bir iletişim talebi bulunmuyor.";
            this.kullaniciTaleplerimEl.appendChild(bos);
            return;
        }

        const liste = document.createElement("div");
        liste.className = "d-flex flex-column gap-3";
        talepler.forEach((t) => {
            liste.appendChild(talepKartiOlustur(t, this.vurguluTakipKodu, { yanitVerilebilir: true }));
        });
        this.kullaniciTaleplerimEl.appendChild(liste);
    }
}

document.addEventListener("DOMContentLoaded", async function () {
    if (window.VeriYoneticisi) {
        await window.VeriYoneticisi.hazirla();
    }
    const takip_yoneticisi = new IletisimTakipYoneticisi();
    const iletisim_yoneticisi = new IletisimFormYoneticisi(takip_yoneticisi);
    iletisim_yoneticisi.baslat();
    takip_yoneticisi.baslat();
});
