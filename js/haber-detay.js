// Haber detay sayfası denetleyicisi:
// JSON + localStorage üzerinden haberi okur, esnek icerikBloklari dizisini render eder, yorumları ve yan menüyü yönetir.

document.addEventListener("DOMContentLoaded", async function () {
    if (!window.VeriYoneticisi) return;

    await window.VeriYoneticisi.hazirla();

    const params = new URLSearchParams(window.location.search);
    const idVeyaSlug = params.get("id") || params.get("slug");

    let haber = idVeyaSlug ? window.VeriYoneticisi.haberGetir(idVeyaSlug) : null;
    if (!idVeyaSlug && !haber) {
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

    function kisitliGorunumGoster(baslik, ozet) {
        const baslikEl = document.getElementById("detay_baslik");
        const ozetEl = document.getElementById("detay_ozet");
        const icerikEl = document.getElementById("detay_icerik_bloklari");
        const kapakFigureEl = document.getElementById("detay_kapak_figure");
        const etiketlerEl = document.getElementById("detay_etiketler");
        const katRozetEl = document.getElementById("detay_kategori_rozetler");
        const metaEl = document.getElementById("detay_meta_satiri");
        const onizlemeUyariEl = document.getElementById("detay_onizleme_uyari");
        const yorumBolumEl = document.getElementById("yorum_baslik")
            ? document.getElementById("yorum_baslik").closest("section")
            : null;

        document.title = `${baslik} | Tekno Bilim Dünyası`;
        if (onizlemeUyariEl) onizlemeUyariEl.classList.add("d-none");
        if (baslikEl) baslikEl.textContent = baslik;
        if (ozetEl) ozetEl.textContent = ozet;
        if (kapakFigureEl) kapakFigureEl.classList.add("d-none");
        if (etiketlerEl) etiketlerEl.classList.add("d-none");
        if (katRozetEl) katRozetEl.classList.add("d-none");
        if (metaEl) metaEl.classList.add("d-none");
        if (yorumBolumEl) yorumBolumEl.classList.add("d-none");

        if (icerikEl) {
            icerikEl.replaceChildren();
            const aksiyon = document.createElement("div");
            aksiyon.className = "mt-3";
            const anaSayfaBtn = document.createElement("a");
            anaSayfaBtn.href = "index.html";
            anaSayfaBtn.className = "btn btn-sm rounded-pill px-4 fw-semibold GirisButonu";
            anaSayfaBtn.innerHTML = '<i class="bi bi-house-door me-1"></i>Ana Sayfaya Dön';
            aksiyon.appendChild(anaSayfaBtn);
            icerikEl.appendChild(aksiyon);
        }
    }

    if (!haber) {
        kisitliGorunumGoster(
            "Haber bulunamadı",
            "Aradığınız içerik kaldırılmış veya mevcut değil."
        );
        return;
    }

    const yayindaMi = (haber.durum || "yayinda") === "yayinda" && haber.gorunurMu !== false;
    if (!yayindaMi) {
        const erisimVarMi = typeof window.VeriYoneticisi.haberErisimYetkisiVarMi === "function"
            ? window.VeriYoneticisi.haberErisimYetkisiVarMi(haber)
            : (() => {
                const aktif = window.VeriYoneticisi.aktifKullaniciyiGetir();
                return Boolean(aktif && (aktif.rol === "admin" || (haber.yazar && haber.yazar.id === aktif.id)));
            })();

        if (!erisimVarMi) {
            kisitliGorunumGoster(
                "Bu habere erişim yetkiniz yok",
                "Bu haber henüz yayına alınmamıştır. Yayında olmayan içerikleri yalnızca haberin yazarı ve yöneticiler görüntüleyebilir."
            );
            return;
        }

        const onizlemeUyariEl = document.getElementById("detay_onizleme_uyari");
        if (onizlemeUyariEl) {
            const durumEtiketleri = {
                onay_bekliyor: "Onay Bekliyor",
                gizli: "Gizli",
                revize: "Revize İstendi",
                taslak: "Taslak",
                reddedildi: "İptal Edildi"
            };
            const durumMetni = durumEtiketleri[haber.durum] || "Yayında Değil";

            onizlemeUyariEl.classList.remove("d-none");
            onizlemeUyariEl.replaceChildren();

            const satir = document.createElement("div");
            satir.className = "d-flex flex-wrap justify-content-between align-items-center gap-2 small";

            const sol = document.createElement("div");
            const ikon = document.createElement("i");
            ikon.className = "bi bi-eye-slash me-2";
            const bas = document.createElement("strong");
            bas.textContent = `Önizleme Modu (${durumMetni}): `;
            const aciklama = document.createElement("span");
            aciklama.textContent = "Bu haber henüz yayında değil; yalnızca siz (yazar) ve yöneticiler görüntüleyebilir.";
            sol.appendChild(ikon);
            sol.appendChild(bas);
            sol.appendChild(aciklama);

            const duzenleLink = document.createElement("a");
            duzenleLink.href = `pages/yazar-panel.html?duzenle=${encodeURIComponent(haber.id)}`;
            duzenleLink.className = "btn btn-sm btn-warning text-dark rounded-pill px-3 fw-semibold";
            duzenleLink.innerHTML = '<i class="bi bi-pencil-square me-1"></i>Yazar Panelinde Düzenle';

            satir.appendChild(sol);
            satir.appendChild(duzenleLink);
            onizlemeUyariEl.appendChild(satir);
        }

        const erisimiYenidenDogrula = () => {
            const guncelHaber = window.VeriYoneticisi ? (window.VeriYoneticisi.haberGetir(haber.id) || haber) : haber;
            const guncelErisim = window.VeriYoneticisi && typeof window.VeriYoneticisi.haberErisimYetkisiVarMi === "function"
                ? window.VeriYoneticisi.haberErisimYetkisiVarMi(guncelHaber)
                : false;
            if (!guncelErisim) {
                window.location.reload();
            }
        };

        document.addEventListener("tbd:oturumDegisti", erisimiYenidenDogrula);
        window.addEventListener("tbd:kullanicilarDegisti", erisimiYenidenDogrula);
        window.addEventListener("tbd:haberlerDegisti", erisimiYenidenDogrula);
        window.addEventListener("storage", (olay) => {
            if (!olay || !olay.key || ["tbd_aktif_kullanici", "tbd_kullanicilar", "tbd_haberler"].includes(olay.key)) {
                erisimiYenidenDogrula();
            }
        });
    }

    // Yalnızca yayındaki haberlerde oturum başına 1 kez görüntülenme sayısını artır
    const okumaOturumAnahtari = `tbd_okundu_${haber.id}`;
    if (yayindaMi && !sessionStorage.getItem(okumaOturumAnahtari)) {
        const guncelSayi = window.VeriYoneticisi.goruntulenmeArtir(haber.id);
        if (guncelSayi !== null) {
            haber.goruntulenme = guncelSayi;
        }
        sessionStorage.setItem(okumaOturumAnahtari, "1");
    }

    // Sayfa başlığı
    document.title = `${haber.baslik} | Tekno Bilim Dünyası`;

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

    function metinBlokYaz(el, metinHtml, metin) {
        if (!el) return;
        if (window.ZenginMetin && metinHtml) {
            window.ZenginMetin.hedefeRenderEt(el, metinHtml, metin);
        } else {
            el.style.whiteSpace = "pre-line";
            el.textContent = metin || "";
        }
    }

    function bloklariRenderEt(hedefEl, bloklar, derinlik = 0) {
        if (!hedefEl || !Array.isArray(bloklar)) return;

        bloklar.forEach((blok) => {
            if (!blok || !blok.tip) return;
            let altKonteyner = null;

            switch (blok.tip) {
                case "paragraf": {
                    if (blok.metin || blok.metinHtml) {
                        const p = document.createElement("p");
                        p.className = "lh-lg mb-3";
                        metinBlokYaz(p, blok.metinHtml, blok.metin);
                        hedefEl.appendChild(p);
                    }
                    break;
                }

                case "alt_baslik": {
                    if (blok.metin || blok.metinHtml) {
                        const h2 = document.createElement("h2");
                        h2.className = "h4 fw-bold text-primary-emphasis mt-4 mb-3";
                        metinBlokYaz(h2, blok.metinHtml, blok.metin);
                        hedefEl.appendChild(h2);
                    }
                    break;
                }

                case "gorsel": {
                    if (blok.gorsel && blok.gorsel.deger) {
                        const fig = gorselFigureOlustur(blok.gorsel, blok.hizalama || "tam");
                        hedefEl.appendChild(fig);
                    }
                    break;
                }

                case "alinti": {
                    const bq = document.createElement("blockquote");
                    bq.className = "blockquote bg-body-tertiary border-start border-4 border-primary rounded-3 p-4 my-4";
                    bq.style.clear = "both";

                    if (blok.metin || blok.metinHtml) {
                        const p = document.createElement("p");
                        p.className = "fs-6 fst-italic mb-2";
                        const ic = document.createElement("span");
                        metinBlokYaz(ic, blok.metinHtml, blok.metin);
                        p.appendChild(document.createTextNode('"'));
                        p.appendChild(ic);
                        p.appendChild(document.createTextNode('"'));
                        bq.appendChild(p);
                    }

                    if (blok.kaynak) {
                        const footer = document.createElement("footer");
                        footer.className = "blockquote-footer mb-0";
                        footer.textContent = blok.kaynak;
                        bq.appendChild(footer);
                    }
                    hedefEl.appendChild(bq);
                    altKonteyner = bq;
                    break;
                }

                case "liste": {
                    const listeEl = document.createElement(blok.listeTipi === "numarali" ? "ol" : "ul");
                    listeEl.className = "mb-4 ps-4";
                    (blok.ogeler || []).forEach((oge) => {
                        const li = document.createElement("li");
                        li.className = "mb-2";
                        if (oge && typeof oge === "object") {
                            const metin = String(oge.metin || "");
                            const metinHtml = String(oge.metinHtml || "");
                            const alt = Array.isArray(oge.altBloklar) ? oge.altBloklar : [];
                            if (!metin.trim() && !metinHtml.trim() && alt.length === 0) return;
                            if (metin.trim() || metinHtml.trim()) {
                                const div = document.createElement("div");
                                metinBlokYaz(div, metinHtml, metin);
                                li.appendChild(div);
                            }
                            if (alt.length > 0 && derinlik < 3) {
                                const altSarmal = document.createElement("div");
                                altSarmal.className = "hd-alt-bloklar";
                                bloklariRenderEt(altSarmal, alt, derinlik + 1);
                                li.appendChild(altSarmal);
                            }
                        } else {
                            if (!String(oge || "").trim()) return;
                            li.style.whiteSpace = "pre-line";
                            li.textContent = oge;
                        }
                        listeEl.appendChild(li);
                    });
                    hedefEl.appendChild(listeEl);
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

                    if (blok.metin || blok.metinHtml) {
                        const metin = document.createElement("p");
                        metin.className = "small mb-0";
                        metinBlokYaz(metin, blok.metinHtml, blok.metin);
                        kutu.appendChild(metin);
                    }
                    hedefEl.appendChild(kutu);
                    altKonteyner = kutu;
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
                    hedefEl.appendChild(kutu);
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

                    hedefEl.appendChild(row);
                    break;
                }

                case "tablo": {
                    const basliklar = Array.isArray(blok.basliklar) ? blok.basliklar : [];
                    const satirlar = Array.isArray(blok.satirlar) ? blok.satirlar : [];
                    const baslikSutunlari = Array.isArray(blok.baslikSutunlari) ? blok.baslikSutunlari : [];
                    const ilkSatirBaslikMi = blok.ilkSatirBaslikMi !== undefined
                        ? Boolean(blok.ilkSatirBaslikMi)
                        : basliklar.length > 0;
                    if ((!ilkSatirBaslikMi || basliklar.length === 0) && satirlar.length === 0) break;

                    const tabloSarmal = document.createElement("div");
                    tabloSarmal.className = "my-4";
                    tabloSarmal.style.clear = "both";

                    if (blok.baslik) {
                        const baslikEl = document.createElement("div");
                        baslikEl.className = "small fw-bold mb-2 opacity-75";
                        baslikEl.textContent = blok.baslik;
                        tabloSarmal.appendChild(baslikEl);
                    }

                    const resp = document.createElement("div");
                    resp.className = "table-responsive";
                    const table = document.createElement("table");
                    table.className = "table table-bordered table-striped align-middle small mb-0";

                    const basliklarHtml = Array.isArray(blok.basliklarHtml) ? blok.basliklarHtml : [];
                    const satirlarHtml = Array.isArray(blok.satirlarHtml) ? blok.satirlarHtml : [];

                    if (ilkSatirBaslikMi && basliklar.length > 0) {
                        const thead = document.createElement("thead");
                        const tr = document.createElement("tr");
                        basliklar.forEach((b, cIdx) => {
                            const th = document.createElement("th");
                            metinBlokYaz(th, basliklarHtml[cIdx], String(b || ""));
                            tr.appendChild(th);
                        });
                        thead.appendChild(tr);
                        table.appendChild(thead);
                    }

                    if (satirlar.length > 0) {
                        const tbody = document.createElement("tbody");
                        satirlar.forEach((satir, rIdx) => {
                            if (!Array.isArray(satir)) return;
                            const htmlSatir = Array.isArray(satirlarHtml[rIdx]) ? satirlarHtml[rIdx] : [];
                            const tr = document.createElement("tr");
                            satir.forEach((hucre, cIdx) => {
                                const hucreEl = baslikSutunlari.includes(cIdx)
                                    ? document.createElement("th")
                                    : document.createElement("td");
                                if (baslikSutunlari.includes(cIdx)) {
                                    hucreEl.setAttribute("scope", "row");
                                    hucreEl.className = "hd-tablo-baslik-hucre";
                                }
                                metinBlokYaz(hucreEl, htmlSatir[cIdx], String(hucre || ""));
                                tr.appendChild(hucreEl);
                            });
                            tbody.appendChild(tr);
                        });
                        table.appendChild(tbody);
                    }

                    resp.appendChild(table);
                    tabloSarmal.appendChild(resp);
                    hedefEl.appendChild(tabloSarmal);
                    break;
                }

                case "ayirici": {
                    const bolum = document.createElement("div");
                    bolum.className = "hd-ayirici my-4";
                    if (blok.etiket) {
                        const span = document.createElement("span");
                        span.className = "hd-ayirici-etiket";
                        span.textContent = blok.etiket;
                        bolum.appendChild(span);
                    }
                    hedefEl.appendChild(bolum);
                    break;
                }
            }

            if (Array.isArray(blok.altBloklar) && blok.altBloklar.length > 0 && derinlik < 3) {
                if (altKonteyner) {
                    const icKutu = document.createElement("div");
                    icKutu.className = "mt-3 d-flex flex-column gap-2";
                    bloklariRenderEt(icKutu, blok.altBloklar, derinlik + 1);
                    altKonteyner.appendChild(icKutu);
                } else {
                    const altSarmal = document.createElement("div");
                    altSarmal.className = "hd-alt-bloklar";
                    bloklariRenderEt(altSarmal, blok.altBloklar, derinlik + 1);
                    hedefEl.appendChild(altSarmal);
                }
            }
        });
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

        bloklariRenderEt(kapsayici, bloklar, 0);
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

    function yorumBildirimiGonder(hedefKullaniciId, baslik, ozet) {
        if (!hedefKullaniciId) return;
        const paket = {
            kullaniciId: hedefKullaniciId,
            tur: "yorum_silindi",
            tip: "yorum_silindi",
            baslik,
            ozet,
            mesaj: ozet,
            kategoriAdi: "Moderasyon",
            haberId: haber.id,
            goreceliTarih: "Az önce"
        };
        if (typeof window.VeriYoneticisi.bildirimOlustur === "function") {
            window.VeriYoneticisi.bildirimOlustur(paket);
            return;
        }
        try {
            const ham = localStorage.getItem("tbd_bildirimler");
            const liste = ham ? JSON.parse(ham) : [];
            const guncel = Array.isArray(liste) ? liste : [];
            guncel.unshift({
                id: "bildirim-" + Date.now(),
                ...paket,
                okundu: false,
                tarih: "Bugün"
            });
            localStorage.setItem("tbd_bildirimler", JSON.stringify(guncel));
            window.dispatchEvent(new CustomEvent("tbd:bildirimlerDegisti"));
        } catch {
            // sessiz geç
        }
    }

    function yorumlariCiz(yorumlar) {
        const liste = Array.isArray(yorumlar) ? yorumlar : [];
        haber.yorumlar = liste;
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

        const aktif = window.VeriYoneticisi.aktifKullaniciyiGetir();
        const adminMi = Boolean(aktif && aktif.rol === "admin");

        liste.forEach((yorum) => {
            if (!yorum) return;
            const silindiMi = Boolean(yorum.adminTarafindanSilindi);
            const kart = document.createElement("div");
            kart.className = silindiMi
                ? "hd-yorum-silindi border rounded-3 p-3 mb-3"
                : "bg-body-tertiary border rounded-3 p-3 mb-3";

            const ust = document.createElement("div");
            ust.className = "d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2";

            const solBilgi = document.createElement("div");
            solBilgi.className = "d-flex flex-wrap align-items-center gap-2";

            const yazar = document.createElement("span");
            yazar.className = "fw-semibold text-primary-emphasis";
            yazar.textContent = yorum.yazar || "Okuyucu";
            solBilgi.appendChild(yazar);

            if (silindiMi) {
                const silindiRozet = document.createElement("span");
                silindiRozet.className = "badge text-bg-danger";
                silindiRozet.textContent = "Admin Tarafından Silindi";
                solBilgi.appendChild(silindiRozet);
            }

            const sagAlan = document.createElement("div");
            sagAlan.className = "d-flex align-items-center gap-2";

            const tarih = document.createElement("span");
            tarih.className = "small text-body-secondary";
            tarih.textContent = yorum.tarih || "Az önce";
            sagAlan.appendChild(tarih);

            const kendiYorumuMu = Boolean(
                aktif && (
                    (yorum.kullaniciId && yorum.kullaniciId === aktif.id) ||
                    (yorum.eposta && aktif.eposta && String(yorum.eposta).toLowerCase() === String(aktif.eposta).toLowerCase())
                )
            );

            if (silindiMi) {
                if (adminMi) {
                    const geriAlBtn = document.createElement("button");
                    geriAlBtn.type = "button";
                    geriAlBtn.className = "btn btn-sm btn-outline-success rounded-pill px-2 py-0";
                    geriAlBtn.innerHTML = '<i class="bi bi-arrow-counterclockwise me-1"></i>Geri Al';
                    geriAlBtn.addEventListener("click", () => {
                        let res;
                        if (typeof window.VeriYoneticisi.adminYorumGeriAl === "function") {
                            res = window.VeriYoneticisi.adminYorumGeriAl(haber.id, yorum.id);
                        } else {
                            const guncelYorumlar = liste.map((y) => y.id === yorum.id
                                ? {
                                    ...y,
                                    adminTarafindanSilindi: false,
                                    metin: y.silinenOncekiMetin || y.metin || "",
                                    silinmeNedeni: ""
                                }
                                : y
                            );
                            res = window.VeriYoneticisi.haberGuncelle(haber.id, { yorumlar: guncelYorumlar });
                        }
                        if (res && res.basarili) {
                            yorumlariCiz(res.yorumlar || (window.VeriYoneticisi.haberGetir(haber.id) || {}).yorumlar || []);
                            toastGoster("Yorum geri alındı.");
                        }
                    });
                    sagAlan.appendChild(geriAlBtn);
                }
            } else {
                if (kendiYorumuMu) {
                    const kendiSilBtn = document.createElement("button");
                    kendiSilBtn.type = "button";
                    kendiSilBtn.className = "btn btn-sm btn-outline-danger rounded-pill px-2 py-0";
                    kendiSilBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Sil';
                    kendiSilBtn.addEventListener("click", () => {
                        if (!window.confirm("Bu yorumunuzu silmek istiyor musunuz?")) return;
                        let res;
                        if (typeof window.VeriYoneticisi.yorumSil === "function") {
                            res = window.VeriYoneticisi.yorumSil(haber.id, yorum.id);
                        } else {
                            const kalanlar = liste.filter((y) => y.id !== yorum.id);
                            res = window.VeriYoneticisi.haberGuncelle(haber.id, { yorumlar: kalanlar });
                        }
                        if (res && res.basarili) {
                            yorumlariCiz(res.yorumlar || (window.VeriYoneticisi.haberGetir(haber.id) || {}).yorumlar || []);
                            toastGoster("Yorumunuz silindi.");
                        } else if (res && res.mesaj) {
                            toastGoster(res.mesaj);
                        }
                    });
                    sagAlan.appendChild(kendiSilBtn);
                }

                if (adminMi && !kendiYorumuMu) {
                    const adminSilBtn = document.createElement("button");
                    adminSilBtn.type = "button";
                    adminSilBtn.className = "btn btn-sm btn-outline-danger rounded-pill px-2 py-0";
                    adminSilBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Yorumu Kaldır';
                    adminSilBtn.addEventListener("click", () => {
                        const neden = window.prompt("Yorumu kaldırma gerekçesi (isteğe bağlı):", "Topluluk kurallarına aykırı içerik");
                        if (neden === null) return;
                        const temizNeden = String(neden || "").trim();
                        let res;
                        if (typeof window.VeriYoneticisi.adminYorumSil === "function") {
                            res = window.VeriYoneticisi.adminYorumSil(haber.id, yorum.id, temizNeden);
                        } else {
                            const guncelYorumlar = liste.map((y) => y.id === yorum.id
                                ? {
                                    ...y,
                                    adminTarafindanSilindi: true,
                                    silinmeNedeni: temizNeden,
                                    silinmeTarihi: "Bugün",
                                    silinenOncekiMetin: y.silinenOncekiMetin || y.metin || ""
                                }
                                : y
                            );
                            res = window.VeriYoneticisi.haberGuncelle(haber.id, { yorumlar: guncelYorumlar });
                            if (res && res.basarili) {
                                yorumBildirimiGonder(
                                    yorum.kullaniciId,
                                    `"${haber.baslik}" haberindeki yorumunuz admin tarafından silindi`,
                                    temizNeden
                                        ? `Gerekçe: ${temizNeden}`
                                        : "Yorumunuz topluluk kuralları kapsamında admin tarafından kaldırıldı."
                                );
                            }
                        }
                        if (res && res.basarili) {
                            yorumlariCiz(res.yorumlar || (window.VeriYoneticisi.haberGetir(haber.id) || {}).yorumlar || []);
                            toastGoster("Yorum admin tarafından silindi.");
                        }
                    });
                    sagAlan.appendChild(adminSilBtn);
                }
            }

            ust.appendChild(solBilgi);
            ust.appendChild(sagAlan);
            kart.appendChild(ust);

            if (silindiMi) {
                const silindiMesaj = document.createElement("p");
                silindiMesaj.className = "small fst-italic opacity-75 mb-0";
                const kalkanIkon = document.createElement("i");
                kalkanIkon.className = "bi bi-shield-x me-1";
                silindiMesaj.appendChild(kalkanIkon);
                silindiMesaj.appendChild(document.createTextNode("Bu yorum admin tarafından silindi."));
                kart.appendChild(silindiMesaj);

                if (yorum.silinmeNedeni) {
                    const nedenP = document.createElement("div");
                    nedenP.className = "small text-body-secondary mt-1";
                    nedenP.textContent = `Gerekçe: ${yorum.silinmeNedeni}`;
                    kart.appendChild(nedenP);
                }
            } else {
                const metin = document.createElement("p");
                metin.className = "small mb-0";
                metin.textContent = yorum.metin || "";
                kart.appendChild(metin);
            }

            yorumListesi.appendChild(kart);
        });
    }

    function enGuncelYorumlariCiz() {
        const guncelHaber = window.VeriYoneticisi ? window.VeriYoneticisi.haberGetir(haber.id) : null;
        yorumlariCiz(guncelHaber ? guncelHaber.yorumlar : haber.yorumlar);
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
    document.addEventListener("tbd:oturumDegisti", () => {
        yorumFormunuOturumlaDoldur();
        enGuncelYorumlariCiz();
    });
    window.addEventListener("tbd:haberlerDegisti", enGuncelYorumlariCiz);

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
