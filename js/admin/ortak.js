// Admin paneli ortak altyapısı:
// Özel Admin Navbar'ı, tema yönetimi, yetki kontrolü, toast bildirimleri ve
// 1. Kişi eklentileri hazır olana kadar localStorage üzerinden uyumlu veri yardımcıları sağlar.

(function (global) {
    "use strict";

    const TEMA_ANAHTARI = "tekno_bilim_tema";
    const BILDIRIM_DEPO_ANAHTARI = "tbd_bildirimler";
    const ETIKET_DEPO_ANAHTARI = "tbd_etiketler";

    const ADMIN_SAYFALARI = [
        { anahtar: "anasayfa", ad: "Ana Sayfa", baslik: "Admin Ana Sayfa", href: "admin/index.html", ikon: "bi-speedometer2", sayacId: null },
        { anahtar: "kullanicilar", ad: "Kullanıcılar", baslik: "Kullanıcıları Düzenleme", href: "admin/kullanicilar.html", ikon: "bi-people-fill", sayacId: "nav_sayac_kullanicilar" },
        { anahtar: "onay-haberler", ad: "Onay Bekleyenler", baslik: "Onay Bekleyen Haberler", href: "admin/onay-haberler.html", ikon: "bi-hourglass-split", sayacId: "nav_sayac_onay" },
        { anahtar: "kategoriler", ad: "Kategoriler", baslik: "Kategorileri Düzenleme", href: "admin/kategoriler.html", ikon: "bi-tags-fill", sayacId: "nav_sayac_kategoriler" },
        { anahtar: "etiketler", ad: "Etiketler", baslik: "Etiketleri Düzenleme", href: "admin/etiketler.html", ikon: "bi-hash", sayacId: "nav_sayac_etiketler" }
    ];

    function htmlKacir(metin) {
        return String(metin === null || metin === undefined ? "" : metin)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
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

    function temayiBaslat() {
        const kayitli = localStorage.getItem(TEMA_ANAHTARI);
        const aktifTema = kayitli === "dark" ? "dark" : "light";
        document.documentElement.setAttribute("data-bs-theme", aktifTema);
        temaIkonunuGuncelle(aktifTema);
    }

    function temaIkonunuGuncelle(tema) {
        document.querySelectorAll(".AdminTemaIkon").forEach((ikon) => {
            ikon.className = tema === "dark"
                ? "bi bi-sun-fill AdminTemaIkon"
                : "bi bi-moon-stars-fill AdminTemaIkon";
        });
    }

    function temaDegistir() {
        const mevcut = document.documentElement.getAttribute("data-bs-theme");
        const yeni = mevcut === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-bs-theme", yeni);
        localStorage.setItem(TEMA_ANAHTARI, yeni);
        temaIkonunuGuncelle(yeni);
    }

    function toastGoster(tur, mesaj) {
        let kapsayici = document.getElementById("admin_toast_kapsayici");
        if (!kapsayici) {
            kapsayici = document.createElement("div");
            kapsayici.id = "admin_toast_kapsayici";
            kapsayici.className = "AdminToastKapsayici";
            kapsayici.setAttribute("aria-live", "polite");
            document.body.appendChild(kapsayici);
        }

        const kutu = document.createElement("div");
        const sinifTur = tur === "success" ? "Basari" : (tur === "danger" ? "Hata" : (tur === "warning" ? "Uyari" : ""));
        kutu.className = `AdminToastKutu d-flex align-items-center justify-content-between gap-3 ${sinifTur}`;

        const metinSpan = document.createElement("span");
        metinSpan.textContent = mesaj;

        const kapatBtn = document.createElement("button");
        kapatBtn.type = "button";
        kapatBtn.className = "btn-close btn-sm";
        kapatBtn.setAttribute("aria-label", "Kapat");
        kapatBtn.addEventListener("click", () => kutu.remove());

        kutu.appendChild(metinSpan);
        kutu.appendChild(kapatBtn);
        kapsayici.appendChild(kutu);

        setTimeout(() => {
            if (kutu.parentNode) kutu.remove();
        }, 4200);
    }

    function okunmamisBildirimSayisiGetir() {
        if (!global.VeriYoneticisi) return 0;
        const aktif = global.VeriYoneticisi.aktifKullaniciyiGetir();
        if (!aktif) return 0;

        if (typeof global.VeriYoneticisi.okunmamisBildirimSayisiGetir === "function") {
            return Number(global.VeriYoneticisi.okunmamisBildirimSayisiGetir(aktif.id) || 0);
        }
        if (typeof global.VeriYoneticisi.okunmamisBildirimSayisi === "function") {
            return Number(global.VeriYoneticisi.okunmamisBildirimSayisi(aktif.id) || 0);
        }
        if (typeof global.VeriYoneticisi.bildirimleriGetir === "function") {
            const liste = global.VeriYoneticisi.bildirimleriGetir(aktif.id) || [];
            return liste.filter((b) => !b.okundu && !b.okunduMu).length;
        }
        try {
            const ham = localStorage.getItem(BILDIRIM_DEPO_ANAHTARI);
            const liste = ham ? JSON.parse(ham) : [];
            if (!Array.isArray(liste)) return 0;
            return liste.filter((b) => (!b.kullaniciId || b.kullaniciId === aktif.id) && !b.okundu).length;
        } catch (hata) {
            return 0;
        }
    }

    function navbarCiz(aktifSayfa) {
        const header = document.getElementById("admin_navbar_alani");
        if (!header) return;

        const aktifKullanici = global.VeriYoneticisi ? global.VeriYoneticisi.aktifKullaniciyiGetir() : null;
        const adminAdi = aktifKullanici ? aktifKullanici.adSoyad : "Yönetici";
        const aktifTema = document.documentElement.getAttribute("data-bs-theme") || "light";

        header.className = "AdminNavbarWrap";
        header.innerHTML = `
            <!-- Masaüstü Admin Header (xl ve üzeri: >= 1200px) -->
            <div class="d-none d-xl-block">
                <div class="AdminUstSerit py-2">
                    <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div class="d-flex align-items-center gap-2 small">
                            <i class="bi bi-shield-lock-fill text-warning"></i>
                            <span class="fw-bold text-uppercase AdminUstEtiket">Yönetim Paneli</span>
                            <span class="opacity-50">|</span>
                            <span class="opacity-75">
                                <i class="bi bi-person-badge me-1"></i>${htmlKacir(adminAdi)}
                            </span>
                        </div>

                        <div class="d-flex flex-wrap align-items-center gap-2">
                            <a href="index.html" class="btn btn-sm rounded-pill px-3 fw-semibold AdminUstLinkBtn">
                                <i class="bi bi-house-door me-1"></i>Siteye Dön
                            </a>

                            <a href="pages/yazar-panel.html" class="btn btn-sm rounded-pill px-3 fw-semibold AdminUstLinkBtn">
                                <i class="bi bi-pen me-1"></i>Yazar Paneli
                            </a>

                            <a href="pages/profil.html" class="btn btn-sm rounded-pill px-3 fw-semibold AdminUstLinkBtn">
                                <i class="bi bi-person-circle me-1"></i>Profilim
                            </a>

                            <a href="pages/bildirimler.html" class="btn btn-sm rounded-pill px-3 fw-semibold AdminUstLinkBtn position-relative">
                                <i class="bi bi-bell me-1"></i>Bildirimler
                                <span id="nav_sayac_bildirim" class="badge rounded-pill AdminBildirimSayac d-none">0</span>
                            </a>

                            <button type="button" class="btn btn-sm rounded-circle AdminTemaBtn"
                                aria-label="Temayı değiştir" title="Açık / Koyu Mod">
                                <i class="bi ${aktifTema === "dark" ? "bi-sun-fill" : "bi-moon-stars-fill"} AdminTemaIkon"></i>
                            </button>

                            <button type="button" class="btn btn-sm rounded-pill px-3 fw-semibold AdminCikisBtn">
                                <i class="bi bi-box-arrow-right me-1"></i>Çıkış
                            </button>
                        </div>
                    </div>
                </div>

                <nav class="navbar py-2 AdminAnaNavbar" aria-label="Admin Paneli Menüsü">
                    <div class="container d-flex justify-content-between align-items-center gap-3">
                        <a class="navbar-brand fw-bold d-flex align-items-center gap-2 AdminMarka mb-0" href="admin/index.html">
                            <span>Tekno Bilim Dünyası</span>
                            <span class="badge rounded-pill text-uppercase px-2 py-1 AdminMarkaRozet">Admin</span>
                        </a>

                        <ul class="navbar-nav flex-row align-items-center gap-1 ms-auto">
                            ${ADMIN_SAYFALARI.map((s) => `
                                <li class="nav-item">
                                    <a class="nav-link AdminNavLink ${s.anahtar === aktifSayfa ? "Aktif" : ""}"
                                        href="${s.href}" title="${s.baslik}"
                                        ${s.anahtar === aktifSayfa ? 'aria-current="page"' : ""}>
                                        <span class="d-inline-flex align-items-center gap-1">
                                            <i class="bi ${s.ikon}"></i>
                                            <span>${s.ad}</span>
                                        </span>
                                        ${s.sayacId ? `<span id="${s.sayacId}" class="AdminNavSayac">0</span>` : ""}
                                    </a>
                                </li>
                            `).join("")}
                        </ul>
                    </div>
                </nav>
            </div>

            <!-- Mobil & Tablet Admin Üst Çubuğu (< 1200px) -->
            <div class="d-xl-none AdminMobilBar py-2">
                <div class="container d-flex justify-content-between align-items-center gap-2">
                    <a class="navbar-brand fw-bold d-flex align-items-center gap-2 AdminMarka mb-0" href="admin/index.html">
                        <span class="d-sm-none">TBD</span>
                        <span class="d-none d-sm-inline">Tekno Bilim Dünyası</span>
                        <span class="badge rounded-pill text-uppercase px-2 py-1 AdminMarkaRozet">Admin</span>
                    </a>

                    <div class="d-flex align-items-center gap-2 flex-shrink-0">
                        <button type="button" class="btn btn-sm rounded-circle AdminTemaBtn AdminMobilTemaBtn"
                            aria-label="Temayı değiştir" title="Açık / Koyu Mod">
                            <i class="bi ${aktifTema === "dark" ? "bi-sun-fill" : "bi-moon-stars-fill"} AdminTemaIkon"></i>
                        </button>

                        <button type="button" class="btn btn-sm AdminTogglerBtn"
                            data-bs-toggle="offcanvas" data-bs-target="#admin_mobil_offcanvas"
                            aria-controls="admin_mobil_offcanvas" aria-label="Admin menüsünü aç">
                            <i class="bi bi-list fs-5"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Mobil offcanvas'ı body sonuna yerleştir (sticky/z-index çakışmasını önler)
        const eskiOffcanvas = document.getElementById("admin_mobil_offcanvas");
        if (eskiOffcanvas) eskiOffcanvas.remove();

        const offcanvasEl = document.createElement("div");
        offcanvasEl.className = "offcanvas offcanvas-end AdminOffcanvas";
        offcanvasEl.tabIndex = -1;
        offcanvasEl.id = "admin_mobil_offcanvas";
        offcanvasEl.setAttribute("aria-labelledby", "admin_mobil_baslik");
        offcanvasEl.innerHTML = `
            <div class="offcanvas-header border-bottom" style="border-color: var(--kenarlik) !important;">
                <div>
                    <div id="admin_mobil_baslik" class="fw-bold d-flex align-items-center gap-2">
                        <i class="bi bi-shield-lock-fill text-warning"></i>
                        <span>Yönetim Paneli</span>
                    </div>
                    <div class="small opacity-75">${htmlKacir(adminAdi)}</div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Kapat"></button>
            </div>

            <div class="offcanvas-body d-flex flex-column gap-3 p-3">
                <div>
                    <div class="small fw-bold text-uppercase opacity-75 mb-2 px-2">Admin Sayfaları</div>
                    <nav aria-label="Admin Mobil Menü">
                        <ul class="list-unstyled d-flex flex-column gap-1 mb-0">
                            ${ADMIN_SAYFALARI.map((s) => `
                                <li>
                                    <a href="${s.href}" class="AdminOffcanvasLink ${s.anahtar === aktifSayfa ? "Aktif" : ""}"
                                        ${s.anahtar === aktifSayfa ? 'aria-current="page"' : ""}>
                                        <span class="d-inline-flex align-items-center gap-2">
                                            <i class="bi ${s.ikon}"></i>
                                            <span>${s.baslik}</span>
                                        </span>
                                        ${s.sayacId ? `<span id="${s.sayacId}_mobil" class="AdminNavSayac">0</span>` : ""}
                                    </a>
                                </li>
                            `).join("")}
                        </ul>
                    </nav>
                </div>

                <hr class="my-1" style="border-color: var(--kenarlik); opacity: 1;">

                <div>
                    <div class="small fw-bold text-uppercase opacity-75 mb-2 px-2">Hızlı Bağlantılar</div>
                    <ul class="list-unstyled d-flex flex-column gap-1 mb-0">
                        <li>
                            <a href="index.html" class="AdminOffcanvasLink">
                                <span class="d-inline-flex align-items-center gap-2"><i class="bi bi-house-door"></i><span>Siteye Dön</span></span>
                            </a>
                        </li>
                        <li>
                            <a href="pages/yazar-panel.html" class="AdminOffcanvasLink">
                                <span class="d-inline-flex align-items-center gap-2"><i class="bi bi-pen"></i><span>Yazar Paneli</span></span>
                            </a>
                        </li>
                        <li>
                            <a href="pages/profil.html" class="AdminOffcanvasLink">
                                <span class="d-inline-flex align-items-center gap-2"><i class="bi bi-person-circle"></i><span>Profilim</span></span>
                            </a>
                        </li>
                        <li>
                            <a href="pages/bildirimler.html" class="AdminOffcanvasLink">
                                <span class="d-inline-flex align-items-center gap-2"><i class="bi bi-bell"></i><span>Bildirimler</span></span>
                                <span id="nav_sayac_bildirim_mobil" class="badge rounded-pill AdminBildirimSayac d-none">0</span>
                            </a>
                        </li>
                    </ul>
                </div>

                <div class="mt-auto pt-2 border-top" style="border-color: var(--kenarlik) !important;">
                    <button type="button" class="btn w-100 rounded-pill fw-semibold AdminCikisBtn py-2">
                        <i class="bi bi-box-arrow-right me-1"></i>Çıkış Yap
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(offcanvasEl);

        document.querySelectorAll(".AdminTemaBtn").forEach((btn) => {
            btn.addEventListener("click", temaDegistir);
        });

        document.querySelectorAll(".AdminCikisBtn").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (global.VeriYoneticisi) {
                    global.VeriYoneticisi.cikisYap();
                }
                global.location.href = new URL("pages/giris.html", document.baseURI).href;
            });
        });

        navbarSayaclariniGuncelle();
    }

    function navbarSayaclariniGuncelle() {
        if (!global.VeriYoneticisi) return;

        const kulSayi = String(global.VeriYoneticisi.kullanicilariGetir().length);
        const bekleyenSayi = onayBekleyenHaberleriGetir().length;
        const katSayi = String(global.VeriYoneticisi.kategorileriGetir().length);
        const etkSayi = String(etiketleriGetir().length);
        const okunmamisSayi = okunmamisBildirimSayisiGetir();

        ["nav_sayac_kullanicilar", "nav_sayac_kullanicilar_mobil"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.textContent = kulSayi;
        });

        ["nav_sayac_onay", "nav_sayac_onay_mobil"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = String(bekleyenSayi);
                el.classList.toggle("BekleyenVar", bekleyenSayi > 0);
            }
        });

        ["nav_sayac_kategoriler", "nav_sayac_kategoriler_mobil"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.textContent = katSayi;
        });

        ["nav_sayac_etiketler", "nav_sayac_etiketler_mobil"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.textContent = etkSayi;
        });

        ["nav_sayac_bildirim", "nav_sayac_bildirim_mobil"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = String(okunmamisSayi);
                el.classList.toggle("d-none", okunmamisSayi <= 0);
            }
        });
    }

    function yetkiKontrolEt() {
        if (!global.VeriYoneticisi) return false;
        const adminMi = global.VeriYoneticisi.aktifKullaniciAdminMi();
        if (adminMi) return true;

        const main = document.querySelector("main");
        if (main) {
            main.innerHTML = `
                <div class="container py-5">
                    <div class="AdminPanelKart p-4 p-md-5 text-center mx-auto" style="max-width: 560px;">
                        <div class="AdminKpiIkon mx-auto mb-3" style="width: 68px; height: 68px;">
                            <i class="bi bi-shield-exclamation fs-2"></i>
                        </div>
                        <h1 class="h4 fw-bold mb-2">Yetkisiz Erişim</h1>
                        <p class="small opacity-75 mb-4">
                            Bu yönetim sayfasını görüntüleyebilmek için <strong>Admin</strong> yetkisine sahip bir hesapla giriş yapmalısınız.
                        </p>
                        <div class="d-flex justify-content-center gap-2 flex-wrap">
                            <a href="pages/giris.html" class="btn rounded-pill px-4 fw-semibold AdminBtnBirincil">
                                <i class="bi bi-box-arrow-in-right me-1"></i>Admin Girişi Yap
                            </a>
                            <a href="index.html" class="btn rounded-pill px-4 fw-semibold AdminBtnIkincil">
                                Ana Sayfaya Dön
                            </a>
                        </div>
                    </div>
                </div>
            `;
        }
        return false;
    }

    // ==================== KULLANICI ENGEL İŞLEMLERİ ====================

    function kullaniciEngelDurumuDegistir(id, engelliMi) {
        if (!global.VeriYoneticisi) {
            return { basarili: false, mesaj: "Veri yöneticisi hazır değil." };
        }
        if (typeof global.VeriYoneticisi.kullaniciEngelDurumuDegistir === "function") {
            return global.VeriYoneticisi.kullaniciEngelDurumuDegistir(id, engelliMi);
        }
        if (typeof global.VeriYoneticisi.kullaniciEngelle === "function") {
            const engellenecek = Boolean(engelliMi);
            if (global.VeriYoneticisi.kullaniciEngelle.length >= 2) {
                return global.VeriYoneticisi.kullaniciEngelle(id, engellenecek);
            }
            if (engellenecek) {
                return global.VeriYoneticisi.kullaniciEngelle(id);
            }
            if (typeof global.VeriYoneticisi.kullaniciEngelKaldir === "function") {
                return global.VeriYoneticisi.kullaniciEngelKaldir(id);
            }
            if (typeof global.VeriYoneticisi.kullaniciEngeliniKaldir === "function") {
                return global.VeriYoneticisi.kullaniciEngeliniKaldir(id);
            }
        }
        if (!global.VeriYoneticisi.aktifKullaniciAdminMi()) {
            return { basarili: false, mesaj: "Bu işlem yalnızca admin yetkisiyle yapılabilir." };
        }

        const aktif = global.VeriYoneticisi.aktifKullaniciyiGetir();
        if (aktif && aktif.id === id && Boolean(engelliMi)) {
            return { basarili: false, mesaj: "Kendi admin hesabınızı engelleyemezsiniz." };
        }

        const liste = global.VeriYoneticisi.kullanicilariGetir();
        const indeks = liste.findIndex((k) => k.id === id);
        if (indeks === -1) {
            return { basarili: false, mesaj: "Kullanıcı bulunamadı." };
        }

        liste[indeks].engelliMi = Boolean(engelliMi);
        try {
            localStorage.setItem("tbd_kullanicilar", JSON.stringify(liste));
            global.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id, engelliMi: Boolean(engelliMi) }
            }));
            return {
                basarili: true,
                veri: liste[indeks],
                mesaj: liste[indeks].engelliMi
                    ? `${liste[indeks].adSoyad} engellendi.`
                    : `${liste[indeks].adSoyad} üzerindeki engel kaldırıldı.`
            };
        } catch (hata) {
            return { basarili: false, mesaj: "Depolama hatası nedeniyle kullanıcı engellenemedi." };
        }
    }

    // ==================== BİLDİRİM YARDIMCILARI ====================

    function bildirimEkle(veri) {
        if (global.VeriYoneticisi && typeof global.VeriYoneticisi.bildirimEkle === "function") {
            return global.VeriYoneticisi.bildirimEkle(veri);
        }

        let liste = [];
        try {
            const ham = localStorage.getItem(BILDIRIM_DEPO_ANAHTARI);
            liste = ham ? JSON.parse(ham) : [];
            if (!Array.isArray(liste)) liste = [];
        } catch (hata) {
            liste = [];
        }

        // Aynı kullanıcıya son 2 saniyede aynı tür/haber için mükerrer bildirim oluşmasını önle
        const simdi = Date.now();
        const mukerrer = liste.some((b) =>
            b.kullaniciId === veri.kullaniciId &&
            b.tur === veri.tur &&
            (b.haberId || null) === (veri.haberId || null) &&
            Number(b._olusturmaMs || 0) > simdi - 2000
        );
        if (mukerrer) return null;

        const kayit = {
            id: "bildirim-" + simdi + "-" + Math.random().toString(36).slice(2, 6),
            kullaniciId: veri.kullaniciId || null,
            tur: veri.tur || "okunmamis_haber",
            baslik: veri.baslik || "Yeni Bildirim",
            ozet: veri.ozet || "",
            kategoriAdi: veri.kategoriAdi || "Genel",
            tarih: veri.tarih || bugununTarihiMetin(),
            goreceliTarih: veri.goreceliTarih || "Az önce",
            okundu: false,
            haberId: veri.haberId || null,
            gorsel: veri.gorsel || null,
            yazar: veri.yazar || { ad: "Tekno Bilim Dünyası", basHarf: "TB" },
            _olusturmaMs: simdi
        };

        liste.unshift(kayit);
        try {
            localStorage.setItem(BILDIRIM_DEPO_ANAHTARI, JSON.stringify(liste));
            global.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti"));
        } catch (hata) {
            return null;
        }
        return kayit;
    }

    function tumKullanicilaraHaberBildirimiGonder(haber) {
        if (!global.VeriYoneticisi || !haber) return;
        const kullanicilar = global.VeriYoneticisi.kullanicilariGetir();
        const gorselUrl = global.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel);
        kullanicilar.forEach((k) => {
            if (!k || k.engelliMi) return;
            bildirimEkle({
                kullaniciId: k.id,
                tur: "okunmamis_haber",
                baslik: haber.baslik,
                ozet: haber.ozet || "Yeni bir haber yayınlandı. Okumak için tıklayın.",
                kategoriAdi: haber.kategoriAdi || "Genel",
                tarih: haber.yayinTarihiMetin || bugununTarihiMetin(),
                goreceliTarih: "Yeni Yayınlandı",
                haberId: haber.id,
                gorsel: gorselUrl,
                yazar: haber.yazar || { ad: "Tekno Bilim", basHarf: "TB" }
            });
        });
    }

    // ==================== ONAY BEKLEYEN HABER YARDIMCILARI ====================

    function haberKategoriIdleriniAl(haber) {
        if (!haber) return [];
        if (Array.isArray(haber.kategoriIdler) && haber.kategoriIdler.length > 0) {
            return haber.kategoriIdler;
        }
        return haber.kategoriId ? [haber.kategoriId] : [];
    }

    function haberKategoriAdlariniAl(haber) {
        if (!haber) return [];
        if (Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0) {
            return haber.kategoriAdlari;
        }
        return haber.kategoriAdi ? [haber.kategoriAdi] : [];
    }

    function _haberEtiketleriniDepoyaSenkronizeEt(etiketler) {
        if (!Array.isArray(etiketler) || etiketler.length === 0) return;
        const kayitlar = _depoEtiketleriniOku();
        const mevcutAnahtarlar = new Set(
            kayitlar.map((e) => String((e && e.ad) || "").replace(/^#/, "").trim().toLocaleLowerCase("tr-TR"))
        );
        let degisti = false;
        etiketler.forEach((et) => {
            const temiz = String(et || "").replace(/^#/, "").trim();
            if (!temiz) return;
            const anahtar = temiz.toLocaleLowerCase("tr-TR");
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
            _depoEtiketleriniYaz(kayitlar);
            global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
        }
    }

    function onayBekleyenHaberleriGetir() {
        if (!global.VeriYoneticisi) return [];
        const tum = global.VeriYoneticisi.tumHaberleriGetir(false);
        const duzenlemeBekleyenler = tum.filter((h) => Boolean(h.duzenlemeOnayBekliyor && h.bekleyenDuzenleme));
        if (typeof global.VeriYoneticisi.onayBekleyenHaberleriGetir === "function") {
            const taban = global.VeriYoneticisi.onayBekleyenHaberleriGetir() || [];
            const idSet = new Set(taban.map((h) => h.id));
            return [...taban, ...duzenlemeBekleyenler.filter((h) => !idSet.has(h.id))];
        }
        return tum.filter((h) => h.durum === "onay_bekliyor" || Boolean(h.duzenlemeOnayBekliyor && h.bekleyenDuzenleme));
    }

    function haberOnayla(id) {
        if (!global.VeriYoneticisi) return { basarili: false, mesaj: "Veri yöneticisi bulunamadı." };
        const mevcut = global.VeriYoneticisi.haberGetir(id);

        if (mevcut && mevcut.duzenlemeOnayBekliyor && mevcut.bekleyenDuzenleme) {
            const bekleyen = mevcut.bekleyenDuzenleme;
            const katIdler = haberKategoriIdleriniAl(bekleyen);
            const katAdlar = haberKategoriAdlariniAl(bekleyen);
            const guncel = {
                ...bekleyen,
                kategoriId: katIdler[0] || mevcut.kategoriId,
                kategoriAdi: katAdlar[0] || mevcut.kategoriAdi,
                kategoriIdler: katIdler,
                kategoriAdlari: katAdlar,
                durum: "yayinda",
                duzenlemeOnayBekliyor: false,
                bekleyenDuzenleme: null,
                goreceliTarih: "Güncellendi"
            };
            delete guncel.gonderimTarihi;

            const sonuc = global.VeriYoneticisi.haberGuncelle(id, guncel);
            if (sonuc.basarili && sonuc.veri) {
                _haberEtiketleriniDepoyaSenkronizeEt(sonuc.veri.etiketler);
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
            }
            return { ...sonuc, duzenlemeOnayiMi: true };
        }

        if (typeof global.VeriYoneticisi.haberOnayla === "function") {
            const sonuc = global.VeriYoneticisi.haberOnayla(id);
            if (sonuc && sonuc.basarili) {
                if (sonuc.veri) _haberEtiketleriniDepoyaSenkronizeEt(sonuc.veri.etiketler);
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
            }
            return sonuc;
        }
        const sonuc = global.VeriYoneticisi.haberGuncelle(id, {
            durum: "yayinda",
            goreceliTarih: "Az önce",
            yayinTarihiMetin: bugununTarihiMetin()
        });
        if (sonuc.basarili && sonuc.veri) {
            _haberEtiketleriniDepoyaSenkronizeEt(sonuc.veri.etiketler);
            tumKullanicilaraHaberBildirimiGonder(sonuc.veri);
            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
        }
        return sonuc;
    }

    function haberReddet(id, hedefDurum) {
        if (!global.VeriYoneticisi) return { basarili: false, mesaj: "Veri yöneticisi bulunamadı." };
        const mevcut = global.VeriYoneticisi.haberGetir(id);

        if (mevcut && mevcut.duzenlemeOnayBekliyor && mevcut.bekleyenDuzenleme) {
            const sonuc = global.VeriYoneticisi.haberGuncelle(id, {
                duzenlemeOnayBekliyor: false,
                bekleyenDuzenleme: null
            });
            if (sonuc.basarili) {
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
            }
            return { ...sonuc, duzenlemeReddiMi: true };
        }

        const durum = hedefDurum || "taslak";
        if (typeof global.VeriYoneticisi.haberReddet === "function") {
            const sonuc = global.VeriYoneticisi.haberReddet(id, durum);
            if (sonuc && sonuc.basarili) {
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
            }
            return sonuc;
        }
        const sonuc = global.VeriYoneticisi.haberGuncelle(id, { durum });
        if (sonuc.basarili) {
            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
        }
        return sonuc;
    }

    function ornekOnayBekleyenHaberlerOlustur() {
        if (!global.VeriYoneticisi) return [];
        const ornekler = [
            {
                baslik: "Katı Hal Bataryalarda Yeni İyon İletkenliği Rekoru Kırıldı",
                ozet: "Araştırmacılar oda sıcaklığında sıvı elektrolitlere yaklaşan iletkenliğe sahip seramik katı hal batarya mimarisini tanıttı.",
                kategoriId: "enerji",
                kategoriIdler: ["enerji", "donanim"],
                kategoriAdlari: ["Enerji", "Donanım"],
                durum: "onay_bekliyor",
                etiketler: ["Enerji", "Batarya", "MalzemeBilimi"],
                okumaSuresi: "4 dk okuma",
                kapakGorsel: { kaynakTipi: "yerel", deger: "img/chip_resim1.jpg", alt: "Katı hal batarya teknolojisi" },
                icerikBloklari: [
                    { tip: "paragraf", metin: "Elektrikli araçlar ve taşınabilir cihazlar için uzun süredir beklenen katı hal bataryalarda kritik bir eşik aşıldı." },
                    { tip: "alt_baslik", metin: "Yüksek Güvenlik ve Hızlı Şarj" },
                    { tip: "paragraf", metin: "Yeni seramik elektrolit yapısı yanıcılık riskini ortadan kaldırırken 12 dakikada yüzde 80 doluluk hedefliyor." }
                ]
            },
            {
                baslik: "James Webb Teleskobu Ötegezegen Atmosferinde Su Buharı İzleri Saptadı",
                ozet: "Kızılötesi tayf ölçümleri yaşanabilir bölgedeki kayalık bir ötegezegende dikkat çekici atmosferik bileşenler ortaya koydu.",
                kategoriId: "uzay",
                kategoriIdler: ["uzay"],
                kategoriAdlari: ["Uzay"],
                durum: "onay_bekliyor",
                etiketler: ["Uzay", "JamesWebb", "Ötegezegen"],
                okumaSuresi: "5 dk okuma",
                kapakGorsel: { kaynakTipi: "yerel", deger: "img/james_web_teleskopu_resim1.jpg", alt: "James Webb Uzay Teleskobu" },
                icerikBloklari: [
                    { tip: "paragraf", metin: "Son gözlem kampanyasında elde edilen tayf verileri ötegezegen atmosfer modellerini yeniden şekillendiriyor." },
                    { tip: "bilgi_kutusu", stil: "info", baslik: "Gözlem Notu", metin: "Ölçümler toplam 18 saatlik geçiş gözlemi ile doğrulandı." }
                ]
            },
            {
                baslik: "Tarayıcı İçi WebGPU Destekli Yerel Yapay Zeka Modelleri Yaygınlaşıyor",
                ozet: "Sunucuya veri göndermeden doğrudan kullanıcının ekran kartında çalışan hafif dil modelleri web uygulamalarını dönüştürüyor.",
                kategoriId: "yapay-zeka",
                kategoriIdler: ["yapay-zeka", "yazilim"],
                kategoriAdlari: ["Yapay Zeka", "Yazılım"],
                durum: "onay_bekliyor",
                etiketler: ["YapayZeka", "WebGPU", "Yazılım"],
                okumaSuresi: "4 dk okuma",
                kapakGorsel: { kaynakTipi: "yerel", deger: "img/kod_resim1.jpg", alt: "Yazılım ve yapay zeka geliştirme" },
                icerikBloklari: [
                    { tip: "paragraf", metin: "WebGPU standardının modern tarayıcılarda yaygınlaşmasıyla birlikte istemci tarafında çıkarım maliyetleri hızla düşüyor." }
                ]
            }
        ];

        const eklenenler = [];
        ornekler.forEach((o) => {
            const sonuc = global.VeriYoneticisi.haberEkle(o);
            if (sonuc && sonuc.basarili && sonuc.veri) {
                global.VeriYoneticisi.haberGuncelle(sonuc.veri.id, {
                    kategoriIdler: o.kategoriIdler,
                    kategoriAdlari: o.kategoriAdlari
                });
                eklenenler.push(sonuc.veri);
            }
        });
        global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
        return eklenenler;
    }

    // ==================== ETİKET YÖNETİMİ YARDIMCILARI ====================

    function _depoEtiketleriniOku() {
        try {
            const ham = localStorage.getItem(ETIKET_DEPO_ANAHTARI);
            const parsed = ham ? JSON.parse(ham) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (hata) {
            return [];
        }
    }

    function _depoEtiketleriniYaz(liste) {
        try {
            localStorage.setItem(ETIKET_DEPO_ANAHTARI, JSON.stringify(liste));
            return true;
        } catch (hata) {
            return false;
        }
    }

    function etiketleriGetir() {
        if (global.VeriYoneticisi && typeof global.VeriYoneticisi.etiketleriGetir === "function") {
            const gelen = global.VeriYoneticisi.etiketleriGetir();
            if (Array.isArray(gelen)) {
                const haberler = global.VeriYoneticisi.tumHaberleriGetir(false);
                return gelen.map((oge) => {
                    const ad = typeof oge === "string"
                        ? oge.replace(/^#/, "").trim()
                        : String((oge && (oge.ad || oge.etiket || oge.isim)) || "").replace(/^#/, "").trim();
                    const anahtar = ad.toLocaleLowerCase("tr-TR");
                    const hazirSayi = oge && typeof oge === "object"
                        ? (oge.kullanimSayisi ?? oge.haberSayisi ?? oge.sayi)
                        : undefined;
                    const kullanimSayisi = hazirSayi !== undefined
                        ? Number(hazirSayi)
                        : haberler.filter((h) =>
                            Array.isArray(h.etiketler) &&
                            h.etiketler.some((e) => String(e || "").replace(/^#/, "").trim().toLocaleLowerCase("tr-TR") === anahtar)
                        ).length;
                    return {
                        id: (oge && oge.id) || slugOlustur(ad),
                        ad,
                        slug: (oge && oge.slug) || slugOlustur(ad),
                        kullanimSayisi,
                        kayitliMi: true
                    };
                }).filter((e) => e.ad);
            }
        }

        const harita = new Map();
        const kayitliEtiketler = _depoEtiketleriniOku();
        kayitliEtiketler.forEach((e) => {
            const ad = String(e && e.ad ? e.ad : "").replace(/^#/, "").trim();
            if (!ad) return;
            const anahtar = ad.toLocaleLowerCase("tr-TR");
            harita.set(anahtar, {
                id: e.id || slugOlustur(ad),
                ad: ad,
                slug: e.slug || slugOlustur(ad),
                kullanimSayisi: 0,
                kayitliMi: true
            });
        });

        if (global.VeriYoneticisi) {
            const haberler = global.VeriYoneticisi.tumHaberleriGetir(false);
            haberler.forEach((h) => {
                if (!Array.isArray(h.etiketler)) return;
                h.etiketler.forEach((hamEtiket) => {
                    const temiz = String(hamEtiket || "").replace(/^#/, "").trim();
                    if (!temiz) return;
                    const anahtar = temiz.toLocaleLowerCase("tr-TR");
                    if (harita.has(anahtar)) {
                        harita.get(anahtar).kullanimSayisi += 1;
                    } else {
                        harita.set(anahtar, {
                            id: slugOlustur(temiz),
                            ad: temiz,
                            slug: slugOlustur(temiz),
                            kullanimSayisi: 1,
                            kayitliMi: false
                        });
                    }
                });
            });
        }

        return Array.from(harita.values()).sort((a, b) =>
            b.kullanimSayisi - a.kullanimSayisi || a.ad.localeCompare(b.ad, "tr-TR")
        );
    }

    function etiketEkle(hamAd) {
        const temiz = String(hamAd || "").replace(/^#/, "").trim();
        if (!temiz) {
            return { basarili: false, mesaj: "Etiket adı boş olamaz." };
        }
        if (global.VeriYoneticisi && typeof global.VeriYoneticisi.etiketEkle === "function") {
            const sonuc = global.VeriYoneticisi.etiketEkle(temiz);
            if (sonuc && sonuc.basarili) global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
            return sonuc;
        }

        const tumu = etiketleriGetir();
        if (tumu.some((e) => e.ad.toLocaleLowerCase("tr-TR") === temiz.toLocaleLowerCase("tr-TR"))) {
            return { basarili: false, mesaj: "Bu isimde bir etiket zaten mevcut." };
        }

        const kayitlar = _depoEtiketleriniOku();
        const yeni = {
            id: "etiket-" + Date.now(),
            ad: temiz,
            slug: slugOlustur(temiz),
            olusturmaTarihi: bugununTarihiMetin()
        };
        kayitlar.push(yeni);
        _depoEtiketleriniYaz(kayitlar);
        global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
        return { basarili: true, veri: yeni };
    }

    function etiketGuncelle(eskiAd, yeniAd) {
        const temizEski = String(eskiAd || "").replace(/^#/, "").trim();
        const temizYeni = String(yeniAd || "").replace(/^#/, "").trim();
        if (!temizEski || !temizYeni) {
            return { basarili: false, mesaj: "Etiket adı boş bırakılamaz." };
        }

        if (global.VeriYoneticisi && typeof global.VeriYoneticisi.etiketGuncelle === "function") {
            const sonuc = global.VeriYoneticisi.etiketGuncelle(temizEski, temizYeni);
            if (sonuc && sonuc.basarili) {
                global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
            }
            return sonuc;
        }

        const eskiAnahtar = temizEski.toLocaleLowerCase("tr-TR");
        const yeniAnahtar = temizYeni.toLocaleLowerCase("tr-TR");
        const tumu = etiketleriGetir();
        if (eskiAnahtar !== yeniAnahtar && tumu.some((e) => e.ad.toLocaleLowerCase("tr-TR") === yeniAnahtar)) {
            return { basarili: false, mesaj: "Bu isimde başka bir etiket zaten var." };
        }

        const kayitlar = _depoEtiketleriniOku();
        const indeks = kayitlar.findIndex((e) => String(e.ad || "").toLocaleLowerCase("tr-TR") === eskiAnahtar);
        if (indeks !== -1) {
            kayitlar[indeks].ad = temizYeni;
            kayitlar[indeks].slug = slugOlustur(temizYeni);
        } else {
            kayitlar.push({
                id: "etiket-" + Date.now(),
                ad: temizYeni,
                slug: slugOlustur(temizYeni),
                olusturmaTarihi: bugununTarihiMetin()
            });
        }
        _depoEtiketleriniYaz(kayitlar);

        // Haberlerdeki etiket dizilerini de güncelle
        if (global.VeriYoneticisi) {
            const haberler = global.VeriYoneticisi.tumHaberleriGetir(false);
            haberler.forEach((h) => {
                if (!Array.isArray(h.etiketler)) return;
                let degisti = false;
                const yeniEtiketler = [];
                h.etiketler.forEach((et) => {
                    const temiz = String(et || "").replace(/^#/, "").trim();
                    if (temiz.toLocaleLowerCase("tr-TR") === eskiAnahtar) {
                        degisti = true;
                        if (!yeniEtiketler.some((x) => x.toLocaleLowerCase("tr-TR") === yeniAnahtar)) {
                            yeniEtiketler.push(temizYeni);
                        }
                    } else if (temiz) {
                        if (!yeniEtiketler.some((x) => x.toLocaleLowerCase("tr-TR") === temiz.toLocaleLowerCase("tr-TR"))) {
                            yeniEtiketler.push(temiz);
                        }
                    }
                });
                if (degisti) {
                    global.VeriYoneticisi.haberGuncelle(h.id, { etiketler: yeniEtiketler });
                }
            });
        }

        global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
        global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
        return { basarili: true, mesaj: `"${temizEski}" etiketi "${temizYeni}" olarak güncellendi.` };
    }

    function etiketSil(ad) {
        const temiz = String(ad || "").replace(/^#/, "").trim();
        if (!temiz) return { basarili: false, mesaj: "Silinecek etiket belirtilmedi." };

        if (global.VeriYoneticisi && typeof global.VeriYoneticisi.etiketSil === "function") {
            const sonuc = global.VeriYoneticisi.etiketSil(temiz);
            if (sonuc && sonuc.basarili) {
                global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
            }
            return sonuc;
        }

        const hedefAnahtar = temiz.toLocaleLowerCase("tr-TR");
        const kayitlar = _depoEtiketleriniOku().filter(
            (e) => String(e.ad || "").toLocaleLowerCase("tr-TR") !== hedefAnahtar
        );
        _depoEtiketleriniYaz(kayitlar);

        if (global.VeriYoneticisi) {
            const haberler = global.VeriYoneticisi.tumHaberleriGetir(false);
            haberler.forEach((h) => {
                if (!Array.isArray(h.etiketler)) return;
                const suzulmus = h.etiketler.filter(
                    (et) => String(et || "").replace(/^#/, "").trim().toLocaleLowerCase("tr-TR") !== hedefAnahtar
                );
                if (suzulmus.length !== h.etiketler.length) {
                    global.VeriYoneticisi.haberGuncelle(h.id, { etiketler: suzulmus });
                }
            });
        }

        global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
        global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
        return { basarili: true, mesaj: `"${temiz}" etiketi kaldırıldı.` };
    }

    function baslat(aktifSayfa) {
        temayiBaslat();
        navbarCiz(aktifSayfa);

        ["tbd:kullanicilarDegisti", "tbd:haberlerDegisti", "tbd:kategorilerDegisti", "tbd:etiketlerDegisti", "tbd:bildirimlerDegisti"]
            .forEach((olayAdi) => {
                global.addEventListener(olayAdi, navbarSayaclariniGuncelle);
            });
    }

    global.AdminOrtak = {
        baslat,
        navbarCiz,
        navbarSayaclariniGuncelle,
        yetkiKontrolEt,
        toastGoster,
        htmlKacir,
        slugOlustur,
        kullaniciEngelDurumuDegistir,
        bildirimEkle,
        tumKullanicilaraHaberBildirimiGonder,
        onayBekleyenHaberleriGetir,
        haberKategoriIdleriniAl,
        haberKategoriAdlariniAl,
        haberOnayla,
        haberReddet,
        ornekOnayBekleyenHaberlerOlustur,
        etiketleriGetir,
        etiketEkle,
        etiketGuncelle,
        etiketSil
    };
})(window);
