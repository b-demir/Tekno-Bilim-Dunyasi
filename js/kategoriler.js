// Kategoriler sayfası denetleyicisi:
// Kategori butonları, anlık arama kutusu, sıralama seçicisi ve sayfalama (Daha Fazla Yükle) ile haber kartlarını listeler.

document.addEventListener("DOMContentLoaded", async function () {
    if (!window.VeriYoneticisi) return;

    await window.VeriYoneticisi.hazirla();

    const SAYFA_BOYUTU = 9;

    const filtreButonlariAlan = document.getElementById("kategoriler_filtre_butonlari");
    const aramaInput = document.getElementById("kategori_arama_input");
    const siralamaSelect = document.getElementById("kategori_siralama_select");
    const sifirlaBtn = document.getElementById("kategori_filtre_sifirla_btn");
    const izgaraAlan = document.getElementById("kategori_haber_izgarasi");
    const dahaFazlaAlani = document.getElementById("kategori_daha_fazla_alani");
    const dahaFazlaBtn = document.getElementById("kategori_daha_fazla_btn");

    const sayfaBaslikEl = document.getElementById("kategori_sayfa_baslik");
    const sayfaAciklamaEl = document.getElementById("kategori_sayfa_aciklama");
    const sonucRozetiEl = document.getElementById("kategori_sonuc_rozeti");
    const bcAyracEl = document.getElementById("kategori_breadcrumb_ayrac");
    const bcSeciliEl = document.getElementById("kategori_breadcrumb_secili");
    const anaNavbar = document.querySelector(".AnaNavbar");

    let aktifKategori = "tumu";
    let aktifArama = "";
    let aktifSiralama = "en-yeni";
    let gorunenSayi = SAYFA_BOYUTU;

    const kategoriler = window.VeriYoneticisi.kategorileriGetir();
    const tumHaberler = window.VeriYoneticisi.tumHaberleriGetir(true);

    // URL parametrelerini oku (?kategori=...&ara=...)
    const params = new URLSearchParams(window.location.search);
    const urlKategori = params.get("kategori");
    const urlArama = params.get("ara");

    if (urlKategori && (urlKategori === "tumu" || kategoriler.some((k) => k.id === urlKategori || k.slug === urlKategori))) {
        aktifKategori = urlKategori;
    }
    if (urlArama) {
        aktifArama = urlArama;
        if (aramaInput) aramaInput.value = urlArama;
    }

    function urlGuncelle() {
        const yeniParams = new URLSearchParams();
        if (aktifKategori !== "tumu") yeniParams.set("kategori", aktifKategori);
        if (aktifArama.trim()) yeniParams.set("ara", aktifArama.trim());

        const sorguMetni = yeniParams.toString();
        const yeniUrl = sorguMetni ? `pages/kategoriler.html?${sorguMetni}` : "pages/kategoriler.html";
        if (window.history && typeof window.history.replaceState === "function") {
            try {
                window.history.replaceState(null, "", new URL(yeniUrl, document.baseURI).href);
            } catch {
                // file:// protokolünde replaceState kısıtlı olabileceği için sessizce atla
            }
        }
    }

    function baslikVeBreadcrumbGuncelle() {
        const seciliKat = aktifKategori === "tumu"
            ? null
            : kategoriler.find((k) => k.id === aktifKategori || k.slug === aktifKategori);

        if (seciliKat) {
            document.title = `${seciliKat.ad} Haberleri | Tekno Bilim Dünyası`;
            if (sayfaBaslikEl) sayfaBaslikEl.textContent = seciliKat.ad;
            if (sayfaAciklamaEl) {
                sayfaAciklamaEl.textContent = seciliKat.aciklama || `${seciliKat.ad} kategorisindeki güncel haberler ve analizler.`;
            }
            if (bcAyracEl && bcSeciliEl) {
                bcAyracEl.classList.remove("d-none");
                bcSeciliEl.classList.remove("d-none");
                bcSeciliEl.textContent = seciliKat.ad;
            }
        } else {
            document.title = "Kategoriler | Tekno Bilim Dünyası";
            if (sayfaBaslikEl) sayfaBaslikEl.textContent = "Tüm Kategoriler ve Haberler";
            if (sayfaAciklamaEl) {
                sayfaAciklamaEl.textContent = "İlgilendiğiniz kategoriye göre haberleri filtreleyebilir, başlık veya etiketlerde anlık arama yapabilirsiniz.";
            }
            if (bcAyracEl && bcSeciliEl) {
                bcAyracEl.classList.add("d-none");
                bcSeciliEl.classList.add("d-none");
                bcSeciliEl.textContent = "";
            }
        }

        // Masaüstü navbar'daki ilgili kategori linkini vurgula
        if (anaNavbar) {
            anaNavbar.querySelectorAll("[data-nav-kategori]").forEach((link) => {
                const katId = link.getAttribute("data-nav-kategori");
                link.classList.toggle("active", katId === aktifKategori);
            });
        }
    }

    function kategoriButonlariniCiz() {
        if (!filtreButonlariAlan) return;
        filtreButonlariAlan.replaceChildren();

        filtreButonlariAlan.appendChild(
            kategoriButonuOlustur("tumu", "Tümü", "bi-grid-fill", tumHaberler.length)
        );

        kategoriler.forEach((kat) => {
            const adet = tumHaberler.filter((h) => {
                const idler = Array.isArray(h.kategoriIdler) && h.kategoriIdler.length > 0
                    ? h.kategoriIdler
                    : (h.kategoriId ? [h.kategoriId] : []);
                return idler.includes(kat.id);
            }).length;
            filtreButonlariAlan.appendChild(
                kategoriButonuOlustur(kat.id, kat.ad, kat.ikon || "bi-tag", adet)
            );
        });

        aktifKategoriButonunuIsaretle();
    }

    function kategoriButonuOlustur(kategoriId, ad, ikonSinifi, adet) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-sm rounded-pill px-3 py-2 KategoriFiltreBtn d-inline-flex align-items-center gap-2";
        btn.setAttribute("data-kategori", kategoriId);

        const ikon = document.createElement("i");
        ikon.className = `bi ${ikonSinifi}`;
        btn.appendChild(ikon);

        const adSpan = document.createElement("span");
        adSpan.textContent = ad;
        btn.appendChild(adSpan);

        const sayiBadge = document.createElement("span");
        sayiBadge.className = "badge rounded-pill text-bg-secondary";
        sayiBadge.textContent = String(adet);
        btn.appendChild(sayiBadge);

        btn.addEventListener("click", function () {
            aktifKategori = kategoriId;
            gorunenSayi = SAYFA_BOYUTU;
            aktifKategoriButonunuIsaretle();
            urlGuncelle();
            haberleriListele();
        });

        return btn;
    }

    function aktifKategoriButonunuIsaretle() {
        if (!filtreButonlariAlan) return;
        filtreButonlariAlan.querySelectorAll(".KategoriFiltreBtn").forEach((btn) => {
            btn.classList.toggle("Aktif", btn.getAttribute("data-kategori") === aktifKategori);
        });
    }

    function haberleriSirala(liste) {
        const kopya = liste.slice();
        switch (aktifSiralama) {
            case "en-eski":
                return kopya.sort((a, b) => String(a.yayinTarihi || "").localeCompare(String(b.yayinTarihi || "")));
            case "en-cok-okunan":
                return kopya.sort((a, b) => Number(b.goruntulenme || 0) - Number(a.goruntulenme || 0));
            case "baslik-az":
                return kopya.sort((a, b) => String(a.baslik || "").localeCompare(String(b.baslik || ""), "tr-TR"));
            case "en-yeni":
            default:
                return kopya.sort((a, b) => String(b.yayinTarihi || "").localeCompare(String(a.yayinTarihi || "")));
        }
    }

    function haberKartiOlustur(haber) {
        const col = document.createElement("div");
        col.className = "col";

        const detayUrl = `pages/haber-detay.html?id=${encodeURIComponent(haber.id)}`;

        const card = document.createElement("article");
        card.className = "card text-bg-dark border-0 shadow-sm EditorKart KategoriOverlayKart";

        const img = document.createElement("img");
        img.src = window.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel);
        img.alt = (haber.kapakGorsel && haber.kapakGorsel.alt) ? haber.kapakGorsel.alt : haber.baslik;
        img.className = "card-img EditorGorsel";
        card.appendChild(img);

        const overlay = document.createElement("div");
        overlay.className = "card-img-overlay d-flex flex-column justify-content-end KategoriKartOverlay";

        // Üst meta satırı: kategori rozetleri + tarih + okuma süresi
        const ustMeta = document.createElement("div");
        ustMeta.className = "d-flex flex-wrap align-items-center gap-2 mb-2";

        const katAdlari = Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
            ? haber.kategoriAdlari
            : [haber.kategoriAdi || "Genel"];
        katAdlari.forEach((katAd) => {
            const rozet = document.createElement("span");
            rozet.className = "badge EditorRozet text-uppercase px-2 py-1";
            rozet.textContent = katAd;
            ustMeta.appendChild(rozet);
        });

        const metaBilgi = document.createElement("span");
        metaBilgi.className = "small KategoriKartMeta";
        metaBilgi.textContent = `${haber.yayinTarihiMetin || haber.goreceliTarih || ""} • ${haber.okumaSuresi || "3 dk"}`;
        ustMeta.appendChild(metaBilgi);

        overlay.appendChild(ustMeta);

        // Başlık (stretched-link tüm kartı tıklanabilir yapar)
        const h2 = document.createElement("h2");
        h2.className = "card-title h5 fw-bold mb-2";
        const baslikLink = document.createElement("a");
        baslikLink.href = detayUrl;
        baslikLink.className = "text-white text-decoration-none stretched-link";
        baslikLink.textContent = haber.baslik;
        h2.appendChild(baslikLink);
        overlay.appendChild(h2);

        // Özet (2 satırla sınırlı)
        const ozet = document.createElement("p");
        ozet.className = "card-text EditorOzet mb-2";
        ozet.textContent = haber.ozet || "";
        overlay.appendChild(ozet);

        // En fazla 3 tıklanabilir etiket (z-index sayesinde stretched-link üstünde ayrı tıklanır)
        const etiketler = Array.isArray(haber.etiketler) ? haber.etiketler.slice(0, 3) : [];
        if (etiketler.length > 0) {
            const etiketAlani = document.createElement("div");
            etiketAlani.className = "d-flex flex-wrap gap-1 mb-2";
            etiketler.forEach((et) => {
                const temiz = String(et).replace(/^#/, "");
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "btn btn-sm rounded-pill px-2 py-0 KategoriEtiketPillOverlay";
                btn.textContent = `#${temiz}`;
                btn.addEventListener("click", function (olay) {
                    olay.preventDefault();
                    olay.stopPropagation();
                    aktifArama = temiz;
                    gorunenSayi = SAYFA_BOYUTU;
                    if (aramaInput) aramaInput.value = temiz;
                    urlGuncelle();
                    haberleriListele();
                });
                etiketAlani.appendChild(btn);
            });
            overlay.appendChild(etiketAlani);
        }

        // Alt satır: yazar rozeti + görüntülenme
        const alt = document.createElement("div");
        alt.className = "d-flex justify-content-between align-items-center gap-2 mt-1";

        const yazarKutu = document.createElement("div");
        yazarKutu.className = "d-flex align-items-center gap-2";

        const avatar = document.createElement("span");
        avatar.className = "YazarYuvarlakLogo";
        avatar.textContent = (haber.yazar && haber.yazar.basHarf) ? haber.yazar.basHarf : "TB";

        const yazarAd = document.createElement("span");
        yazarAd.className = "small fw-semibold text-white";
        yazarAd.textContent = (haber.yazar && haber.yazar.ad) ? haber.yazar.ad : "Tekno Bilim";

        yazarKutu.appendChild(avatar);
        yazarKutu.appendChild(yazarAd);

        const okunma = document.createElement("span");
        okunma.className = "small KategoriKartMeta";
        okunma.innerHTML = `<i class="bi bi-eye me-1"></i>`;
        okunma.appendChild(document.createTextNode(String(haber.goruntulenme || 0)));

        alt.appendChild(yazarKutu);
        alt.appendChild(okunma);
        overlay.appendChild(alt);

        card.appendChild(overlay);
        col.appendChild(card);
        return col;
    }

    function haberleriListele() {
        baslikVeBreadcrumbGuncelle();

        const sorguKucuk = aktifArama.trim().toLocaleLowerCase("tr-TR");
        const hamFiltreli = tumHaberler.filter((h) => {
            if (aktifKategori !== "tumu") {
                const katIdler = Array.isArray(h.kategoriIdler) && h.kategoriIdler.length > 0
                    ? h.kategoriIdler
                    : (h.kategoriId ? [h.kategoriId] : []);
                const katAdlar = Array.isArray(h.kategoriAdlari) && h.kategoriAdlari.length > 0
                    ? h.kategoriAdlari
                    : (h.kategoriAdi ? [h.kategoriAdi] : []);
                const aranan = aktifKategori.toLocaleLowerCase("tr-TR");
                const eslesti = katIdler.some((id) => String(id).toLocaleLowerCase("tr-TR") === aranan) ||
                    katAdlar.some((ad) => String(ad).toLocaleLowerCase("tr-TR") === aranan);
                if (!eslesti) return false;
            }
            if (!sorguKucuk) return true;
            const blokMetin = Array.isArray(h.icerikBloklari)
                ? h.icerikBloklari.map((b) => {
                    if (!b || typeof b !== "object") return "";
                    const parcalar = [b.metin, b.baslik, b.kaynak, b.icerik, b.etiket];
                    if (b.gorsel && typeof b.gorsel === "object") {
                        parcalar.push(b.gorsel.alt, b.gorsel.aciklama);
                    }
                    if (Array.isArray(b.ogeler)) {
                        b.ogeler.forEach((o) => {
                            if (typeof o === "string") parcalar.push(o);
                            else if (o && typeof o === "object") parcalar.push(o.alt, o.aciklama);
                        });
                    }
                    if (Array.isArray(b.basliklar)) parcalar.push(...b.basliklar);
                    if (Array.isArray(b.satirlar)) {
                        b.satirlar.forEach((s) => {
                            if (Array.isArray(s)) parcalar.push(...s);
                        });
                    }
                    return parcalar.filter(Boolean).join(" ");
                }).join(" ")
                : "";
            const aranacak = [
                h.baslik,
                h.ozet,
                h.kategoriAdi,
                ...(h.kategoriAdlari || []),
                h.yazar && h.yazar.ad,
                ...(h.etiketler || []),
                blokMetin
            ].join(" ").toLocaleLowerCase("tr-TR");
            return aranacak.includes(sorguKucuk);
        });

        const filtrelenmis = haberleriSirala(hamFiltreli);

        const gosterilecekler = filtrelenmis.slice(0, gorunenSayi);
        const kalanSayi = Math.max(0, filtrelenmis.length - gosterilecekler.length);

        if (sonucRozetiEl) {
            sonucRozetiEl.textContent = kalanSayi > 0
                ? `${gosterilecekler.length} / ${filtrelenmis.length} Haber`
                : `${filtrelenmis.length} Haber`;
        }

        if (sifirlaBtn) {
            const filtreVarMi = aktifKategori !== "tumu" || aktifArama.trim().length > 0 || aktifSiralama !== "en-yeni";
            sifirlaBtn.classList.toggle("d-none", !filtreVarMi);
        }

        if (dahaFazlaAlani && dahaFazlaBtn) {
            if (kalanSayi > 0) {
                dahaFazlaAlani.classList.remove("d-none");
                dahaFazlaBtn.textContent = `DAHA FAZLA YÜKLE (${kalanSayi} haber daha)`;
            } else {
                dahaFazlaAlani.classList.add("d-none");
            }
        }

        if (!izgaraAlan) return;
        izgaraAlan.replaceChildren();

        if (filtrelenmis.length === 0) {
            const bosCol = document.createElement("div");
            bosCol.className = "col-12";

            const bosKart = document.createElement("div");
            bosKart.className = "KategoriBosKart text-center p-5";

            const ikon = document.createElement("i");
            ikon.className = "bi bi-search fs-2 d-block mb-3 opacity-75";

            const mesaj = document.createElement("p");
            mesaj.className = "fw-semibold mb-3";
            mesaj.textContent = "Seçilen kategori veya arama kriterleriyle eşleşen haber bulunamadı.";

            const tumBtn = document.createElement("button");
            tumBtn.type = "button";
            tumBtn.className = "btn btn-sm px-4 py-2 fw-semibold DevaminiOkuBtn";
            tumBtn.textContent = "TÜM HABERLERİ GÖSTER";
            tumBtn.addEventListener("click", filtreleriSifirla);

            bosKart.appendChild(ikon);
            bosKart.appendChild(mesaj);
            bosKart.appendChild(tumBtn);
            bosCol.appendChild(bosKart);
            izgaraAlan.appendChild(bosCol);
            return;
        }

        gosterilecekler.forEach((haber) => {
            izgaraAlan.appendChild(haberKartiOlustur(haber));
        });
    }

    function filtreleriSifirla() {
        aktifKategori = "tumu";
        aktifArama = "";
        aktifSiralama = "en-yeni";
        gorunenSayi = SAYFA_BOYUTU;
        if (aramaInput) aramaInput.value = "";
        if (siralamaSelect) siralamaSelect.value = "en-yeni";
        aktifKategoriButonunuIsaretle();
        urlGuncelle();
        haberleriListele();
    }

    // Olay dinleyicileri
    if (aramaInput) {
        aramaInput.addEventListener("input", function () {
            aktifArama = aramaInput.value;
            gorunenSayi = SAYFA_BOYUTU;
            urlGuncelle();
            haberleriListele();
        });
    }

    if (siralamaSelect) {
        siralamaSelect.addEventListener("change", function () {
            aktifSiralama = siralamaSelect.value;
            gorunenSayi = SAYFA_BOYUTU;
            haberleriListele();
        });
    }

    if (sifirlaBtn) {
        sifirlaBtn.addEventListener("click", filtreleriSifirla);
    }

    if (dahaFazlaBtn) {
        dahaFazlaBtn.addEventListener("click", function () {
            gorunenSayi += SAYFA_BOYUTU;
            haberleriListele();
        });
    }

    // Üst menü arama çubuğundan gelen arama olayını dinle
    window.addEventListener("tbd:aramaYapildi", function (olay) {
        aktifArama = (olay.detail && olay.detail.sorgu) ? olay.detail.sorgu : "";
        gorunenSayi = SAYFA_BOYUTU;
        if (aramaInput) aramaInput.value = aktifArama;
        urlGuncelle();
        haberleriListele();
    });

    kategoriButonlariniCiz();
    haberleriListele();
});
