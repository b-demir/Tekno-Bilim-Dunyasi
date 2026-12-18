// Ortak Yerleşim Modülü:
// Tüm genel sayfalardaki üst menüyü (masaüstü navbar + mobil offcanvas), footer'ı ve yukarı çık butonunu
// tek merkezden oluşturarak HTML sayfalarındaki kod tekrarını ortadan kaldırır.

(function (global) {
    "use strict";

    const SAYFA_LINKLERI = [
        { anahtar: "anasayfa", ad: "Ana Sayfa", href: "index.html", ikon: "bi-house-door", ayiracOncesi: false },
        { anahtar: "kategoriler", ad: "Kategoriler", href: "pages/kategoriler.html", ikon: "bi-tags", ayiracOncesi: false },
        { anahtar: "arama", ad: "Arama", href: "pages/arama.html", ikon: "bi-search", ayiracOncesi: false },
        { anahtar: "hakkimizda", ad: "Hakkımızda", href: "pages/hakkimizda.html", ikon: "bi-info-circle", ayiracOncesi: false },
        { anahtar: "iletisim", ad: "İletişim", href: "pages/iletisim.html", ikon: "bi-envelope", ayiracOncesi: false },
        { anahtar: "giris", ad: "Giriş Yap", href: "pages/giris.html", ikon: "bi-box-arrow-in-right", ayiracOncesi: true },
        { anahtar: "kayit", ad: "Kayıt Ol", href: "pages/kayit.html", ikon: "bi-person-plus", ayiracOncesi: false }
    ];

    const VARSAYILAN_KATEGORILER = [
        { slug: "yapay-zeka", ad: "Yapay Zeka", footerAd: "Yapay Zeka" },
        { slug: "uzay", ad: "Uzay", footerAd: "Uzay ve Astronomi" },
        { slug: "biyoteknoloji", ad: "Biyoteknoloji", footerAd: "Biyoteknoloji" },
        { slug: "donanim", ad: "Donanım", footerAd: "Donanım ve Yazılım" }
    ];

    // Tüm genel sayfalarda gövde data-aktif-sayfa niteliğine veya URL'ye göre aktif sayfayı belirler
    function aktifSayfaAnahtariniCoz() {
        const bodyAnahtar = document.body && document.body.dataset ? document.body.dataset.aktifSayfa : "";
        if (bodyAnahtar) return String(bodyAnahtar).trim().toLowerCase();

        const yol = (global.location && global.location.pathname) ? global.location.pathname.toLowerCase() : "";
        const dosya = yol.split("/").pop() || "index.html";
        if (dosya === "" || dosya === "index.html") return "anasayfa";
        return dosya.replace(/\.html$/, "");
    }

    // Tüm genel sayfalardaki masaüstü "Sayfalar" açılır menüsünün liste öğelerini oluşturur
    function masaustuSayfaOgeleriHtml(aktifAnahtar) {
        return SAYFA_LINKLERI.map((s) => {
            const aktifMi = s.anahtar === aktifAnahtar;
            const sinif = aktifMi ? "dropdown-item SayfalarDropdownItem active" : "dropdown-item SayfalarDropdownItem";
            const aria = aktifMi ? ' aria-current="page"' : "";
            const ayirac = s.ayiracOncesi ? '<li><hr class="dropdown-divider SayfalarDropdownAyrac"></li>' : "";
            return `${ayirac}<li><a class="${sinif}"${aria} href="${s.href}"><i class="bi ${s.ikon} me-2"></i>${s.ad}</a></li>`;
        }).join("");
    }

    // Mobil hamburger menüdeki (offcanvas) "Sayfalar" alt bağlantı listesini HTML olarak üretir
    function mobilSayfaOgeleriHtml(aktifAnahtar) {
        return SAYFA_LINKLERI.map((s) => {
            const aktifMi = s.anahtar === aktifAnahtar;
            const sinif = aktifMi
                ? "d-block ps-5 pe-4 py-2 text-decoration-none fw-semibold MobilDropdownAltLink active"
                : "d-block ps-5 pe-4 py-2 text-decoration-none fw-semibold MobilDropdownAltLink";
            const aria = aktifMi ? ' aria-current="page"' : "";
            return `<li class="border-top OffcanvasKenarlik"><a href="${s.href}" class="${sinif}"${aria}>${s.ad}</a></li>`;
        }).join("");
    }

    // Tüm genel sayfalarda üst çubuk, ana navbar ve mobil offcanvas çekmecesini oluşturur
    function headerVeOffcanvasHtml(aktifAnahtar) {
        const sayfaMenudeAktifMi = SAYFA_LINKLERI.some((s) => s.anahtar === aktifAnahtar);
        const dropdownTetikSinif = sayfaMenudeAktifMi ? "nav-link dropdown-toggle active fw-semibold" : "nav-link dropdown-toggle fw-semibold";

        const masaustuKatHtml = VARSAYILAN_KATEGORILER.map((k) =>
            `<li class="nav-item MasaustuOneCikanKategori"><a class="nav-link fw-semibold" href="pages/kategoriler.html?kategori=${k.slug}">${k.ad}</a></li>`
        ).join("");

        const mobilKatHtml = VARSAYILAN_KATEGORILER.map((k) =>
            `<li class="border-bottom OffcanvasKenarlik MobilOneCikanKategori"><a href="pages/kategoriler.html?kategori=${k.slug}" class="d-block px-4 py-3 text-decoration-none fw-bold OffcanvasLink">${k.ad}</a></li>`
        ).join("");

        return `
            <header class="sticky-top SiteHeader">
                <div class="d-none d-lg-block">
                    <div class="UstCubuk py-2">
                        <div class="container d-flex justify-content-end align-items-center gap-2">
                            <form id="masaustu_arama_formu" class="d-flex align-items-center" role="search">
                                <input type="search" id="masaustu_arama_input"
                                    class="form-control form-control-sm rounded-pill AramaKutusu"
                                    placeholder="Sitede ara..." aria-label="Sitede ara">
                                <button type="button" id="masaustu_arama_butonu"
                                    class="btn btn-sm rounded-circle YuvarlakIkonButon ms-1"
                                    aria-label="Arama kutusunu aç veya kapat">
                                    <i class="bi bi-search"></i>
                                </button>
                            </form>

                            <button type="button" class="btn btn-sm rounded-circle YuvarlakIkonButon TemaDegistirBtn"
                                aria-label="Temayı değiştir" title="Açık / Koyu Mod">
                                <i class="bi bi-moon-stars-fill TemaIkonu"></i>
                            </button>

                            <div id="masaustu_oturum_alani" class="d-flex align-items-center gap-2">
                                <a href="pages/giris.html" class="btn btn-sm rounded-pill px-3 fw-semibold GirisButonu">GİRİŞ YAP</a>
                                <a href="pages/kayit.html" class="btn btn-sm rounded-pill px-3 fw-semibold KayitButonu">KAYIT OL</a>
                            </div>
                        </div>
                    </div>

                    <nav class="navbar navbar-expand-lg py-3 AnaNavbar" aria-label="Ana Menü">
                        <div class="container">
                            <a class="navbar-brand fw-bold d-flex align-items-center gap-2 MarkaLogo" href="index.html">
                                <span>Tekno Bilim Dünyası</span>
                            </a>

                            <ul class="navbar-nav ms-auto align-items-center gap-2 gap-xl-3">
                                ${masaustuKatHtml}

                                <li class="nav-item MenuAyraciItem" aria-hidden="true">
                                    <span class="MenuAyraci">|</span>
                                </li>

                                <li class="nav-item dropdown">
                                    <a class="${dropdownTetikSinif}" href="#" id="sayfalar_dropdown_masaustu"
                                        role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                        Sayfalar
                                    </a>
                                    <ul class="dropdown-menu dropdown-menu-end SayfalarDropdownMenu" aria-labelledby="sayfalar_dropdown_masaustu">
                                        ${masaustuSayfaOgeleriHtml(aktifAnahtar)}
                                    </ul>
                                </li>
                            </ul>
                        </div>
                    </nav>
                </div>

                <div class="d-lg-none MobilHeader py-2">
                    <div class="container d-flex justify-content-between align-items-center">
                        <a class="navbar-brand fw-bold d-flex align-items-center gap-2 MarkaLogo mb-0" href="index.html">
                            <span class="fs-5">TBD</span>
                        </a>

                        <div class="d-flex align-items-center gap-2">
                            <button type="button" class="btn rounded-circle YuvarlakIkonButon"
                                data-bs-toggle="offcanvas" data-bs-target="#mobil_menu_offcanvas" aria-label="Arama yap">
                                <i class="bi bi-search"></i>
                            </button>

                            <button type="button" class="btn rounded-circle YuvarlakIkonButon TemaDegistirBtn" aria-label="Temayı değiştir">
                                <i class="bi bi-moon-stars-fill TemaIkonu"></i>
                            </button>

                            <button type="button" class="btn rounded-circle YuvarlakIkonButon"
                                data-bs-toggle="offcanvas" data-bs-target="#mobil_menu_offcanvas"
                                aria-controls="mobil_menu_offcanvas" aria-label="Menüyü aç">
                                <i class="bi bi-list fs-5"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div class="offcanvas offcanvas-end MobilOffcanvas" tabindex="-1" id="mobil_menu_offcanvas"
                aria-label="Mobil Menü">
                <div class="offcanvas-header d-flex justify-content-between align-items-center gap-2 px-3 py-3 border-bottom OffcanvasKenarlik">
                    <div id="mobil_oturum_alani" class="d-flex flex-wrap align-items-center gap-2 flex-grow-1 min-w-0">
                        <a href="pages/giris.html" class="btn btn-sm rounded-pill px-3 fw-bold OffcanvasGirisButonu">GİRİŞ YAP</a>
                        <a href="pages/kayit.html" class="btn btn-sm rounded-pill px-3 fw-bold KayitButonu">KAYIT OL</a>
                    </div>
                    <button type="button" class="btn-close flex-shrink-0" data-bs-dismiss="offcanvas" aria-label="Menüyü Kapat"></button>
                </div>

                <div class="offcanvas-body d-flex flex-column p-0">
                    <nav aria-label="Mobil Menü Linkleri">
                        <ul class="list-unstyled mb-0">
                            <li class="border-bottom OffcanvasKenarlik">
                                <button class="d-flex justify-content-between align-items-center px-4 py-3 fw-bold MobilDropdownButon"
                                    type="button" data-bs-toggle="collapse" data-bs-target="#mobil_sayfalar_dropdown"
                                    aria-expanded="true" aria-controls="mobil_sayfalar_dropdown">
                                    <span><i class="bi bi-grid me-2"></i>Sayfalar</span>
                                    <i class="bi bi-chevron-down MobilDropdownOk"></i>
                                </button>
                                <div class="collapse show MobilDropdownAltListe" id="mobil_sayfalar_dropdown">
                                    <ul class="list-unstyled mb-0">
                                        ${mobilSayfaOgeleriHtml(aktifAnahtar)}
                                    </ul>
                                </div>
                            </li>

                            <li class="px-4 pt-3 pb-1 small fw-bold opacity-75" data-mobil-kategori-baslik>KATEGORİLER</li>
                            ${mobilKatHtml}
                        </ul>
                    </nav>

                    <div class="mt-auto p-3 border-top OffcanvasKenarlik">
                        <form id="mobil_arama_formu" class="input-group" role="search">
                            <input type="search" id="mobil_arama_input" class="form-control border-0 py-2" placeholder="Ara ..." aria-label="Ara">
                            <button class="btn px-4 fw-bold OffcanvasAraButonu" type="submit">ARA</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }

    // Tüm genel sayfalarda ortak alt bilgi (footer) ve yukarı çık butonunu üretir
    function footerVeYukariButonHtml() {
        const footerSayfaHtml = SAYFA_LINKLERI.map((s) =>
            `<li><a href="${s.href}" class="FooterLink">${s.ad}</a></li>`
        ).join("");

        const footerKatHtml = VARSAYILAN_KATEGORILER.map((k) =>
            `<li><a href="pages/kategoriler.html?kategori=${k.slug}" class="FooterLink">${k.footerAd}</a></li>`
        ).join("");

        return `
            <footer class="SiteFooter pt-5 pb-4 mt-4">
                <div class="container">
                    <div class="row g-4 pb-4 border-bottom FooterKenarlik">
                        <div class="col-lg-5">
                            <a href="index.html" class="d-inline-flex align-items-center gap-2 text-decoration-none fw-bold fs-5 mb-3 MarkaLogo">
                                <span>Tekno Bilim Dünyası</span>
                            </a>
                            <p class="small mb-0">
                                Bilim, teknoloji, uzay ve mühendislik dünyasından en güncel gelişmeleri sade ve anlaşılır bir dille aktaran dijital yayın platformu.
                            </p>
                        </div>

                        <div class="col-6 col-lg-3">
                            <h3 class="h6 fw-bold mb-3">Sayfalar</h3>
                            <ul class="list-unstyled d-flex flex-column gap-2 small mb-0">
                                ${footerSayfaHtml}
                            </ul>
                        </div>

                        <div class="col-6 col-lg-4">
                            <h3 class="h6 fw-bold mb-3">Kategoriler</h3>
                            <ul id="footer_one_cikan_kategoriler" class="list-unstyled d-flex flex-column gap-2 small mb-0">
                                ${footerKatHtml}
                            </ul>
                        </div>
                    </div>

                    <div class="pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small">
                        <span>&copy; 2026 Tekno Bilim Dünyası. Tüm hakları saklıdır.</span>
                        <span>Kırklareli Üniversitesi Yazılım Mühendisliği</span>
                    </div>
                </div>
            </footer>

            <button type="button" id="yukari_cik_butonu" class="btn rounded-circle shadow YukariCikBtn"
                aria-label="Sayfanın en üstüne çık" title="Yukarı Çık">
                <i class="bi bi-arrow-up fs-5"></i>
            </button>
        `;
    }

    function yerTutucuyuDegistir(id, html) {
        const hedef = document.getElementById(id);
        if (!hedef) return;
        const sablon = document.createElement("template");
        sablon.innerHTML = html.trim();
        hedef.replaceWith(sablon.content);
    }

    function baslat() {
        const aktifAnahtar = aktifSayfaAnahtariniCoz();
        yerTutucuyuDegistir("site_header_alani", headerVeOffcanvasHtml(aktifAnahtar));
        yerTutucuyuDegistir("site_footer_alani", footerVeYukariButonHtml());
    }

    // defer sırasıyla main.js / yazar-menu.js DOMContentLoaded dinleyicilerinden önce çalıştır
    baslat();
    global.OrtakYerlesim = { baslat };
})(window);
