// Giriş sayfasındaki form doğrulama, demo hesap doldurma ve VeriYoneticisi üzerinden oturum açma işlemleri

document.addEventListener("DOMContentLoaded", async function () {
    const form = document.getElementById("girisFormu");
    if (!form) return;

    const eposta = document.getElementById("girisEposta");
    const sifre = document.getElementById("girisSifre");
    const goster = document.getElementById("sifreGosterButon");
    const hatirla = document.getElementById("beniHatirla");
    const uyariEl = document.getElementById("girisUyari");
    const toastEl = document.getElementById("girisBildirim");
    const toastText = document.getElementById("girisBildirimMetni");
    const demoButonlari = document.querySelectorAll(".DemoHesapBtn");
    const gonderBtn = form.querySelector('button[type="submit"]');
    let girisTamlandi = false;

    if (window.VeriYoneticisi) {
        await window.VeriYoneticisi.hazirla();
    }

    // URL parametresinde ?eposta= varsa (kayıt sonrası yönlendirmeden geldiyse) e-posta kutusunu otomatik doldur
    const urlParametreleri = new URLSearchParams(window.location.search);
    const gelenEposta = urlParametreleri.get("eposta");
    const kayitliEposta = localStorage.getItem("tbd_hatirlanan_eposta");

    if (gelenEposta) {
        eposta.value = gelenEposta;
        sifre.focus();
    } else if (kayitliEposta) {
        eposta.value = kayitliEposta;
        hatirla.checked = true;
    }

    function uyariGoster(tur, mesaj) {
        if (!uyariEl) return;
        uyariEl.className = `alert alert-${tur} mb-4`;
        uyariEl.textContent = mesaj;
    }

    function toastGoster(mesaj) {
        if (!toastEl || !toastText || typeof bootstrap === "undefined") return;
        toastText.textContent = mesaj;
        bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4000 }).show();
    }

    // Göz butonuna basınca şifreyi göster / gizle
    if (goster) {
        goster.addEventListener("click", function () {
            const gorunur = sifre.type === "text";
            sifre.type = gorunur ? "password" : "text";
            goster.setAttribute("aria-pressed", String(!gorunur));
            goster.setAttribute("aria-label", gorunur ? "Şifreyi göster" : "Şifreyi gizle");
            goster.querySelector("i").className = gorunur ? "bi bi-eye" : "bi bi-eye-slash";
        });
    }

    function alaniDenetle(alan) {
        const deger = alan.value.trim();
        let gecerli = false;

        if (alan === eposta) {
            const hata = document.getElementById("epostaHata");
            if (!deger) {
                hata.textContent = "E-posta adresini veya kullanıcı adını gir.";
                gecerli = false;
            } else if (deger.includes("@")) {
                gecerli = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deger);
                hata.textContent = "Geçerli bir e-posta adresi gir.";
            } else {
                gecerli = deger.length >= 3;
                hata.textContent = "Kullanıcı adı en az 3 karakter olmalıdır.";
            }
        } else if (alan === sifre) {
            const hata = document.getElementById("sifreHata");
            gecerli = alan.value.length >= 6;
            hata.textContent = alan.validity.valueMissing
                ? "Şifreni gir."
                : "Şifre en az 6 karakter olmalıdır.";
        }

        alan.classList.toggle("is-invalid", !gecerli);
        alan.classList.toggle("is-valid", gecerli);
        return gecerli;
    }

    [eposta, sifre].forEach((alan) => {
        alan.addEventListener("input", () => {
            if (alan.classList.contains("is-invalid") || alan.classList.contains("is-valid")) {
                alaniDenetle(alan);
            }
        });
    });

    // Demo hesap butonlarına tıklanınca giriş bilgilerini form alanlarına doldur
    demoButonlari.forEach((btn) => {
        btn.addEventListener("click", () => {
            eposta.value = btn.getAttribute("data-demo-eposta") || "";
            sifre.value = btn.getAttribute("data-demo-sifre") || "";
            alaniDenetle(eposta);
            alaniDenetle(sifre);
            uyariGoster("info", "Demo hesap bilgileri dolduruldu. Giriş Yap butonuna basarak devam edebilirsiniz.");
        });
    });

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (girisTamlandi) return;
        const epostaGecerli = alaniDenetle(eposta);
        const sifreGecerli = alaniDenetle(sifre);

        if (!epostaGecerli || !sifreGecerli) {
            uyariGoster("danger", "Lütfen geçerli giriş bilgilerini girin.");
            (epostaGecerli ? sifre : eposta).focus();
            return;
        }

        if (!window.VeriYoneticisi) {
            uyariGoster("danger", "Veri yöneticisi yüklenemedi.");
            return;
        }

        await window.VeriYoneticisi.hazirla();
        const sonuc = window.VeriYoneticisi.girisYap(eposta.value, sifre.value);

        if (!sonuc.basarili) {
            uyariGoster("danger", sonuc.mesaj);
            toastGoster(sonuc.mesaj);
            sifre.classList.remove("is-valid");
            sifre.classList.add("is-invalid");
            document.getElementById("sifreHata").textContent = sonuc.mesaj;
            sifre.focus();
            return;
        }

        if (hatirla.checked) {
            localStorage.setItem("tbd_hatirlanan_eposta", eposta.value.trim());
        } else {
            localStorage.removeItem("tbd_hatirlanan_eposta");
        }

        if (typeof oturumArayuzunuGuncelle === "function") {
            oturumArayuzunuGuncelle();
        }

        girisTamlandi = true;
        if (gonderBtn) {
            gonderBtn.disabled = true;
            gonderBtn.textContent = "Yönlendiriliyor...";
        }

        const rolMetni = sonuc.veri.rol === "admin"
            ? " (Admin)"
            : (sonuc.veri.yazarMi ? " (Yazar)" : "");
        uyariGoster("success", `Hoş geldin ${sonuc.veri.adSoyad}${rolMetni}! Ana sayfaya yönlendiriliyorsun...`);
        toastGoster(`Giriş başarılı! Hoş geldin ${sonuc.veri.adSoyad}.`);

        setTimeout(() => {
            window.location.href = new URL("index.html", document.baseURI).href;
        }, 1400);
    });

    hatirla.addEventListener("change", function () {
        if (!hatirla.checked) localStorage.removeItem("tbd_hatirlanan_eposta");
    });
});
