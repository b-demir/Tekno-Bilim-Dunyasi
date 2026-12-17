// Yazar Menüsü & Oturum Arayüzü Tamamlayıcı Modülü:
// js/main.js ve css/style.css dosyalarına dokunmadan:
// 1) Yazar/Admin kullanıcıların Profil Dropdown menüsüne "Yazar Paneli" öğesini ekler,
// 2) Yetkili sayfalarda çıkış/yetki kaybında otomatik ana sayfaya yönlendirir,
// 3) Giriş yapılmışken Sayfalar dropdown'ı, offcanvas ve footer'daki "Giriş Yap" / "Kayıt Ol" linklerini gizler,
// 4) Mobil offcanvas kapatma butonunu, uzun kullanıcı adlarını ve dinamik navbar taşmasını yönetir.

(function (global) {
    "use strict";

    function guncelAktifKullaniciyiAl() {
        if (!global.VeriYoneticisi) return null;
        const aktif = global.VeriYoneticisi.aktifKullaniciyiGetir();
        if (!aktif || !aktif.id) return null;

        const kayit = global.VeriYoneticisi.kullanicilariGetir().find((k) => k.id === aktif.id);
        if (!kayit) return aktif;

        return {
            ...aktif,
            rol: kayit.rol,
            yazarMi: Boolean(kayit.yazarMi)
        };
    }

    function mobilOffcanvasKapat() {
        if (typeof global.bootstrap === "undefined") return;
        const offcanvasEl = document.getElementById("mobil_menu_offcanvas");
        const inst = offcanvasEl ? global.bootstrap.Offcanvas.getInstance(offcanvasEl) : null;
        if (inst) inst.hide();
    }

    // Açık / koyu temaya göre offcanvas kapatma (×) butonunu görünür tutar
    function kapatmaButonuTemasiniGuncelle() {
        const koyuMu = document.documentElement.getAttribute("data-bs-theme") === "dark";
        const kapatBtn = document.querySelector("#mobil_menu_offcanvas .offcanvas-header .btn-close");
        if (kapatBtn) {
            kapatBtn.classList.toggle("btn-close-white", koyuMu);
        }
    }

    // Giriş yapılmışsa Sayfalar dropdown, mobil offcanvas ve footer'daki Giriş Yap / Kayıt Ol linklerini gizler
    function girisKayitLinkleriniGuncelle(girisYapiliMi) {
        const sayfalarMenus = document.querySelectorAll(".SayfalarDropdownMenu");
        sayfalarMenus.forEach((menu) => {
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

    // Yazar/Admin için Profil Dropdown menüsünün içine "Yazar Paneli" öğesini ekler ve mobil buton taşmasını önler
    function profilDropdownGuncelle(yetkiliMi) {
        // Mobil profil butonunda uzun adların × butonunu taşırmasını engelle
        const mobilOturum = document.getElementById("mobil_oturum_alani");
        if (mobilOturum) {
            const mobilDropdown = mobilOturum.querySelector(".ProfilDropdownKapsayici");
            if (mobilDropdown) mobilDropdown.classList.add("mw-100");
            const mobilBtn = mobilOturum.querySelector(".ProfilDropdownBtn");
            if (mobilBtn) mobilBtn.classList.add("mw-100");
            const mobilAd = mobilOturum.querySelector(".ProfilKullaniciAd");
            if (mobilAd) mobilAd.classList.add("text-truncate");
        }

        if (!yetkiliMi) return;

        const mevcutYol = (global.location && global.location.pathname) ? global.location.pathname.toLowerCase() : "";
        const yazarSayfasiMi = /(?:^|\/)yazar-panel\.html$/.test(mevcutYol);

        document.querySelectorAll(".ProfilDropdownMenu").forEach((menu) => {
            const mevcutYazarLink = menu.querySelector('a[href$="yazar-panel.html"]');
            if (mevcutYazarLink) {
                mevcutYazarLink.classList.toggle("active", yazarSayfasiMi);
                if (yazarSayfasiMi) {
                    mevcutYazarLink.setAttribute("aria-current", "page");
                } else {
                    mevcutYazarLink.removeAttribute("aria-current");
                }
                return;
            }

            const li = document.createElement("li");
            li.className = "YazarPanelDropdownOgesi";

            const a = document.createElement("a");
            a.className = yazarSayfasiMi ? "dropdown-item ProfilDropdownItem active" : "dropdown-item ProfilDropdownItem";
            if (yazarSayfasiMi) a.setAttribute("aria-current", "page");
            a.href = "pages/yazar-panel.html";

            const ikon = document.createElement("i");
            ikon.className = "bi bi-pen";
            ikon.setAttribute("aria-hidden", "true");

            const metin = document.createElement("span");
            metin.textContent = "Yazar Paneli";

            a.appendChild(ikon);
            a.appendChild(metin);
            if (menu.closest("#mobil_oturum_alani")) {
                a.addEventListener("click", mobilOffcanvasKapat);
            }
            li.appendChild(a);

            const bildirimLink = menu.querySelector('a[href$="bildirimler.html"]');
            const bildirimLi = bildirimLink ? bildirimLink.closest("li") : null;
            if (bildirimLi && bildirimLi.nextSibling) {
                menu.insertBefore(li, bildirimLi.nextSibling);
            } else {
                const adminLink = menu.querySelector('a[href*="admin/index.html"]');
                const adminLi = adminLink ? adminLink.closest("li") : null;
                if (adminLi) {
                    menu.insertBefore(li, adminLi);
                } else {
                    const cikisBtn = menu.querySelector(".ProfilDropdownCikisItem");
                    const cikisLi = cikisBtn ? cikisBtn.closest("li") : null;
                    if (cikisLi && cikisLi.previousElementSibling) {
                        menu.insertBefore(li, cikisLi.previousElementSibling);
                    } else {
                        menu.appendChild(li);
                    }
                }
            }
        });
    }

    function yazarPanelYetkisiVarMi(kullanici) {
        if (!kullanici) return false;
        return Boolean(kullanici.yazarMi || kullanici.rol === "admin");
    }

    function korumaliSayfadanYonlendir(kullanici) {
        const yol = (global.location && global.location.pathname) ? global.location.pathname.toLowerCase() : "";
        const korumaliSayfaMi = /(?:^|\/)(profil|bildirimler|yazar-panel)\.html$/.test(yol);
        const yazarSayfasiMi = /(?:^|\/)yazar-panel\.html$/.test(yol);

        if (korumaliSayfaMi && !kullanici) {
            global.location.replace(new URL("index.html", document.baseURI).href);
            return true;
        }
        if (yazarSayfasiMi && !yazarPanelYetkisiVarMi(kullanici)) {
            global.location.replace(new URL("index.html", document.baseURI).href);
            return true;
        }
        return false;
    }

    let dinamikNavbarRaf = 0;
    let dinamikNavbarGozlemci = null;
    let dinamikNavbarResizeGozlemci = null;
    let dinamikNavbarOlaylariBagli = false;

    function dinamikNavbarStilEkle() {
        if (document.getElementById("tbd_dinamik_navbar_stil")) return;
        const style = document.createElement("style");
        style.id = "tbd_dinamik_navbar_stil";
        style.textContent = `
            .SiteHeader .AnaNavbar .container,
            .SiteHeader .AnaNavbar .navbar-nav {
                flex-wrap: nowrap;
            }
            .SiteHeader .AnaNavbar .MarkaLogo,
            .SiteHeader .AnaNavbar .nav-link {
                white-space: nowrap;
            }
            .SiteHeader.NavbarDinamikMobil > .d-none.d-lg-block {
                display: none !important;
            }
            .SiteHeader.NavbarDinamikMobil > .d-lg-none.MobilHeader {
                display: block !important;
            }
            .SiteHeader.NavbarOlcumModu > .d-none.d-lg-block {
                display: block !important;
                visibility: hidden !important;
                position: absolute !important;
                left: 0;
                right: 0;
                top: 0;
                pointer-events: none !important;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function navbarSigiyorMuKontrolEt() {
        dinamikNavbarStilEkle();

        const header = document.querySelector(".SiteHeader");
        if (!header) return;

        const masaustuBlok = Array.from(header.children).find(
            (el) => el.classList.contains("d-none") && el.classList.contains("d-lg-block")
        );
        const nav = masaustuBlok ? masaustuBlok.querySelector(".AnaNavbar") : null;
        const container = nav ? nav.querySelector(".container") : null;
        const brand = container ? container.querySelector(".MarkaLogo") : null;
        const navList = container ? container.querySelector(".navbar-nav") : null;

        if (!masaustuBlok || !nav || !container || !brand || !navList) return;

        if (global.innerWidth < 992) {
            header.classList.remove("NavbarDinamikMobil", "NavbarOlcumModu");
            return;
        }

        const oncekiDinamikMobil = header.classList.contains("NavbarDinamikMobil");
        if (oncekiDinamikMobil) {
            header.classList.add("NavbarOlcumModu");
        }

        // Senkron ölçüm öncesi düzen hesaplamasını zorla
        void masaustuBlok.offsetWidth;

        let tasmaVarMi = false;
        try {
            const cs = global.getComputedStyle(container);
            const padSol = parseFloat(cs.paddingLeft) || 0;
            const padSag = parseFloat(cs.paddingRight) || 0;
            const containerRect = container.getBoundingClientRect();
            const icGenislik = container.clientWidth - padSol - padSag;
            const brandRect = brand.getBoundingClientRect();
            const navRect = navList.getBoundingClientRect();
            const tampon = oncekiDinamikMobil ? 32 : 20;

            if (nav.scrollWidth > nav.clientWidth + 1 ||
                container.scrollWidth > container.clientWidth + 1 ||
                navList.scrollWidth > navList.clientWidth + 1) {
                tasmaVarMi = true;
            }

            if (!tasmaVarMi && brandRect.width + navList.scrollWidth + tampon > icGenislik) {
                tasmaVarMi = true;
            }

            if (!tasmaVarMi && (navRect.left < brandRect.right + 12 || Math.abs(navRect.top - brandRect.top) > 16)) {
                tasmaVarMi = true;
            }

            if (!tasmaVarMi) {
                const ogeler = Array.from(navList.children).filter(
                    (el) => el.classList.contains("nav-item") && global.getComputedStyle(el).display !== "none"
                );
                let ilkTop = null;
                for (const oge of ogeler) {
                    const r = oge.getBoundingClientRect();
                    if (r.width === 0 && r.height === 0) continue;
                    if (ilkTop === null) ilkTop = r.top;
                    if (Math.abs(r.top - ilkTop) > 6 || r.right > containerRect.right - padSag + 1) {
                        tasmaVarMi = true;
                        break;
                    }
                    const link = oge.querySelector(".nav-link");
                    if (link) {
                        const lr = link.getBoundingClientRect();
                        if (link.scrollWidth > link.clientWidth + 1 || lr.height > 48) {
                            tasmaVarMi = true;
                            break;
                        }
                    }
                }
            }

            if (!tasmaVarMi) {
                const ustContainer = masaustuBlok.querySelector(".UstCubuk .container");
                const aramaInput = document.getElementById("masaustu_arama_input");
                if (ustContainer && document.activeElement !== aramaInput && ustContainer.scrollWidth > ustContainer.clientWidth + 1) {
                    tasmaVarMi = true;
                }
            }
        } finally {
            header.classList.remove("NavbarOlcumModu");
        }

        header.classList.toggle("NavbarDinamikMobil", tasmaVarMi);
        if (oncekiDinamikMobil && !tasmaVarMi) {
            mobilOffcanvasKapat();
        }
    }

    function navbarKontrolPlanla() {
        if (dinamikNavbarRaf) {
            global.cancelAnimationFrame(dinamikNavbarRaf);
        }
        dinamikNavbarRaf = global.requestAnimationFrame(() => {
            dinamikNavbarRaf = 0;
            navbarSigiyorMuKontrolEt();
        });
    }

    function dinamikNavbarIzlemeyiBaslat() {
        dinamikNavbarStilEkle();

        const header = document.querySelector(".SiteHeader");
        const navList = header ? header.querySelector(".AnaNavbar .navbar-nav") : null;

        if (typeof MutationObserver !== "undefined" && navList && !dinamikNavbarGozlemci) {
            dinamikNavbarGozlemci = new MutationObserver(navbarKontrolPlanla);
            dinamikNavbarGozlemci.observe(navList, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true
            });
        }

        if (typeof ResizeObserver !== "undefined" && header && !dinamikNavbarResizeGozlemci) {
            dinamikNavbarResizeGozlemci = new ResizeObserver(navbarKontrolPlanla);
            dinamikNavbarResizeGozlemci.observe(header);
        }

        if (!dinamikNavbarOlaylariBagli) {
            dinamikNavbarOlaylariBagli = true;
            global.addEventListener("resize", navbarKontrolPlanla);
            ["tbd:kategorilerDegisti", "tbd:oturumDegisti", "tbd:kullanicilarDegisti", "tbd:bildirimlerDegisti"].forEach((olay) => {
                global.addEventListener(olay, navbarKontrolPlanla);
                document.addEventListener(olay, navbarKontrolPlanla);
            });
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(navbarKontrolPlanla).catch(() => {});
            }
        }

        navbarKontrolPlanla();
    }

    // Masaüstü navbar ve mobil offcanvas menüsünde yalnızca Profil Dropdown içinde Yazar Paneli bırakır;
    // dış navbar ve mobil Sayfalar listesindeki varsa eski Yazar Paneli öğelerini temizler.
    function yazarMenusunuGuncelle() {
        const kullanici = guncelAktifKullaniciyiAl();
        if (korumaliSayfadanYonlendir(kullanici)) return;

        const girisYapiliMi = Boolean(kullanici);
        const yetkiliMi = yazarPanelYetkisiVarMi(kullanici);

        girisKayitLinkleriniGuncelle(girisYapiliMi);
        profilDropdownGuncelle(yetkiliMi);
        kapatmaButonuTemasiniGuncelle();

        document.querySelectorAll(".AnaNavbar .YazarPanelNavOgesi, #mobil_menu_offcanvas .YazarPanelMobilOgesi")
            .forEach((el) => el.remove());

        navbarKontrolPlanla();
    }

    function oturumGozlemcileriniBaslat() {
        if (typeof MutationObserver === "undefined") return;

        let planlandi = false;
        const tetikle = () => {
            if (planlandi) return;
            planlandi = true;
            global.requestAnimationFrame(() => {
                planlandi = false;
                yazarMenusunuGuncelle();
            });
        };

        const oturumGozlemci = new MutationObserver(tetikle);
        ["masaustu_oturum_alani", "mobil_oturum_alani"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) oturumGozlemci.observe(el, { childList: true });
        });

        const temaGozlemci = new MutationObserver(kapatmaButonuTemasiniGuncelle);
        temaGozlemci.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-bs-theme"]
        });
    }

    document.addEventListener("DOMContentLoaded", async function () {
        oturumGozlemcileriniBaslat();
        kapatmaButonuTemasiniGuncelle();
        dinamikNavbarIzlemeyiBaslat();

        if (!global.VeriYoneticisi) return;
        await global.VeriYoneticisi.hazirla();
        yazarMenusunuGuncelle();
        navbarKontrolPlanla();

        document.addEventListener("tbd:oturumDegisti", yazarMenusunuGuncelle);
        global.addEventListener("tbd:kullanicilarDegisti", yazarMenusunuGuncelle);
        global.addEventListener("storage", (olay) => {
            if (!olay || !olay.key || olay.key === "tbd_aktif_kullanici" || olay.key === "tbd_kullanicilar") {
                yazarMenusunuGuncelle();
            }
        });
    });
})(window);
