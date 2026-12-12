// Admin Paneli - Onay Bekleyen Haberler Modülü:
// Hem admin/onay-haberler.html hem de admin/index.html içindeki 2. bölüm tarafından ortak kullanılır.

(function (global) {
    "use strict";

    let aktifOnizlemeId = null;
    let aktifDuzenlemeId = null;

    function modallariHazirla() {
        if (!document.getElementById("admin_haber_onizleme_modal")) {
            const onizlemeModal = document.createElement("div");
            onizlemeModal.className = "modal fade AdminModal";
            onizlemeModal.id = "admin_haber_onizleme_modal";
            onizlemeModal.tabIndex = -1;
            onizlemeModal.setAttribute("aria-hidden", "true");
            onizlemeModal.innerHTML = `
                <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                    <div class="modal-content">
                        <div class="modal-header">
                            <div>
                                <span id="onizleme_kategori" class="badge EditorRozet text-uppercase mb-1">Kategori</span>
                                <h2 id="onizleme_baslik" class="modal-title h5 fw-bold mb-0">Haber Önizleme</h2>
                            </div>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                        </div>
                        <div class="modal-body">
                            <img id="onizleme_gorsel" src="img/teknoloji_resim1.jpg" alt="Haber kapak görseli"
                                class="w-100 rounded-3 mb-3" style="max-height: 280px; object-fit: cover;">
                            <div id="onizleme_meta" class="small opacity-75 mb-3"></div>
                            <p id="onizleme_ozet" class="fw-semibold mb-3"></p>
                            <div id="onizleme_etiketler" class="d-flex flex-wrap gap-1 mb-3"></div>
                            <hr style="border-color: var(--kenarlik);">
                            <div id="onizleme_icerik" class="d-flex flex-column gap-2 small"></div>
                        </div>
                        <div class="modal-footer justify-content-between">
                            <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">Kapat</button>
                            <div class="d-flex gap-2">
                                <button type="button" id="onizleme_reddet_btn" class="btn btn-sm rounded-pill px-3 AdminBtnUyari">
                                    <i class="bi bi-x-circle me-1"></i>Taslağa Çek
                                </button>
                                <button type="button" id="onizleme_onayla_btn" class="btn btn-sm rounded-pill px-3 AdminBtnOnay">
                                    <i class="bi bi-check-circle me-1"></i>Onayla ve Yayınla
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(onizlemeModal);

            document.getElementById("onizleme_onayla_btn").addEventListener("click", () => {
                if (!aktifOnizlemeId) return;
                const sonuc = global.AdminOrtak.haberOnayla(aktifOnizlemeId);
                if (sonuc && sonuc.basarili) {
                    global.AdminOrtak.toastGoster("success", "Haber onaylandı ve yayına alındı.");
                    const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(onizlemeModal) : null;
                    if (inst) inst.hide();
                } else {
                    global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Haber onaylanamadı.");
                }
            });

            document.getElementById("onizleme_reddet_btn").addEventListener("click", () => {
                if (!aktifOnizlemeId) return;
                const sonuc = global.AdminOrtak.haberReddet(aktifOnizlemeId, "taslak");
                if (sonuc && sonuc.basarili) {
                    global.AdminOrtak.toastGoster("warning", "Haber reddedildi ve taslak durumuna alındı.");
                    const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(onizlemeModal) : null;
                    if (inst) inst.hide();
                } else {
                    global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "İşlem başarısız.");
                }
            });
        }

        if (!document.getElementById("admin_haber_duzenle_modal")) {
            const duzenleModal = document.createElement("div");
            duzenleModal.className = "modal fade AdminModal";
            duzenleModal.id = "admin_haber_duzenle_modal";
            duzenleModal.tabIndex = -1;
            duzenleModal.setAttribute("aria-hidden", "true");
            duzenleModal.innerHTML = `
                <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                    <div class="modal-content">
                        <form id="admin_haber_duzenle_form">
                            <div class="modal-header">
                                <h2 id="duzenle_modal_baslik" class="modal-title h5 fw-bold mb-0">Haberi Düzenle</h2>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                            </div>
                            <div class="modal-body d-flex flex-column gap-3">
                                <div>
                                    <label for="duzenle_haber_baslik" class="form-label small fw-bold">Haber Başlığı</label>
                                    <input type="text" id="duzenle_haber_baslik" class="form-control AdminInput" required>
                                </div>
                                <div class="row g-3">
                                    <div class="col-md-6">
                                        <label for="duzenle_haber_kategori" class="form-label small fw-bold">Kategori</label>
                                        <select id="duzenle_haber_kategori" class="form-select AdminInput"></select>
                                    </div>
                                    <div class="col-md-6">
                                        <label for="duzenle_haber_etiketler" class="form-label small fw-bold">Etiketler (virgülle ayırın)</label>
                                        <input type="text" id="duzenle_haber_etiketler" class="form-control AdminInput" placeholder="YapayZeka, Uzay">
                                    </div>
                                </div>
                                <div>
                                    <label for="duzenle_haber_ozet" class="form-label small fw-bold">Özet</label>
                                    <textarea id="duzenle_haber_ozet" rows="3" class="form-control AdminInput" required></textarea>
                                </div>
                                <div id="duzenle_icerik_alani">
                                    <label for="duzenle_haber_icerik" class="form-label small fw-bold">Ana İçerik Paragrafı</label>
                                    <textarea id="duzenle_haber_icerik" rows="4" class="form-control AdminInput" placeholder="Haber içeriği..."></textarea>
                                </div>
                                <div class="d-flex flex-wrap gap-4 pt-1">
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="duzenle_haber_manset">
                                        <label class="form-check-label small fw-semibold" for="duzenle_haber_manset">Manşette Göster</label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="duzenle_haber_editor">
                                        <label class="form-check-label small fw-semibold" for="duzenle_haber_editor">Editörün Seçimi</label>
                                    </div>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">Vazgeç</button>
                                <button type="submit" class="btn btn-sm rounded-pill px-4 fw-semibold AdminBtnBirincil">
                                    <i class="bi bi-check2 me-1"></i>Değişiklikleri Kaydet
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            `;
            document.body.appendChild(duzenleModal);

            document.getElementById("admin_haber_duzenle_form").addEventListener("submit", (olay) => {
                olay.preventDefault();
                const baslik = document.getElementById("duzenle_haber_baslik").value.trim();
                const kategoriId = document.getElementById("duzenle_haber_kategori").value;
                const ozet = document.getElementById("duzenle_haber_ozet").value.trim();
                const icerikMetni = document.getElementById("duzenle_haber_icerik").value.trim();
                const etiketlerHam = document.getElementById("duzenle_haber_etiketler").value;
                const manset = document.getElementById("duzenle_haber_manset").checked;
                const editorSecimi = document.getElementById("duzenle_haber_editor").checked;

                const etiketler = etiketlerHam
                    .split(",")
                    .map((e) => e.replace(/^#/, "").trim())
                    .filter(Boolean);

                if (!baslik) {
                    global.AdminOrtak.toastGoster("danger", "Haber başlığı boş olamaz.");
                    return;
                }

                if (aktifDuzenlemeId) {
                    const guncelVeri = {
                        baslik,
                        kategoriId,
                        ozet,
                        etiketler,
                        yerlesim: { manset, editorSecimi, sonYazilar: true }
                    };
                    if (icerikMetni) {
                        const mevcutHaber = global.VeriYoneticisi.haberGetir(aktifDuzenlemeId);
                        const bloklar = (mevcutHaber && Array.isArray(mevcutHaber.icerikBloklari) && mevcutHaber.icerikBloklari.length > 0)
                            ? [...mevcutHaber.icerikBloklari]
                            : [{ tip: "paragraf", metin: icerikMetni }];
                        if (bloklar[0] && bloklar[0].tip === "paragraf") {
                            bloklar[0] = { ...bloklar[0], metin: icerikMetni };
                        }
                        guncelVeri.icerikBloklari = bloklar;
                    }

                    const sonuc = global.VeriYoneticisi.haberGuncelle(aktifDuzenlemeId, guncelVeri);
                    if (!sonuc.basarili) {
                        global.AdminOrtak.toastGoster("danger", sonuc.mesaj || "Haber güncellenemedi.");
                        return;
                    }
                    global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                    global.AdminOrtak.toastGoster("success", "Onay bekleyen haber güncellendi.");
                } else {
                    const sonuc = global.VeriYoneticisi.haberEkle({
                        baslik,
                        kategoriId,
                        ozet,
                        etiketler,
                        durum: "onay_bekliyor",
                        yerlesim: { manset, editorSecimi, sonYazilar: true },
                        icerikBloklari: [{ tip: "paragraf", metin: icerikMetni || ozet }]
                    });
                    if (!sonuc.basarili) {
                        global.AdminOrtak.toastGoster("danger", sonuc.mesaj || "Haber eklenemedi.");
                        return;
                    }
                    global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                    global.AdminOrtak.toastGoster("success", "Haber onay kuyruğuna eklendi.");
                }

                const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(duzenleModal) : null;
                if (inst) inst.hide();
            });
        }
    }

    function kategoriSelectiniDoldur(selectEl, seciliId) {
        if (!selectEl || !global.VeriYoneticisi) return;
        const kategoriler = global.VeriYoneticisi.kategorileriGetir();
        selectEl.replaceChildren();
        kategoriler.forEach((k) => {
            const opt = document.createElement("option");
            opt.value = k.id;
            opt.textContent = k.ad;
            if (k.id === seciliId) opt.selected = true;
            selectEl.appendChild(opt);
        });
    }

    function onizlemeAc(haber) {
        modallariHazirla();
        aktifOnizlemeId = haber.id;

        document.getElementById("onizleme_kategori").textContent = haber.kategoriAdi || "Genel";
        document.getElementById("onizleme_baslik").textContent = haber.baslik || "";
        document.getElementById("onizleme_gorsel").src = global.VeriYoneticisi.gorselUrlCoz(haber.kapakGorsel);
        document.getElementById("onizleme_meta").textContent =
            `Yazar: ${(haber.yazar && haber.yazar.ad) || "Belirtilmemiş"} • Tarih: ${haber.yayinTarihiMetin || haber.yayinTarihi || "Bugün"} • ${haber.okumaSuresi || "3 dk okuma"}`;
        document.getElementById("onizleme_ozet").textContent = haber.ozet || "";

        const etiketlerAlani = document.getElementById("onizleme_etiketler");
        etiketlerAlani.replaceChildren();
        (haber.etiketler || []).forEach((et) => {
            const badge = document.createElement("span");
            badge.className = "badge rounded-pill AdminEtiketCip px-2 py-1";
            badge.textContent = `#${et}`;
            etiketlerAlani.appendChild(badge);
        });

        const icerikAlani = document.getElementById("onizleme_icerik");
        icerikAlani.replaceChildren();
        const bloklar = Array.isArray(haber.icerikBloklari) ? haber.icerikBloklari : [];
        if (bloklar.length === 0) {
            const p = document.createElement("p");
            p.className = "opacity-75 mb-0";
            p.textContent = "Ek içerik bloğu girilmemiş.";
            icerikAlani.appendChild(p);
        } else {
            bloklar.forEach((b) => {
                if (b.tip === "alt_baslik") {
                    const h = document.createElement("h3");
                    h.className = "h6 fw-bold mt-2 mb-0";
                    h.textContent = b.metin || "";
                    icerikAlani.appendChild(h);
                } else if (b.tip === "bilgi_kutusu") {
                    const box = document.createElement("div");
                    box.className = "p-3 rounded-3 border";
                    box.style.borderColor = "var(--kenarlik)";
                    const bBaslik = document.createElement("strong");
                    bBaslik.className = "d-block mb-1";
                    bBaslik.textContent = b.baslik || "Bilgi Notu";
                    const bMetin = document.createElement("span");
                    bMetin.textContent = b.metin || "";
                    box.appendChild(bBaslik);
                    box.appendChild(bMetin);
                    icerikAlani.appendChild(box);
                } else if (b.tip === "liste" && Array.isArray(b.ogeler)) {
                    const ul = document.createElement("ul");
                    ul.className = "mb-0 ps-3";
                    b.ogeler.forEach((oge) => {
                        const li = document.createElement("li");
                        li.textContent = oge;
                        ul.appendChild(li);
                    });
                    icerikAlani.appendChild(ul);
                } else if (b.metin) {
                    const p = document.createElement("p");
                    p.className = "mb-0";
                    p.textContent = b.metin;
                    icerikAlani.appendChild(p);
                }
            });
        }

        if (global.bootstrap) {
            const modalEl = document.getElementById("admin_haber_onizleme_modal");
            global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    }

    function duzenlemeAc(haber) {
        modallariHazirla();
        aktifDuzenlemeId = haber ? haber.id : null;

        document.getElementById("duzenle_modal_baslik").textContent = haber
            ? "Onay Bekleyen Haberi Düzenle"
            : "Onaya Yeni Haber Ekle";
        document.getElementById("duzenle_haber_baslik").value = haber ? (haber.baslik || "") : "";
        kategoriSelectiniDoldur(document.getElementById("duzenle_haber_kategori"), haber ? haber.kategoriId : "");
        document.getElementById("duzenle_haber_etiketler").value = haber && Array.isArray(haber.etiketler)
            ? haber.etiketler.join(", ")
            : "";
        document.getElementById("duzenle_haber_ozet").value = haber ? (haber.ozet || "") : "";

        const ilkParagraf = haber && Array.isArray(haber.icerikBloklari)
            ? (haber.icerikBloklari.find((b) => b.tip === "paragraf")?.metin || "")
            : "";
        document.getElementById("duzenle_haber_icerik").value = ilkParagraf;
        document.getElementById("duzenle_haber_manset").checked = Boolean(haber && haber.yerlesim && haber.yerlesim.manset);
        document.getElementById("duzenle_haber_editor").checked = Boolean(haber && haber.yerlesim && haber.yerlesim.editorSecimi);

        if (global.bootstrap) {
            const modalEl = document.getElementById("admin_haber_duzenle_modal");
            global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    }

    function bolumCiz(hedefId, secenekler = {}) {
        const kapsayici = document.getElementById(hedefId);
        if (!kapsayici || !global.VeriYoneticisi || !global.AdminOrtak) return;

        modallariHazirla();
        const ozetModu = Boolean(secenekler.ozetModu);
        const durum = {
            arama: "",
            kategoriId: "tumu",
            tumuGoster: !ozetModu
        };

        kapsayici.innerHTML = `
            <div class="AdminPanelKart p-3 p-md-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2" data-rol="ozet-cipler"></div>
                    <button type="button" class="btn btn-sm rounded-pill px-3 fw-semibold AdminBtnBirincil" data-rol="yeni-haber-btn">
                        <i class="bi bi-plus-circle me-1"></i>Onaya Haber Ekle
                    </button>
                </div>

                <div class="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-stretch align-items-md-center mb-3">
                    <div class="input-group input-group-sm" style="max-width: 340px;">
                        <span class="input-group-text AdminInputIkon"><i class="bi bi-search" aria-hidden="true"></i></span>
                        <input type="search" class="form-control AdminInput" data-rol="arama"
                            placeholder="Başlık, yazar veya etiket ara..." aria-label="Onay bekleyen haberlerde ara">
                    </div>

                    <select class="form-select form-select-sm AdminInput" style="max-width: 220px;" data-rol="kategori-filtre" aria-label="Kategori filtresi">
                        <option value="tumu">Tüm Kategoriler</option>
                    </select>
                </div>

                <div data-rol="icerik-alani"></div>

                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-3 mt-2 border-top" style="border-color: var(--kenarlik) !important;" data-rol="alt-bilgi"></div>
            </div>
        `;

        const ozetCipAlani = kapsayici.querySelector('[data-rol="ozet-cipler"]');
        const aramaInput = kapsayici.querySelector('[data-rol="arama"]');
        const katFiltreSelect = kapsayici.querySelector('[data-rol="kategori-filtre"]');
        const yeniBtn = kapsayici.querySelector('[data-rol="yeni-haber-btn"]');
        const icerikAlani = kapsayici.querySelector('[data-rol="icerik-alani"]');
        const altBilgi = kapsayici.querySelector('[data-rol="alt-bilgi"]');

        function kategorileriDoldur() {
            const mevcutDeger = katFiltreSelect.value || "tumu";
            const kategoriler = global.VeriYoneticisi.kategorileriGetir();
            katFiltreSelect.replaceChildren();
            const tumOpt = document.createElement("option");
            tumOpt.value = "tumu";
            tumOpt.textContent = "Tüm Kategoriler";
            katFiltreSelect.appendChild(tumOpt);

            kategoriler.forEach((k) => {
                const opt = document.createElement("option");
                opt.value = k.id;
                opt.textContent = k.ad;
                katFiltreSelect.appendChild(opt);
            });
            katFiltreSelect.value = mevcutDeger;
        }

        function listeyiYenile() {
            const bekleyenler = global.AdminOrtak.onayBekleyenHaberleriGetir();
            const tumHaberler = global.VeriYoneticisi.tumHaberleriGetir(false);
            const yayindaSayisi = tumHaberler.filter((h) => h.durum === "yayinda").length;
            const taslakSayisi = tumHaberler.filter((h) => h.durum === "taslak").length;

            ozetCipAlani.replaceChildren();
            [
                `Onay Bekleyen: ${bekleyenler.length}`,
                `Yayında: ${yayindaSayisi}`,
                `Taslak / Reddedilen: ${taslakSayisi}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = bekleyenler.filter((h) => {
                if (durum.kategoriId !== "tumu" && h.kategoriId !== durum.kategoriId) return false;
                if (!sorgu) return true;
                const birlesik = [
                    h.baslik,
                    h.ozet,
                    h.kategoriAdi,
                    h.yazar && h.yazar.ad,
                    Array.isArray(h.etiketler) ? h.etiketler.join(" ") : ""
                ].join(" ").toLocaleLowerCase("tr-TR");
                return birlesik.includes(sorgu);
            });

            const gosterilecek = (!durum.tumuGoster && ozetModu)
                ? filtrelenmis.slice(0, 5)
                : filtrelenmis;

            icerikAlani.replaceChildren();

            if (bekleyenler.length === 0) {
                const bosKutu = document.createElement("div");
                bosKutu.className = "text-center py-4 px-3 rounded-3 border";
                bosKutu.style.borderColor = "var(--kenarlik)";
                bosKutu.innerHTML = `
                    <i class="bi bi-check2-circle fs-2 d-block mb-2 opacity-75"></i>
                    <p class="fw-bold mb-1">Şu anda onay bekleyen haber bulunmuyor.</p>
                    <p class="small opacity-75 mb-3">İsterseniz inceleme ve onay akışını test etmek için örnek onay bekleyen haberler ekleyebilirsiniz.</p>
                `;

                const ornekBtn = document.createElement("button");
                ornekBtn.type = "button";
                ornekBtn.className = "btn btn-sm rounded-pill px-4 fw-semibold AdminBtnIkincil";
                ornekBtn.innerHTML = '<i class="bi bi-magic me-1"></i>Test İçin 3 Örnek Haber Ekle';
                ornekBtn.addEventListener("click", () => {
                    const eklenen = global.AdminOrtak.ornekOnayBekleyenHaberlerOlustur();
                    global.AdminOrtak.toastGoster("success", `${eklenen.length} örnek onay bekleyen haber eklendi.`);
                    listeyiYenile();
                });
                bosKutu.appendChild(ornekBtn);
                icerikAlani.appendChild(bosKutu);
            } else if (gosterilecek.length === 0) {
                const p = document.createElement("p");
                p.className = "text-center py-4 opacity-75 mb-0";
                p.textContent = "Arama/kategori filtresine uygun onay bekleyen haber bulunamadı.";
                icerikAlani.appendChild(p);
            } else {
                const wrap = document.createElement("div");
                wrap.className = "table-responsive";

                const table = document.createElement("table");
                table.className = "table table-hover align-middle AdminTablo";
                table.innerHTML = `
                    <thead>
                        <tr>
                            <th>Haber</th>
                            <th>Kategori &amp; Yazar</th>
                            <th>Etiketler</th>
                            <th class="text-end">İşlemler</th>
                        </tr>
                    </thead>
                `;
                const tbody = document.createElement("tbody");

                gosterilecek.forEach((h) => {
                    const tr = document.createElement("tr");

                    // 1. Haber sütunu
                    const tdHaber = document.createElement("td");
                    const kutu = document.createElement("div");
                    kutu.className = "d-flex align-items-center gap-3";

                    const img = document.createElement("img");
                    img.src = global.VeriYoneticisi.gorselUrlCoz(h.kapakGorsel);
                    img.alt = h.baslik || "Haber görseli";
                    img.className = "AdminHaberThumb";

                    const yazi = document.createElement("div");
                    const baslikDiv = document.createElement("div");
                    baslikDiv.className = "fw-bold small mb-1";
                    baslikDiv.textContent = h.baslik;

                    const ozetDiv = document.createElement("div");
                    ozetDiv.className = "small opacity-75 text-truncate";
                    ozetDiv.style.maxWidth = "340px";
                    ozetDiv.textContent = h.ozet || "";

                    yazi.appendChild(baslikDiv);
                    yazi.appendChild(ozetDiv);
                    kutu.appendChild(img);
                    kutu.appendChild(yazi);
                    tdHaber.appendChild(kutu);

                    // 2. Kategori & Yazar sütunu
                    const tdMeta = document.createElement("td");
                    tdMeta.className = "small";
                    const katBadge = document.createElement("span");
                    katBadge.className = "badge EditorRozet text-uppercase mb-1";
                    katBadge.textContent = h.kategoriAdi || "Genel";

                    const yazarDiv = document.createElement("div");
                    yazarDiv.className = "fw-semibold";
                    yazarDiv.textContent = (h.yazar && h.yazar.ad) || "Yazar";

                    const tarihDiv = document.createElement("div");
                    tarihDiv.className = "opacity-75";
                    tarihDiv.textContent = h.yayinTarihiMetin || h.yayinTarihi || "";

                    tdMeta.appendChild(katBadge);
                    tdMeta.appendChild(yazarDiv);
                    tdMeta.appendChild(tarihDiv);

                    // 3. Etiketler sütunu
                    const tdEtiket = document.createElement("td");
                    const etKutu = document.createElement("div");
                    etKutu.className = "d-flex flex-wrap gap-1";
                    if (Array.isArray(h.etiketler) && h.etiketler.length > 0) {
                        h.etiketler.slice(0, 3).forEach((et) => {
                            const span = document.createElement("span");
                            span.className = "badge rounded-pill AdminEtiketCip";
                            span.textContent = `#${et}`;
                            etKutu.appendChild(span);
                        });
                    } else {
                        const yok = document.createElement("span");
                        yok.className = "small opacity-50";
                        yok.textContent = "-";
                        etKutu.appendChild(yok);
                    }
                    tdEtiket.appendChild(etKutu);

                    // 4. İşlemler sütunu
                    const tdIslem = document.createElement("td");
                    tdIslem.className = "text-end";
                    const btnGrup = document.createElement("div");
                    btnGrup.className = "d-inline-flex flex-wrap justify-content-end gap-1";

                    const onizleBtn = document.createElement("button");
                    onizleBtn.type = "button";
                    onizleBtn.className = "btn btn-sm AdminBtnIkincil";
                    onizleBtn.innerHTML = '<i class="bi bi-eye me-1"></i>Önizle';
                    onizleBtn.addEventListener("click", () => onizlemeAc(h));

                    const duzenleBtn = document.createElement("button");
                    duzenleBtn.type = "button";
                    duzenleBtn.className = "btn btn-sm AdminBtnIkincil";
                    duzenleBtn.innerHTML = '<i class="bi bi-pencil me-1"></i>Düzenle';
                    duzenleBtn.addEventListener("click", () => duzenlemeAc(h));

                    const onaylaBtn = document.createElement("button");
                    onaylaBtn.type = "button";
                    onaylaBtn.className = "btn btn-sm AdminBtnOnay";
                    onaylaBtn.innerHTML = '<i class="bi bi-check-lg me-1"></i>Onayla';
                    onaylaBtn.addEventListener("click", () => {
                        const sonuc = global.AdminOrtak.haberOnayla(h.id);
                        if (sonuc && sonuc.basarili) {
                            global.AdminOrtak.toastGoster("success", `"${h.baslik}" onaylandı ve yayınlandı.`);
                            listeyiYenile();
                        } else {
                            global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Onaylama başarısız.");
                        }
                    });

                    const reddetBtn = document.createElement("button");
                    reddetBtn.type = "button";
                    reddetBtn.className = "btn btn-sm AdminBtnUyari";
                    reddetBtn.innerHTML = '<i class="bi bi-x-lg me-1"></i>Reddet';
                    reddetBtn.addEventListener("click", () => {
                        const sonuc = global.AdminOrtak.haberReddet(h.id, "taslak");
                        if (sonuc && sonuc.basarili) {
                            global.AdminOrtak.toastGoster("warning", `"${h.baslik}" taslak olarak geri çevrildi.`);
                            listeyiYenile();
                        } else {
                            global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "İşlem başarısız.");
                        }
                    });

                    const silBtn = document.createElement("button");
                    silBtn.type = "button";
                    silBtn.className = "btn btn-sm AdminBtnTehlike";
                    silBtn.innerHTML = '<i class="bi bi-trash3"></i>';
                    silBtn.title = "Haberi Kalıcı Sil";
                    silBtn.setAttribute("aria-label", "Haberi Sil");
                    silBtn.addEventListener("click", () => {
                        if (!global.confirm(`"${h.baslik}" haberini kalıcı olarak silmek istiyor musunuz?`)) return;
                        const sonuc = global.VeriYoneticisi.haberSil(h.id);
                        if (sonuc && sonuc.basarili) {
                            global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                            global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                            global.AdminOrtak.toastGoster("success", "Haber silindi.");
                            listeyiYenile();
                        }
                    });

                    btnGrup.appendChild(onizleBtn);
                    btnGrup.appendChild(duzenleBtn);
                    btnGrup.appendChild(onaylaBtn);
                    btnGrup.appendChild(reddetBtn);
                    btnGrup.appendChild(silBtn);
                    tdIslem.appendChild(btnGrup);

                    tr.appendChild(tdHaber);
                    tr.appendChild(tdMeta);
                    tr.appendChild(tdEtiket);
                    tr.appendChild(tdIslem);
                    tbody.appendChild(tr);
                });

                table.appendChild(tbody);
                wrap.appendChild(table);
                icerikAlani.appendChild(wrap);
            }

            // Alt bilgi
            altBilgi.replaceChildren();
            const bilgi = document.createElement("span");
            bilgi.className = "small opacity-75";
            bilgi.textContent = `Gösterilen: ${gosterilecek.length} / ${filtrelenmis.length} onay bekleyen haber`;
            altBilgi.appendChild(bilgi);

            if (ozetModu) {
                const sag = document.createElement("div");
                sag.className = "d-flex flex-wrap gap-2";

                if (filtrelenmis.length > 5) {
                    const acBtn = document.createElement("button");
                    acBtn.type = "button";
                    acBtn.className = "btn btn-sm AdminBtnIkincil rounded-pill px-3";
                    acBtn.textContent = durum.tumuGoster ? "Daha Az Göster" : `Tümünü Göster (${filtrelenmis.length})`;
                    acBtn.addEventListener("click", () => {
                        durum.tumuGoster = !durum.tumuGoster;
                        listeyiYenile();
                    });
                    sag.appendChild(acBtn);
                }

                const sayfaLink = document.createElement("a");
                sayfaLink.href = "admin/onay-haberler.html";
                sayfaLink.className = "btn btn-sm AdminBtnBirincil rounded-pill px-3 fw-semibold";
                sayfaLink.innerHTML = 'Onay Bekleyenler Sayfasına Git <i class="bi bi-arrow-right ms-1"></i>';
                sag.appendChild(sayfaLink);
                altBilgi.appendChild(sag);
            }
        }

        if (yeniBtn) {
            yeniBtn.addEventListener("click", () => duzenlemeAc(null));
        }

        if (aramaInput) {
            aramaInput.addEventListener("input", () => {
                durum.arama = aramaInput.value;
                listeyiYenile();
            });
        }

        if (katFiltreSelect) {
            katFiltreSelect.addEventListener("change", () => {
                durum.kategoriId = katFiltreSelect.value;
                listeyiYenile();
            });
        }

        global.addEventListener("tbd:haberlerDegisti", listeyiYenile);
        global.addEventListener("tbd:kategorilerDegisti", () => {
            kategorileriDoldur();
            listeyiYenile();
        });

        kategorileriDoldur();
        listeyiYenile();
    }

    global.AdminOnayHaberler = { bolumCiz };

    document.addEventListener("DOMContentLoaded", async function () {
        if (document.body.dataset.adminSayfa !== "onay-haberler") return;
        if (!global.VeriYoneticisi || !global.AdminOrtak) return;

        await global.VeriYoneticisi.hazirla();
        global.AdminOrtak.baslat("onay-haberler");
        if (!global.AdminOrtak.yetkiKontrolEt()) return;

        bolumCiz("admin_onay_haberler_alani", { ozetModu: false });
    });
})(window);
