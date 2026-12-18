// Profil sayfası denetleyicisi:
// Kullanıcı bilgilerini gösterir, form düzenlemelerini takip eder ve YALNIZCA "Kaydet" butonuna basıldığında kalıcı olarak kaydeder.

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    if (!window.VeriYoneticisi) return;
    await window.VeriYoneticisi.hazirla();

    const girisUyariEl = document.getElementById("profil_giris_uyari");
    const icerikEl = document.getElementById("profil_icerik");
    const durumRozeti = document.getElementById("profil_durum_rozeti");

    const avatarEl = document.getElementById("profil_avatar");
    const ozetAdEl = document.getElementById("profil_ozet_ad");
    const ozetKullaniciAdiEl = document.getElementById("profil_ozet_kullanici_adi");
    const ozetRozetlerEl = document.getElementById("profil_ozet_rozetler");
    const ozetEpostaEl = document.getElementById("profil_ozet_eposta");
    const ozetIlgiEl = document.getElementById("profil_ozet_ilgi");
    const ozetTarihEl = document.getElementById("profil_ozet_tarih");
    const yazarLinkEl = document.getElementById("profil_yazar_link");
    const adminLinkEl = document.getElementById("profil_admin_link");

    const formEl = document.getElementById("profil_formu");
    const adSoyadInput = document.getElementById("profil_ad_soyad");
    const kullaniciAdiInput = document.getElementById("profil_kullanici_adi");
    const epostaInput = document.getElementById("profil_eposta");
    const ilgiAlaniSelect = document.getElementById("profil_ilgi_alani");
    const mevcutSifreInput = document.getElementById("profil_mevcut_sifre");
    const yeniSifreInput = document.getElementById("profil_yeni_sifre");
    const yeniSifreTekrarInput = document.getElementById("profil_yeni_sifre_tekrar");

    const mesajEl = document.getElementById("profil_mesaj");
    const degisiklikUyariEl = document.getElementById("profil_degisiklik_uyari");
    const iptalBtn = document.getElementById("profil_iptal_btn");
    const kaydetBtn = document.getElementById("profil_kaydet_btn");

    // Profil sayfasında (pages/profil.html) oturum açan kullanıcı yoksa uyarı kartını gösterir
    let aktifKullanici = window.VeriYoneticisi.aktifKullaniciyiGetir();
    if (!aktifKullanici) {
        if (girisUyariEl) girisUyariEl.classList.remove("d-none");
        if (icerikEl) icerikEl.classList.add("d-none");
        return;
    }

    if (girisUyariEl) girisUyariEl.classList.add("d-none");
    if (icerikEl) icerikEl.classList.remove("d-none");
    if (durumRozeti) durumRozeti.classList.remove("d-none");

    // Profil sayfasının sol özet kartındaki yuvarlak avatar için ad soyad baş harflerini üretir
    function basHarfHesapla(adSoyad) {
        const parcalar = String(adSoyad || "Kullanıcı").trim().split(/\s+/).filter(Boolean);
        if (parcalar.length === 0) return "TB";
        if (parcalar.length === 1) return parcalar[0].substring(0, 2).toLocaleUpperCase("tr-TR");
        return (parcalar[0][0] + parcalar[parcalar.length - 1][0]).toLocaleUpperCase("tr-TR");
    }

    // Profil sayfasındaki ilgi alanı açılır listesini sistemdeki güncel kategorilerle doldurur
    function ilgiAlanlariniDoldur() {
        if (!ilgiAlaniSelect) return;
        const kategoriler = window.VeriYoneticisi.kategorileriGetir();
        ilgiAlaniSelect.replaceChildren();

        if (!kategoriler || kategoriler.length === 0) {
            const opt = document.createElement("option");
            opt.value = "yapay-zeka";
            opt.textContent = "Yapay Zeka";
            ilgiAlaniSelect.appendChild(opt);
            return;
        }

        kategoriler.forEach((kat) => {
            const opt = document.createElement("option");
            opt.value = kat.id;
            opt.textContent = kat.ad;
            ilgiAlaniSelect.appendChild(opt);
        });
    }

    function tamKullaniciKaydiniBul(id) {
        const liste = window.VeriYoneticisi.kullanicilariGetir();
        return liste.find((k) => k.id === id) || aktifKullanici;
    }

    // Profil sayfasının sol kolonundaki kullanıcı özet kartını, rozetleri ve hızlı linkleri günceller
    function ozetKartiniCiz(kullanici) {
        if (!kullanici) return;
        const harfler = kullanici.basHarf || basHarfHesapla(kullanici.adSoyad);
        if (avatarEl) avatarEl.textContent = harfler;
        if (ozetAdEl) ozetAdEl.textContent = kullanici.adSoyad || "";
        if (ozetKullaniciAdiEl) ozetKullaniciAdiEl.textContent = "@" + (kullanici.kullaniciAdi || "");
        if (ozetEpostaEl) ozetEpostaEl.textContent = kullanici.eposta || "-";
        if (ozetTarihEl) ozetTarihEl.textContent = kullanici.kayitTarihi || "-";

        const kat = window.VeriYoneticisi.kategoriGetir(kullanici.ilgiAlani);
        if (ozetIlgiEl) ozetIlgiEl.textContent = kat ? kat.ad : (kullanici.ilgiAlani || "-");

        if (ozetRozetlerEl) {
            ozetRozetlerEl.replaceChildren();

            const rolBadge = document.createElement("span");
            if (kullanici.rol === "admin") {
                rolBadge.className = "badge text-bg-warning text-dark";
                rolBadge.textContent = "Admin";
            } else {
                rolBadge.className = "badge text-bg-secondary";
                rolBadge.textContent = "Üye";
            }
            ozetRozetlerEl.appendChild(rolBadge);

            if (kullanici.yazarMi) {
                const yazarBadge = document.createElement("span");
                yazarBadge.className = "badge EditorRozet";
                yazarBadge.textContent = "Yazar";
                ozetRozetlerEl.appendChild(yazarBadge);
            }

            if (kullanici.engelliMi) {
                const engelBadge = document.createElement("span");
                engelBadge.className = "badge text-bg-danger";
                engelBadge.textContent = "Engelli";
                ozetRozetlerEl.appendChild(engelBadge);
            }
        }

        if (yazarLinkEl) {
            if (kullanici.yazarMi || kullanici.rol === "admin") {
                yazarLinkEl.classList.remove("d-none");
            } else {
                yazarLinkEl.classList.add("d-none");
            }
        }

        if (adminLinkEl) {
            if (kullanici.rol === "admin") {
                adminLinkEl.classList.remove("d-none");
            } else {
                adminLinkEl.classList.add("d-none");
            }
        }
    }

    let ilkDegerler = null;

    // Profil sayfasının sağ kolonundaki hesap düzenleme formunu mevcut kullanıcı bilgileriyle doldurur
    function formuDoldur(kullanici) {
        adSoyadInput.value = kullanici.adSoyad || "";
        kullaniciAdiInput.value = kullanici.kullaniciAdi || "";
        epostaInput.value = kullanici.eposta || "";

        const ilgi = kullanici.ilgiAlani || "yapay-zeka";
        if ([...ilgiAlaniSelect.options].some((o) => o.value === ilgi)) {
            ilgiAlaniSelect.value = ilgi;
        } else if (ilgiAlaniSelect.options.length > 0) {
            ilgiAlaniSelect.selectedIndex = 0;
        }

        mevcutSifreInput.value = "";
        yeniSifreInput.value = "";
        yeniSifreTekrarInput.value = "";

        ilkDegerler = {
            adSoyad: adSoyadInput.value.trim(),
            kullaniciAdi: kullaniciAdiInput.value.trim().toLowerCase(),
            eposta: epostaInput.value.trim().toLowerCase(),
            ilgiAlani: ilgiAlaniSelect.value
        };

        degisiklikDurumunuGuncelle();
    }

    function degisiklikVarMi() {
        if (!ilkDegerler) return false;
        const alanDegisti =
            adSoyadInput.value.trim() !== ilkDegerler.adSoyad ||
            kullaniciAdiInput.value.trim().toLowerCase() !== ilkDegerler.kullaniciAdi ||
            epostaInput.value.trim().toLowerCase() !== ilkDegerler.eposta ||
            ilgiAlaniSelect.value !== ilkDegerler.ilgiAlani;

        const sifreGirildi = Boolean(
            mevcutSifreInput.value ||
            yeniSifreInput.value ||
            yeniSifreTekrarInput.value
        );

        return alanDegisti || sifreGirildi;
    }

    function degisiklikDurumunuGuncelle() {
        const degisti = degisiklikVarMi();
        if (kaydetBtn) kaydetBtn.disabled = !degisti;
        if (iptalBtn) iptalBtn.disabled = !degisti;

        if (degisiklikUyariEl) {
            degisiklikUyariEl.classList.toggle("d-none", !degisti);
        }

        if (durumRozeti) {
            if (degisti) {
                durumRozeti.className = "badge rounded-pill px-3 py-2 ProfilDurumBekliyor";
                durumRozeti.innerHTML = '<i class="bi bi-pencil-square me-1"></i>Kaydedilmemiş Değişiklik';
            } else {
                durumRozeti.className = "badge rounded-pill px-3 py-2 ProfilDurumGuncel";
                durumRozeti.innerHTML = '<i class="bi bi-check-circle me-1"></i>Güncel';
            }
        }
    }

    function mesajGoster(tur, metin) {
        if (!mesajEl) return;
        mesajEl.className = `alert alert-${tur} py-2 px-3 small mb-4`;
        mesajEl.textContent = metin;
    }

    function mesajiTemizle() {
        if (!mesajEl) return;
        mesajEl.className = "alert d-none mb-4";
        mesajEl.textContent = "";
    }

    // 1. Kişinin Ortak Veri Sözleşmesi (profilGuncelle) ile tam uyumlu güncelleme; henüz yoksa localStorage yedeği çalışır
    function profiliKaliciGuncelle(id, guncelVeri) {
        if (typeof window.VeriYoneticisi.profilGuncelle === "function") {
            const paket = {
                adSoyad: guncelVeri.adSoyad,
                kullaniciAdi: guncelVeri.kullaniciAdi,
                eposta: guncelVeri.eposta,
                ilgiAlani: guncelVeri.ilgiAlani
            };
            if (guncelVeri.yeniSifre) {
                paket.mevcutSifre = guncelVeri.mevcutSifre;
                paket.yeniSifre = guncelVeri.yeniSifre;
                paket.sifre = guncelVeri.yeniSifre;
            }
            return window.VeriYoneticisi.profilGuncelle.length <= 1
                ? window.VeriYoneticisi.profilGuncelle({ id, ...paket })
                : window.VeriYoneticisi.profilGuncelle(id, paket);
        }
        if (typeof window.VeriYoneticisi.kullaniciProfilGuncelle === "function") {
            return window.VeriYoneticisi.kullaniciProfilGuncelle(id, guncelVeri);
        }

        const liste = window.VeriYoneticisi.kullanicilariGetir();
        const indeks = liste.findIndex((k) => k.id === id);
        if (indeks === -1) {
            return { basarili: false, mesaj: "Kullanıcı kaydı bulunamadı." };
        }

        const mevcut = liste[indeks];
        const temizAd = String(guncelVeri.adSoyad || "").trim();
        const temizKullaniciAdi = String(guncelVeri.kullaniciAdi || "").trim().toLowerCase();
        const temizEposta = String(guncelVeri.eposta || "").trim().toLowerCase();

        if (temizAd.length < 3) {
            return { basarili: false, mesaj: "Ad soyad en az 3 karakter olmalıdır." };
        }
        if (temizKullaniciAdi.length < 3) {
            return { basarili: false, mesaj: "Kullanıcı adı en az 3 karakter olmalıdır." };
        }
        if (!temizEposta || !temizEposta.includes("@")) {
            return { basarili: false, mesaj: "Geçerli bir e-posta adresi girin." };
        }
        if (liste.some((k) => k.id !== id && String(k.kullaniciAdi || "").toLowerCase() === temizKullaniciAdi)) {
            return { basarili: false, mesaj: "Bu kullanıcı adı başka bir üye tarafından kullanılıyor." };
        }
        if (liste.some((k) => k.id !== id && String(k.eposta || "").toLowerCase() === temizEposta)) {
            return { basarili: false, mesaj: "Bu e-posta adresi başka bir hesapta kayıtlı." };
        }

        let guncelSifre = mevcut.sifre;
        if (guncelVeri.yeniSifre) {
            if (String(guncelVeri.mevcutSifre || "") !== String(mevcut.sifre || "")) {
                return { basarili: false, mesaj: "Mevcut şifreniz hatalı." };
            }
            if (String(guncelVeri.yeniSifre).length < 6) {
                return { basarili: false, mesaj: "Yeni şifre en az 6 karakter olmalıdır." };
            }
            guncelSifre = String(guncelVeri.yeniSifre);
        }

        const yeniKayit = {
            ...mevcut,
            adSoyad: temizAd,
            kullaniciAdi: temizKullaniciAdi,
            eposta: temizEposta,
            ilgiAlani: guncelVeri.ilgiAlani || mevcut.ilgiAlani || "yapay-zeka",
            basHarf: basHarfHesapla(temizAd),
            sifre: guncelSifre
        };

        liste[indeks] = yeniKayit;

        try {
            localStorage.setItem("tbd_kullanicilar", JSON.stringify(liste));
            const aktifOzet = {
                id: yeniKayit.id,
                adSoyad: yeniKayit.adSoyad,
                kullaniciAdi: yeniKayit.kullaniciAdi,
                eposta: yeniKayit.eposta,
                rol: yeniKayit.rol,
                yazarMi: Boolean(yeniKayit.yazarMi),
                engelliMi: Boolean(yeniKayit.engelliMi),
                basHarf: yeniKayit.basHarf,
                ilgiAlani: yeniKayit.ilgiAlani,
                kayitTarihi: yeniKayit.kayitTarihi || ""
            };
            localStorage.setItem("tbd_aktif_kullanici", JSON.stringify(aktifOzet));
            window.dispatchEvent(new CustomEvent("tbd:kullanicilarDegisti", {
                detail: { id: yeniKayit.id, islem: "profil_guncelle" }
            }));
            return { basarili: true, veri: aktifOzet, mesaj: "Profil bilgileriniz başarıyla güncellendi." };
        } catch (hata) {
            return { basarili: false, mesaj: "Depolama alanı hatası nedeniyle bilgiler kaydedilemedi." };
        }
    }

    // Form alanlarındaki değişimleri sadece takip et (ASLA localStorage'a yazma)
    [adSoyadInput, kullaniciAdiInput, epostaInput, ilgiAlaniSelect, mevcutSifreInput, yeniSifreInput, yeniSifreTekrarInput]
        .forEach((el) => {
            if (!el) return;
            el.addEventListener("input", () => {
                mesajiTemizle();
                degisiklikDurumunuGuncelle();
            });
            el.addEventListener("change", () => {
                mesajiTemizle();
                degisiklikDurumunuGuncelle();
            });
        });

    if (iptalBtn) {
        iptalBtn.addEventListener("click", () => {
            const kayit = tamKullaniciKaydiniBul(aktifKullanici.id);
            formuDoldur(kayit);
            mesajiTemizle();
        });
    }

    let cikisYapiliyor = false;

    function oturumKontrolEtVeYonlendir() {
        const guncel = window.VeriYoneticisi ? window.VeriYoneticisi.aktifKullaniciyiGetir() : null;
        if (!guncel) {
            cikisYapiliyor = true;
            if (icerikEl) icerikEl.classList.add("d-none");
            window.location.replace(new URL("index.html", document.baseURI).href);
        }
    }

    document.addEventListener("tbd:oturumDegisti", oturumKontrolEtVeYonlendir);
    window.addEventListener("storage", (olay) => {
        if (!olay || !olay.key || olay.key === "tbd_aktif_kullanici") {
            oturumKontrolEtVeYonlendir();
        }
    });

    window.addEventListener("beforeunload", (olay) => {
        const guncel = window.VeriYoneticisi ? window.VeriYoneticisi.aktifKullaniciyiGetir() : null;
        if (cikisYapiliyor || !guncel) return;
        if (degisiklikVarMi()) {
            olay.preventDefault();
            olay.returnValue = "";
        }
    });

    if (formEl) {
        formEl.addEventListener("submit", (olay) => {
            olay.preventDefault();
            mesajiTemizle();

            const adSoyad = adSoyadInput.value.trim();
            const kullaniciAdi = kullaniciAdiInput.value.trim().toLowerCase();
            const eposta = epostaInput.value.trim().toLowerCase();
            const ilgiAlani = ilgiAlaniSelect.value;

            const mevcutSifre = mevcutSifreInput.value;
            const yeniSifre = yeniSifreInput.value;
            const yeniSifreTekrar = yeniSifreTekrarInput.value;

            if (adSoyad.length < 3) {
                mesajGoster("danger", "Ad soyad en az 3 karakter olmalıdır.");
                adSoyadInput.focus();
                return;
            }

            if (kullaniciAdi.length < 3) {
                mesajGoster("danger", "Kullanıcı adı en az 3 karakter olmalıdır.");
                kullaniciAdiInput.focus();
                return;
            }

            if (!eposta || !eposta.includes("@")) {
                mesajGoster("danger", "Lütfen geçerli bir e-posta adresi girin.");
                epostaInput.focus();
                return;
            }

            if (mevcutSifre || yeniSifre || yeniSifreTekrar) {
                if (!mevcutSifre) {
                    mesajGoster("danger", "Şifre değiştirmek için mevcut şifrenizi girmelisiniz.");
                    mevcutSifreInput.focus();
                    return;
                }
                if (yeniSifre.length < 6) {
                    mesajGoster("danger", "Yeni şifre en az 6 karakter olmalıdır.");
                    yeniSifreInput.focus();
                    return;
                }
                if (yeniSifre !== yeniSifreTekrar) {
                    mesajGoster("danger", "Yeni şifre ve tekrar alanı birbiriyle uyuşmuyor.");
                    yeniSifreTekrarInput.focus();
                    return;
                }
            }

            const sonuc = profiliKaliciGuncelle(aktifKullanici.id, {
                adSoyad,
                kullaniciAdi,
                eposta,
                ilgiAlani,
                mevcutSifre: yeniSifre ? mevcutSifre : "",
                yeniSifre: yeniSifre || ""
            });

            if (!sonuc.basarili) {
                mesajGoster("danger", sonuc.mesaj || "Profil güncellenemedi.");
                return;
            }

            aktifKullanici = window.VeriYoneticisi.aktifKullaniciyiGetir() || sonuc.veri;
            const guncelTamKayit = tamKullaniciKaydiniBul(aktifKullanici.id);
            ozetKartiniCiz(guncelTamKayit);
            formuDoldur(guncelTamKayit);
            mesajGoster("success", sonuc.mesaj || "Profil bilgileriniz başarıyla kaydedildi.");
        });
    }

    // İlk yükleme
    ilgiAlanlariniDoldur();
    const tamKayit = tamKullaniciKaydiniBul(aktifKullanici.id);
    ozetKartiniCiz(tamKayit);
    formuDoldur(tamKayit);
});
