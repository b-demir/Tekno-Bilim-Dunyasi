// Haber detay sayfası denetleyicisi:
// JSON + localStorage üzerinden haberi okur, esnek icerikBloklari dizisini render eder, yorumları ve yan menüyü yönetir.

document.addEventListener("DOMContentLoaded", async function () {
    if (!window.VeriYoneticisi) return;

    await window.VeriYoneticisi.hazirla();

    const params = new URLSearchParams(window.location.search);
    const idVeyaSlug = params.get("id") || params.get("slug");

    let haber = idVeyaSlug ? window.VeriYoneticisi.haberGetir(idVeyaSlug) : null;
    if (!haber) {
        const tum = window.VeriYoneticisi.tumHaberleriGetir(true);
        haber = tum[0] || null;
    }

    const toastEl = document.getElementById("detay_bildirim_toast");
    const toastMetin = document.getElementById("detay_toast_metin");

    function toastGoster(mesaj) {
        if (!toastEl || !toastMetin || typeof bootstrap === "undefined") return;
        toastMetin.textContent = mesaj;
        bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3800 }).show();
    }

    if (!haber) {
        document.getElementById("detay_baslik").textContent = "Haber bulunamadı";
        document.getElementById("detay_ozet").textContent = "Aradığınız içerik kaldırılmış veya mevcut değil.";
        return;
    }

    // Oturum başına 1 kez görüntülenme sayısını artır
    const okumaOturumAnahtari = `tbd_okundu_${haber.id}`;
    if (!sessionStorage.getItem(okumaOturumAnahtari)) {
        const guncelSayi = window.VeriYoneticisi.goruntulenmeArtir(haber.id);
        if (guncelSayi !== null) {
            haber.goruntulenme = guncelSayi;
        }
        sessionStorage.setItem(okumaOturumAnahtari, "1");
    }

    // Sayfa başlığı ve breadcrumb
    document.title = `${haber.baslik} | Tekno Bilim Dünyası`;
    const bcKat = document.getElementById("detay_breadcrumb_kategori");
    const bcBaslik = document.getElementById("detay_breadcrumb_baslik");
    if (bcKat) {
        bcKat.textContent = haber.kategoriAdi || "Haberler";
        bcKat.href = `pages/kategoriler.html?kategori=${encodeURIComponent(haber.kategoriId)}`;
    }
    if (bcBaslik) {
        bcBaslik.textContent = haber.baslik.length > 48 ? haber.baslik.slice(0, 48) + "..." : haber.baslik;
    }

    // Üst makale bilgileri (çoklu kategori desteği)
    const katRozetlerKapsayici = document.getElementById("detay_kategori_rozetler");
    const katIdler = Array.isArray(haber.kategoriIdler) && haber.kategoriIdler.length > 0
        ? haber.kategoriIdler
        : (haber.kategoriId ? [haber.kategoriId] : []);
    const katAdlar = Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
        ? haber.kategoriAdlari
        : [haber.kategoriAdi || "Genel"];

    if (katRozetlerKapsayici) {
        katRozetlerKapsayici.replaceChildren();
        katAdlar.forEach((katAd, i) => {
            const katId = katIdler[i] || haber.kategoriId;
            const a = document.createElement("a");
            a.href = katId ? `pages/kategoriler.html?kategori=${encodeURIComponent(katId)}` : "pages/kategoriler.html";
            a.className = "badge EditorRozet text-uppercase text-decoration-none px-3 py-2";
            a.textContent = katAd;
            katRozetlerKapsayici.appendChild(a);
        });
    } else {
        const tekRozet = document.getElementById("detay_kategori_rozet");
        if (tekRozet) tekRozet.textContent = katAdlar.join(" • ");
    }
    document.getElementById("detay_baslik").textContent = haber.baslik;
    document.getElementById("detay_ozet").textContent = haber.ozet || "";
    document.getElementById("detay_yazar_avatar").textContent = (haber.yazar && haber.yazar.basHarf) ? haber.yazar.basHarf : "TB";
    document.getElementById("detay_yazar_ad").textContent = (haber.yazar && haber.yazar.ad) ? haber.yazar.ad : "Tekno Bilim";
    document.getElementById("detay_tarih").textContent = haber.yayinTarihiMetin || haber.goreceliTarih || "-";
    document.getElementById("detay_okuma_suresi").textContent = haber.okumaSuresi || "3 dk okuma";
    document.getElementById("detay_goruntulenme").textContent = String(haber.goruntulenme || 0);

    // Kapak görseli
    const kapakFigure = document.getElementById("detay_kapak_figure");
    const kapakImg = document.getElementById("detay_kapak_img");
    const kapakAciklama = document.getElementById("detay_kapak_aciklama");
    if (haber.kapakGorsel) {
        kapakImg.src = window.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel);
        kapakImg.alt = haber.kapakGorsel.alt || haber.baslik;
        if (haber.kapakGorsel.aciklama) {
            kapakAciklama.textContent = haber.kapakGorsel.aciklama;
            kapakAciklama.classList.remove("d-none");
        } else {
            kapakAciklama.classList.add("d-none");
        }
    } else if (kapakFigure) {
        kapakFigure.classList.add("d-none");
    }

    // ==================== ESNEK İÇERİK BLOKLARI OLUŞTURUCU ====================
    function gorselFigureOlustur(gorselVeri, hizalama) {
        const figure = document.createElement("figure");
        const hizaSinif = hizalama ? `hiza-${hizalama}` : "hiza-tam";
        figure.className = `hd-blok-gorsel ${hizaSinif}`;

        const img = document.createElement("img");
        img.src = window.VeriYoneticisi.gorselUrlCoz(gorselVeri);
        img.alt = (gorselVeri && gorselVeri.alt) ? gorselVeri.alt : haber.baslik;
        img.className = "img-fluid rounded-3 border";
        figure.appendChild(img);

        if (gorselVeri && gorselVeri.aciklama) {
            const caption = document.createElement("figcaption");
            caption.className = "small text-body-secondary text-center mt-2";
            caption.textContent = gorselVeri.aciklama;
            figure.appendChild(caption);
        }

        return figure;
    }

    function icerikBloklariniOlustur(bloklar) {
        const kapsayici = document.getElementById("detay_icerik_bloklari");
        if (!kapsayici) return;
        kapsayici.replaceChildren();

        if (!Array.isArray(bloklar) || bloklar.length === 0) {
            const p = document.createElement("p");
            p.textContent = haber.ozet || "";
            kapsayici.appendChild(p);
            return;
        }

        bloklar.forEach((blok) => {
            if (!blok || !blok.tip) return;

            switch (blok.tip) {
                case "paragraf": {
                    const p = document.createElement("p");
                    p.className = "lh-lg mb-3";
                    p.textContent = blok.metin || "";
                    kapsayici.appendChild(p);
                    break;
                }

                case "alt_baslik": {
                    const h2 = document.createElement("h2");
                    h2.className = "h4 fw-bold text-primary-emphasis mt-4 mb-3";
                    h2.textContent = blok.metin || "";
                    kapsayici.appendChild(h2);
                    break;
                }

                case "gorsel": {
                    const fig = gorselFigureOlustur(blok.gorsel, blok.hizalama || "tam");
                    kapsayici.appendChild(fig);
                    break;
                }

                case "alinti": {
                    const bq = document.createElement("blockquote");
                    bq.className = "blockquote bg-body-tertiary border-start border-4 border-primary rounded-3 p-4 my-4";
                    bq.style.clear = "both";

                    const p = document.createElement("p");
                    p.className = "fs-6 fst-italic mb-2";
                    p.textContent = `"${blok.metin || ""}"`;
                    bq.appendChild(p);

                    if (blok.kaynak) {
                        const footer = document.createElement("footer");
                        footer.className = "blockquote-footer mb-0";
                        footer.textContent = blok.kaynak;
                        bq.appendChild(footer);
                    }
                    kapsayici.appendChild(bq);
                    break;
                }

                case "liste": {
                    const listeEl = document.createElement(blok.listeTipi === "numarali" ? "ol" : "ul");
                    listeEl.className = "mb-4 ps-4";
                    (blok.ogeler || []).forEach((oge) => {
                        if (!String(oge || "").trim()) return;
                        const li = document.createElement("li");
                        li.className = "mb-2";
                        li.textContent = oge;
                        listeEl.appendChild(li);
                    });
                    kapsayici.appendChild(listeEl);
                    break;
                }

                case "bilgi_kutusu": {
                    const kutu = document.createElement("div");
                    const stilSinif = `stil-${blok.stil || "info"}`;
                    kutu.className = `hd-bilgi-kutusu ${stilSinif} rounded-3 p-3 p-md-4 my-4`;

                    if (blok.baslik) {
                        const baslik = document.createElement("div");
                        baslik.className = "fw-bold mb-1 d-flex align-items-center gap-2";
                        const ikon = document.createElement("i");
                        ikon.className = blok.stil === "warning"
                            ? "bi bi-exclamation-triangle-fill"
                            : (blok.stil === "success" ? "bi bi-check-circle-fill" : "bi bi-info-circle-fill");
                        baslik.appendChild(ikon);
                        baslik.appendChild(document.createTextNode(blok.baslik));
                        kutu.appendChild(baslik);
                    }

                    const metin = document.createElement("p");
                    metin.className = "small mb-0";
                    metin.textContent = blok.metin || "";
                    kutu.appendChild(metin);
                    kapsayici.appendChild(kutu);
                    break;
                }

                case "kod": {
                    const kutu = document.createElement("div");
                    kutu.className = "hd-kod-blok rounded-3 p-3 my-4";

                    if (blok.baslik) {
                        const baslik = document.createElement("div");
                        baslik.className = "small fw-bold mb-2 opacity-75";
                        baslik.textContent = blok.baslik;
                        kutu.appendChild(baslik);
                    }

                    const pre = document.createElement("pre");
                    const code = document.createElement("code");
                    code.textContent = blok.icerik || "";
                    pre.appendChild(code);
                    kutu.appendChild(pre);
                    kapsayici.appendChild(kutu);
                    break;
                }

                case "galeri": {
                    const galeriOgeleri = Array.isArray(blok.ogeler) ? blok.ogeler : [];
                    if (galeriOgeleri.length === 0) break;

                    const row = document.createElement("div");
                    row.className = "row g-3 my-3";
                    row.style.clear = "both";

                    galeriOgeleri.forEach((oge) => {
                        const col = document.createElement("div");
                        col.className = galeriOgeleri.length === 1 ? "col-12" : "col-12 col-sm-6";

                        const fig = document.createElement("figure");
                        fig.className = "mb-0";

                        const img = document.createElement("img");
                        img.src = window.VeriYoneticisi.gorselUrlCoz(oge);
                        img.alt = oge.alt || haber.baslik;
                        img.className = "rounded-3 border hd-galeri-gorsel";
                        fig.appendChild(img);

                        if (oge.aciklama) {
                            const cap = document.createElement("figcaption");
                            cap.className = "small text-body-secondary text-center mt-2";
                            cap.textContent = oge.aciklama;
                            fig.appendChild(cap);
                        }

                        col.appendChild(fig);
                        row.appendChild(col);
                    });

                    kapsayici.appendChild(row);
                    break;
                }
            }
        });
    }

    icerikBloklariniOlustur(haber.icerikBloklari);

    // Etiketler
    const etiketKapsayici = document.getElementById("detay_etiketler");
    if (etiketKapsayici) {
        etiketKapsayici.replaceChildren();
        const etiketListesi = Array.isArray(haber.etiketler) ? haber.etiketler : [];
        if (etiketListesi.length === 0) {
            etiketKapsayici.classList.add("d-none");
        } else {
            const baslikSpan = document.createElement("span");
            baslikSpan.className = "small text-body-secondary me-1";
            baslikSpan.innerHTML = `<i class="bi bi-tags me-1"></i>Etiketler:`;
            etiketKapsayici.appendChild(baslikSpan);

            etiketListesi.forEach((etiket) => {
                const temiz = String(etiket).replace(/^#/, "");
                const a = document.createElement("a");
                a.href = `pages/kategoriler.html?ara=${encodeURIComponent(temiz)}`;
                a.className = "badge rounded-pill text-bg-secondary text-decoration-none px-3 py-2";
                a.textContent = `#${temiz}`;
                etiketKapsayici.appendChild(a);
            });
        }
    }

    // Paylaşım butonları
    const paylasX = document.getElementById("paylas_x_btn");
    const paylasLinkedin = document.getElementById("paylas_linkedin_btn");
    const paylasKopyala = document.getElementById("paylas_kopyala_btn");

    if (paylasX) {
        paylasX.addEventListener("click", () => {
            const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(haber.baslik)}&url=${encodeURIComponent(window.location.href)}`;
            window.open(url, "_blank", "noopener");
        });
    }
    if (paylasLinkedin) {
        paylasLinkedin.addEventListener("click", () => {
            const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`;
            window.open(url, "_blank", "noopener");
        });
    }
    if (paylasKopyala) {
        paylasKopyala.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(window.location.href);
                toastGoster("Haber bağlantısı panoya kopyalandı.");
            } catch {
                toastGoster("Bağlantı kopyalandı: " + window.location.href);
            }
        });
    }

    // ==================== YORUMLAR ====================
    const yorumBaslik = document.getElementById("yorum_baslik");
    const yorumListesi = document.getElementById("yorum_listesi");
    const yorumFormu = document.getElementById("yorum_formu");
    const yorumAdInput = document.getElementById("yorum_ad");
    const yorumEpostaInput = document.getElementById("yorum_eposta");
    const yorumMetinInput = document.getElementById("yorum_metin");

    function yorumlariCiz(yorumlar) {
        const liste = Array.isArray(yorumlar) ? yorumlar : [];
        if (yorumBaslik) {
            yorumBaslik.textContent = `Yorumlar (${liste.length})`;
        }
        if (!yorumListesi) return;
        yorumListesi.replaceChildren();

        if (liste.length === 0) {
            const bos = document.createElement("p");
            bos.className = "small text-body-secondary mb-0";
            bos.textContent = "Henüz yorum yapılmamış. İlk yorumu sen bırakabilirsin.";
            yorumListesi.appendChild(bos);
            return;
        }

        liste.forEach((yorum) => {
            const kart = document.createElement("div");
            kart.className = "bg-body-tertiary border rounded-3 p-3 mb-3";

            const ust = document.createElement("div");
            ust.className = "d-flex justify-content-between mb-1";

            const yazar = document.createElement("span");
            yazar.className = "fw-semibold text-primary-emphasis";
            yazar.textContent = yorum.yazar || "Okuyucu";

            const tarih = document.createElement("span");
            tarih.className = "small text-body-secondary";
            tarih.textContent = yorum.tarih || "Az önce";

            ust.appendChild(yazar);
            ust.appendChild(tarih);

            const metin = document.createElement("p");
            metin.className = "small mb-0";
            metin.textContent = yorum.metin || "";

            kart.appendChild(ust);
            kart.appendChild(metin);
            yorumListesi.appendChild(kart);
        });
    }

    function yorumFormunuOturumlaDoldur() {
        const aktif = window.VeriYoneticisi.aktifKullaniciyiGetir();
        if (aktif && yorumAdInput && yorumEpostaInput) {
            if (!yorumAdInput.value) yorumAdInput.value = aktif.adSoyad;
            if (!yorumEpostaInput.value) yorumEpostaInput.value = aktif.eposta;
        }
    }

    yorumlariCiz(haber.yorumlar);
    yorumFormunuOturumlaDoldur();
    document.addEventListener("tbd:oturumDegisti", yorumFormunuOturumlaDoldur);

    if (yorumFormu) {
        yorumFormu.addEventListener("submit", function (olay) {
            olay.preventDefault();
            const ad = yorumAdInput.value.trim();
            const eposta = yorumEpostaInput.value.trim();
            const metin = yorumMetinInput.value.trim();

            if (ad.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta) || metin.length < 3) {
                toastGoster("Lütfen adınızı, geçerli e-posta adresinizi ve en az 3 karakterlik yorumunuzu girin.");
                return;
            }

            const sonuc = window.VeriYoneticisi.yorumEkle(haber.id, { yazar: ad, eposta, metin });
            if (sonuc.basarili) {
                yorumlariCiz(sonuc.yorumlar);
                yorumMetinInput.value = "";
                toastGoster("Yorumunuz eklendi.");
            }
        });
    }

    // ==================== YAN MENÜ ====================
    const yanAramaForm = document.getElementById("yan_menu_arama_formu");
    const yanAramaInput = document.getElementById("yan_menu_arama_input");
    if (yanAramaForm && yanAramaInput) {
        yanAramaForm.addEventListener("submit", function (olay) {
            olay.preventDefault();
            const sorgu = yanAramaInput.value.trim();
            const hedef = sorgu
                ? `pages/arama.html?q=${encodeURIComponent(sorgu)}`
                : "pages/arama.html";
            window.location.href = new URL(hedef, document.baseURI).href;
        });
    }

    // Son yazılar (en güncel 4 haber; mevcut haber hariç tutulur)
    const yanSonYazilarListe = document.getElementById("yan_menu_son_yazilar");
    if (yanSonYazilarListe) {
        const sonYazilar = window.VeriYoneticisi.tumHaberleriGetir(true)
            .filter((h) => h.id !== haber.id)
            .slice(0, 4);

        yanSonYazilarListe.replaceChildren();
        sonYazilar.forEach((h) => {
            const a = document.createElement("a");
            a.href = `pages/haber-detay.html?id=${encodeURIComponent(h.id)}`;
            a.className = "d-flex gap-3 text-decoration-none text-reset align-items-center";

            const img = document.createElement("img");
            img.src = window.VeriYoneticisi.gorselUrlCoz(h.kapakGorsel);
            img.alt = (h.kapakGorsel && h.kapakGorsel.alt) ? h.kapakGorsel.alt : h.baslik;
            img.className = "rounded-2 flex-shrink-0 hd-populer-gorsel";

            const bilgi = document.createElement("div");
            const h4 = document.createElement("h4");
            h4.className = "h6 mb-1";
            h4.textContent = h.baslik;

            const altBilgi = document.createElement("span");
            altBilgi.className = "small text-body-secondary";
            altBilgi.textContent = `${h.yayinTarihiMetin || h.goreceliTarih || ""} • ${h.kategoriAdi || "Genel"}`;

            bilgi.appendChild(h4);
            bilgi.appendChild(altBilgi);

            a.appendChild(img);
            a.appendChild(bilgi);
            yanSonYazilarListe.appendChild(a);
        });
    }

    // Yan menü kategoriler ve gerçek haber sayıları
    const yanKategoriler = document.getElementById("yan_menu_kategoriler");
    if (yanKategoriler) {
        const kategoriler = window.VeriYoneticisi.kategorileriGetir();
        const tumHaberler = window.VeriYoneticisi.tumHaberleriGetir(true);

        yanKategoriler.replaceChildren();
        kategoriler.forEach((kat) => {
            const sayi = tumHaberler.filter((h) => {
                const idler = Array.isArray(h.kategoriIdler) && h.kategoriIdler.length > 0
                    ? h.kategoriIdler
                    : (h.kategoriId ? [h.kategoriId] : []);
                return idler.includes(kat.id);
            }).length;
            if (sayi === 0) return;

            const a = document.createElement("a");
            a.href = `pages/kategoriler.html?kategori=${encodeURIComponent(kat.id)}`;
            a.className = "list-group-item list-group-item-action bg-transparent d-flex justify-content-between align-items-center px-0";

            const adSpan = document.createElement("span");
            adSpan.textContent = kat.ad;

            const sayiRozet = document.createElement("span");
            sayiRozet.className = "badge text-bg-secondary rounded-pill";
            sayiRozet.textContent = String(sayi);

            a.appendChild(adSpan);
            a.appendChild(sayiRozet);
            yanKategoriler.appendChild(a);
        });
    }
});
