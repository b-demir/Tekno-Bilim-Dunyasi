// Bildirimler sayfası denetleyicisi:
// Bildirimleri ana sayfadaki Son Yazılar tablosu (SonYazilarTablo) düzeninde yazdırır,
// okundu işaretleme ve silme işlemlerini yönetir.

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    if (!window.VeriYoneticisi) return;
    await window.VeriYoneticisi.hazirla();

    const BILDIRIM_DEPO_ANAHTARI = "tbd_bildirimler";

    const girisUyariEl = document.getElementById("bildirim_giris_uyari");
    const bolumEl = document.getElementById("bildirimler_bolumu");
    const tbodyEl = document.getElementById("bildirimler_tbody");
    const okunmamisRozetEl = document.getElementById("bildirim_okunmamis_rozet");
    const tumunuOkunduBtn = document.getElementById("bildirim_tumunu_okundu_btn");
    const okunanlariSilBtn = document.getElementById("bildirim_okunanlari_sil_btn");
    const filtreButonlari = document.querySelectorAll("[data-bildirim-filtre]");

    // Bildirimler sayfasında (pages/bildirimler.html) aktif oturumu kontrol eder, yoksa ana sayfaya yönlendirir
    const aktifKullanici = window.VeriYoneticisi.aktifKullaniciyiGetir();
    if (!aktifKullanici) {
        if (girisUyariEl) girisUyariEl.classList.remove("d-none");
        if (bolumEl) bolumEl.classList.add("d-none");
        window.location.replace(new URL("index.html", document.baseURI).href);
        return;
    }

    // Bildirimler sayfasında çıkış yapıldığında korumalı sayfadan ana sayfaya otomatik yönlendirir
    function oturumKontrolEtVeYonlendir() {
        const guncel = window.VeriYoneticisi ? window.VeriYoneticisi.aktifKullaniciyiGetir() : null;
        if (!guncel) {
            if (bolumEl) bolumEl.classList.add("d-none");
            window.location.replace(new URL("index.html", document.baseURI).href);
        }
    }

    document.addEventListener("tbd:oturumDegisti", oturumKontrolEtVeYonlendir);
    window.addEventListener("storage", (olay) => {
        if (!olay || !olay.key || olay.key === "tbd_aktif_kullanici") {
            oturumKontrolEtVeYonlendir();
        }
    });

    if (girisUyariEl) girisUyariEl.classList.add("d-none");
    if (bolumEl) bolumEl.classList.remove("d-none");

    let aktifFiltre = "tumu";

    function tumDepoBildirimleriniOku() {
        try {
            const ham = localStorage.getItem(BILDIRIM_DEPO_ANAHTARI);
            if (!ham) return [];
            const parsed = JSON.parse(ham);
            return Array.isArray(parsed) ? parsed : [];
        } catch (hata) {
            return [];
        }
    }

    function tumDepoBildirimleriniYaz(liste) {
        try {
            localStorage.setItem(BILDIRIM_DEPO_ANAHTARI, JSON.stringify(liste));
            window.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti"));
            return true;
        } catch (hata) {
            return false;
        }
    }

    // İlk kez açılışta (tbd_bildirimler henüz hiç oluşturulmamışsa) test için örnek bildirimler hazırlar
    function baslangicBildirimleriniHazirla() {
        if (typeof window.VeriYoneticisi.bildirimleriGetir === "function") {
            return;
        }
        const ham = localStorage.getItem(BILDIRIM_DEPO_ANAHTARI);
        if (ham !== null) return;

        const yayindakiHaberler = window.VeriYoneticisi.tumHaberleriGetir(true).slice(0, 2);
        const ornekler = [];

        yayindakiHaberler.forEach((haber, i) => {
            ornekler.push({
                id: `bildirim-ornek-haber-${Date.now()}-${i}`,
                kullaniciId: aktifKullanici.id,
                tur: "okunmamis_haber",
                baslik: haber.baslik,
                ozet: haber.ozet || "Yeni yayınlanan bu haberi henüz okumadınız.",
                kategoriAdi: haber.kategoriAdi || "Genel",
                tarih: haber.yayinTarihiMetin || "Bugün",
                goreceliTarih: haber.goreceliTarih || "Yeni",
                okundu: false,
                haberId: haber.id,
                gorsel: window.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel),
                yazar: haber.yazar || { ad: "Tekno Bilim", basHarf: "TB" }
            });
        });

        ornekler.push({
            id: `bildirim-ornek-yazar-${Date.now()}`,
            kullaniciId: aktifKullanici.id,
            tur: "yazar_atama",
            baslik: "Yazar Olarak Atandınız!",
            ozet: "Yönetici tarafından Tekno Bilim Dünyası içerik ekibine yazar olarak atandınız. Artık içerik üretebilir ve katkıda bulunabilirsiniz.",
            kategoriAdi: "Yazar Yetkisi",
            tarih: "Bugün",
            goreceliTarih: "Az önce",
            okundu: false,
            haberId: null,
            gorsel: null,
            yazar: { ad: "Site Yönetimi", basHarf: "SY" }
        });

        tumDepoBildirimleriniYaz(ornekler);
    }

    // Bildirimler sayfasında okunmamış bildirim listesini yerel depodan veya VeriYoneticisi'nden alır
    function kullaniciBildirimleriniGetir() {
        if (typeof window.VeriYoneticisi.bildirimleriGetir === "function") {
            return window.VeriYoneticisi.bildirimleriGetir(aktifKullanici.id) || [];
        }
        const tumu = tumDepoBildirimleriniOku();
        return tumu.filter((b) => !b.kullaniciId || b.kullaniciId === aktifKullanici.id);
    }

    // Bildirimler sayfasında tek bir bildirimin okundu veya okunmadı durumunu değiştirir
    function bildirimOkunduDegistir(id, okunduMu) {
        if (okunduMu) {
            if (typeof window.VeriYoneticisi.bildirimOkunduIsaretle === "function") {
                window.VeriYoneticisi.bildirimOkunduIsaretle(id);
                return;
            }
        }
        if (!okunduMu && typeof window.VeriYoneticisi.bildirimOkunmadiIsaretle === "function") {
            window.VeriYoneticisi.bildirimOkunmadiIsaretle(id);
            return;
        }
        const liste = tumDepoBildirimleriniOku();
        const indeks = liste.findIndex((b) => b.id === id);
        if (indeks === -1) return;
        liste[indeks].okundu = Boolean(okunduMu);
        tumDepoBildirimleriniYaz(liste);
    }

    // Bildirimler sayfasında seçilen tekil bildirimi kullanıcının listesinden kalıcı olarak siler
    function bildirimSil(id) {
        if (typeof window.VeriYoneticisi.bildirimSil === "function") {
            window.VeriYoneticisi.bildirimSil(id);
            return;
        }
        const liste = tumDepoBildirimleriniOku().filter((b) => b.id !== id);
        tumDepoBildirimleriniYaz(liste);
    }

    // Bildirimler sayfasında "Tümünü Okundu İşaretle" butonuyla tüm bildirimleri günceller
    function tumunuOkunduYap() {
        if (typeof window.VeriYoneticisi.tumBildirimleriOkunduIsaretle === "function") {
            window.VeriYoneticisi.tumBildirimleriOkunduIsaretle(aktifKullanici.id);
            return;
        }
        const liste = tumDepoBildirimleriniOku().map((b) => {
            if (!b.kullaniciId || b.kullaniciId === aktifKullanici.id) {
                return { ...b, okundu: true };
            }
            return b;
        });
        tumDepoBildirimleriniYaz(liste);
    }

    function okunanlariSil() {
        const mevcut = kullaniciBildirimleriniGetir();
        const silinecekIdler = new Set(mevcut.filter((b) => b.okundu || b.okunduMu).map((b) => b.id));
        if (silinecekIdler.size === 0) return;

        if (typeof window.VeriYoneticisi.bildirimSil === "function") {
            silinecekIdler.forEach((id) => window.VeriYoneticisi.bildirimSil(id));
            return;
        }
        const yeniListe = tumDepoBildirimleriniOku().filter((b) => !silinecekIdler.has(b.id));
        tumDepoBildirimleriniYaz(yeniListe);
    }

    function bildirimHedefBilgisi(bildirim) {
        const tur = String((bildirim && (bildirim.tur || bildirim.tip)) || "").toLowerCase();
        const haberId = bildirim && bildirim.haberId ? String(bildirim.haberId) : "";

        if (tur === "yazar_atama") {
            return {
                href: "pages/yazar-panel.html",
                linkVar: true,
                butonMetni: "YAZAR PANELİNE GİT",
                turEtiket: "Yazar Olarak Atandınız",
                turSinif: "BildirimTurRozetYazar",
                gorselliMi: false,
                ikonSinif: "bi-pen-fill",
                kartEtiket: "Yazar Yetkisi"
            };
        }

        if (tur === "iletisim_yanit") {
            return {
                href: (bildirim && bildirim.hedefUrl) || "pages/iletisim.html#sorgula",
                linkVar: true,
                butonMetni: "YANITI GÖR",
                turEtiket: "İletişim Yanıtı",
                turSinif: "text-bg-primary",
                gorselliMi: false,
                ikonSinif: "bi-envelope-check-fill",
                kartEtiket: "Destek"
            };
        }

        if (tur === "iletisim_kullanici_yanit") {
            return {
                href: (bildirim && bildirim.hedefUrl) || "admin/iletisim.html",
                linkVar: true,
                butonMetni: "TALEBE GİT",
                turEtiket: "Kullanıcı Yanıtı",
                turSinif: "text-bg-info text-dark",
                gorselliMi: false,
                ikonSinif: "bi-chat-dots-fill",
                kartEtiket: "Destek"
            };
        }

        if (tur === "yorum_silindi") {
            return {
                href: haberId ? `pages/haber-detay.html?id=${encodeURIComponent(haberId)}#yorumlar` : null,
                linkVar: Boolean(haberId),
                butonMetni: "HABERE GİT",
                turEtiket: "Yorum Moderasyonu",
                turSinif: "text-bg-danger",
                gorselliMi: Boolean(bildirim && bildirim.gorsel),
                ikonSinif: "bi-shield-x",
                kartEtiket: "Moderasyon"
            };
        }

        if (tur === "haber_yayinlandi") {
            return {
                href: haberId ? `pages/haber-detay.html?id=${encodeURIComponent(haberId)}` : null,
                linkVar: Boolean(haberId),
                butonMetni: "HABERE GİT",
                turEtiket: "Haberiniz Yayında",
                turSinif: "text-bg-success",
                gorselliMi: Boolean(haberId),
                ikonSinif: "bi-broadcast",
                kartEtiket: "Yayında"
            };
        }

        if (tur === "haber_onaylandi") {
            return {
                href: haberId ? `pages/haber-detay.html?id=${encodeURIComponent(haberId)}` : null,
                linkVar: Boolean(haberId),
                butonMetni: "HABERE GİT",
                turEtiket: "Haber Onaylandı",
                turSinif: "text-bg-primary",
                gorselliMi: Boolean(haberId),
                ikonSinif: "bi-check-circle-fill",
                kartEtiket: "Onaylandı"
            };
        }

        if (tur === "okunmamis_haber") {
            return {
                href: haberId ? `pages/haber-detay.html?id=${encodeURIComponent(haberId)}` : null,
                linkVar: Boolean(haberId),
                butonMetni: "HABERE GİT",
                turEtiket: "Yeni Haber",
                turSinif: "BildirimTurRozetHaber",
                gorselliMi: Boolean(haberId),
                ikonSinif: "bi-newspaper",
                kartEtiket: "Haber"
            };
        }

        if (haberId) {
            const revizeMi = tur === "revize_istegi";
            const gizlendiMi = tur === "haber_gizlendi";
            const redMi = tur.includes("red");
            return {
                href: `pages/yazar-panel.html?duzenle=${encodeURIComponent(haberId)}`,
                linkVar: true,
                butonMetni: "HABERİ DÜZENLE",
                turEtiket: revizeMi
                    ? "Revize İstendi"
                    : (gizlendiMi ? "Görünürlük Kapatıldı" : (redMi ? "İptal Edildi" : "Haber Düzenleme")),
                turSinif: revizeMi
                    ? "text-bg-warning text-dark"
                    : (gizlendiMi ? "text-bg-secondary" : "text-bg-danger"),
                gorselliMi: Boolean(bildirim && bildirim.gorsel),
                ikonSinif: gizlendiMi ? "bi-eye-slash-fill" : "bi-pencil-square",
                kartEtiket: revizeMi ? "Revize" : (gizlendiMi ? "Gizli" : (redMi ? "İptal" : "Düzenleme"))
            };
        }

        return {
            href: null,
            linkVar: false,
            butonMetni: "",
            turEtiket: "Sistem Bildirimi",
            turSinif: "BildirimTurRozetHaber",
            gorselliMi: false,
            ikonSinif: "bi-bell-fill",
            kartEtiket: "Sistem Bildirimi"
        };
    }

    function tabloSatiriOlustur(bildirim) {
        const okunduMu = Boolean(bildirim.okundu || bildirim.okunduMu);
        const tr = document.createElement("tr");
        tr.className = okunduMu ? "BildirimOkunduSatir" : "BildirimOkunmamisSatir";

        const hedef = bildirimHedefBilgisi(bildirim);

        // Sol hücre: Görsel (Son Yazılar tablosu ile birebir aynı hücre yapısı)
        const gorselTd = document.createElement("td");
        gorselTd.className = "TabloGorselHucre";

        if (hedef.gorselliMi && hedef.linkVar) {
            const gorselLink = document.createElement("a");
            gorselLink.href = hedef.href;
            if (!okunduMu) {
                gorselLink.addEventListener("click", () => bildirimOkunduDegistir(bildirim.id, true));
            }

            const img = document.createElement("img");
            img.src = bildirim.gorsel || "img/teknoloji_resim1.jpg";
            img.alt = bildirim.baslik || "Haber görseli";
            img.className = "rounded-3 TabloGorsel";
            gorselLink.appendChild(img);
            gorselTd.appendChild(gorselLink);
        } else {
            const kutu = document.createElement("div");
            kutu.className = "BildirimYazarGorselKutu";

            const ikonKutu = document.createElement("div");
            ikonKutu.className = "BildirimYazarGorselIkon";
            const ikon = document.createElement("i");
            ikon.className = `bi ${hedef.ikonSinif}`;
            ikonKutu.appendChild(ikon);

            const etiket = document.createElement("span");
            etiket.className = "fw-bold small text-uppercase";
            etiket.textContent = hedef.kartEtiket;

            kutu.appendChild(ikonKutu);
            kutu.appendChild(etiket);
            gorselTd.appendChild(kutu);
        }

        // Sağ hücre: İçerik (Son Yazılar tablosu ile aynı meta, başlık, özet ve alt satır)
        const icerikTd = document.createElement("td");
        icerikTd.className = "TabloIcerikHucre";

        const metaDiv = document.createElement("div");
        metaDiv.className = "d-flex flex-wrap align-items-center gap-2 small TabloMeta mb-2";

        const durumBadge = document.createElement("span");
        durumBadge.className = okunduMu
            ? "badge BildirimDurumRozetOkundu text-uppercase px-2 py-1"
            : "badge BildirimDurumRozetYeni text-uppercase px-2 py-1";
        durumBadge.textContent = okunduMu ? "Okundu" : "Yeni";

        const turBadge = document.createElement("span");
        turBadge.className = `badge ${hedef.turSinif} text-uppercase px-2 py-1`;
        turBadge.textContent = hedef.turEtiket;

        const katBadge = document.createElement("span");
        katBadge.className = "badge EditorRozet text-uppercase px-2 py-1";
        katBadge.textContent = bildirim.kategoriAdi || hedef.kartEtiket;

        const tarihSpan = document.createElement("span");
        tarihSpan.innerHTML = '<i class="bi bi-clock me-1"></i>';
        tarihSpan.appendChild(document.createTextNode(bildirim.goreceliTarih || bildirim.tarih || "Bugün"));

        metaDiv.appendChild(durumBadge);
        metaDiv.appendChild(turBadge);
        metaDiv.appendChild(katBadge);
        metaDiv.appendChild(tarihSpan);

        const h3 = document.createElement("h3");
        h3.className = "h5 fw-bold mb-2";
        if (hedef.linkVar) {
            const baslikLink = document.createElement("a");
            baslikLink.href = hedef.href;
            baslikLink.className = "text-decoration-none TabloBaslikLink";
            baslikLink.textContent = bildirim.baslik || "Yeni Bildirim";
            if (!okunduMu) {
                baslikLink.addEventListener("click", () => bildirimOkunduDegistir(bildirim.id, true));
            }
            h3.appendChild(baslikLink);
        } else {
            const baslikSpan = document.createElement("span");
            baslikSpan.className = "TabloBaslikLink";
            baslikSpan.textContent = bildirim.baslik || "Bildirim";
            h3.appendChild(baslikSpan);
        }

        const ozetP = document.createElement("p");
        ozetP.className = "small TabloOzet mb-3";
        ozetP.textContent = bildirim.ozet || bildirim.mesaj || "";

        const altSatir = document.createElement("div");
        altSatir.className = "d-flex justify-content-between align-items-center flex-wrap gap-2";

        const gonderenKutu = document.createElement("div");
        gonderenKutu.className = "d-flex align-items-center gap-2";

        const avatar = document.createElement("span");
        avatar.className = "YazarYuvarlakLogo";
        avatar.textContent = (bildirim.yazar && bildirim.yazar.basHarf) ? bildirim.yazar.basHarf : "TB";

        const gonderenAd = document.createElement("span");
        gonderenAd.className = "fw-semibold small";
        gonderenAd.textContent = (bildirim.yazar && bildirim.yazar.ad) ? bildirim.yazar.ad : "Tekno Bilim Dünyası";

        gonderenKutu.appendChild(avatar);
        gonderenKutu.appendChild(gonderenAd);

        const aksiyonlar = document.createElement("div");
        aksiyonlar.className = "d-flex flex-wrap align-items-center gap-2";

        if (hedef.linkVar) {
            const okuLink = document.createElement("a");
            okuLink.href = hedef.href;
            okuLink.className = "btn btn-sm px-3 fw-semibold DevaminiOkuBtn";
            okuLink.textContent = hedef.butonMetni;
            if (!okunduMu) {
                okuLink.addEventListener("click", () => bildirimOkunduDegistir(bildirim.id, true));
            }
            aksiyonlar.appendChild(okuLink);
        }

        const okunduBtn = document.createElement("button");
        okunduBtn.type = "button";
        okunduBtn.className = "btn btn-sm px-3 fw-semibold BildirimOkunduBtn";
        if (okunduMu) {
            okunduBtn.innerHTML = '<i class="bi bi-envelope me-1"></i>OKUNMADI YAP';
            okunduBtn.addEventListener("click", () => {
                bildirimOkunduDegistir(bildirim.id, false);
                bildirimleriCiz();
            });
        } else {
            okunduBtn.innerHTML = '<i class="bi bi-check2 me-1"></i>OKUNDU İŞARETLE';
            okunduBtn.addEventListener("click", () => {
                bildirimOkunduDegistir(bildirim.id, true);
                bildirimleriCiz();
            });
        }
        aksiyonlar.appendChild(okunduBtn);

        const silBtn = document.createElement("button");
        silBtn.type = "button";
        silBtn.className = "btn btn-sm px-3 fw-semibold BildirimSilBtn";
        silBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>SİL';
        silBtn.addEventListener("click", () => {
            bildirimSil(bildirim.id);
            bildirimleriCiz();
        });
        aksiyonlar.appendChild(silBtn);

        altSatir.appendChild(gonderenKutu);
        altSatir.appendChild(aksiyonlar);

        icerikTd.appendChild(metaDiv);
        icerikTd.appendChild(h3);
        icerikTd.appendChild(ozetP);
        icerikTd.appendChild(altSatir);

        tr.appendChild(gorselTd);
        tr.appendChild(icerikTd);
        return tr;
    }

    function bildirimleriCiz() {
        if (!tbodyEl) return;

        const tumBildirimler = kullaniciBildirimleriniGetir();
        const okunmamisSayisi = tumBildirimler.filter((b) => !b.okundu && !b.okunduMu).length;
        const okunanSayisi = tumBildirimler.length - okunmamisSayisi;

        if (okunmamisRozetEl) {
            okunmamisRozetEl.textContent = okunmamisSayisi > 0
                ? `${okunmamisSayisi} Okunmamış / ${tumBildirimler.length} Toplam`
                : `${tumBildirimler.length} Bildirim (Tümü Okundu)`;
        }

        if (tumunuOkunduBtn) tumunuOkunduBtn.disabled = okunmamisSayisi === 0;
        if (okunanlariSilBtn) okunanlariSilBtn.disabled = okunanSayisi === 0;

        const yazarSurecTurleri = [
            "haber_onaylandi",
            "haber_yayinlandi",
            "revize_istegi",
            "haber_reddedildi",
            "duzenleme_reddedildi",
            "haber_gizlendi"
        ];
        const suzulmus = tumBildirimler.filter((b) => {
            const tur = String((b && (b.tur || b.tip)) || "").toLowerCase();
            if (aktifFiltre === "okunmamis") return !b.okundu && !b.okunduMu;
            if (aktifFiltre === "okunmamis_haber") return tur === "okunmamis_haber";
            if (aktifFiltre === "yazar_surecleri") return yazarSurecTurleri.includes(tur);
            if (aktifFiltre === "yazar_atama") return tur === "yazar_atama";
            return true;
        });

        tbodyEl.replaceChildren();

        if (suzulmus.length === 0) {
            const bosTr = document.createElement("tr");
            const bosTd = document.createElement("td");
            bosTd.colSpan = 2;
            bosTd.className = "text-center py-5 opacity-75";
            bosTd.innerHTML = '<i class="bi bi-inbox fs-2 d-block mb-2"></i>Bu filtreye uygun bildirim bulunmuyor.';
            bosTr.appendChild(bosTd);
            tbodyEl.appendChild(bosTr);
            return;
        }

        suzulmus.forEach((b) => {
            tbodyEl.appendChild(tabloSatiriOlustur(b));
        });
    }

    filtreButonlari.forEach((btn) => {
        btn.addEventListener("click", () => {
            aktifFiltre = btn.getAttribute("data-bildirim-filtre") || "tumu";
            filtreButonlari.forEach((b) => b.classList.toggle("Aktif", b === btn));
            bildirimleriCiz();
        });
    });

    if (tumunuOkunduBtn) {
        tumunuOkunduBtn.addEventListener("click", () => {
            tumunuOkunduYap();
            bildirimleriCiz();
        });
    }

    if (okunanlariSilBtn) {
        okunanlariSilBtn.addEventListener("click", () => {
            okunanlariSil();
            bildirimleriCiz();
        });
    }

    window.addEventListener("tbd:bildirimlerDegisti", bildirimleriCiz);

    baslangicBildirimleriniHazirla();
    bildirimleriCiz();
});
