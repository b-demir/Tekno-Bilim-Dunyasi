// Yazar Menüsü & Oturum Arayüzü Tamamlayıcı Modülü:
// js/main.js ve css/style.css dosyalarına dokunmadan:
// 1) Yazar/Admin kullanıcıların Profil Dropdown menüsüne "Yazar Paneli" öğesini ekler,
// 2) Masaüstü navbar ve mobil offcanvas menüye "Yazar Paneli" bağlantısını ekler,
// 3) Giriş yapılmışken Sayfalar dropdown'ı, offcanvas ve footer'daki "Giriş Yap" / "Kayıt Ol" linklerini gizler,
// 4) Mobil offcanvas kapatma butonunu ve uzun kullanıcı adlarını taşmasız yönetir.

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

        document.querySelectorAll(".ProfilDropdownMenu").forEach((menu) => {
            if (menu.querySelector('a[href$="yazar-panel.html"]')) return;

            const li = document.createElement("li");
            li.className = "YazarPanelDropdownOgesi";

            const a = document.createElement("a");
            a.className = "dropdown-item ProfilDropdownItem";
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

    // Masaüstü navbar ve mobil offcanvas menüsüne "Yazar Paneli" bağlantısını ekler
    function yazarMenusunuGuncelle() {
        const kullanici = guncelAktifKullaniciyiAl();
        const girisYapiliMi = Boolean(kullanici);
        const yetkiliMi = Boolean(kullanici && (kullanici.yazarMi || kullanici.rol === "admin"));
        const aktifSayfaYazarPaneliMi = global.location.pathname.endsWith("yazar-panel.html");

        girisKayitLinkleriniGuncelle(girisYapiliMi);
        profilDropdownGuncelle(yetkiliMi);
        kapatmaButonuTemasiniGuncelle();

        // 1. Masaüstü Navbar
        const masaustuNav = document.querySelector(".AnaNavbar .navbar-nav");
        if (masaustuNav) {
            masaustuNav.querySelectorAll(".YazarPanelNavOgesi").forEach((el) => el.remove());

            if (yetkiliMi) {
                const li = document.createElement("li");
                li.className = "nav-item YazarPanelNavOgesi";

                const a = document.createElement("a");
                a.href = "pages/yazar-panel.html";
                a.className = `nav-link fw-semibold d-inline-flex align-items-center gap-1${aktifSayfaYazarPaneliMi ? " active" : ""}`;
                if (aktifSayfaYazarPaneliMi) a.setAttribute("aria-current", "page");

                const ikon = document.createElement("i");
                ikon.className = "bi bi-pen-fill";
                const metin = document.createElement("span");
                metin.textContent = "Yazar Paneli";

                a.appendChild(ikon);
                a.appendChild(metin);
                li.appendChild(a);

                const ayrac = masaustuNav.querySelector(".MenuAyraciItem");
                const dropdown = masaustuNav.querySelector(".dropdown");
                const referans = dropdown || ayrac;
                if (referans) {
                    masaustuNav.insertBefore(li, referans);
                } else {
                    masaustuNav.appendChild(li);
                }
            }
        }

        // 2. Mobil Offcanvas Menü (Sayfalar listesinin içine Ana Sayfa'nın hemen altına)
        const mobilSayfalarListe = document.querySelector("#mobil_sayfalar_dropdown ul");
        const mobilAnaListe = document.querySelector("#mobil_menu_offcanvas nav > ul");
        if (mobilAnaListe) {
            mobilAnaListe.querySelectorAll(".YazarPanelMobilOgesi").forEach((el) => el.remove());
        }

        if (yetkiliMi && mobilSayfalarListe) {
            const li = document.createElement("li");
            li.className = "border-top OffcanvasKenarlik YazarPanelMobilOgesi";

            const a = document.createElement("a");
            a.href = "pages/yazar-panel.html";
            a.className = `d-block ps-5 pe-4 py-2 text-decoration-none fw-semibold MobilDropdownAltLink${aktifSayfaYazarPaneliMi ? " active" : ""}`;
            if (aktifSayfaYazarPaneliMi) a.setAttribute("aria-current", "page");
            a.textContent = "Yazar Paneli";
            a.addEventListener("click", mobilOffcanvasKapat);

            li.appendChild(a);

            const anaSayfaLink = mobilSayfalarListe.querySelector('a[href="index.html"]');
            const anaSayfaLi = anaSayfaLink ? anaSayfaLink.closest("li") : null;
            if (anaSayfaLi && anaSayfaLi.nextSibling) {
                mobilSayfalarListe.insertBefore(li, anaSayfaLi.nextSibling);
            } else {
                mobilSayfalarListe.appendChild(li);
            }
        }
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

        if (!global.VeriYoneticisi) return;
        await global.VeriYoneticisi.hazirla();
        yazarMenusunuGuncelle();

        document.addEventListener("tbd:oturumDegisti", yazarMenusunuGuncelle);
        global.addEventListener("tbd:kullanicilarDegisti", yazarMenusunuGuncelle);
    });
})(window);
