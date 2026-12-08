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

// Arama metnini kullanıcı arama.html üzerindeyse canlı filtreye gönderir, diğer sayfalarda arama.html?q=... adresine yönlendirir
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
        ? `arama.html?q=${encodeURIComponent(temizSorgu)}`
        : "arama.html";
    window.location.href = hedef;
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

    yukari_butonu.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// Kullanıcı rozetini (Admin / Yazar rozetleri ve admin için Yazar Yönetimi butonu dahil) oluşturur
function kullaniciOturumElemanlariniOlustur(aktifKullanici, mobilMi) {
    const elemanlar = [];

    const rozet = document.createElement("span");
    rozet.className = mobilMi
        ? "btn btn-sm rounded-pill px-3 fw-bold KullaniciRozetButon d-inline-flex align-items-center gap-1"
        : "btn btn-sm rounded-pill px-3 fw-semibold KullaniciRozetButon d-inline-flex align-items-center gap-2";

    const ikon = document.createElement("i");
    ikon.className = "bi bi-person-circle";
    rozet.appendChild(ikon);

    const adSpan = document.createElement("span");
    adSpan.textContent = aktifKullanici.adSoyad;
    rozet.appendChild(adSpan);

    if (aktifKullanici.rol === "admin") {
        const adminEtiket = document.createElement("span");
        adminEtiket.className = mobilMi ? "badge text-bg-warning text-dark ms-1" : "badge text-bg-warning text-dark";
        adminEtiket.textContent = "Admin";
        rozet.appendChild(adminEtiket);
    } else if (aktifKullanici.yazarMi) {
        const yazarEtiket = document.createElement("span");
        yazarEtiket.className = mobilMi ? "badge YazarRozet ms-1" : "badge YazarRozet";
        yazarEtiket.textContent = "Yazar";
        rozet.appendChild(yazarEtiket);
    }

    elemanlar.push(rozet);

    if (aktifKullanici.rol === "admin") {
        const yonetimBtn = document.createElement("button");
        yonetimBtn.type = "button";
        yonetimBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold AdminYonetimBtn d-inline-flex align-items-center gap-1";
        yonetimBtn.title = "Kullanıcıları yazar olarak ata veya çıkar";

        const btnIkon = document.createElement("i");
        btnIkon.className = "bi bi-people-fill";
        const btnMetin = document.createElement("span");
        btnMetin.textContent = "Yazar Yönetimi";
        yonetimBtn.appendChild(btnIkon);
        yonetimBtn.appendChild(btnMetin);

        yonetimBtn.addEventListener("click", () => {
            if (mobilMi && typeof bootstrap !== "undefined") {
                const offcanvasEl = document.getElementById("mobil_menu_offcanvas");
                const inst = offcanvasEl ? bootstrap.Offcanvas.getInstance(offcanvasEl) : null;
                if (inst) inst.hide();
            }
            adminYazarYonetimModaliniAc();
        });
        elemanlar.push(yonetimBtn);
    }

    const cikisBtn = document.createElement("button");
    cikisBtn.type = "button";
    cikisBtn.className = mobilMi
        ? "btn btn-sm rounded-pill px-3 fw-bold CikisButonu"
        : "btn btn-sm rounded-pill px-3 fw-semibold CikisButonu";
    cikisBtn.textContent = "ÇIKIŞ";
    cikisBtn.addEventListener("click", cikisIsleminiYap);
    elemanlar.push(cikisBtn);

    return elemanlar;
}

// Tüm sayfalarda üst çubukta ve mobil menüde oturum butonlarını (Giriş/Kayıt veya Kullanıcı Adı/Çıkış) günceller
function oturumArayuzunuGuncelle() {
    const masaustuAlan = document.getElementById("masaustu_oturum_alani");
    const mobilAlan = document.getElementById("mobil_oturum_alani");

    const aktifKullanici = window.VeriYoneticisi
        ? window.VeriYoneticisi.aktifKullaniciyiGetir()
        : null;

    if (masaustuAlan) {
        masaustuAlan.replaceChildren();
        if (aktifKullanici) {
            kullaniciOturumElemanlariniOlustur(aktifKullanici, false).forEach((el) => {
                masaustuAlan.appendChild(el);
            });
        } else {
            const girisLink = document.createElement("a");
            girisLink.href = "giris.html";
            girisLink.className = "btn btn-sm rounded-pill px-3 fw-semibold GirisButonu";
            girisLink.textContent = "GİRİŞ YAP";

            const kayitLink = document.createElement("a");
            kayitLink.href = "kayit.html";
            kayitLink.className = "btn btn-sm rounded-pill px-3 fw-semibold KayitButonu";
            kayitLink.textContent = "KAYIT OL";

            masaustuAlan.appendChild(girisLink);
            masaustuAlan.appendChild(kayitLink);
        }
    }

    if (mobilAlan) {
        mobilAlan.replaceChildren();
        const kapsayici = document.createElement("div");
        kapsayici.className = "d-flex flex-wrap align-items-center gap-2";

        if (aktifKullanici) {
            kullaniciOturumElemanlariniOlustur(aktifKullanici, true).forEach((el) => {
                kapsayici.appendChild(el);
            });
        } else {
            const girisLink = document.createElement("a");
            girisLink.href = "giris.html";
            girisLink.className = "btn btn-sm rounded-pill px-3 fw-bold OffcanvasGirisButonu";
            girisLink.textContent = "GİRİŞ YAP";

            const kayitLink = document.createElement("a");
            kayitLink.href = "kayit.html";
            kayitLink.className = "btn btn-sm rounded-pill px-3 fw-bold KayitButonu";
            kayitLink.textContent = "KAYIT OL";

            kapsayici.appendChild(girisLink);
            kapsayici.appendChild(kayitLink);
        }
        mobilAlan.appendChild(kapsayici);
    }
}

// ==================== ADMİN YAZAR YÖNETİMİ MODALI ====================
let yazarYonetimFiltre = "tumu";

function adminYazarYonetimModaliniOlustur() {
    let modalEl = document.getElementById("admin_yazar_yonetim_modali");
    if (modalEl) return modalEl;

    modalEl = document.createElement("div");
    modalEl.className = "modal fade AdminYonetimModal";
    modalEl.id = "admin_yazar_yonetim_modali";
    modalEl.tabIndex = -1;
    modalEl.setAttribute("aria-labelledby", "admin_yazar_yonetim_baslik");
    modalEl.setAttribute("aria-hidden", "true");

    modalEl.innerHTML = `
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h2 class="modal-title h5 fw-bold d-flex align-items-center gap-2 mb-1" id="admin_yazar_yonetim_baslik">
                            <i class="bi bi-people-fill"></i>
                            <span>Kullanıcı ve Yazar Yönetimi</span>
                        </h2>
                        <p class="small opacity-75 mb-0">Kayıtlı kullanıcıları yazar olarak atayabilir veya yazarlıktan çıkarabilirsiniz.</p>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                </div>
                <div class="modal-body">
                    <div id="yazar_yonetim_uyari" class="alert d-none mb-3" role="alert"></div>

                    <div id="yazar_yonetim_ozet" class="d-flex flex-wrap gap-2 mb-3"></div>

                    <div class="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-stretch align-items-md-center mb-3">
                        <div class="input-group input-group-sm flex-grow-1">
                            <span class="input-group-text AdminAramaIkon"><i class="bi bi-search" aria-hidden="true"></i></span>
                            <input type="search" id="yazar_yonetim_arama" class="form-control AdminAramaInput"
                                placeholder="Ad soyad, kullanıcı adı veya e-posta ara..." aria-label="Kullanıcı ara">
                        </div>
                        <div class="btn-group btn-group-sm flex-shrink-0" role="group" aria-label="Kullanıcı filtresi">
                            <button type="button" class="btn AdminFiltreBtn Aktif" data-yazar-filtre="tumu">Tümü</button>
                            <button type="button" class="btn AdminFiltreBtn" data-yazar-filtre="yazarlar">Yazarlar</button>
                            <button type="button" class="btn AdminFiltreBtn" data-yazar-filtre="uyeler">Yazar Olmayanlar</button>
                        </div>
                    </div>

                    <div id="yazar_yonetim_listesi" class="d-flex flex-column gap-2"></div>
                </div>
            </div>
        </div>
    `;

    // Yatay kaydırma/stacking context sorununu önlemek için modal doğrudan body sonuna eklenir
    document.body.appendChild(modalEl);

    const aramaInput = modalEl.querySelector("#yazar_yonetim_arama");
    if (aramaInput) {
        aramaInput.addEventListener("input", adminYazarYonetimListesiniCiz);
    }

    modalEl.querySelectorAll("[data-yazar-filtre]").forEach((btn) => {
        btn.addEventListener("click", () => {
            yazarYonetimFiltre = btn.getAttribute("data-yazar-filtre") || "tumu";
            modalEl.querySelectorAll("[data-yazar-filtre]").forEach((b) => {
                b.classList.toggle("Aktif", b === btn);
            });
            adminYazarYonetimListesiniCiz();
        });
    });

    return modalEl;
}

function adminYazarYonetimUyarisiGoster(tur, mesaj) {
    const uyariEl = document.getElementById("yazar_yonetim_uyari");
    if (!uyariEl) return;
    uyariEl.className = `alert alert-${tur} py-2 px-3 small mb-3`;
    uyariEl.textContent = mesaj;
}

function adminYazarYonetimListesiniCiz() {
    const modalEl = document.getElementById("admin_yazar_yonetim_modali");
    if (!modalEl || !window.VeriYoneticisi) return;

    const ozetEl = modalEl.querySelector("#yazar_yonetim_ozet");
    const listeEl = modalEl.querySelector("#yazar_yonetim_listesi");
    const aramaInput = modalEl.querySelector("#yazar_yonetim_arama");
    if (!ozetEl || !listeEl) return;

    const kullanicilar = window.VeriYoneticisi.kullanicilariGetir();
    const tumHaberler = window.VeriYoneticisi.tumHaberleriGetir(false);

    const toplamSayi = kullanicilar.length;
    const yazarSayisi = kullanicilar.filter((k) => Boolean(k.yazarMi)).length;
    const uyeSayisi = toplamSayi - yazarSayisi;

    ozetEl.replaceChildren();
    [
        { etiket: "Toplam Kullanıcı", sayi: toplamSayi },
        { etiket: "Yazar", sayi: yazarSayisi },
        { etiket: "Yazar Değil", sayi: uyeSayisi }
    ].forEach((oz) => {
        const cip = document.createElement("span");
        cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
        cip.textContent = `${oz.etiket}: ${oz.sayi}`;
        ozetEl.appendChild(cip);
    });

    const sorgu = String(aramaInput ? aramaInput.value : "").trim().toLocaleLowerCase("tr-TR");
    const filtrelenmis = kullanicilar.filter((k) => {
        if (yazarYonetimFiltre === "yazarlar" && !k.yazarMi) return false;
        if (yazarYonetimFiltre === "uyeler" && k.yazarMi) return false;
        if (!sorgu) return true;
        const metin = [k.adSoyad, k.kullaniciAdi, k.eposta].join(" ").toLocaleLowerCase("tr-TR");
        return metin.includes(sorgu);
    });

    listeEl.replaceChildren();
    if (filtrelenmis.length === 0) {
        const bos = document.createElement("div");
        bos.className = "text-center py-4 small opacity-75";
        bos.textContent = "Filtreye uygun kullanıcı bulunamadı.";
        listeEl.appendChild(bos);
        return;
    }

    filtrelenmis.forEach((kullanici) => {
        const haberSayisi = tumHaberler.filter((h) =>
            (h.yazar && h.yazar.id === kullanici.id) ||
            (h.yazar && h.yazar.ad === kullanici.adSoyad)
        ).length;

        const satir = document.createElement("div");
        satir.className = "AdminKullaniciSatir d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 p-3 rounded-3";

        const sol = document.createElement("div");
        sol.className = "d-flex align-items-center gap-3";

        const avatar = document.createElement("span");
        avatar.className = "AdminAvatar d-inline-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0";
        avatar.textContent = kullanici.basHarf || "TB";

        const bilgi = document.createElement("div");
        const ustSatir = document.createElement("div");
        ustSatir.className = "d-flex flex-wrap align-items-center gap-2";

        const ad = document.createElement("span");
        ad.className = "fw-bold";
        ad.textContent = kullanici.adSoyad;
        ustSatir.appendChild(ad);

        if (kullanici.rol === "admin") {
            const adminBadge = document.createElement("span");
            adminBadge.className = "badge text-bg-warning text-dark";
            adminBadge.textContent = "Admin";
            ustSatir.appendChild(adminBadge);
        }

        const durumBadge = document.createElement("span");
        durumBadge.className = kullanici.yazarMi ? "badge YazarRozet" : "badge text-bg-secondary";
        durumBadge.textContent = kullanici.yazarMi ? "Yazar" : "Üye";
        ustSatir.appendChild(durumBadge);

        if (haberSayisi > 0) {
            const haberBadge = document.createElement("span");
            haberBadge.className = "badge AdminHaberSayiRozet";
            haberBadge.textContent = `${haberSayisi} haber`;
            ustSatir.appendChild(haberBadge);
        }

        const altSatir = document.createElement("div");
        altSatir.className = "small opacity-75";
        altSatir.textContent = `@${kullanici.kullaniciAdi} • ${kullanici.eposta}`;

        bilgi.appendChild(ustSatir);
        bilgi.appendChild(altSatir);
        sol.appendChild(avatar);
        sol.appendChild(bilgi);

        const sag = document.createElement("div");
        sag.className = "ms-sm-auto flex-shrink-0";

        const islemBtn = document.createElement("button");
        islemBtn.type = "button";
        if (kullanici.yazarMi) {
            islemBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold YazarCikarBtn d-inline-flex align-items-center gap-1";
            const btnIkon = document.createElement("i");
            btnIkon.className = "bi bi-person-dash";
            const btnYazi = document.createElement("span");
            btnYazi.textContent = "Yazarlıktan Çıkar";
            islemBtn.appendChild(btnIkon);
            islemBtn.appendChild(btnYazi);
            islemBtn.addEventListener("click", () => {
                const sonuc = window.VeriYoneticisi.yazarliktanCikar(kullanici.id);
                adminYazarYonetimUyarisiGoster(sonuc.basarili ? "info" : "danger", sonuc.mesaj);
                adminYazarYonetimListesiniCiz();
                oturumArayuzunuGuncelle();
            });
        } else {
            islemBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold YazarAtaBtn d-inline-flex align-items-center gap-1";
            const btnIkon = document.createElement("i");
            btnIkon.className = "bi bi-person-check";
            const btnYazi = document.createElement("span");
            btnYazi.textContent = "Yazar Ata";
            islemBtn.appendChild(btnIkon);
            islemBtn.appendChild(btnYazi);
            islemBtn.addEventListener("click", () => {
                const sonuc = window.VeriYoneticisi.yazarOlarakAta(kullanici.id);
                adminYazarYonetimUyarisiGoster(sonuc.basarili ? "success" : "danger", sonuc.mesaj);
                adminYazarYonetimListesiniCiz();
                oturumArayuzunuGuncelle();
            });
        }

        sag.appendChild(islemBtn);
        satir.appendChild(sol);
        satir.appendChild(sag);
        listeEl.appendChild(satir);
    });
}

async function adminYazarYonetimModaliniAc() {
    if (!window.VeriYoneticisi) return;
    await window.VeriYoneticisi.hazirla();
    if (!window.VeriYoneticisi.aktifKullaniciAdminMi()) return;

    const modalEl = adminYazarYonetimModaliniOlustur();
    const uyariEl = modalEl.querySelector("#yazar_yonetim_uyari");
    if (uyariEl) uyariEl.className = "alert d-none mb-3";

    adminYazarYonetimListesiniCiz();

    if (typeof bootstrap !== "undefined" && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
}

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
            a.href = `kategoriler.html?kategori=${encodeURIComponent(kat.id)}`;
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
            a.href = `kategoriler.html?kategori=${encodeURIComponent(kat.id)}`;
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
            a.href = `kategoriler.html?kategori=${encodeURIComponent(kat.id)}`;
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

    window.addEventListener("tbd:kategorilerDegisti", oneCikanKategorileriDoldur);
    window.addEventListener("tbd:kullanicilarDegisti", () => {
        oturumArayuzunuGuncelle();
        const modalEl = document.getElementById("admin_yazar_yonetim_modali");
        if (modalEl && modalEl.classList.contains("show")) {
            adminYazarYonetimListesiniCiz();
        }
    });

    if (window.VeriYoneticisi) {
        window.VeriYoneticisi.hazirla().then(() => {
            oturumArayuzunuGuncelle();
            oneCikanKategorileriDoldur();
        });
    }
});
