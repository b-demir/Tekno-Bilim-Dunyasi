// Kayıt ol sayfası: canlı form doğrulama, şifre gücü ölçer ve VeriYoneticisi üzerinden tarayıcı içi üyelik kaydı

document.addEventListener("DOMContentLoaded", async function () {
    const form = document.getElementById("kayitFormu");
    if (!form) return;

    const adSoyadInput = document.getElementById("kayitAdSoyad");
    const kullaniciAdiInput = document.getElementById("kayitKullaniciAdi");
    const epostaInput = document.getElementById("kayitEposta");
    const sifreInput = document.getElementById("kayitSifre");
    const sifreTekrarInput = document.getElementById("kayitSifreTekrar");
    const ilgiAlaniSelect = document.getElementById("kayitIlgiAlani");
    const kosulOnayInput = document.getElementById("kayitKosulOnay");

    const sifreGosterBtn = document.getElementById("kayitSifreGosterBtn");
    const sifreTekrarGosterBtn = document.getElementById("kayitSifreTekrarGosterBtn");
    const gucDolgu = document.getElementById("sifreGucDolgu");
    const gucMetin = document.getElementById("sifreGucMetin");

    const uyariEl = document.getElementById("kayitUyari");
    const toastEl = document.getElementById("kayitBildirim");
    const toastMetinEl = document.getElementById("kayitBildirimMetni");
    const gonderBtn = form.querySelector('button[type="submit"]');
    let kayitTamamlandi = false;

    const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const KULLANICI_ADI_DESENI = /^[a-zA-Z0-9._]{3,24}$/;

    // Veri katmanını hazırla ve kategori listesini select kutusuna yükle
    if (window.VeriYoneticisi) {
        await window.VeriYoneticisi.hazirla();
        const kategoriler = window.VeriYoneticisi.kategorileriGetir();
        if (ilgiAlaniSelect && kategoriler.length > 0) {
            ilgiAlaniSelect.replaceChildren();
            kategoriler.forEach((kat) => {
                const opt = document.createElement("option");
                opt.value = kat.id;
                opt.textContent = kat.ad;
                ilgiAlaniSelect.appendChild(opt);
            });
        }
    }

    // Göz butonları ile şifre görünürlüğünü aç/kapat
    function gozButonuBagla(buton, input) {
        if (!buton || !input) return;
        buton.addEventListener("click", function () {
            const gorunur = input.type === "text";
            input.type = gorunur ? "password" : "text";
            buton.setAttribute("aria-pressed", String(!gorunur));
            buton.querySelector("i").className = gorunur ? "bi bi-eye" : "bi bi-eye-slash";
        });
    }

    gozButonuBagla(sifreGosterBtn, sifreInput);
    gozButonuBagla(sifreTekrarGosterBtn, sifreTekrarInput);

    // Şifre gücü çubuğunu günceller
    function sifreGucunuGuncelle(sifre) {
        if (!gucDolgu || !gucMetin) return;
        if (!sifre) {
            gucDolgu.style.width = "0%";
            gucDolgu.className = "SifreGucDolgu";
            gucMetin.textContent = "Şifre gücü: Henüz girilmedi";
            return;
        }

        let puan = 0;
        if (sifre.length >= 6) puan++;
        if (sifre.length >= 10) puan++;
        if (/[A-ZÇĞİÖŞÜ]/.test(sifre) && /[a-zçğıöşü]/.test(sifre)) puan++;
        if (/[0-9]/.test(sifre)) puan++;
        if (/[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(sifre)) puan++;

        if (puan <= 2) {
            gucDolgu.style.width = "33%";
            gucDolgu.className = "SifreGucDolgu Zayif";
            gucMetin.textContent = "Şifre gücü: Zayıf (rakam veya büyük harf ekleyebilirsin)";
        } else if (puan <= 3) {
            gucDolgu.style.width = "66%";
            gucDolgu.className = "SifreGucDolgu Orta";
            gucMetin.textContent = "Şifre gücü: Orta";
        } else {
            gucDolgu.style.width = "100%";
            gucDolgu.className = "SifreGucDolgu Guclu";
            gucMetin.textContent = "Şifre gücü: Güçlü";
        }
    }

    // Kayıt ol sayfasındaki (pages/kayit.html) alanların geçerlik ve hata mesajı sınıflarını ayarlar
    function alanDurumuAyarla(eleman, gecerli, hataId, mesaj) {
        eleman.classList.toggle("is-valid", gecerli);
        eleman.classList.toggle("is-invalid", !gecerli);
        if (!gecerli && hataId && mesaj) {
            const hataEl = document.getElementById(hataId);
            if (hataEl) hataEl.textContent = mesaj;
        }
        return gecerli;
    }

    // Kayıt ol formunda ad soyad alanının boş olmamasını ve uzunluğunu kontrol eder
    function adSoyadDogrula() {
        const deger = adSoyadInput.value.trim();
        if (!deger) return alanDurumuAyarla(adSoyadInput, false, "adSoyadHata", "Ad soyad alanı boş bırakılamaz.");
        if (deger.length < 3) return alanDurumuAyarla(adSoyadInput, false, "adSoyadHata", "Ad soyad en az 3 karakter olmalıdır.");
        return alanDurumuAyarla(adSoyadInput, true);
    }

    // Kayıt ol formunda kullanıcı adının harf, rakam, nokta ve alt çizgi kurallarını denetler
    function kullaniciAdiDogrula() {
        const deger = kullaniciAdiInput.value.trim();
        if (!deger) return alanDurumuAyarla(kullaniciAdiInput, false, "kullaniciAdiHata", "Kullanıcı adı boş bırakılamaz.");
        if (!KULLANICI_ADI_DESENI.test(deger)) {
            return alanDurumuAyarla(kullaniciAdiInput, false, "kullaniciAdiHata", "3-24 karakter arası yalnızca harf, rakam, nokta veya alt çizgi kullanın.");
        }
        return alanDurumuAyarla(kullaniciAdiInput, true);
    }

    // Kayıt ol formunda e-posta adresinin geçerli formatta yazılıp yazılmadığını kontrol eder
    function epostaDogrula() {
        const deger = epostaInput.value.trim();
        if (!deger) return alanDurumuAyarla(epostaInput, false, "kayitEpostaHata", "E-posta adresi boş bırakılamaz.");
        if (!EPOSTA_DESENI.test(deger)) {
            return alanDurumuAyarla(epostaInput, false, "kayitEpostaHata", "Geçerli bir e-posta formatı girin (örn: ad@site.com).");
        }
        return alanDurumuAyarla(epostaInput, true);
    }

    // Kayıt ol formunda şifre uzunluğunu denetler ve şifre gücü çubuğunu anlık günceller
    function sifreDogrula() {
        const deger = sifreInput.value;
        sifreGucunuGuncelle(deger);
        if (!deger) return alanDurumuAyarla(sifreInput, false, "kayitSifreHata", "Şifre alanı boş bırakılamaz.");
        if (deger.length < 6) return alanDurumuAyarla(sifreInput, false, "kayitSifreHata", "Şifre en az 6 karakter olmalıdır.");
        return alanDurumuAyarla(sifreInput, true);
    }

    // Kayıt ol formunda şifre tekrar alanının ilk şifreyle birebir eşleşmesini kontrol eder
    function sifreTekrarDogrula() {
        const s1 = sifreInput.value;
        const s2 = sifreTekrarInput.value;
        if (!s2) return alanDurumuAyarla(sifreTekrarInput, false, "kayitSifreTekrarHata", "Lütfen şifrenizi tekrar girin.");
        if (s1 !== s2) return alanDurumuAyarla(sifreTekrarInput, false, "kayitSifreTekrarHata", "Girdiğiniz şifreler birbiriyle eşleşmiyor.");
        return alanDurumuAyarla(sifreTekrarInput, true);
    }

    function onayDogrula() {
        return alanDurumuAyarla(kosulOnayInput, kosulOnayInput.checked, "kayitOnayHata", "Devam etmek için onay kutusunu işaretlemelisiniz.");
    }

    adSoyadInput.addEventListener("input", () => {
        if (adSoyadInput.classList.contains("is-invalid") || adSoyadInput.classList.contains("is-valid")) adSoyadDogrula();
    });
    kullaniciAdiInput.addEventListener("input", () => {
        if (kullaniciAdiInput.classList.contains("is-invalid") || kullaniciAdiInput.classList.contains("is-valid")) kullaniciAdiDogrula();
    });
    epostaInput.addEventListener("input", () => {
        if (epostaInput.classList.contains("is-invalid") || epostaInput.classList.contains("is-valid")) epostaDogrula();
    });
    sifreInput.addEventListener("input", () => {
        sifreGucunuGuncelle(sifreInput.value);
        if (sifreInput.classList.contains("is-invalid") || sifreInput.classList.contains("is-valid")) sifreDogrula();
        if (sifreTekrarInput.value.length > 0) sifreTekrarDogrula();
    });
    sifreTekrarInput.addEventListener("input", () => {
        if (sifreTekrarInput.classList.contains("is-invalid") || sifreTekrarInput.classList.contains("is-valid")) sifreTekrarDogrula();
    });
    kosulOnayInput.addEventListener("change", onayDogrula);

    function uyariGoster(tur, mesaj) {
        if (!uyariEl) return;
        uyariEl.className = `alert alert-${tur} mb-4`;
        uyariEl.textContent = mesaj;
    }

    function toastGoster(mesaj) {
        if (!toastEl || !toastMetinEl || typeof bootstrap === "undefined") return;
        toastMetinEl.textContent = mesaj;
        bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4000 }).show();
    }

    form.addEventListener("submit", async function (olay) {
        olay.preventDefault();
        if (kayitTamamlandi) return;

        const adGecerli = adSoyadDogrula();
        const kullaniciAdiGecerli = kullaniciAdiDogrula();
        const epostaGecerli = epostaDogrula();
        const sifreGecerli = sifreDogrula();
        const sifreTekrarGecerli = sifreTekrarDogrula();
        const onayGecerli = onayDogrula();

        if (!adGecerli || !kullaniciAdiGecerli || !epostaGecerli || !sifreGecerli || !sifreTekrarGecerli || !onayGecerli) {
            uyariGoster("danger", "Lütfen kırmızı ile işaretlenen alanları kontrol edip düzeltin.");
            const ilkHata = form.querySelector(".is-invalid");
            if (ilkHata) ilkHata.focus();
            return;
        }

        if (!window.VeriYoneticisi) {
            uyariGoster("danger", "Veri yöneticisi yüklenemedi.");
            return;
        }

        await window.VeriYoneticisi.hazirla();

        const sonuc = window.VeriYoneticisi.kayitOl({
            adSoyad: adSoyadInput.value,
            kullaniciAdi: kullaniciAdiInput.value,
            eposta: epostaInput.value,
            sifre: sifreInput.value,
            ilgiAlani: ilgiAlaniSelect ? ilgiAlaniSelect.value : "yapay-zeka"
        });

        if (!sonuc.basarili) {
            uyariGoster("danger", sonuc.mesaj);
            if (sonuc.alan === "adSoyad") {
                alanDurumuAyarla(adSoyadInput, false, "adSoyadHata", sonuc.mesaj);
                adSoyadInput.focus();
            } else if (sonuc.alan === "eposta") {
                alanDurumuAyarla(epostaInput, false, "kayitEpostaHata", sonuc.mesaj);
                epostaInput.focus();
            } else if (sonuc.alan === "kullaniciAdi") {
                alanDurumuAyarla(kullaniciAdiInput, false, "kullaniciAdiHata", sonuc.mesaj);
                kullaniciAdiInput.focus();
            } else if (sonuc.alan === "sifre") {
                alanDurumuAyarla(sifreInput, false, "kayitSifreHata", sonuc.mesaj);
                sifreInput.focus();
            }
            toastGoster(sonuc.mesaj);
            return;
        }

        kayitTamamlandi = true;
        if (gonderBtn) {
            gonderBtn.disabled = true;
            gonderBtn.textContent = "Yönlendiriliyor...";
        }

        const kayitliEposta = epostaInput.value.trim();
        uyariGoster("success", `Hoş geldin ${sonuc.veri.adSoyad}! Kaydın başarıyla oluşturuldu, giriş sayfasına yönlendiriliyorsun...`);
        toastGoster("Üyelik kaydınız başarıyla tamamlandı!");

        setTimeout(() => {
            window.location.href = new URL(`pages/giris.html?eposta=${encodeURIComponent(kayitliEposta)}`, document.baseURI).href;
        }, 1800);
    });
});
