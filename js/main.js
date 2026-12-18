// Tüm sayfalarda ortak çalışan JS kodları:
// arama kutusu, açık/koyu tema yönetimi, oturum çubuğu güncellemesi, mobil dropdown ve yukarı çık butonu

// Sabit değerler: localStorage anahtarı, tema isimleri ve yukarı çık butonunun görünme sınırı
const TEMA_ANAHTARI = "tekno_bilim_tema"; // kullanıcının seçtiği temayı tarayıcı hafızasında tuttuğumuz anahtar
const ACIK_TEMA = "light"; // açık tema değeri (Bootstrap data-bs-theme için)
const KOYU_TEMA = "dark"; // koyu tema değeri (Bootstrap data-bs-theme için)
const KAYDIRMA_ESIGI = 300; // sayfa kaç piksel aşağı kayınca yukarı çık butonunun görüneceği (px)

// Büyüteç ikonuna basınca sol tarafındaki masaüstü arama kutusunu açıp kapatır
function aramaKutusunuHazirla() {
    const arama_butonu = document.getElementById("masaustu_arama_butonu");
    const arama_input = document.getElementById("masaustu_arama_input");

    if (!arama_butonu || !arama_input) {
        return;
    }

    arama_butonu.addEventListener("click", function () {
        // Kutu zaten açıksa ve içinde yazı varsa doğrudan aramayı çalıştır
        if (arama_input.classList.contains("Acik") && arama_input.value.trim().length > 0) {
            aramaYonlendirVeyaFiltrele(arama_input.value.trim());
            return;
        }

        const acik_mi = arama_input.classList.toggle("Acik");
        if (acik_mi) {
            arama_input.focus();
        }
    });
}

// Arama metnini kullanıcı arama.html üzerindeyse canlı filtreye gönderir, diğer sayfalarda pages/arama.html?q=... adresine yönlendirir
function aramaYonlendirVeyaFiltrele(sorgu) {
    const temizSorgu = String(sorgu || "").trim();
    const aramaSayfasiInput = document.getElementById("arama_ana_input");

    if (aramaSayfasiInput) {
        window.dispatchEvent(new CustomEvent("tbd:aramaYapildi", { detail: { sorgu: temizSorgu } }));

        // Mobil offcanvas açıksa kapat
        const offcanvasEl = document.getElementById("mobil_menu_offcanvas");
        if (offcanvasEl && typeof bootstrap !== "undefined") {
            const inst = bootstrap.Offcanvas.getInstance(offcanvasEl);
            if (inst) inst.hide();
        }

        const sonucBolumu = document.getElementById("arama_sonuc_bolumu");
        if (sonucBolumu) {
            sonucBolumu.scrollIntoView({ behavior: "smooth" });
        }
        return;
    }

    const hedef = temizSorgu
        ? `pages/arama.html?q=${encodeURIComponent(temizSorgu)}`
        : "pages/arama.html";
    window.location.href = new URL(hedef, document.baseURI).href;
}

// Masaüstü ve mobil arama formlarının submit olaylarını yönetir
function aramaFormlariniHazirla() {
    const masaustuForm = document.getElementById("masaustu_arama_formu");
    const masaustuInput = document.getElementById("masaustu_arama_input");

    if (masaustuForm && masaustuInput) {
        masaustuForm.addEventListener("submit", function (olay) {
            olay.preventDefault();
            const deger = masaustuInput.value.trim();
            if (!deger) {
                masaustuInput.classList.add("Acik");
                masaustuInput.focus();
                return;
            }
            aramaYonlendirVeyaFiltrele(deger);
        });
    }

    const mobilForm = document.getElementById("mobil_arama_formu");
    const mobilInput = document.getElementById("mobil_arama_input");

    if (mobilForm && mobilInput) {
        mobilForm.addEventListener("submit", function (olay) {
            olay.preventDefault();
            const deger = mobilInput.value.trim();
            if (!deger) {
                mobilInput.focus();
                return;
            }
            aramaYonlendirVeyaFiltrele(deger);
        });
    }
}

// Açık / koyu tema geçişini, ikon değişimini ve seçimin localStorage'a kaydedilmesini yöneten sınıf
class TemaYoneticisi {

    constructor() {
        this.html_etiketi = document.documentElement;
        this.tema_butonlari = document.querySelectorAll(".TemaDegistirBtn");
        this.tema_ikonlari = document.querySelectorAll(".TemaIkonu");
    }

    baslat() {
        const kayitli_tema = localStorage.getItem(TEMA_ANAHTARI);
        const aktif_tema = kayitli_tema ? kayitli_tema : ACIK_TEMA;

        this.temayiUygula(aktif_tema);

        this.tema_butonlari.forEach((buton) => {
            buton.addEventListener("click", () => {
                this.temaDegistir();
            });
        });
    }

    temaDegistir() {
        const mevcut_tema = this.html_etiketi.getAttribute("data-bs-theme");
        const yeni_tema = (mevcut_tema === KOYU_TEMA) ? ACIK_TEMA : KOYU_TEMA;

        this.temayiUygula(yeni_tema);
        localStorage.setItem(TEMA_ANAHTARI, yeni_tema);
    }

    temayiUygula(secilen_tema) {
        this.html_etiketi.setAttribute("data-bs-theme", secilen_tema);

        this.tema_ikonlari.forEach((ikon) => {
            if (secilen_tema === KOYU_TEMA) {
                ikon.className = "bi bi-sun-fill TemaIkonu";
            } else {
                ikon.className = "bi bi-moon-stars-fill TemaIkonu";
            }
        });
    }
}

// Sayfa aşağı kaydırıldığında sağ alttaki "Yukarı Çık" butonunu gösterir ve tıklanınca en üste kaydırır
function yukariCikButonunuHazirla() {
    const yukari_butonu = document.getElementById("yukari_cik_butonu");
    if (!yukari_butonu) {
        return;
    }

    window.addEventListener("scroll", function () {
        if (window.scrollY > KAYDIRMA_ESIGI) {
            yukari_butonu.classList.add("Gorunur");
        } else {
            yukari_butonu.classList.remove("Gorunur");
        }
    });

    // jQuery yüklü değilse yukarı çık butonunu saf JavaScript yumuşak kaydırmasıyla çalıştırır
    yukari_butonu.addEventListener("click", function () {
        if (typeof window.jQuery === "function") {
            return;
        }
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// Giriş yapmış kullanıcı için profil dropdown menüsünü ve sağ üst bildirim rozetini oluşturur
function kullaniciOturumElemanlariniOlustur(aktifKullanici, mobilMi) {
    const elemanlar = [];

    // Aktif kullanıcının okunmamış bildirim sayısını alıp 99 üzerini "99+" olarak sınırlar
    const okunmamisSayi = (window.VeriYoneticisi && typeof window.VeriYoneticisi.okunmamisBildirimSayisiGetir === "function")
        ? window.VeriYoneticisi.okunmamisBildirimSayisiGetir(aktifKullanici.id)
        : 0;
    const rozetMetni = okunmamisSayi > 99 ? "99+" : String(okunmamisSayi);

    // Mobil menü açıkken dropdown içinden bir bağlantıya basıldığında offcanvas çekmecesini kapatır
    function mobilOffcanvasKapat() {
        if (!mobilMi || typeof bootstrap === "undefined") return;
        const offcanvasEl = document.getElementById("mobil_menu_offcanvas");
        const inst = offcanvasEl ? bootstrap.Offcanvas.getInstance(offcanvasEl) : null;
        if (inst) inst.hide();
    }

    // Bootstrap açılır menü (dropdown) ana kapsayıcısı
    const dropdownKapsayici = document.createElement("div");
    dropdownKapsayici.className = mobilMi
        ? "dropdown ProfilDropdownKapsayici mw-100"
        : "dropdown ProfilDropdownKapsayici";

    // Kullanıcının adını, rol rozetini ve sağ üst bildirim rozetini taşıyan profil butonu
    const profilBtn = document.createElement("button");
    profilBtn.type = "button";
    profilBtn.className = mobilMi
        ? "btn btn-sm rounded-pill px-3 fw-bold KullaniciRozetButon ProfilDropdownBtn dropdown-toggle position-relative d-inline-flex align-items-center gap-1 mw-100"
        : "btn btn-sm rounded-pill px-3 fw-semibold KullaniciRozetButon ProfilDropdownBtn dropdown-toggle position-relative d-inline-flex align-items-center gap-2";
    profilBtn.setAttribute("data-bs-toggle", "dropdown");
    profilBtn.setAttribute("data-bs-auto-close", "true");
    profilBtn.setAttribute("aria-expanded", "false");
    profilBtn.setAttribute("aria-label", "Profil menüsü");

    const ikon = document.createElement("i");
    ikon.className = "bi bi-person-circle";
    ikon.setAttribute("aria-hidden", "true");
    profilBtn.appendChild(ikon);

    // Mobilde uzun isimlerin kapatma butonunu itmesini önlemek için text-truncate kullanılır
    const adSpan = document.createElement("span");
    adSpan.className = mobilMi ? "ProfilKullaniciAd text-truncate" : "ProfilKullaniciAd";
    adSpan.textContent = aktifKullanici.adSoyad;
    profilBtn.appendChild(adSpan);

    // Kullanıcının rolüne göre Admin veya Yazar yetki rozetini ekler
    if (aktifKullanici.rol === "admin") {
        const adminEtiket = document.createElement("span");
        adminEtiket.className = mobilMi ? "badge text-bg-warning text-dark ms-1" : "badge text-bg-warning text-dark";
        adminEtiket.textContent = "Admin";
        profilBtn.appendChild(adminEtiket);
    } else if (aktifKullanici.yazarMi) {
        const yazarEtiket = document.createElement("span");
        yazarEtiket.className = mobilMi ? "badge YazarRozet ms-1" : "badge YazarRozet";
        yazarEtiket.textContent = "Yazar";
        profilBtn.appendChild(yazarEtiket);
    }

    // Profil butonunun sağ üst köşesinde okunmamış bildirim sayısını gösteren rozet (0 ise gizlenir)
    const bildirimRozet = document.createElement("span");
    bildirimRozet.className = "badge rounded-pill BildirimRozetSayac";
    if (okunmamisSayi <= 0) {
        bildirimRozet.classList.add("d-none");
    } else {
        bildirimRozet.textContent = rozetMetni;
        bildirimRozet.title = `${okunmamisSayi} okunmamış bildirim`;
    }
    bildirimRozet.setAttribute("data-bildirim-rozet", "");
    bildirimRozet.setAttribute("aria-label", "Okunmamış bildirim sayısı");
    profilBtn.appendChild(bildirimRozet);

    // Açılır menü listesi (masaüstünde sağa, mobilde sola hizalanır)
    const menu = document.createElement("ul");
    menu.className = mobilMi
        ? "dropdown-menu dropdown-menu-start ProfilDropdownMenu"
        : "dropdown-menu dropdown-menu-end ProfilDropdownMenu";

    // Dropdown üst bilgi alanı (tam ad, @kullaniciAdi ve e-posta özeti)
    const baslikLi = document.createElement("li");
    baslikLi.className = "ProfilDropdownBaslik px-3 py-2";
    const baslikAd = document.createElement("div");
    baslikAd.className = "fw-bold small text-truncate";
    baslikAd.textContent = aktifKullanici.adSoyad;
    const baslikAlt = document.createElement("div");
    baslikAlt.className = "small opacity-75 text-truncate";
    baslikAlt.textContent = `@${aktifKullanici.kullaniciAdi || "uye"} • ${aktifKullanici.eposta || ""}`;
    baslikLi.appendChild(baslikAd);
    baslikLi.appendChild(baslikAlt);
    menu.appendChild(baslikLi);

    const ustAyracLi = document.createElement("li");
    ustAyracLi.innerHTML = '<hr class="dropdown-divider SayfalarDropdownAyrac">';
    menu.appendChild(ustAyracLi);

    const mevcutYol = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : "";

    // 1. Profil sayfası bağlantısı
    const profilLi = document.createElement("li");
    const profilLink = document.createElement("a");
    profilLink.className = "dropdown-item ProfilDropdownItem";
    if (/(?:^|\/)profil\.html$/.test(mevcutYol)) {
        profilLink.classList.add("active");
        profilLink.setAttribute("aria-current", "page");
    }
    profilLink.href = "pages/profil.html";
    const profilIkon = document.createElement("i");
    profilIkon.className = "bi bi-person-gear";
    profilIkon.setAttribute("aria-hidden", "true");
    const profilMetin = document.createElement("span");
    profilMetin.textContent = "Profil";
    profilLink.appendChild(profilIkon);
    profilLink.appendChild(profilMetin);
    profilLink.addEventListener("click", mobilOffcanvasKapat);
    profilLi.appendChild(profilLink);
    menu.appendChild(profilLi);

    // 2. Bildirimler sayfası bağlantısı ve menü içi canlı sayaç rozeti
    const bildirimLi = document.createElement("li");
    const bildirimLink = document.createElement("a");
    bildirimLink.className = "dropdown-item ProfilDropdownItem d-flex align-items-center justify-content-between gap-3";
    if (/(?:^|\/)bildirimler\.html$/.test(mevcutYol)) {
        bildirimLink.classList.add("active");
        bildirimLink.setAttribute("aria-current", "page");
    }
    bildirimLink.href = "pages/bildirimler.html";

    const bildirimSol = document.createElement("span");
    bildirimSol.className = "d-inline-flex align-items-center gap-2";
    const bildirimIkon = document.createElement("i");
    bildirimIkon.className = "bi bi-bell";
    bildirimIkon.setAttribute("aria-hidden", "true");
    const bildirimMetin = document.createElement("span");
    bildirimMetin.textContent = "Bildirimler";
    bildirimSol.appendChild(bildirimIkon);
    bildirimSol.appendChild(bildirimMetin);

    const menuSayac = document.createElement("span");
    menuSayac.className = "badge rounded-pill BildirimMenuSayac";
    if (okunmamisSayi <= 0) {
        menuSayac.classList.add("d-none");
    } else {
        menuSayac.textContent = rozetMetni;
    }
    menuSayac.setAttribute("data-bildirim-menu-sayac", "");

    bildirimLink.appendChild(bildirimSol);
    bildirimLink.appendChild(menuSayac);
    bildirimLink.addEventListener("click", mobilOffcanvasKapat);
    bildirimLi.appendChild(bildirimLink);
    menu.appendChild(bildirimLi);

    // 3. Yazar veya Admin yetkisine sahip kullanıcılar için Yazar Paneli kısayolu
    if (aktifKullanici.yazarMi || aktifKullanici.rol === "admin") {
        const yazarLi = document.createElement("li");
        yazarLi.className = "YazarPanelDropdownOgesi";
        const yazarLink = document.createElement("a");
        yazarLink.className = "dropdown-item ProfilDropdownItem";
        if (/(?:^|\/)yazar-panel\.html$/.test(mevcutYol)) {
            yazarLink.classList.add("active");
            yazarLink.setAttribute("aria-current", "page");
        }
        yazarLink.href = "pages/yazar-panel.html";
        const yazarIkon = document.createElement("i");
        yazarIkon.className = "bi bi-pen";
        yazarIkon.setAttribute("aria-hidden", "true");
        const yazarMetin = document.createElement("span");
        yazarMetin.textContent = "Yazar Paneli";
        yazarLink.appendChild(yazarIkon);
        yazarLink.appendChild(yazarMetin);
        yazarLink.addEventListener("click", mobilOffcanvasKapat);
        yazarLi.appendChild(yazarLink);
        menu.appendChild(yazarLi);
    }

    // 4. Yalnızca Admin kullanıcılar için Admin Paneli kısayolu (eski modal yerine panel yönlendirmesi)
    if (aktifKullanici.rol === "admin") {
        const adminLi = document.createElement("li");
        const adminLink = document.createElement("a");
        adminLink.className = "dropdown-item ProfilDropdownItem ProfilDropdownAdminItem";
        if (/\/admin\//.test(mevcutYol)) {
            adminLink.classList.add("active");
            adminLink.setAttribute("aria-current", "page");
        }
        adminLink.href = "admin/index.html";
        const adminIkon = document.createElement("i");
        adminIkon.className = "bi bi-shield-lock";
        adminIkon.setAttribute("aria-hidden", "true");
        const adminMetin = document.createElement("span");
        adminMetin.textContent = "Admin Paneli";
        adminLink.appendChild(adminIkon);
        adminLink.appendChild(adminMetin);
        adminLink.addEventListener("click", mobilOffcanvasKapat);
        adminLi.appendChild(adminLink);
        menu.appendChild(adminLi);
    }

    const altAyracLi = document.createElement("li");
    altAyracLi.innerHTML = '<hr class="dropdown-divider SayfalarDropdownAyrac">';
    menu.appendChild(altAyracLi);

    // 5. Oturumu kapatan Çıkış butonu
    const cikisLi = document.createElement("li");
    const cikisBtn = document.createElement("button");
    cikisBtn.type = "button";
    cikisBtn.className = "dropdown-item ProfilDropdownItem ProfilDropdownCikisItem";
    const cikisIkon = document.createElement("i");
    cikisIkon.className = "bi bi-box-arrow-right";
    cikisIkon.setAttribute("aria-hidden", "true");
    const cikisMetin = document.createElement("span");
    cikisMetin.textContent = "Çıkış";
    cikisBtn.appendChild(cikisIkon);
    cikisBtn.appendChild(cikisMetin);
    cikisBtn.addEventListener("click", () => {
        mobilOffcanvasKapat();
        cikisIsleminiYap();
    });
    cikisLi.appendChild(cikisBtn);
    menu.appendChild(cikisLi);

    dropdownKapsayici.appendChild(profilBtn);
    dropdownKapsayici.appendChild(menu);
    elemanlar.push(dropdownKapsayici);

    return elemanlar;
}

// Profil butonunun sağ üst köşesindeki ve menü içindeki okunmamış bildirim rozetini anlık günceller
function bildirimRozetiniGuncelle() {
    const aktifKullanici = window.VeriYoneticisi
        ? window.VeriYoneticisi.aktifKullaniciyiGetir()
        : null;

    const okunmamisSayi = (aktifKullanici && window.VeriYoneticisi && typeof window.VeriYoneticisi.okunmamisBildirimSayisiGetir === "function")
        ? window.VeriYoneticisi.okunmamisBildirimSayisiGetir(aktifKullanici.id)
        : 0;

    const metin = okunmamisSayi > 99 ? "99+" : String(okunmamisSayi);

    // Sayfadaki tüm masaüstü ve mobil rozet öğelerini tek seferde günceller; 0 ise d-none ile gizler
    document.querySelectorAll("[data-bildirim-rozet], [data-bildirim-menu-sayac]").forEach((rozet) => {
        if (okunmamisSayi > 0) {
            rozet.textContent = metin;
            rozet.classList.remove("d-none");
            rozet.setAttribute("title", `${okunmamisSayi} okunmamış bildirim`);
        } else {
            rozet.textContent = "";
            rozet.classList.add("d-none");
            rozet.removeAttribute("title");
        }
    });
}

// Oturum açıkken Sayfalar dropdown, mobil offcanvas ve footer'daki Giriş Yap / Kayıt Ol linklerini gizler
function girisKayitLinkleriniGuncelle(girisYapiliMi) {
    document.querySelectorAll(".SayfalarDropdownMenu").forEach((menu) => {
        menu.querySelectorAll('a[href$="giris.html"], a[href$="kayit.html"]').forEach((a) => {
            const li = a.closest("li");
            if (li) li.classList.toggle("d-none", girisYapiliMi);
        });
        menu.querySelectorAll(".SayfalarDropdownAyrac").forEach((hr) => {
            const li = hr.closest("li");
            if (li) li.classList.toggle("d-none", girisYapiliMi);
        });
    });

    const mobilSayfalar = document.getElementById("mobil_sayfalar_dropdown");
    if (mobilSayfalar) {
        mobilSayfalar.querySelectorAll('a[href$="giris.html"], a[href$="kayit.html"]').forEach((a) => {
            const li = a.closest("li");
            if (li) li.classList.toggle("d-none", girisYapiliMi);
        });
    }

    const footer = document.querySelector(".SiteFooter");
    if (footer) {
        footer.querySelectorAll('a[href$="giris.html"], a[href$="kayit.html"]').forEach((a) => {
            const li = a.closest("li");
            if (li) li.classList.toggle("d-none", girisYapiliMi);
        });
    }
}

// Tüm sayfalarda üst çubukta ve mobil menüde oturum butonlarını (Giriş/Kayıt veya Profil Dropdown) günceller
function oturumArayuzunuGuncelle() {
    const masaustuAlan = document.getElementById("masaustu_oturum_alani");
    const mobilAlan = document.getElementById("mobil_oturum_alani");

    let aktifKullanici = window.VeriYoneticisi
        ? window.VeriYoneticisi.aktifKullaniciyiGetir()
        : null;

    // Kullanıcı veritabanında engellenmişse aktif oturumu sonlandır; yetki/isim değişmişse taze kaydı yansıt
    if (aktifKullanici && window.VeriYoneticisi) {
        const guncelKayit = typeof window.VeriYoneticisi.kullaniciGetir === "function"
            ? window.VeriYoneticisi.kullaniciGetir(aktifKullanici.id)
            : null;
        if ((guncelKayit && guncelKayit.engelliMi) || aktifKullanici.engelliMi) {
            window.VeriYoneticisi.cikisYap();
            aktifKullanici = null;
        } else if (guncelKayit) {
            aktifKullanici = guncelKayit;
        }
    }

    // Masaüstü üst çubuk oturum alanı
    if (masaustuAlan) {
        masaustuAlan.replaceChildren();
        if (aktifKullanici) {
            kullaniciOturumElemanlariniOlustur(aktifKullanici, false).forEach((el) => {
                masaustuAlan.appendChild(el);
            });
        } else {
            const girisLink = document.createElement("a");
            girisLink.href = "pages/giris.html";
            girisLink.className = "btn btn-sm rounded-pill px-3 fw-semibold GirisButonu";
            girisLink.textContent = "GİRİŞ YAP";

            const kayitLink = document.createElement("a");
            kayitLink.href = "pages/kayit.html";
            kayitLink.className = "btn btn-sm rounded-pill px-3 fw-semibold KayitButonu";
            kayitLink.textContent = "KAYIT OL";

            masaustuAlan.appendChild(girisLink);
            masaustuAlan.appendChild(kayitLink);
        }
    }

    // Mobil hamburger menü (offcanvas) oturum alanı — kapatma ikonuyla aynı satırda kompakt kalır
    if (mobilAlan) {
        mobilAlan.replaceChildren();
        const kapsayici = document.createElement("div");
        kapsayici.className = "d-flex flex-wrap align-items-center gap-2 mw-100 min-w-0";

        if (aktifKullanici) {
            kullaniciOturumElemanlariniOlustur(aktifKullanici, true).forEach((el) => {
                kapsayici.appendChild(el);
            });
        } else {
            const girisLink = document.createElement("a");
            girisLink.href = "pages/giris.html";
            girisLink.className = "btn btn-sm rounded-pill px-2 px-sm-3 fw-bold OffcanvasGirisButonu";
            girisLink.textContent = "GİRİŞ YAP";

            const kayitLink = document.createElement("a");
            kayitLink.href = "pages/kayit.html";
            kayitLink.className = "btn btn-sm rounded-pill px-2 px-sm-3 fw-bold KayitButonu";
            kayitLink.textContent = "KAYIT OL";

            kapsayici.appendChild(girisLink);
            kapsayici.appendChild(kayitLink);
        }
        mobilAlan.appendChild(kapsayici);
    }

    girisKayitLinkleriniGuncelle(Boolean(aktifKullanici));
    bildirimRozetiniGuncelle();
}

// Diğer sayfa denetleyicilerinin doğrudan erişebilmesi için global yardımcılar dışa aktarılır
window.bildirimRozetiniGuncelle = bildirimRozetiniGuncelle;
window.oturumArayuzunuGuncelle = oturumArayuzunuGuncelle;

// Aktif oturumu sonlandırır ve tüm sayfalardaki oturum dinleyicilerini uyarır
function cikisIsleminiYap() {
    if (window.VeriYoneticisi) {
        window.VeriYoneticisi.cikisYap();
    }
    oturumArayuzunuGuncelle();
    document.dispatchEvent(new CustomEvent("tbd:oturumDegisti", { detail: { kullanici: null } }));
}

// Mobil hamburger menüde aktif sayfa "Sayfalar" dropdown altındaysa alt menüyü açık ve aktif öğeyi işaretli tutar
function mobilAktifDropdownuHazirla() {
    const mobilSayfalar = document.getElementById("mobil_sayfalar_dropdown");
    if (!mobilSayfalar) return;

    const aktifAltLink = mobilSayfalar.querySelector(".MobilDropdownAltLink.active");
    if (aktifAltLink) {
        mobilSayfalar.classList.add("show");
        const tetikButon = document.querySelector('[data-bs-target="#mobil_sayfalar_dropdown"]');
        if (tetikButon) {
            tetikButon.setAttribute("aria-expanded", "true");
        }
    }
}

// Admin tarafından belirlenen öne çıkan kategorileri masaüstü navbar, mobil offcanvas ve footer'da dinamik günceller
function oneCikanKategorileriDoldur() {
    if (!window.VeriYoneticisi) return;

    const oneCikanlar = window.VeriYoneticisi.oneCikanKategorileriGetir();
    const urlParams = new URLSearchParams(window.location.search);
    const aktifKatParam = window.location.pathname.endsWith("kategoriler.html")
        ? (urlParams.get("kategori") || "")
        : "";

    // 1. Masaüstü Navbar
    const masaustuNavList = document.querySelector(".AnaNavbar .navbar-nav");
    if (masaustuNavList) {
        masaustuNavList.querySelectorAll(".MasaustuOneCikanKategori").forEach((el) => el.remove());

        let ayracLi = masaustuNavList.querySelector(".MenuAyraciItem");
        if (!ayracLi) {
            const ayracSpan = masaustuNavList.querySelector(".MenuAyraci");
            if (ayracSpan) ayracLi = ayracSpan.closest("li");
        }

        oneCikanlar.forEach((kat) => {
            const li = document.createElement("li");
            li.className = "nav-item MasaustuOneCikanKategori";

            const a = document.createElement("a");
            a.className = "nav-link fw-semibold";
            if (aktifKatParam && aktifKatParam === kat.id) {
                a.classList.add("active");
            }
            a.setAttribute("data-nav-kategori", kat.id);
            a.href = `pages/kategoriler.html?kategori=${encodeURIComponent(kat.id)}`;
            a.textContent = kat.ad;

            li.appendChild(a);
            if (ayracLi) {
                masaustuNavList.insertBefore(li, ayracLi);
            } else {
                masaustuNavList.appendChild(li);
            }
        });
    }

    // 2. Mobil Hamburger Menü (Offcanvas)
    const mobilBaslik = document.querySelector("[data-mobil-kategori-baslik]");
    if (mobilBaslik && mobilBaslik.parentElement) {
        const mobilListe = mobilBaslik.parentElement;
        mobilListe.querySelectorAll(".MobilOneCikanKategori").forEach((el) => el.remove());

        let eklemeNoktasi = mobilBaslik.nextSibling;
        oneCikanlar.forEach((kat) => {
            const li = document.createElement("li");
            li.className = "border-bottom OffcanvasKenarlik MobilOneCikanKategori";

            const a = document.createElement("a");
            a.href = `pages/kategoriler.html?kategori=${encodeURIComponent(kat.id)}`;
            a.className = "d-block px-4 py-3 text-decoration-none fw-bold OffcanvasLink";
            a.textContent = kat.ad;

            li.appendChild(a);
            mobilListe.insertBefore(li, eklemeNoktasi);
        });
    }

    // 3. Footer Öne Çıkan Kategoriler
    const footerKatListe = document.getElementById("footer_one_cikan_kategoriler");
    if (footerKatListe) {
        footerKatListe.replaceChildren();
        oneCikanlar.forEach((kat) => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = `pages/kategoriler.html?kategori=${encodeURIComponent(kat.id)}`;
            a.className = "FooterLink";
            a.textContent = kat.ad;
            li.appendChild(a);
            footerKatListe.appendChild(li);
        });
    }
}

// Akıllı header: aşağı kaydırırken gizlenir, yukarı kaydırırken yeniden üstte belirir
function akilliHeaderHazirla() {
    const header = document.querySelector(".SiteHeader");
    if (!header) return;

    let sonKaydirmaY = window.scrollY || 0;
    let islemBekliyor = false;
    const FARK_ESIGI = 8;

    function guncelle() {
        islemBekliyor = false;
        const mevcutY = Math.max(0, window.scrollY || 0);
        const headerYuksekligi = header.offsetHeight || 110;

        // Sayfanın en üstündeyken header her zaman görünür kalır
        if (mevcutY <= headerYuksekligi) {
            header.classList.remove("HeaderGizli");
            document.body.classList.remove("HeaderGizliAktif");
            sonKaydirmaY = mevcutY;
            return;
        }

        // Açık dropdown, odaklanmış arama inputu, açık modal veya açık mobil menü varsa gizleme
        const acikBilesenVar = Boolean(
            header.querySelector(".dropdown-menu.show") ||
            header.querySelector("input:focus") ||
            document.querySelector(".MobilOffcanvas.show") ||
            document.querySelector(".modal.show")
        );
        if (acikBilesenVar) {
            sonKaydirmaY = mevcutY;
            return;
        }

        if (mevcutY > sonKaydirmaY + FARK_ESIGI) {
            header.classList.add("HeaderGizli");
            document.body.classList.add("HeaderGizliAktif");
            sonKaydirmaY = mevcutY;
        } else if (mevcutY < sonKaydirmaY - FARK_ESIGI) {
            header.classList.remove("HeaderGizli");
            document.body.classList.remove("HeaderGizliAktif");
            sonKaydirmaY = mevcutY;
        }
    }

    window.addEventListener("scroll", function () {
        if (!islemBekliyor) {
            islemBekliyor = true;
            window.requestAnimationFrame(guncelle);
        }
    }, { passive: true });
}

// Ortak bileşenleri başlatıyoruz
document.addEventListener("DOMContentLoaded", function () {
    aramaKutusunuHazirla();
    aramaFormlariniHazirla();
    yukariCikButonunuHazirla();
    mobilAktifDropdownuHazirla();
    akilliHeaderHazirla();

    const tema_yoneticisi = new TemaYoneticisi();
    tema_yoneticisi.baslat();

    oturumArayuzunuGuncelle();

    // Aynı sekmede kategori, kullanıcı, bildirim veya oturum değiştiğinde arayüzü sayfa yenilenmeden tazeler
    window.addEventListener("tbd:kategorilerDegisti", oneCikanKategorileriDoldur);
    window.addEventListener("tbd:kullanicilarDegisti", oturumArayuzunuGuncelle);
    window.addEventListener("tbd:bildirimlerDegisti", bildirimRozetiniGuncelle);
    document.addEventListener("tbd:oturumDegisti", oturumArayuzunuGuncelle);

    // Farklı tarayıcı sekmelerinde localStorage değişirse bildirim rozeti, oturum ve kategorileri eşitler
    window.addEventListener("storage", function (olay) {
        if (!olay) return;
        if (olay.key === "tbd_bildirimler") {
            bildirimRozetiniGuncelle();
        } else if (olay.key === "tbd_aktif_kullanici" || olay.key === "tbd_kullanicilar") {
            oturumArayuzunuGuncelle();
        } else if (olay.key === "tbd_kategoriler") {
            oneCikanKategorileriDoldur();
        }
    });

    // Merkezi veri deposu hazırlandıktan sonra oturum/dropdown alanı ve öne çıkan kategoriler tekrar eşitlenir
    if (window.VeriYoneticisi) {
        window.VeriYoneticisi.hazirla().then(() => {
            oturumArayuzunuGuncelle();
            oneCikanKategorileriDoldur();
        });
    }
});
