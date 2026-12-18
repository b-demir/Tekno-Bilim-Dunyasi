// Ana sayfa denetleyicisi:
// Yerel haber verilerinden (varsayilan-veriler.js + localStorage) manşet carousel, editörün seçimi ve filtrelenebilir son yazılar tablosunu oluşturur.

document.addEventListener("DOMContentLoaded", async function () {
    if (!window.VeriYoneticisi) {
        return;
    }

    await window.VeriYoneticisi.hazirla();

    const mansetIcerik = document.getElementById("manset_carousel_icerik");
    const editorIcerik = document.getElementById("editor_secimi_icerik");
    const sonYazilarTbody = document.getElementById("son_yazilar_tbody");
    const sonucRozeti = document.getElementById("sonuc_sayisi_rozeti");
    const dahaFazlaAlani = document.getElementById("daha_fazla_alani");
    const dahaFazlaYukleBtn = document.getElementById("daha_fazla_yukle_btn");

    const SAYFA_BOYUTU = 10;
    let gorunenSayi = SAYFA_BOYUTU;

    function haberDetayLinki(haber) {
        return `pages/haber-detay.html?id=${encodeURIComponent(haber.id)}`;
    }

    function kapakUrlGetir(haber) {
        return window.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel);
    }

    function kapakAltGetir(haber) {
        return (haber.kapakGorsel && haber.kapakGorsel.alt) ? haber.kapakGorsel.alt : haber.baslik;
    }

    // ==================== 1. MANŞET CAROUSEL ====================
    function mansetCarouselCiz() {
        if (!mansetIcerik) return;

        const tumHaberler = window.VeriYoneticisi.tumHaberleriGetir(true);
        let mansetHaberleri = tumHaberler
            .filter((h) => h.yerlesim && h.yerlesim.manset)
            .sort((a, b) => Number(a.yerlesim.mansetOncelik || 99) - Number(b.yerlesim.mansetOncelik || 99));

        if (mansetHaberleri.length === 0) {
            mansetHaberleri = tumHaberler.slice(0, 5);
        }

        mansetIcerik.replaceChildren();

        // Her slayt 1 büyük + en fazla 4 küçük kart (toplam 5 haber) içerir
        for (let i = 0; i < mansetHaberleri.length; i += 5) {
            const grup = mansetHaberleri.slice(i, i + 5);
            const buyukHaber = grup[0];
            const kucukHaberler = grup.slice(1);

            const slayt = document.createElement("div");
            slayt.className = `carousel-item${i === 0 ? " active" : ""}`;
            slayt.setAttribute("data-bs-interval", "6000");

            const row = document.createElement("div");
            row.className = "row g-2";

            // Sol büyük kart
            const solKolon = document.createElement("div");
            solKolon.className = kucukHaberler.length > 0 ? "col-12 col-lg-6" : "col-12";
            solKolon.appendChild(mansetKartOlustur(buyukHaber, true));
            row.appendChild(solKolon);

            // Sağ 2x2 küçük kartlar
            if (kucukHaberler.length > 0) {
                const sagKolon = document.createElement("div");
                sagKolon.className = "col-12 col-lg-6";

                const icRow = document.createElement("div");
                icRow.className = "row g-2";

                kucukHaberler.forEach((haber) => {
                    const kucukKolon = document.createElement("div");
                    kucukKolon.className = "col-6";
                    kucukKolon.appendChild(mansetKartOlustur(haber, false));
                    icRow.appendChild(kucukKolon);
                });

                sagKolon.appendChild(icRow);
                row.appendChild(sagKolon);
            }

            slayt.appendChild(row);
            mansetIcerik.appendChild(slayt);
        }
    }

    function mansetKartOlustur(haber, buyukMu) {
        const article = document.createElement("article");
        article.className = `card text-bg-dark border-0 shadow-sm MansetKart ${buyukMu ? "MansetBuyuk" : "MansetKucuk"}`;

        const img = document.createElement("img");
        img.src = kapakUrlGetir(haber);
        img.alt = kapakAltGetir(haber);
        img.className = "card-img MansetGorsel";
        article.appendChild(img);

        const overlay = document.createElement("div");
        overlay.className = `card-img-overlay d-flex flex-column justify-content-end ${buyukMu ? "MansetOverlay" : "MansetOverlayKucuk"}`;

        const rozetKutu = document.createElement("div");
        rozetKutu.className = `${buyukMu ? "mb-2" : "mb-1"} d-flex flex-wrap gap-1`;
        const katAdlari = Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
            ? haber.kategoriAdlari
            : [haber.kategoriAdi || "Genel"];
        katAdlari.forEach((katAd) => {
            const rozet = document.createElement("span");
            rozet.className = "badge EditorRozet text-uppercase px-2 py-1";
            rozet.textContent = katAd;
            rozetKutu.appendChild(rozet);
        });
        overlay.appendChild(rozetKutu);

        const baslik = document.createElement(buyukMu ? "h2" : "h3");
        baslik.className = `card-title fw-bold ${buyukMu ? "mb-2 MansetBaslikBuyuk" : "mb-0 MansetBaslikKucuk"}`;

        const link = document.createElement("a");
        link.href = haberDetayLinki(haber);
        link.className = "text-white text-decoration-none stretched-link";
        link.textContent = haber.baslik;
        baslik.appendChild(link);
        overlay.appendChild(baslik);

        if (buyukMu) {
            const ozet = document.createElement("p");
            ozet.className = "card-text EditorOzet d-none d-sm-block mb-2";
            ozet.textContent = haber.ozet || "";
            overlay.appendChild(ozet);

            const yazarSatiri = document.createElement("div");
            yazarSatiri.className = "d-flex align-items-center gap-2 mt-1";

            const avatar = document.createElement("span");
            avatar.className = "YazarYuvarlakLogo";
            avatar.textContent = (haber.yazar && haber.yazar.basHarf) ? haber.yazar.basHarf : "TB";

            const yazarAd = document.createElement("span");
            yazarAd.className = "small fw-semibold text-white";
            yazarAd.textContent = (haber.yazar && haber.yazar.ad) ? haber.yazar.ad : "Tekno Bilim";

            yazarSatiri.appendChild(avatar);
            yazarSatiri.appendChild(yazarAd);
            overlay.appendChild(yazarSatiri);
        }

        article.appendChild(overlay);
        return article;
    }

    // ==================== 2. SON YAZILAR TABLOSU & SAYFALAMA ====================
    function sonYazilariCiz() {
        if (!sonYazilarTbody) return;

        const tumYazilar = window.VeriYoneticisi.tumHaberleriGetir(true);
        const gosterilecekler = tumYazilar.slice(0, gorunenSayi);
        const kalanSayi = Math.max(0, tumYazilar.length - gosterilecekler.length);

        if (sonucRozeti) {
            sonucRozeti.textContent = kalanSayi > 0
                ? `${gosterilecekler.length} / ${tumYazilar.length} Haber`
                : `${tumYazilar.length} Haber`;
        }

        if (dahaFazlaAlani && dahaFazlaYukleBtn) {
            if (kalanSayi > 0) {
                dahaFazlaAlani.classList.remove("d-none");
                dahaFazlaYukleBtn.textContent = `DAHA FAZLA YÜKLE (${kalanSayi} haber daha)`;
            } else {
                dahaFazlaAlani.classList.add("d-none");
            }
        }

        sonYazilarTbody.replaceChildren();

        if (tumYazilar.length === 0) {
            const bosTr = document.createElement("tr");
            const bosTd = document.createElement("td");
            bosTd.colSpan = 2;
            bosTd.className = "text-center py-5";
            bosTd.textContent = "Henüz yayınlanmış haber bulunmuyor.";
            bosTr.appendChild(bosTd);
            sonYazilarTbody.appendChild(bosTr);
            return;
        }

        gosterilecekler.forEach((haber) => {
            const tr = document.createElement("tr");

            // Sol hücre: görsel
            const gorselTd = document.createElement("td");
            gorselTd.className = "TabloGorselHucre";

            const gorselLink = document.createElement("a");
            gorselLink.href = haberDetayLinki(haber);

            const img = document.createElement("img");
            img.src = kapakUrlGetir(haber);
            img.alt = kapakAltGetir(haber);
            img.className = "rounded-3 TabloGorsel";
            gorselLink.appendChild(img);
            gorselTd.appendChild(gorselLink);

            // Sağ hücre: içerik
            const icerikTd = document.createElement("td");
            icerikTd.className = "TabloIcerikHucre";

            const metaDiv = document.createElement("div");
            metaDiv.className = "d-flex flex-wrap align-items-center gap-3 small TabloMeta mb-2";

            const katAdlari = Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
                ? haber.kategoriAdlari
                : [haber.kategoriAdi || "Genel"];
            katAdlari.forEach((katAd) => {
                const katBadge = document.createElement("span");
                katBadge.className = "badge EditorRozet text-uppercase px-2 py-1";
                katBadge.textContent = katAd;
                metaDiv.appendChild(katBadge);
            });

            const tarihSpan = document.createElement("span");
            tarihSpan.innerHTML = `<i class="bi bi-clock me-1"></i>`;
            tarihSpan.appendChild(document.createTextNode(haber.goreceliTarih || haber.yayinTarihiMetin || ""));

            const okunmaSpan = document.createElement("span");
            okunmaSpan.innerHTML = `<i class="bi bi-eye me-1"></i>`;
            okunmaSpan.appendChild(document.createTextNode(String(haber.goruntulenme || 0)));

            metaDiv.appendChild(tarihSpan);
            metaDiv.appendChild(okunmaSpan);

            const h3 = document.createElement("h3");
            h3.className = "h5 fw-bold mb-2";
            const baslikLink = document.createElement("a");
            baslikLink.href = haberDetayLinki(haber);
            baslikLink.className = "text-decoration-none TabloBaslikLink";
            baslikLink.textContent = haber.baslik;
            h3.appendChild(baslikLink);

            const ozetP = document.createElement("p");
            ozetP.className = "small TabloOzet mb-3";
            ozetP.textContent = haber.ozet || "";

            const altSatir = document.createElement("div");
            altSatir.className = "d-flex justify-content-between align-items-center flex-wrap gap-2";

            const yazarKutu = document.createElement("div");
            yazarKutu.className = "d-flex align-items-center gap-2";

            const avatar = document.createElement("span");
            avatar.className = "YazarYuvarlakLogo";
            avatar.textContent = (haber.yazar && haber.yazar.basHarf) ? haber.yazar.basHarf : "TB";

            const yazarAd = document.createElement("span");
            yazarAd.className = "fw-semibold small";
            yazarAd.textContent = (haber.yazar && haber.yazar.ad) ? haber.yazar.ad : "Tekno Bilim";

            yazarKutu.appendChild(avatar);
            yazarKutu.appendChild(yazarAd);

            const devamBtn = document.createElement("a");
            devamBtn.href = haberDetayLinki(haber);
            devamBtn.className = "btn btn-sm px-3 py-2 fw-semibold DevaminiOkuBtn";
            devamBtn.textContent = "DEVAMINI OKU";

            altSatir.appendChild(yazarKutu);
            altSatir.appendChild(devamBtn);

            icerikTd.appendChild(metaDiv);
            icerikTd.appendChild(h3);
            icerikTd.appendChild(ozetP);
            icerikTd.appendChild(altSatir);

            tr.appendChild(gorselTd);
            tr.appendChild(icerikTd);
            sonYazilarTbody.appendChild(tr);
        });
    }

    // ==================== 3. EDİTÖRÜN SEÇİMİ CAROUSEL ====================
    function editorSecimiCiz() {
        if (!editorIcerik) return;

        const tumHaberler = window.VeriYoneticisi.tumHaberleriGetir(true);
        let editorHaberleri = tumHaberler.filter((h) => h.yerlesim && h.yerlesim.editorSecimi);

        if (editorHaberleri.length === 0) {
            editorHaberleri = tumHaberler.slice(0, 3);
        }

        editorIcerik.replaceChildren();

        for (let i = 0; i < editorHaberleri.length; i += 3) {
            const grup = editorHaberleri.slice(i, i + 3);
            const slayt = document.createElement("div");
            slayt.className = `carousel-item${i === 0 ? " active" : ""}`;

            const row = document.createElement("div");
            row.className = "row row-cols-1 row-cols-md-3 g-3";

            grup.forEach((haber) => {
                const col = document.createElement("div");
                col.className = "col";

                const card = document.createElement("article");
                card.className = "card text-bg-dark border-0 shadow-sm EditorKart";

                const img = document.createElement("img");
                img.src = kapakUrlGetir(haber);
                img.alt = kapakAltGetir(haber);
                img.className = "card-img EditorGorsel";
                card.appendChild(img);

                const overlay = document.createElement("div");
                overlay.className = "card-img-overlay d-flex flex-column justify-content-end EditorOverlay";

                const rozetKutu = document.createElement("div");
                rozetKutu.className = "mb-2 d-flex flex-wrap gap-1";
                const katAdlari = Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
                    ? haber.kategoriAdlari
                    : [haber.kategoriAdi || "Genel"];
                katAdlari.forEach((katAd) => {
                    const rozet = document.createElement("span");
                    rozet.className = "badge EditorRozet text-uppercase px-2 py-1";
                    rozet.textContent = katAd;
                    rozetKutu.appendChild(rozet);
                });
                overlay.appendChild(rozetKutu);

                const baslik = document.createElement("h3");
                baslik.className = "card-title h5 fw-bold mb-2";
                const link = document.createElement("a");
                link.href = haberDetayLinki(haber);
                link.className = "text-white text-decoration-none stretched-link";
                link.textContent = haber.baslik;
                baslik.appendChild(link);
                overlay.appendChild(baslik);

                const ozet = document.createElement("p");
                ozet.className = "card-text EditorOzet mb-2";
                ozet.textContent = haber.ozet || "";
                overlay.appendChild(ozet);

                const yazarSatiri = document.createElement("div");
                yazarSatiri.className = "d-flex align-items-center gap-2 mt-1";

                const avatar = document.createElement("span");
                avatar.className = "YazarYuvarlakLogo";
                avatar.textContent = (haber.yazar && haber.yazar.basHarf) ? haber.yazar.basHarf : "TB";

                const yazarAd = document.createElement("span");
                yazarAd.className = "small fw-semibold text-white";
                yazarAd.textContent = (haber.yazar && haber.yazar.ad) ? haber.yazar.ad : "Tekno Bilim";

                yazarSatiri.appendChild(avatar);
                yazarSatiri.appendChild(yazarAd);
                overlay.appendChild(yazarSatiri);

                card.appendChild(overlay);
                col.appendChild(card);
                row.appendChild(col);
            });

            slayt.appendChild(row);
            editorIcerik.appendChild(slayt);
        }
    }

    // ==================== BAŞLANGIÇ VE OLAY DİNLEYİCİLERİ ====================
    if (dahaFazlaYukleBtn) {
        dahaFazlaYukleBtn.addEventListener("click", function () {
            gorunenSayi += SAYFA_BOYUTU;
            sonYazilariCiz();
        });
    }

    mansetCarouselCiz();
    sonYazilariCiz();
    editorSecimiCiz();
});
