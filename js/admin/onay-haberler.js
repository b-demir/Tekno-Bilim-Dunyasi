// Admin Paneli - Onay Bekleyen Haberler Modülü:
// Hem admin/onay-haberler.html hem de admin/index.html içindeki 2. bölüm tarafından ortak kullanılır.
// Yeni haberleri ve yayındaki haberler için gelen düzenleme onaylarını, çoklu kategorileri ve checkbox + elle etiketleri destekler.

(function (global) {
    "use strict";

    let aktifOnizlemeId = null;
    let aktifDuzenlemeId = null;
    const modalSeciliEtiketler = new Set();
    const modalOzelEtiketler = [];

    function turkceKucult(metin) {
        return String(metin || "").toLocaleLowerCase("tr-TR");
    }

    function etkinVeriyiAl(haber) {
        if (haber && haber.duzenlemeOnayBekliyor && haber.bekleyenDuzenleme) {
            return { ...haber, ...haber.bekleyenDuzenleme };
        }
        return haber;
    }

    function kategoriCheckboxlariniDoldur(seciliIdler = []) {
        const alan = document.getElementById("duzenle_haber_kategoriler");
        if (!alan || !global.VeriYoneticisi) return;

        const seciliSet = new Set(seciliIdler);
        const kategoriler = global.VeriYoneticisi.kategorileriGetir();
        alan.replaceChildren();

        kategoriler.forEach((k) => {
            const label = document.createElement("label");
            label.className = "form-check form-check-inline border rounded-pill px-3 py-1 m-0 d-inline-flex align-items-center gap-2 small fw-semibold";
            label.style.borderColor = "var(--kenarlik)";
            label.style.cursor = "pointer";

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.className = "form-check-input m-0";
            cb.value = k.id;
            cb.checked = seciliSet.has(k.id);

            const span = document.createElement("span");
            span.textContent = k.ad;

            label.appendChild(cb);
            label.appendChild(span);
            alan.appendChild(label);
        });
    }

    function seciliKategorileriAl() {
        const alan = document.getElementById("duzenle_haber_kategoriler");
        if (!alan || !global.VeriYoneticisi) return { idler: [], adlar: [] };

        const harita = new Map(global.VeriYoneticisi.kategorileriGetir().map((k) => [k.id, k.ad]));
        const idler = [...alan.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value);
        const adlar = idler.map((id) => harita.get(id) || id);
        return { idler, adlar };
    }

    function modalEtiketCheckboxlariniCiz() {
        const alan = document.getElementById("duzenle_haber_etiketler_alan");
        if (!alan || !global.AdminOrtak) return;

        const harita = new Map();
        global.AdminOrtak.etiketleriGetir().forEach((e) => {
            const temiz = String(e.ad || "").replace(/^#/, "").trim();
            if (temiz) harita.set(turkceKucult(temiz), temiz);
        });
        modalOzelEtiketler.forEach((et) => {
            const temiz = String(et || "").replace(/^#/, "").trim();
            if (temiz && !harita.has(turkceKucult(temiz))) {
                harita.set(turkceKucult(temiz), temiz);
            }
        });

        const liste = Array.from(harita.values()).sort((a, b) => a.localeCompare(b, "tr-TR"));
        alan.replaceChildren();

        liste.forEach((et) => {
            const anahtar = turkceKucult(et);
            const label = document.createElement("label");
            label.className = "form-check form-check-inline border rounded-pill px-3 py-1 m-0 d-inline-flex align-items-center gap-2 small fw-semibold";
            label.style.borderColor = "var(--kenarlik)";
            label.style.cursor = "pointer";

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.className = "form-check-input m-0";
            cb.value = et;
            cb.checked = modalSeciliEtiketler.has(anahtar);
            cb.addEventListener("change", () => {
                if (cb.checked) modalSeciliEtiketler.add(anahtar);
                else modalSeciliEtiketler.delete(anahtar);
            });

            const span = document.createElement("span");
            span.textContent = `#${et}`;

            label.appendChild(cb);
            label.appendChild(span);
            alan.appendChild(label);
        });
    }

    function modalYeniEtiketleriEkle(hamMetin) {
        const parcalar = String(hamMetin || "")
            .split(",")
            .map((e) => e.replace(/^#/, "").trim())
            .filter(Boolean);

        parcalar.forEach((et) => {
            const anahtar = turkceKucult(et);
            if (!modalOzelEtiketler.some((x) => turkceKucult(x) === anahtar)) {
                modalOzelEtiketler.push(et);
            }
            modalSeciliEtiketler.add(anahtar);
        });
        if (parcalar.length > 0) {
            modalEtiketCheckboxlariniCiz();
        }
        return parcalar;
    }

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
                                <div id="onizleme_kategoriler" class="d-flex flex-wrap gap-1 mb-1"></div>
                                <h2 id="onizleme_baslik" class="modal-title h5 fw-bold mb-0">Haber Önizleme</h2>
                            </div>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                        </div>
                        <div class="modal-body">
                            <div id="onizleme_duzenleme_notu" class="alert alert-warning py-2 px-3 small mb-3 d-none"></div>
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
                                    <i class="bi bi-x-circle me-1"></i>Reddet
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
                    global.AdminOrtak.toastGoster(
                        "success",
                        sonuc.duzenlemeOnayiMi
                            ? "Haber düzenlemesi onaylandı ve yayına alındı."
                            : "Haber onaylandı ve yayına alındı."
                    );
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
                    global.AdminOrtak.toastGoster(
                        "warning",
                        sonuc.duzenlemeReddiMi
                            ? "Düzenleme talebi reddedildi. Yayındaki haber korundu."
                            : "Haber reddedildi ve taslak durumuna alındı."
                    );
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
                    <form id="admin_haber_duzenle_form" class="modal-content">
                        <div class="modal-header">
                            <h2 id="duzenle_modal_baslik" class="modal-title h5 fw-bold mb-0">Haberi Düzenle</h2>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                        </div>
                        <div class="modal-body d-flex flex-column gap-3">
                            <div>
                                <label for="duzenle_haber_baslik" class="form-label small fw-bold">Haber Başlığı</label>
                                <input type="text" id="duzenle_haber_baslik" class="form-control AdminInput" required>
                            </div>
                            <div>
                                <label class="form-label small fw-bold">Kategoriler (Birden fazla seçilebilir)</label>
                                <div id="duzenle_haber_kategoriler" class="d-flex flex-wrap gap-2"></div>
                            </div>
                            <div>
                                <label class="form-label small fw-bold">Etiketler (Seçin veya yeni etiket ekleyin)</label>
                                <div class="input-group input-group-sm mb-2">
                                    <span class="input-group-text AdminInputIkon">#</span>
                                    <input type="text" id="duzenle_yeni_etiket_input" class="form-control AdminInput" placeholder="Yeni etiket yazın (virgülle ayırabilirsiniz)">
                                    <button type="button" id="duzenle_yeni_etiket_btn" class="btn AdminBtnBirincil px-3">Ekle</button>
                                </div>
                                <div id="duzenle_haber_etiketler_alan" class="d-flex flex-wrap gap-2 AdminModalSecimKutusu"></div>
                            </div>
                            <div>
                                <label for="duzenle_haber_ozet" class="form-label small fw-bold">Özet</label>
                                <textarea id="duzenle_haber_ozet" rows="2" class="form-control AdminInput" required></textarea>
                            </div>
                            <div id="duzenle_icerik_alani">
                                <label for="duzenle_haber_icerik" class="form-label small fw-bold">Haber İçeriği</label>
                                <textarea id="duzenle_haber_icerik" rows="5" class="form-control AdminInput" placeholder="Haber içeriği..."></textarea>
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
            `;
            document.body.appendChild(duzenleModal);

            const yeniEtInput = document.getElementById("duzenle_yeni_etiket_input");
            const yeniEtBtn = document.getElementById("duzenle_yeni_etiket_btn");
            if (yeniEtBtn && yeniEtInput) {
                yeniEtBtn.addEventListener("click", () => {
                    if (modalYeniEtiketleriEkle(yeniEtInput.value).length > 0) {
                        yeniEtInput.value = "";
                    }
                });
                yeniEtInput.addEventListener("keydown", (e) => {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        if (modalYeniEtiketleriEkle(yeniEtInput.value).length > 0) {
                            yeniEtInput.value = "";
                        }
                    }
                });
            }

            document.getElementById("admin_haber_duzenle_form").addEventListener("submit", (olay) => {
                olay.preventDefault();
                const baslik = document.getElementById("duzenle_haber_baslik").value.trim();
                const ozet = document.getElementById("duzenle_haber_ozet").value.trim();
                const icerikMetni = document.getElementById("duzenle_haber_icerik").value.trim();
                const manset = document.getElementById("duzenle_haber_manset").checked;
                const editorSecimi = document.getElementById("duzenle_haber_editor").checked;

                if (!baslik) {
                    global.AdminOrtak.toastGoster("danger", "Haber başlığı boş olamaz.");
                    return;
                }

                const { idler: kategoriIdler, adlar: kategoriAdlari } = seciliKategorileriAl();
                if (kategoriIdler.length === 0) {
                    global.AdminOrtak.toastGoster("danger", "En az bir kategori seçmelisiniz.");
                    return;
                }

                if (yeniEtInput && yeniEtInput.value.trim()) {
                    modalYeniEtiketleriEkle(yeniEtInput.value);
                    yeniEtInput.value = "";
                }
                const etiketler = [...document.querySelectorAll('#duzenle_haber_etiketler_alan input[type="checkbox"]:checked')]
                    .map((cb) => cb.value);

                const bloklar = icerikMetni
                    ? icerikMetni.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((metin) => ({ tip: "paragraf", metin }))
                    : [{ tip: "paragraf", metin: ozet }];

                if (aktifDuzenlemeId) {
                    const mevcutHaber = global.VeriYoneticisi.haberGetir(aktifDuzenlemeId);
                    if (mevcutHaber && mevcutHaber.duzenlemeOnayBekliyor && mevcutHaber.bekleyenDuzenleme) {
                        const sonuc = global.VeriYoneticisi.haberGuncelle(aktifDuzenlemeId, {
                            yerlesim: { ...mevcutHaber.yerlesim, manset, editorSecimi, sonYazilar: true },
                            bekleyenDuzenleme: {
                                ...mevcutHaber.bekleyenDuzenleme,
                                baslik,
                                ozet,
                                kategoriId: kategoriIdler[0],
                                kategoriAdi: kategoriAdlari[0],
                                kategoriIdler,
                                kategoriAdlari,
                                etiketler,
                                icerikBloklari: bloklar
                            }
                        });
                        if (!sonuc.basarili) {
                            global.AdminOrtak.toastGoster("danger", sonuc.mesaj || "Düzenleme güncellenemedi.");
                            return;
                        }
                    } else {
                        const sonuc = global.VeriYoneticisi.haberGuncelle(aktifDuzenlemeId, {
                            baslik,
                            ozet,
                            kategoriId: kategoriIdler[0],
                            kategoriAdi: kategoriAdlari[0],
                            kategoriIdler,
                            kategoriAdlari,
                            etiketler,
                            yerlesim: { manset, editorSecimi, sonYazilar: true },
                            icerikBloklari: bloklar
                        });
                        if (!sonuc.basarili) {
                            global.AdminOrtak.toastGoster("danger", sonuc.mesaj || "Haber güncellenemedi.");
                            return;
                        }
                    }
                    global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                    global.AdminOrtak.toastGoster("success", "Onay bekleyen haber güncellendi.");
                } else {
                    const ekleSonuc = global.VeriYoneticisi.haberEkle({
                        baslik,
                        kategoriId: kategoriIdler[0],
                        kategoriAdi: kategoriAdlari[0],
                        ozet,
                        etiketler,
                        durum: "onay_bekliyor",
                        yerlesim: { manset, editorSecimi, sonYazilar: true },
                        icerikBloklari: bloklar
                    });
                    if (!ekleSonuc.basarili || !ekleSonuc.veri) {
                        global.AdminOrtak.toastGoster("danger", ekleSonuc.mesaj || "Haber eklenemedi.");
                        return;
                    }
                    global.VeriYoneticisi.haberGuncelle(ekleSonuc.veri.id, {
                        kategoriIdler,
                        kategoriAdlari
                    });
                    global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                    global.AdminOrtak.toastGoster("success", "Haber onay kuyruğuna eklendi.");
                }

                const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(duzenleModal) : null;
                if (inst) inst.hide();
            });
        }
    }

    function onizlemeAc(haber) {
        modallariHazirla();
        aktifOnizlemeId = haber.id;
        const gosterilen = etkinVeriyiAl(haber);
        const duzenlemeMi = Boolean(haber.duzenlemeOnayBekliyor && haber.bekleyenDuzenleme);

        const katAlan = document.getElementById("onizleme_kategoriler");
        katAlan.replaceChildren();
        global.AdminOrtak.haberKategoriAdlariniAl(gosterilen).forEach((katAd) => {
            const span = document.createElement("span");
            span.className = "badge EditorRozet text-uppercase";
            span.textContent = katAd;
            katAlan.appendChild(span);
        });

        const duzNot = document.getElementById("onizleme_duzenleme_notu");
        if (duzenlemeMi) {
            duzNot.classList.remove("d-none");
            duzNot.textContent = `Bu haber şu an yayında. Yazar tarafından gönderilen düzenleme onayınızı bekliyor (Önceki başlık: "${haber.baslik}").`;
        } else {
            duzNot.classList.add("d-none");
            duzNot.textContent = "";
        }

        document.getElementById("onizleme_baslik").textContent = gosterilen.baslik || "";
        document.getElementById("onizleme_gorsel").src = global.VeriYoneticisi.gorselUrlCoz(gosterilen.kapakGorsel);
        document.getElementById("onizleme_meta").textContent =
            `Yazar: ${(haber.yazar && haber.yazar.ad) || "Belirtilmemiş"} • Tarih: ${haber.yayinTarihiMetin || haber.yayinTarihi || "Bugün"} • ${gosterilen.okumaSuresi || "3 dk okuma"}`;
        document.getElementById("onizleme_ozet").textContent = gosterilen.ozet || "";

        const reddetBtn = document.getElementById("onizleme_reddet_btn");
        if (reddetBtn) {
            reddetBtn.innerHTML = duzenlemeMi
                ? '<i class="bi bi-x-circle me-1"></i>Düzenlemeyi Reddet'
                : '<i class="bi bi-x-circle me-1"></i>Taslağa Çek';
        }

        const etiketlerAlani = document.getElementById("onizleme_etiketler");
        etiketlerAlani.replaceChildren();
        (gosterilen.etiketler || []).forEach((et) => {
            const badge = document.createElement("span");
            badge.className = "badge rounded-pill AdminEtiketCip px-2 py-1";
            badge.textContent = `#${et}`;
            etiketlerAlani.appendChild(badge);
        });

        const icerikAlani = document.getElementById("onizleme_icerik");
        icerikAlani.replaceChildren();
        const bloklar = Array.isArray(gosterilen.icerikBloklari) ? gosterilen.icerikBloklari : [];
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
        const gosterilen = haber ? etkinVeriyiAl(haber) : null;

        document.getElementById("duzenle_modal_baslik").textContent = haber
            ? (haber.duzenlemeOnayBekliyor ? "Düzenleme Talebini İncele / Güncelle" : "Onay Bekleyen Haberi Düzenle")
            : "Onaya Yeni Haber Ekle";

        document.getElementById("duzenle_haber_baslik").value = gosterilen ? (gosterilen.baslik || "") : "";
        kategoriCheckboxlariniDoldur(gosterilen ? global.AdminOrtak.haberKategoriIdleriniAl(gosterilen) : []);

        modalSeciliEtiketler.clear();
        if (gosterilen && Array.isArray(gosterilen.etiketler)) {
            gosterilen.etiketler.forEach((et) => {
                const temiz = String(et || "").replace(/^#/, "").trim();
                if (!temiz) return;
                const anahtar = turkceKucult(temiz);
                if (!modalOzelEtiketler.some((x) => turkceKucult(x) === anahtar)) {
                    modalOzelEtiketler.push(temiz);
                }
                modalSeciliEtiketler.add(anahtar);
            });
        }
        modalEtiketCheckboxlariniCiz();

        document.getElementById("duzenle_haber_ozet").value = gosterilen ? (gosterilen.ozet || "") : "";

        const paragraflar = gosterilen && Array.isArray(gosterilen.icerikBloklari)
            ? gosterilen.icerikBloklari.map((b) => b.metin || "").filter(Boolean)
            : [];
        document.getElementById("duzenle_haber_icerik").value = paragraflar.join("\n\n");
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
            const yeniOnaySayisi = bekleyenler.filter((h) => !h.duzenlemeOnayBekliyor).length;
            const duzenlemeOnaySayisi = bekleyenler.filter((h) => Boolean(h.duzenlemeOnayBekliyor)).length;
            const yayindaSayisi = tumHaberler.filter((h) => h.durum === "yayinda").length;

            ozetCipAlani.replaceChildren();
            [
                `Toplam Onay Bekleyen: ${bekleyenler.length}`,
                `Yeni Haber: ${yeniOnaySayisi}`,
                `Düzenleme Talebi: ${duzenlemeOnaySayisi}`,
                `Yayında: ${yayindaSayisi}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = bekleyenler.filter((h) => {
                const gosterilen = etkinVeriyiAl(h);
                const katIdler = global.AdminOrtak.haberKategoriIdleriniAl(gosterilen);
                if (durum.kategoriId !== "tumu" && !katIdler.includes(durum.kategoriId)) return false;
                if (!sorgu) return true;
                const birlesik = [
                    gosterilen.baslik,
                    gosterilen.ozet,
                    ...global.AdminOrtak.haberKategoriAdlariniAl(gosterilen),
                    h.yazar && h.yazar.ad,
                    Array.isArray(gosterilen.etiketler) ? gosterilen.etiketler.join(" ") : ""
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
                    <p class="fw-bold mb-1">Şu anda onay bekleyen haber veya düzenleme bulunmuyor.</p>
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
                            <th>Haber &amp; Tür</th>
                            <th>Kategoriler &amp; Yazar</th>
                            <th>Etiketler</th>
                            <th class="text-end">İşlemler</th>
                        </tr>
                    </thead>
                `;
                const tbody = document.createElement("tbody");

                gosterilecek.forEach((h) => {
                    const gosterilen = etkinVeriyiAl(h);
                    const duzenlemeMi = Boolean(h.duzenlemeOnayBekliyor && h.bekleyenDuzenleme);

                    const tr = document.createElement("tr");

                    // 1. Haber sütunu
                    const tdHaber = document.createElement("td");
                    const kutu = document.createElement("div");
                    kutu.className = "d-flex align-items-center gap-3";

                    const img = document.createElement("img");
                    img.src = global.VeriYoneticisi.gorselUrlCoz(gosterilen.kapakGorsel);
                    img.alt = gosterilen.baslik || "Haber görseli";
                    img.className = "AdminHaberThumb";

                    const yazi = document.createElement("div");

                    const turBadge = document.createElement("span");
                    turBadge.className = duzenlemeMi
                        ? "badge text-bg-info text-dark mb-1"
                        : "badge text-bg-warning text-dark mb-1";
                    turBadge.textContent = duzenlemeMi ? "Düzenleme Onayı" : "Yeni Haber";

                    const baslikDiv = document.createElement("div");
                    baslikDiv.className = "fw-bold small mb-1";
                    baslikDiv.textContent = gosterilen.baslik;

                    const ozetDiv = document.createElement("div");
                    ozetDiv.className = "small opacity-75 text-truncate";
                    ozetDiv.style.maxWidth = "340px";
                    ozetDiv.textContent = gosterilen.ozet || "";

                    yazi.appendChild(turBadge);
                    yazi.appendChild(baslikDiv);
                    yazi.appendChild(ozetDiv);
                    kutu.appendChild(img);
                    kutu.appendChild(yazi);
                    tdHaber.appendChild(kutu);

                    // 2. Kategoriler & Yazar sütunu
                    const tdMeta = document.createElement("td");
                    tdMeta.className = "small";
                    const katKutu = document.createElement("div");
                    katKutu.className = "d-flex flex-wrap gap-1 mb-1";
                    global.AdminOrtak.haberKategoriAdlariniAl(gosterilen).forEach((katAd) => {
                        const katBadge = document.createElement("span");
                        katBadge.className = "badge EditorRozet text-uppercase";
                        katBadge.textContent = katAd;
                        katKutu.appendChild(katBadge);
                    });

                    const yazarDiv = document.createElement("div");
                    yazarDiv.className = "fw-semibold";
                    yazarDiv.textContent = (h.yazar && h.yazar.ad) || "Yazar";

                    const tarihDiv = document.createElement("div");
                    tarihDiv.className = "opacity-75";
                    tarihDiv.textContent = (duzenlemeMi && h.bekleyenDuzenleme.gonderimTarihi)
                        ? `Düzenleme: ${h.bekleyenDuzenleme.gonderimTarihi}`
                        : (h.yayinTarihiMetin || h.yayinTarihi || "");

                    tdMeta.appendChild(katKutu);
                    tdMeta.appendChild(yazarDiv);
                    tdMeta.appendChild(tarihDiv);

                    // 3. Etiketler sütunu
                    const tdEtiket = document.createElement("td");
                    const etKutu = document.createElement("div");
                    etKutu.className = "d-flex flex-wrap gap-1";
                    if (Array.isArray(gosterilen.etiketler) && gosterilen.etiketler.length > 0) {
                        gosterilen.etiketler.slice(0, 4).forEach((et) => {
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
                            global.AdminOrtak.toastGoster(
                                "success",
                                sonuc.duzenlemeOnayiMi
                                    ? `"${gosterilen.baslik}" düzenlemesi onaylandı ve yayınlandı.`
                                    : `"${gosterilen.baslik}" onaylandı ve yayınlandı.`
                            );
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
                            global.AdminOrtak.toastGoster(
                                "warning",
                                sonuc.duzenlemeReddiMi
                                    ? `"${gosterilen.baslik}" düzenleme talebi reddedildi.`
                                    : `"${gosterilen.baslik}" taslak olarak geri çevrildi.`
                            );
                            listeyiYenile();
                        } else {
                            global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "İşlem başarısız.");
                        }
                    });

                    btnGrup.appendChild(onizleBtn);
                    btnGrup.appendChild(duzenleBtn);
                    btnGrup.appendChild(onaylaBtn);
                    btnGrup.appendChild(reddetBtn);

                    if (!duzenlemeMi) {
                        const silBtn = document.createElement("button");
                        silBtn.type = "button";
                        silBtn.className = "btn btn-sm AdminBtnTehlike";
                        silBtn.innerHTML = '<i class="bi bi-trash3"></i>';
                        silBtn.title = "Haberi Kalıcı Sil";
                        silBtn.setAttribute("aria-label", "Haberi Sil");
                        silBtn.addEventListener("click", () => {
                            if (!global.confirm(`"${gosterilen.baslik}" haberini kalıcı olarak silmek istiyor musunuz?`)) return;
                            const sonuc = global.VeriYoneticisi.haberSil(h.id);
                            if (sonuc && sonuc.basarili) {
                                global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                                global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                                global.AdminOrtak.toastGoster("success", "Haber silindi.");
                                listeyiYenile();
                            }
                        });
                        btnGrup.appendChild(silBtn);
                    }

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
            bilgi.textContent = `Gösterilen: ${gosterilecek.length} / ${filtrelenmis.length} onay bekleyen kayıt`;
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
