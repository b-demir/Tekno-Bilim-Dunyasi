// Gelişmiş Arama sayfası denetleyicisi:
// Çoklu kategori, yayın tarihi, okuma süresi, yazar, içerik özellikleri ve etiket filtrelerini yönetir.

document.addEventListener("DOMContentLoaded", async function () {
    if (!window.VeriYoneticisi) return;

    await window.VeriYoneticisi.hazirla();

    const SAYFA_BOYUTU = 10;
    const SON_ARAMALAR_ANAHTARI = "tbd_son_aramalar";

    // DOM Referansları
    const heroForm = document.getElementById("arama_hero_formu");
    const anaInput = document.getElementById("arama_ana_input");
    const temizleBtn = document.getElementById("arama_temizle_btn");
    const sonAramalarSatiri = document.getElementById("son_aramalar_satiri");
    const oneriButonlari = document.querySelectorAll(".AramaOneriBtn");

    const filtreKategoriListesi = document.getElementById("filtre_kategori_listesi");
    const filtreTarihRadiolari = document.querySelectorAll('input[name="filtre_tarih"]');
    const filtreOkumaCbleri = document.querySelectorAll(".filtre-okuma-cb");
    const filtreYazarSelect = document.getElementById("filtre_yazar_select");
    const filtreMansetCb = document.getElementById("filtre_sadece_manset");
    const filtreEditorCb = document.getElementById("filtre_editor_secimi");
    const filtreYorumluCb = document.getElementById("filtre_yorumlu");
    const filtreKodBilgiCb = document.getElementById("filtre_kod_veya_bilgi");
    const filtreEtiketBulutu = document.getElementById("filtre_etiket_bulutu");
    const tumFiltreleriTemizleBtn = document.getElementById("arama_tum_filtreleri_temizle");
    const mobilFiltreSayisiEl = document.getElementById("mobil_filtre_sayisi");

    const sonucOzetiEl = document.getElementById("arama_sonuc_ozeti");
    const siralamaSelect = document.getElementById("arama_siralama_select");
    const gorunumListeBtn = document.getElementById("gorunum_liste_btn");
    const gorunumGridBtn = document.getElementById("gorunum_grid_btn");
    const aktifFiltrelerAlan = document.getElementById("arama_aktif_filtreler");
    const sonucListesiEl = document.getElementById("arama_sonuc_listesi");
    const sayfalamaNavEl = document.getElementById("arama_sayfalama_nav");
    const sonucBolumuEl = document.getElementById("arama_sonuc_bolumu");

    const kategoriler = window.VeriYoneticisi.kategorileriGetir();
    let tumHaberler = window.VeriYoneticisi.tumHaberleriGetir(true);

    // Arama Durumu
    const durum = {
        sorgu: "",
        kategoriler: new Set(),
        tarih: "tumu",
        okumaSureleri: new Set(),
        yazar: "tumu",
        sadeceManset: false,
        editorSecimi: false,
        yorumlu: false,
        kodVeyaBilgi: false,
        etiketler: new Map(),
        siralama: "ilgililik",
        gorunum: "liste",
        sayfa: 1
    };

    function turkceKucult(metin) {
        return String(metin || "").toLocaleLowerCase("tr-TR");
    }

    function okumaDakikasiCoz(haber) {
        const eslesme = String(haber.okumaSuresi || "").match(/\d+/);
        return eslesme ? Number(eslesme[0]) : 4;
    }

    function gunFarkiHesapla(yayinTarihiStr) {
        if (!yayinTarihiStr) return 9999;
        const dt = new Date(yayinTarihiStr + "T12:00:00");
        if (Number.isNaN(dt.getTime())) return 9999;
        const farkMs = Date.now() - dt.getTime();
        return Math.max(0, Math.floor(farkMs / (1000 * 60 * 60 * 24)));
    }

    function icerikBlokMetniniCoz(bloklar) {
        if (!Array.isArray(bloklar)) return "";
        return bloklar.map((b) => {
            if (!b || typeof b !== "object") return "";
            const parcalar = [b.metin, b.baslik, b.kaynak, b.icerik, b.etiket];
            if (b.gorsel && typeof b.gorsel === "object") {
                parcalar.push(b.gorsel.alt, b.gorsel.aciklama);
            }
            if (Array.isArray(b.ogeler)) {
                b.ogeler.forEach((o) => {
                    if (typeof o === "string") parcalar.push(o);
                    else if (o && typeof o === "object") {
                        parcalar.push(o.metin, o.alt, o.aciklama);
                        if (Array.isArray(o.altBloklar) && o.altBloklar.length > 0) {
                            parcalar.push(icerikBlokMetniniCoz(o.altBloklar));
                        }
                    }
                });
            }
            if (Array.isArray(b.basliklar)) parcalar.push(...b.basliklar);
            if (Array.isArray(b.satirlar)) {
                b.satirlar.forEach((s) => {
                    if (Array.isArray(s)) parcalar.push(...s);
                });
            }
            if (Array.isArray(b.altBloklar) && b.altBloklar.length > 0) {
                parcalar.push(icerikBlokMetniniCoz(b.altBloklar));
            }
            return parcalar.filter(Boolean).join(" ");
        }).join(" ");
    }

    function kodVeyaBilgiBlokListedeVarMi(bloklar) {
        if (!Array.isArray(bloklar)) return false;
        return bloklar.some((b) => {
            if (!b || typeof b !== "object") return false;
            if (b.tip === "kod" || b.tip === "bilgi_kutusu") return true;
            if (Array.isArray(b.altBloklar) && kodVeyaBilgiBlokListedeVarMi(b.altBloklar)) return true;
            if (Array.isArray(b.ogeler) && b.ogeler.some((o) => o && Array.isArray(o.altBloklar) && kodVeyaBilgiBlokListedeVarMi(o.altBloklar))) return true;
            return false;
        });
    }

    function kodVeyaBilgiVarMi(haber) {
        return kodVeyaBilgiBlokListedeVarMi(haber.icerikBloklari);
    }

    // URL parametrelerini oku (?q=...&ara=...&kategori=...&etiket=...)
    const params = new URLSearchParams(window.location.search);
    const baslangicSorgu = params.get("q") || params.get("ara") || "";
    const baslangicKat = params.get("kategori");
    const baslangicEtiket = params.get("etiket") || "";

    if (baslangicSorgu) {
        durum.sorgu = baslangicSorgu;
        if (anaInput) anaInput.value = baslangicSorgu;
    }
    if (baslangicKat) {
        baslangicKat.split(",").map((s) => s.trim()).filter(Boolean).forEach((k) => {
            if (kategoriler.some((kat) => kat.id === k)) {
                durum.kategoriler.add(k);
            }
        });
    }
    if (baslangicEtiket) {
        baslangicEtiket.split(",").map((e) => e.replace(/^#/, "").trim()).filter(Boolean).forEach((et) => {
            durum.etiketler.set(turkceKucult(et), et);
        });
    }

    // ==================== SON ARAMALAR ====================
    function sonAramalariGetir() {
        try {
            const ham = localStorage.getItem(SON_ARAMALAR_ANAHTARI);
            const dizi = ham ? JSON.parse(ham) : [];
            return Array.isArray(dizi) ? dizi : [];
        } catch {
            return [];
        }
    }

    function sonAramaKaydet(kelime) {
        const temiz = String(kelime || "").trim();
        if (temiz.length < 2) return;
        const mevcut = sonAramalariGetir().filter((item) => turkceKucult(item) !== turkceKucult(temiz));
        mevcut.unshift(temiz);
        localStorage.setItem(SON_ARAMALAR_ANAHTARI, JSON.stringify(mevcut.slice(0, 5)));
        sonAramalariCiz();
    }

    function sonAramalariCiz() {
        if (!sonAramalarSatiri) return;
        const liste = sonAramalariGetir();
        sonAramalarSatiri.replaceChildren();

        if (liste.length === 0) {
            sonAramalarSatiri.classList.add("d-none");
            return;
        }

        sonAramalarSatiri.classList.remove("d-none");

        const baslik = document.createElement("span");
        baslik.className = "small fw-semibold opacity-75 me-1";
        baslik.textContent = "Son aramalar:";
        sonAramalarSatiri.appendChild(baslik);

        liste.forEach((kelime) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-sm rounded-pill px-3 AramaOneriCip";
            btn.innerHTML = `<i class="bi bi-clock-history me-1"></i>`;
            btn.appendChild(document.createTextNode(kelime));
            btn.addEventListener("click", () => {
                durum.sorgu = kelime;
                durum.sayfa = 1;
                if (anaInput) anaInput.value = kelime;
                aramaCalistir();
            });
            sonAramalarSatiri.appendChild(btn);
        });
    }

    // ==================== SOL FİLTRE PANELİNİ DOLDUR ====================
    function filtreKategoriListesiniCiz() {
        if (!filtreKategoriListesi) return;
        filtreKategoriListesi.replaceChildren();

        kategoriler.forEach((kat) => {
            const adet = tumHaberler.filter((h) => {
                const idler = Array.isArray(h.kategoriIdler) && h.kategoriIdler.length > 0
                    ? h.kategoriIdler
                    : (h.kategoriId ? [h.kategoriId] : []);
                return idler.includes(kat.id);
            }).length;

            const satir = document.createElement("div");
            satir.className = "form-check d-flex justify-content-between align-items-center";

            const sol = document.createElement("div");
            const cb = document.createElement("input");
            cb.className = "form-check-input";
            cb.type = "checkbox";
            cb.id = `f_kat_${kat.id}`;
            cb.value = kat.id;
            cb.checked = durum.kategoriler.has(kat.id);

            cb.addEventListener("change", () => {
                if (cb.checked) durum.kategoriler.add(kat.id);
                else durum.kategoriler.delete(kat.id);
                durum.sayfa = 1;
                aramaCalistir();
            });

            const lbl = document.createElement("label");
            lbl.className = "form-check-label ms-1";
            lbl.setAttribute("for", cb.id);
            lbl.textContent = kat.ad;

            sol.appendChild(cb);
            sol.appendChild(lbl);

            const rozet = document.createElement("span");
            rozet.className = "badge rounded-pill text-bg-secondary";
            rozet.textContent = String(adet);

            satir.appendChild(sol);
            satir.appendChild(rozet);
            filtreKategoriListesi.appendChild(satir);
        });
    }

    function yazarListesiniDoldur() {
        if (!filtreYazarSelect) return;
        const atanmisYazarAdlari = (window.VeriYoneticisi && typeof window.VeriYoneticisi.yazarlariGetir === "function")
            ? window.VeriYoneticisi.yazarlariGetir().map((y) => y.adSoyad).filter(Boolean)
            : [];
        const haberYazarAdlari = tumHaberler.map((h) => h.yazar && h.yazar.ad).filter(Boolean);
        const yazarAdlari = Array.from(new Set([
            ...haberYazarAdlari,
            ...atanmisYazarAdlari
        ])).sort((a, b) => a.localeCompare(b, "tr-TR"));

        const oncekiSecim = durum.yazar || filtreYazarSelect.value || "tumu";
        filtreYazarSelect.replaceChildren();
        const tumOpt = document.createElement("option");
        tumOpt.value = "tumu";
        tumOpt.textContent = "Tüm Yazarlar";
        filtreYazarSelect.appendChild(tumOpt);

        yazarAdlari.forEach((ad) => {
            const opt = document.createElement("option");
            opt.value = ad;
            opt.textContent = ad;
            filtreYazarSelect.appendChild(opt);
        });

        filtreYazarSelect.value = (oncekiSecim === "tumu" || yazarAdlari.includes(oncekiSecim))
            ? oncekiSecim
            : "tumu";
    }

    function etiketBulutunuCiz() {
        if (!filtreEtiketBulutu) return;
        const sayac = new Map();
        tumHaberler.forEach((h) => {
            (h.etiketler || []).forEach((et) => {
                const temiz = String(et).replace(/^#/, "").trim();
                if (!temiz) return;
                sayac.set(temiz, (sayac.get(temiz) || 0) + 1);
            });
        });

        const populerler = Array.from(sayac.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 14)
            .map(([et]) => et);

        filtreEtiketBulutu.replaceChildren();
        populerler.forEach((etiket) => {
            const anahtar = turkceKucult(etiket);
            const btn = document.createElement("button");
            btn.type = "button";
            const aktifMi = durum.etiketler.has(anahtar);
            btn.className = `btn btn-sm rounded-pill px-2 py-1 AramaOneriCip${aktifMi ? " AramaSayfaBtn Aktif" : ""}`;
            btn.textContent = `#${etiket}`;
            btn.addEventListener("click", () => {
                if (durum.etiketler.has(anahtar)) {
                    durum.etiketler.delete(anahtar);
                } else {
                    durum.etiketler.set(anahtar, etiket);
                }
                durum.sayfa = 1;
                etiketBulutunuCiz();
                aramaCalistir();
            });
            filtreEtiketBulutu.appendChild(btn);
        });
    }

    // ==================== FİLTRELEME & İLGİLİLİK PUANLAMA ====================
    function ilgililikPuani(haber, kelimeler) {
        if (kelimeler.length === 0) return 0;
        const baslik = turkceKucult(haber.baslik);
        const ozet = turkceKucult(haber.ozet);
        const kat = turkceKucult(
            Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
                ? haber.kategoriAdlari.join(" ")
                : haber.kategoriAdi
        );
        const yazar = turkceKucult(haber.yazar && haber.yazar.ad);
        const etiketler = turkceKucult((haber.etiketler || []).join(" "));
        const blokMetin = turkceKucult(icerikBlokMetniniCoz(haber.icerikBloklari));

        let toplamPuan = 0;
        for (const kelime of kelimeler) {
            let kelimePuani = 0;
            if (baslik.includes(kelime)) kelimePuani += 12;
            if (etiketler.includes(kelime)) kelimePuani += 7;
            if (kat.includes(kelime)) kelimePuani += 5;
            if (ozet.includes(kelime)) kelimePuani += 4;
            if (yazar.includes(kelime)) kelimePuani += 3;
            if (blokMetin.includes(kelime)) kelimePuani += 2;

            // Aranan kelimelerden biri hiçbir alanda geçmiyorsa bu haber eşleşmez
            if (kelimePuani === 0) return -1;
            toplamPuan += kelimePuani;
        }
        return toplamPuan;
    }

    function filtreliVeSiraliHaberleriGetir() {
        const sorguKelimeleri = turkceKucult(durum.sorgu)
            .trim()
            .split(/\s+/)
            .filter(Boolean);

        const eslesenler = [];

        for (const haber of tumHaberler) {
            // 1. Çoklu kategori filtresi
            if (durum.kategoriler.size > 0) {
                const katIdler = Array.isArray(haber.kategoriIdler) && haber.kategoriIdler.length > 0
                    ? haber.kategoriIdler
                    : (haber.kategoriId ? [haber.kategoriId] : []);
                if (!katIdler.some((id) => durum.kategoriler.has(id))) {
                    continue;
                }
            }

            // 2. Tarih filtresi
            if (durum.tarih !== "tumu") {
                const gun = gunFarkiHesapla(haber.yayinTarihi);
                if (durum.tarih === "7g" && gun > 7) continue;
                if (durum.tarih === "30g" && gun > 30) continue;
                if (durum.tarih === "90g" && gun > 90) continue;
                if (durum.tarih === "365g" && gun > 365) continue;
            }

            // 3. Okuma süresi filtresi
            if (durum.okumaSureleri.size > 0) {
                const dk = okumaDakikasiCoz(haber);
                let uydu = false;
                if (durum.okumaSureleri.has("kisa") && dk <= 3) uydu = true;
                if (durum.okumaSureleri.has("orta") && dk >= 4 && dk <= 5) uydu = true;
                if (durum.okumaSureleri.has("detayli") && dk >= 6) uydu = true;
                if (!uydu) continue;
            }

            // 4. Yazar filtresi
            if (durum.yazar !== "tumu" && (!haber.yazar || haber.yazar.ad !== durum.yazar)) {
                continue;
            }

            // 5. Özel içerik switchleri
            if (durum.sadeceManset && !(haber.yerlesim && haber.yerlesim.manset)) continue;
            if (durum.editorSecimi && !(haber.yerlesim && haber.yerlesim.editorSecimi)) continue;
            if (durum.yorumlu && (!Array.isArray(haber.yorumlar) || !haber.yorumlar.some((y) => y && !y.adminTarafindanSilindi))) continue;
            if (durum.kodVeyaBilgi && !kodVeyaBilgiVarMi(haber)) continue;

            // 6. Çoklu etiket filtresi (seçili etiketlerden en az birini içerenler)
            if (durum.etiketler.size > 0) {
                const varMi = (haber.etiketler || []).some((e) =>
                    durum.etiketler.has(turkceKucult(e).replace(/^#/, ""))
                );
                if (!varMi) continue;
            }

            // 7. Metin araması ve ilgililik puanı
            const puan = ilgililikPuani(haber, sorguKelimeleri);
            if (puan < 0) continue;

            eslesenler.push({ haber, puan });
        }

        // Sıralama
        eslesenler.sort((a, b) => {
            switch (durum.siralama) {
                case "en-cok-okunan":
                    return Number(b.haber.goruntulenme || 0) - Number(a.haber.goruntulenme || 0);
                case "en-eski":
                    return String(a.haber.yayinTarihi || "").localeCompare(String(b.haber.yayinTarihi || ""));
                case "en-kisa":
                    return okumaDakikasiCoz(a.haber) - okumaDakikasiCoz(b.haber);
                case "baslik-az":
                    return String(a.haber.baslik || "").localeCompare(String(b.haber.baslik || ""), "tr-TR");
                case "ilgililik":
                default:
                    if (b.puan !== a.puan) return b.puan - a.puan;
                    return String(b.haber.yayinTarihi || "").localeCompare(String(a.haber.yayinTarihi || ""));
            }
        });

        return eslesenler.map((x) => x.haber);
    }

    // ==================== GÜVENLİ KELİME VURGULAMA ====================
    function vurguluMetinOlustur(kapsayici, metin, sorgu) {
        const ham = String(metin || "");
        const kelimeler = String(sorgu || "").trim().split(/\s+/).filter((k) => k.length >= 2);
        if (kelimeler.length === 0) {
            kapsayici.textContent = ham;
            return;
        }

        const kacilmis = kelimeler.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        const regex = new RegExp(`(${kacilmis.join("|")})`, "gi");
        const parcalar = ham.split(regex);

        kapsayici.replaceChildren();
        parcalar.forEach((parca) => {
            if (!parca) return;
            const eslestiMi = kelimeler.some((k) => turkceKucult(parca) === turkceKucult(k));
            if (eslestiMi) {
                const mark = document.createElement("mark");
                mark.className = "AramaVurgu";
                mark.textContent = parca;
                kapsayici.appendChild(mark);
            } else {
                kapsayici.appendChild(document.createTextNode(parca));
            }
        });
    }

    // ==================== AKTİF FİLTRE ÇİPLERİ ====================
    function aktifFiltreSayisiniHesapla() {
        let sayi = 0;
        if (durum.sorgu.trim()) sayi++;
        sayi += durum.kategoriler.size;
        if (durum.tarih !== "tumu") sayi++;
        sayi += durum.okumaSureleri.size;
        if (durum.yazar !== "tumu") sayi++;
        if (durum.sadeceManset) sayi++;
        if (durum.editorSecimi) sayi++;
        if (durum.yorumlu) sayi++;
        if (durum.kodVeyaBilgi) sayi++;
        sayi += durum.etiketler.size;
        return sayi;
    }

    function aktifFiltreCipleriniCiz() {
        const toplamAktif = aktifFiltreSayisiniHesapla();
        if (mobilFiltreSayisiEl) mobilFiltreSayisiEl.textContent = String(toplamAktif);
        if (tumFiltreleriTemizleBtn) tumFiltreleriTemizleBtn.classList.toggle("d-none", toplamAktif === 0);
        if (temizleBtn) temizleBtn.classList.toggle("d-none", !durum.sorgu.trim());

        if (!aktifFiltrelerAlan) return;
        aktifFiltrelerAlan.replaceChildren();

        if (toplamAktif === 0) {
            aktifFiltrelerAlan.classList.add("d-none");
            return;
        }

        aktifFiltrelerAlan.classList.remove("d-none");

        function cipEkle(etiket, silmeIslemi) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-sm rounded-pill px-3 py-1 AktifFiltreCip d-inline-flex align-items-center gap-2";
            btn.appendChild(document.createTextNode(etiket));
            const ikon = document.createElement("i");
            ikon.className = "bi bi-x-lg small";
            btn.appendChild(ikon);
            btn.addEventListener("click", () => {
                silmeIslemi();
                durum.sayfa = 1;
                aramaCalistir();
            });
            aktifFiltrelerAlan.appendChild(btn);
        }

        if (durum.sorgu.trim()) {
            cipEkle(`Arama: "${durum.sorgu.trim()}"`, () => {
                durum.sorgu = "";
                if (anaInput) anaInput.value = "";
            });
        }

        durum.kategoriler.forEach((katId) => {
            const kat = kategoriler.find((k) => k.id === katId);
            cipEkle(`Kategori: ${kat ? kat.ad : katId}`, () => {
                durum.kategoriler.delete(katId);
                const cb = document.getElementById(`f_kat_${katId}`);
                if (cb) cb.checked = false;
            });
        });

        if (durum.tarih !== "tumu") {
            const tarihEtiketleri = { "7g": "Son 7 Gün", "30g": "Son 30 Gün", "90g": "Son 3 Ay", "365g": "Son 1 Yıl" };
            cipEkle(`Tarih: ${tarihEtiketleri[durum.tarih] || durum.tarih}`, () => {
                durum.tarih = "tumu";
                const r = document.getElementById("tarih_tumu");
                if (r) r.checked = true;
            });
        }

        durum.okumaSureleri.forEach((sure) => {
            const sureAd = { kisa: "1-3 dk", orta: "4-5 dk", detayli: "6+ dk" }[sure] || sure;
            cipEkle(`Süre: ${sureAd}`, () => {
                durum.okumaSureleri.delete(sure);
                const cb = document.getElementById(`okuma_${sure}`);
                if (cb) cb.checked = false;
            });
        });

        if (durum.yazar !== "tumu") {
            cipEkle(`Yazar: ${durum.yazar}`, () => {
                durum.yazar = "tumu";
                if (filtreYazarSelect) filtreYazarSelect.value = "tumu";
            });
        }

        if (durum.sadeceManset) {
            cipEkle("Manşetler", () => {
                durum.sadeceManset = false;
                if (filtreMansetCb) filtreMansetCb.checked = false;
            });
        }
        if (durum.editorSecimi) {
            cipEkle("Editörün Seçimi", () => {
                durum.editorSecimi = false;
                if (filtreEditorCb) filtreEditorCb.checked = false;
            });
        }
        if (durum.yorumlu) {
            cipEkle("Yorumlu Haberler", () => {
                durum.yorumlu = false;
                if (filtreYorumluCb) filtreYorumluCb.checked = false;
            });
        }
        if (durum.kodVeyaBilgi) {
            cipEkle("Kod / Bilgi Kutusu", () => {
                durum.kodVeyaBilgi = false;
                if (filtreKodBilgiCb) filtreKodBilgiCb.checked = false;
            });
        }
        durum.etiketler.forEach((etiketAd, anahtar) => {
            cipEkle(`Etiket: #${etiketAd}`, () => {
                durum.etiketler.delete(anahtar);
                etiketBulutunuCiz();
            });
        });
    }

    // ==================== SONUÇ KARTLARI & SAYFALAMA ====================
    function sonucKartiOlustur(haber, gridMi) {
        const detayUrl = `pages/haber-detay.html?id=${encodeURIComponent(haber.id)}`;

        // IZGARA (GRID) GÖRÜNÜMÜ: Ana sayfa Carousel kartlarıyla uyumlu tam arka plan görselli kart
        if (gridMi) {
            const col = document.createElement("div");
            col.className = "col";

            const card = document.createElement("article");
            card.className = "card text-bg-dark border-0 shadow-sm EditorKart AramaGridOverlayKart";

            const img = document.createElement("img");
            img.src = window.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel);
            img.alt = (haber.kapakGorsel && haber.kapakGorsel.alt) ? haber.kapakGorsel.alt : haber.baslik;
            img.className = "card-img EditorGorsel";
            card.appendChild(img);

            const overlay = document.createElement("div");
            overlay.className = "card-img-overlay d-flex flex-column justify-content-end EditorOverlay";

            const meta = document.createElement("div");
            meta.className = "d-flex flex-wrap align-items-center gap-2 mb-2";

            const katAdlari = Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
                ? haber.kategoriAdlari
                : [haber.kategoriAdi || "Genel"];
            katAdlari.forEach((katAd) => {
                const katRozet = document.createElement("span");
                katRozet.className = "badge EditorRozet text-uppercase px-2 py-1";
                katRozet.textContent = katAd;
                meta.appendChild(katRozet);
            });

            const metaBilgi = document.createElement("span");
            metaBilgi.className = "small AramaGridMeta";
            metaBilgi.textContent = `${haber.yayinTarihiMetin || "-"} • ${haber.okumaSuresi || "3 dk"}`;
            meta.appendChild(metaBilgi);
            overlay.appendChild(meta);

            const h2 = document.createElement("h2");
            h2.className = "card-title h5 fw-bold mb-2";
            const baslikLink = document.createElement("a");
            baslikLink.href = detayUrl;
            baslikLink.className = "text-white text-decoration-none stretched-link";
            vurguluMetinOlustur(baslikLink, haber.baslik, durum.sorgu);
            h2.appendChild(baslikLink);
            overlay.appendChild(h2);

            const ozetP = document.createElement("p");
            ozetP.className = "card-text EditorOzet mb-2";
            vurguluMetinOlustur(ozetP, haber.ozet || "", durum.sorgu);
            overlay.appendChild(ozetP);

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
            okunma.className = "small AramaGridMeta";
            okunma.innerHTML = `<i class="bi bi-eye me-1"></i>`;
            okunma.appendChild(document.createTextNode(String(haber.goruntulenme || 0)));

            alt.appendChild(yazarKutu);
            alt.appendChild(okunma);
            overlay.appendChild(alt);

            card.appendChild(overlay);
            col.appendChild(card);
            return col;
        }

        // LİSTE GÖRÜNÜMÜ: Ana sayfadaki Son Yazılar tablosuyla aynı yatay düzen
        const satir = document.createElement("article");
        satir.className = "AramaListeSatir d-flex flex-column flex-md-row align-items-md-center gap-3 gap-md-4";

        const gorselKutu = document.createElement("div");
        gorselKutu.className = "AramaListeGorselKutu rounded-3";

        const gorselLink = document.createElement("a");
        gorselLink.href = detayUrl;

        const img = document.createElement("img");
        img.src = window.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel);
        img.alt = (haber.kapakGorsel && haber.kapakGorsel.alt) ? haber.kapakGorsel.alt : haber.baslik;
        img.className = "AramaSonucGorsel rounded-3";
        gorselLink.appendChild(img);
        gorselKutu.appendChild(gorselLink);
        satir.appendChild(gorselKutu);

        const icerik = document.createElement("div");
        icerik.className = "flex-grow-1";

        const meta = document.createElement("div");
        meta.className = "d-flex flex-wrap align-items-center gap-3 small TabloMeta mb-2";

        const katAdlariListe = Array.isArray(haber.kategoriAdlari) && haber.kategoriAdlari.length > 0
            ? haber.kategoriAdlari
            : [haber.kategoriAdi || "Genel"];
        katAdlariListe.forEach((katAd) => {
            const katRozet = document.createElement("span");
            katRozet.className = "badge EditorRozet text-uppercase px-2 py-1";
            katRozet.textContent = katAd;
            meta.appendChild(katRozet);
        });

        const tarihSpan = document.createElement("span");
        tarihSpan.innerHTML = `<i class="bi bi-clock me-1"></i>`;
        tarihSpan.appendChild(document.createTextNode(haber.yayinTarihiMetin || haber.goreceliTarih || "-"));
        meta.appendChild(tarihSpan);

        const okumaSpan = document.createElement("span");
        okumaSpan.innerHTML = `<i class="bi bi-book me-1"></i>`;
        okumaSpan.appendChild(document.createTextNode(haber.okumaSuresi || "3 dk"));
        meta.appendChild(okumaSpan);

        const goruntuSpan = document.createElement("span");
        goruntuSpan.innerHTML = `<i class="bi bi-eye me-1"></i>`;
        goruntuSpan.appendChild(document.createTextNode(String(haber.goruntulenme || 0)));
        meta.appendChild(goruntuSpan);

        icerik.appendChild(meta);

        const h2 = document.createElement("h2");
        h2.className = "h5 fw-bold mb-2";
        const baslikLink = document.createElement("a");
        baslikLink.href = detayUrl;
        baslikLink.className = "text-decoration-none TabloBaslikLink";
        vurguluMetinOlustur(baslikLink, haber.baslik, durum.sorgu);
        h2.appendChild(baslikLink);
        icerik.appendChild(h2);

        const ozetP = document.createElement("p");
        ozetP.className = "small TabloOzet mb-3";
        vurguluMetinOlustur(ozetP, haber.ozet || "", durum.sorgu);
        icerik.appendChild(ozetP);

        const alt = document.createElement("div");
        alt.className = "d-flex justify-content-between align-items-center flex-wrap gap-2";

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

        const okuBtn = document.createElement("a");
        okuBtn.href = detayUrl;
        okuBtn.className = "btn btn-sm px-3 py-2 fw-semibold DevaminiOkuBtn";
        okuBtn.textContent = "DEVAMINI OKU";

        alt.appendChild(yazarKutu);
        alt.appendChild(okuBtn);
        icerik.appendChild(alt);

        satir.appendChild(icerik);
        return satir;
    }

    function sayfalamaCiz(toplamSonuc) {
        if (!sayfalamaNavEl) return;
        sayfalamaNavEl.replaceChildren();

        const toplamSayfa = Math.ceil(toplamSonuc / SAYFA_BOYUTU);
        if (toplamSayfa <= 1) return;

        const ul = document.createElement("ul");
        ul.className = "pagination pagination-sm flex-wrap gap-1 mb-0";

        function sayfaDugmesi(etiket, hedefSayfa, aktifMi, pasifMi) {
            const li = document.createElement("li");
            li.className = "page-item";

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `btn btn-sm rounded-3 px-3 AramaSayfaBtn${aktifMi ? " Aktif" : ""}`;
            btn.textContent = etiket;
            btn.disabled = pasifMi;
            btn.addEventListener("click", () => {
                durum.sayfa = hedefSayfa;
                aramaCalistir();
                if (sonucBolumuEl) {
                    sonucBolumuEl.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            });

            li.appendChild(btn);
            return li;
        }

        ul.appendChild(sayfaDugmesi("‹ Önceki", Math.max(1, durum.sayfa - 1), false, durum.sayfa === 1));

        // Çok sayfa olduğunda kompakt sayfa penceresi göster
        const pencereler = [];
        for (let s = 1; s <= toplamSayfa; s++) {
            if (s === 1 || s === toplamSayfa || Math.abs(s - durum.sayfa) <= 2) {
                pencereler.push(s);
            }
        }

        let onceki = 0;
        pencereler.forEach((s) => {
            if (onceki && s - onceki > 1) {
                const noktaLi = document.createElement("li");
                noktaLi.className = "page-item d-flex align-items-center px-2 opacity-50";
                noktaLi.textContent = "...";
                ul.appendChild(noktaLi);
            }
            ul.appendChild(sayfaDugmesi(String(s), s, s === durum.sayfa, false));
            onceki = s;
        });

        ul.appendChild(sayfaDugmesi("Sonraki ›", Math.min(toplamSayfa, durum.sayfa + 1), false, durum.sayfa === toplamSayfa));
        sayfalamaNavEl.appendChild(ul);
    }

    function aramaCalistir() {
        const baslangicMs = performance.now();
        const eslesenler = filtreliVeSiraliHaberleriGetir();
        const toplamSayfa = Math.max(1, Math.ceil(eslesenler.length / SAYFA_BOYUTU));
        if (durum.sayfa > toplamSayfa) durum.sayfa = toplamSayfa;

        const basIndeks = (durum.sayfa - 1) * SAYFA_BOYUTU;
        const sayfaVerileri = eslesenler.slice(basIndeks, basIndeks + SAYFA_BOYUTU);
        const sureMs = Math.max(1, Math.round(performance.now() - baslangicMs));

        if (sonucOzetiEl) {
            if (eslesenler.length === 0) {
                sonucOzetiEl.textContent = "0 sonuç bulundu";
            } else {
                const bitis = basIndeks + sayfaVerileri.length;
                sonucOzetiEl.textContent = `${eslesenler.length} haber içinde ${basIndeks + 1}-${bitis} arası gösteriliyor (${sureMs} ms)`;
            }
        }

        aktifFiltreCipleriniCiz();

        if (!sonucListesiEl) return;
        sonucListesiEl.replaceChildren();

        if (eslesenler.length === 0) {
            sonucListesiEl.className = "d-flex flex-column gap-3";
            const bos = document.createElement("div");
            bos.className = "p-5 text-center rounded-4 border";
            bos.style.backgroundColor = "var(--header-alt)";
            bos.style.borderColor = "var(--kenarlik)";

            const ikon = document.createElement("i");
            ikon.className = "bi bi-search fs-2 d-block mb-3 opacity-75";

            const baslik = document.createElement("h3");
            baslik.className = "h5 fw-bold mb-2";
            baslik.textContent = "Eşleşen haber bulunamadı";

            const aciklama = document.createElement("p");
            aciklama.className = "small opacity-75 mb-3";
            aciklama.textContent = "Farklı anahtar kelimeler deneyebilir veya soldaki filtrelerin bir kısmını kaldırabilirsiniz.";

            const sifirla = document.createElement("button");
            sifirla.type = "button";
            sifirla.className = "btn btn-sm px-4 py-2 fw-semibold DevaminiOkuBtn";
            sifirla.textContent = "TÜM FİLTRELERİ TEMİZLE";
            sifirla.addEventListener("click", tumFiltreleriSifirla);

            bos.appendChild(ikon);
            bos.appendChild(baslik);
            bos.appendChild(aciklama);
            bos.appendChild(sifirla);
            sonucListesiEl.appendChild(bos);
            sayfalamaCiz(0);
            return;
        }

        const gridMi = durum.gorunum === "grid";
        sonucListesiEl.className = gridMi
            ? "row row-cols-1 row-cols-md-2 g-4"
            : "d-flex flex-column";

        sayfaVerileri.forEach((haber) => {
            sonucListesiEl.appendChild(sonucKartiOlustur(haber, gridMi));
        });

        sayfalamaCiz(eslesenler.length);
    }

    function tumFiltreleriSifirla() {
        durum.sorgu = "";
        durum.kategoriler.clear();
        durum.tarih = "tumu";
        durum.okumaSureleri.clear();
        durum.yazar = "tumu";
        durum.sadeceManset = false;
        durum.editorSecimi = false;
        durum.yorumlu = false;
        durum.kodVeyaBilgi = false;
        durum.etiketler.clear();
        durum.siralama = "ilgililik";
        durum.sayfa = 1;

        if (anaInput) anaInput.value = "";
        if (filtreYazarSelect) filtreYazarSelect.value = "tumu";
        if (siralamaSelect) siralamaSelect.value = "ilgililik";
        if (filtreMansetCb) filtreMansetCb.checked = false;
        if (filtreEditorCb) filtreEditorCb.checked = false;
        if (filtreYorumluCb) filtreYorumluCb.checked = false;
        if (filtreKodBilgiCb) filtreKodBilgiCb.checked = false;

        const rTumu = document.getElementById("tarih_tumu");
        if (rTumu) rTumu.checked = true;

        filtreOkumaCbleri.forEach((cb) => { cb.checked = false; });
        if (filtreKategoriListesi) {
            filtreKategoriListesi.querySelectorAll('input[type="checkbox"]').forEach((cb) => { cb.checked = false; });
        }

        etiketBulutunuCiz();
        aramaCalistir();
    }

    // ==================== OLAY DİNLEYİCİLERİ ====================
    if (heroForm) {
        heroForm.addEventListener("submit", (olay) => {
            olay.preventDefault();
            durum.sorgu = anaInput ? anaInput.value : "";
            durum.sayfa = 1;
            sonAramaKaydet(durum.sorgu);
            aramaCalistir();
        });
    }

    if (anaInput) {
        anaInput.addEventListener("input", () => {
            durum.sorgu = anaInput.value;
            durum.sayfa = 1;
            aramaCalistir();
        });
    }

    if (temizleBtn) {
        temizleBtn.addEventListener("click", () => {
            durum.sorgu = "";
            durum.sayfa = 1;
            if (anaInput) {
                anaInput.value = "";
                anaInput.focus();
            }
            aramaCalistir();
        });
    }

    oneriButonlari.forEach((btn) => {
        btn.addEventListener("click", () => {
            const oneri = btn.getAttribute("data-oneri") || "";
            durum.sorgu = oneri;
            durum.sayfa = 1;
            if (anaInput) anaInput.value = oneri;
            sonAramaKaydet(oneri);
            aramaCalistir();
        });
    });

    filtreTarihRadiolari.forEach((radio) => {
        radio.addEventListener("change", () => {
            if (radio.checked) {
                durum.tarih = radio.value;
                durum.sayfa = 1;
                aramaCalistir();
            }
        });
    });

    filtreOkumaCbleri.forEach((cb) => {
        cb.addEventListener("change", () => {
            if (cb.checked) durum.okumaSureleri.add(cb.value);
            else durum.okumaSureleri.delete(cb.value);
            durum.sayfa = 1;
            aramaCalistir();
        });
    });

    if (filtreYazarSelect) {
        filtreYazarSelect.addEventListener("change", () => {
            durum.yazar = filtreYazarSelect.value;
            durum.sayfa = 1;
            aramaCalistir();
        });
    }

    if (filtreMansetCb) {
        filtreMansetCb.addEventListener("change", () => {
            durum.sadeceManset = filtreMansetCb.checked;
            durum.sayfa = 1;
            aramaCalistir();
        });
    }
    if (filtreEditorCb) {
        filtreEditorCb.addEventListener("change", () => {
            durum.editorSecimi = filtreEditorCb.checked;
            durum.sayfa = 1;
            aramaCalistir();
        });
    }
    if (filtreYorumluCb) {
        filtreYorumluCb.addEventListener("change", () => {
            durum.yorumlu = filtreYorumluCb.checked;
            durum.sayfa = 1;
            aramaCalistir();
        });
    }
    if (filtreKodBilgiCb) {
        filtreKodBilgiCb.addEventListener("change", () => {
            durum.kodVeyaBilgi = filtreKodBilgiCb.checked;
            durum.sayfa = 1;
            aramaCalistir();
        });
    }

    if (siralamaSelect) {
        siralamaSelect.addEventListener("change", () => {
            durum.siralama = siralamaSelect.value;
            durum.sayfa = 1;
            aramaCalistir();
        });
    }

    if (gorunumListeBtn && gorunumGridBtn) {
        gorunumListeBtn.addEventListener("click", () => {
            durum.gorunum = "liste";
            gorunumListeBtn.classList.add("Aktif");
            gorunumGridBtn.classList.remove("Aktif");
            aramaCalistir();
        });
        gorunumGridBtn.addEventListener("click", () => {
            durum.gorunum = "grid";
            gorunumGridBtn.classList.add("Aktif");
            gorunumListeBtn.classList.remove("Aktif");
            aramaCalistir();
        });
    }

    if (tumFiltreleriTemizleBtn) {
        tumFiltreleriTemizleBtn.addEventListener("click", tumFiltreleriSifirla);
    }

    // Üst menü arama çubuğundan gelen arama olayını dinle
    window.addEventListener("tbd:aramaYapildi", (olay) => {
        const sorgu = (olay.detail && olay.detail.sorgu) ? olay.detail.sorgu : "";
        durum.sorgu = sorgu;
        durum.sayfa = 1;
        if (anaInput) anaInput.value = sorgu;
        if (sorgu) sonAramaKaydet(sorgu);
        aramaCalistir();
    });

    // Kullanıcı veya yazar listesi güncellendiğinde yazar filtresini yenile
    window.addEventListener("tbd:kullanicilarDegisti", yazarListesiniDoldur);

    function aramaVerileriniYenile() {
        tumHaberler = window.VeriYoneticisi.tumHaberleriGetir(true);
        filtreKategoriListesiniCiz();
        yazarListesiniDoldur();
        etiketBulutunuCiz();
        aramaCalistir();
    }

    window.addEventListener("tbd:haberlerDegisti", aramaVerileriniYenile);
    window.addEventListener("storage", (olay) => {
        if (!olay || !olay.key || olay.key === "tbd_haberler") {
            aramaVerileriniYenile();
        }
    });

    // Başlangıç çizimi
    filtreKategoriListesiniCiz();
    yazarListesiniDoldur();
    etiketBulutunuCiz();
    sonAramalariCiz();
    if (baslangicSorgu) sonAramaKaydet(baslangicSorgu);
    aramaCalistir();
});
