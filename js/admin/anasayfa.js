// Admin Paneli Ana Sayfa Denetleyicisi:
// KPI kartlarını doldurur ve yönetim modüllerini (Kullanıcılar, Haber ve Onay, Yorum Denetimi, İletişim Talepleri, Kategoriler, Etiketler)
// sırasıyla ana sayfaya bağlar.

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    if (!window.VeriYoneticisi || !window.AdminOrtak) return;

    await window.VeriYoneticisi.hazirla();
    window.AdminOrtak.baslat("anasayfa");
    if (!window.AdminOrtak.yetkiKontrolEt()) return;

    // Admin paneli ana sayfasındaki (admin/index.html) altı özet KPI kartının sayılarını günceller
    function kpiKartlariniGuncelle() {
        const kulEl = document.getElementById("kpi_kullanici_sayisi");
        const onayEl = document.getElementById("kpi_onay_sayisi");
        const yorumEl = document.getElementById("kpi_yorum_sayisi");
        const katEl = document.getElementById("kpi_kategori_sayisi");
        const etkEl = document.getElementById("kpi_etiket_sayisi");
        const iletisimEl = document.getElementById("kpi_iletisim_sayisi");

        if (kulEl) {
            kulEl.textContent = String(window.VeriYoneticisi.kullanicilariGetir().length);
        }
        if (onayEl) {
            onayEl.textContent = String(window.AdminOrtak.onayBekleyenHaberleriGetir().length);
        }
        if (yorumEl) {
            const aktifYorum = window.AdminOrtak.tumYorumlariGetir().filter((y) => !y.adminTarafindanSilindi).length;
            yorumEl.textContent = String(aktifYorum);
        }
        if (katEl) {
            katEl.textContent = String(window.VeriYoneticisi.kategorileriGetir().length);
        }
        if (etkEl) {
            etkEl.textContent = String(window.AdminOrtak.etiketleriGetir().length);
        }
        if (iletisimEl && typeof window.VeriYoneticisi.iletisimMesajlariniGetir === "function") {
            const bekleyenIletisim = window.VeriYoneticisi.iletisimMesajlariniGetir().filter((m) => m.durum === "beklemede").length;
            iletisimEl.textContent = String(bekleyenIletisim);
        }
    }

    kpiKartlariniGuncelle();

    // Veri deposunda değişiklik olduğunda admin ana sayfasındaki KPI kartlarını canlı olarak yeniler
    ["tbd:kullanicilarDegisti", "tbd:haberlerDegisti", "tbd:kategorilerDegisti", "tbd:etiketlerDegisti", "tbd:iletisimDegisti"]
        .forEach((olay) => {
            window.addEventListener(olay, kpiKartlariniGuncelle);
        });

    // Admin ana sayfasındaki altı yönetim modülünün özet bölümlerini sırayla sayfaya yerleştirir
    if (window.AdminKullanicilar) {
        window.AdminKullanicilar.bolumCiz("admin_ana_kullanicilar", { ozetModu: true });
    }
    if (window.AdminOnayHaberler) {
        window.AdminOnayHaberler.bolumCiz("admin_ana_onay_haberler", { ozetModu: true });
    }
    if (window.AdminKategoriler) {
        window.AdminKategoriler.bolumCiz("admin_ana_kategoriler", { ozetModu: true });
    }
    if (window.AdminEtiketler) {
        window.AdminEtiketler.bolumCiz("admin_ana_etiketler", { ozetModu: true });
    }
    if (window.AdminYorumlar) {
        window.AdminYorumlar.bolumCiz("admin_ana_yorumlar", { ozetModu: true });
    }
    if (window.AdminIletisim) {
        window.AdminIletisim.bolumCiz("admin_ana_iletisim", { ozetModu: true });
    }
});
