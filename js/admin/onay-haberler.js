// Admin Paneli - Onay Bekleyen Haberler Modülü:
// Hem admin/onay-haberler.html hem de admin/index.html içindeki 2. bölüm tarafından ortak kullanılır.
// Yeni haberleri ve yayındaki haberler için gelen düzenleme onaylarını, çoklu kategorileri ve checkbox + elle etiketleri destekler.

(function (global) {
    "use strict";

    let aktifOnizlemeId = null;
    let aktifDuzenlemeId = null;
    let aktifRevizeId = null;
    const SAYFA_BOYUTU = 10;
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
                        <div class="modal-footer justify-content-between flex-wrap gap-2">
                            <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">Kapat</button>
                            <div class="d-flex flex-wrap gap-2">
                                <button type="button" id="onizleme_revize_btn" class="btn btn-sm rounded-pill px-3 AdminBtnUyari">
                                    <i class="bi bi-chat-left-text me-1"></i>Revize Ver
                                </button>
                                <button type="button" id="onizleme_reddet_btn" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil">
                                    <i class="bi bi-x-circle me-1"></i>Taslağa Çek
                                </button>
                                <button type="button" id="onizleme_onayla_btn" class="btn btn-sm rounded-pill px-3 AdminBtnOnay">
                                    <i class="bi bi-check-circle me-1"></i>Onayla (Gizli Başlat)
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
                            ? "Haber düzenlemesi onaylandı (görünürlük ilk başta kapalı)."
                            : "Haber onaylandı (görünürlük ilk başta kapalı). Tüm Haberler'den yayına alabilirsiniz."
                    );
                    const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(onizlemeModal) : null;
                    if (inst) inst.hide();
                } else {
                    global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Haber onaylanamadı.");
                }
            });

            document.getElementById("onizleme_revize_btn").addEventListener("click", () => {
                if (!aktifOnizlemeId || !global.VeriYoneticisi) return;
                const hedef = global.VeriYoneticisi.haberGetir(aktifOnizlemeId);
                const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(onizlemeModal) : null;
                if (inst) inst.hide();
                if (hedef) revizeAc(hedef);
            });

            document.getElementById("onizleme_reddet_btn").addEventListener("click", () => {
                if (!aktifOnizlemeId) return;
                const sonuc = global.AdminOrtak.haberReddet(aktifOnizlemeId, "reddedildi");
                if (sonuc && sonuc.basarili) {
                    global.AdminOrtak.toastGoster(
                        "warning",
                        sonuc.duzenlemeReddiMi
                            ? "Düzenleme talebi iptal edildi. Yayındaki haber korundu."
                            : "Haber iptal edildi."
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
                            <div id="duzenle_zengin_icerik_notu" class="alert alert-info py-2 px-3 small mb-0 d-none">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                                    <span>
                                        <i class="bi bi-layers me-1"></i>Bu haber görsel/tablo/kod gibi zengin bileşenler içeriyor. Burada kaydederseniz mevcut içerik blokları korunur.
                                    </span>
                                    <a id="duzenle_yazar_paneli_link" href="pages/yazar-panel.html" class="btn btn-sm AdminBtnBirincil rounded-pill px-3">
                                        Bileşen Editöründe Aç <i class="bi bi-box-arrow-up-right ms-1"></i>
                                    </a>
                                </div>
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

                const notKutu = document.getElementById("duzenle_zengin_icerik_notu");
                const zenginKoruma = Boolean(notKutu && !notKutu.classList.contains("d-none"));

                let bloklar = icerikMetni
                    ? icerikMetni.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((metin) => ({ tip: "paragraf", metin }))
                    : [{ tip: "paragraf", metin: ozet }];

                if (aktifDuzenlemeId) {
                    const mevcutHaber = global.VeriYoneticisi.haberGetir(aktifDuzenlemeId);
                    if (zenginKoruma && mevcutHaber) {
                        const kaynak = etkinVeriyiAl(mevcutHaber);
                        if (Array.isArray(kaynak.icerikBloklari) && kaynak.icerikBloklari.length > 0) {
                            bloklar = kaynak.icerikBloklari;
                        }
                    }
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
                    global.AdminOrtak.toastGoster("success", "Haber bilgileri güncellendi.");
                } else {
                    const ekleSonuc = global.VeriYoneticisi.haberEkle({
                        baslik,
                        kategoriId: kategoriIdler[0],
                        kategoriAdi: kategoriAdlari[0],
                        ozet,
                        etiketler,
                        durum: "gizli",
                        yerlesim: { manset, editorSecimi, sonYazilar: true },
                        icerikBloklari: bloklar
                    });
                    if (!ekleSonuc.basarili || !ekleSonuc.veri) {
                        global.AdminOrtak.toastGoster("danger", ekleSonuc.mesaj || "Haber eklenemedi.");
                        return;
                    }
                    global.VeriYoneticisi.haberGuncelle(ekleSonuc.veri.id, {
                        kategoriIdler,
                        kategoriAdlari,
                        gorunurMu: false,
                        onaylandiMi: true
                    });
                    global.dispatchEvent(new CustomEvent("tbd:haberlerDegisti"));
                    global.dispatchEvent(new CustomEvent("tbd:etiketlerDegisti"));
                    global.AdminOrtak.toastGoster("success", "Haber eklendi (görünürlük ilk başta kapalı). Tüm Haberler'den yayına alabilirsiniz.");
                }

                const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(duzenleModal) : null;
                if (inst) inst.hide();
            });
        }

        if (!document.getElementById("admin_haber_revize_modal")) {
            const revizeModal = document.createElement("div");
            revizeModal.className = "modal fade AdminModal";
            revizeModal.id = "admin_haber_revize_modal";
            revizeModal.tabIndex = -1;
            revizeModal.setAttribute("aria-hidden", "true");
            revizeModal.innerHTML = `
                <div class="modal-dialog modal-dialog-centered">
                    <form id="admin_haber_revize_form" class="modal-content">
                        <div class="modal-header">
                            <h2 class="modal-title h5 fw-bold mb-0">
                                <i class="bi bi-chat-left-text me-2"></i>Revize Talebi Gönder
                            </h2>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                        </div>
                        <div class="modal-body d-flex flex-column gap-3">
                            <div class="small opacity-75">
                                Haber: <strong id="revize_modal_haber_baslik" class="opacity-100"></strong>
                            </div>
                            <div>
                                <label for="revize_mesaji_input" class="form-label small fw-bold">Yazara İletilecek Revize Notu</label>
                                <textarea id="revize_mesaji_input" rows="4" class="form-control AdminInput"
                                    placeholder="Örn: Başlığı sadeleştirin, kaynak linkini ve teknik açıklamayı ekleyin..." required></textarea>
                                <div class="form-text small">Bu işlem haberin görünürlüğünü kapatır ve yazara bildirim gönderir.</div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">Vazgeç</button>
                            <button type="submit" class="btn btn-sm rounded-pill px-4 fw-semibold AdminBtnUyari">
                                <i class="bi bi-send me-1"></i>Revize Ver
                            </button>
                        </div>
                    </form>
                </div>
            `;
            document.body.appendChild(revizeModal);

            document.getElementById("admin_haber_revize_form").addEventListener("submit", (olay) => {
                olay.preventDefault();
                if (!aktifRevizeId) return;
                const mesajInput = document.getElementById("revize_mesaji_input");
                const sonuc = global.AdminOrtak.haberRevizeVer(aktifRevizeId, mesajInput ? mesajInput.value : "");
                if (sonuc && sonuc.basarili) {
                    global.AdminOrtak.toastGoster("warning", "Revize talebi kaydedildi ve yazara bildirim gönderildi.");
                    const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(revizeModal) : null;
                    if (inst) inst.hide();
                } else {
                    global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Revize kaydedilemedi.");
                }
            });
        }
    }

    function revizeAc(haber) {
        if (!haber) return;
        modallariHazirla();
        aktifRevizeId = haber.id;
        const gosterilen = etkinVeriyiAl(haber);
        const baslikEl = document.getElementById("revize_modal_haber_baslik");
        const inputEl = document.getElementById("revize_mesaji_input");
        if (baslikEl) baslikEl.textContent = gosterilen.baslik || haber.baslik || "";
        if (inputEl) inputEl.value = haber.revizeMesaji || "";

        if (global.bootstrap) {
            const modalEl = document.getElementById("admin_haber_revize_modal");
            global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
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

        const onaylaBtn = document.getElementById("onizleme_onayla_btn");
        const reddetBtn = document.getElementById("onizleme_reddet_btn");
        const onayBekliyorMu = haber.durum === "onay_bekliyor" || duzenlemeMi;
        if (onaylaBtn) {
            onaylaBtn.classList.toggle("d-none", !onayBekliyorMu && haber.durum !== "taslak" && haber.durum !== "revize" && haber.durum !== "reddedildi");
        }
        if (reddetBtn) {
            reddetBtn.classList.toggle("d-none", !onayBekliyorMu);
            reddetBtn.innerHTML = duzenlemeMi
                ? '<i class="bi bi-x-circle me-1"></i>Düzenlemeyi İptal Et'
                : '<i class="bi bi-x-circle me-1"></i>İptal Et';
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
                if (!b || !b.tip) return;
                if (b.tip === "alt_baslik") {
                    const h = document.createElement("h3");
                    h.className = "h6 fw-bold mt-2 mb-0";
                    h.textContent = b.metin || "";
                    icerikAlani.appendChild(h);
                } else if (b.tip === "gorsel") {
                    const fig = document.createElement("figure");
                    fig.className = "my-2 mb-0";
                    const img = document.createElement("img");
                    img.src = global.VeriYoneticisi.gorselUrlCoz(b.gorsel);
                    img.alt = (b.gorsel && b.gorsel.alt) || gosterilen.baslik || "Haber görseli";
                    img.className = "w-100 rounded-3 border";
                    img.style.maxHeight = "240px";
                    img.style.objectFit = "cover";
                    fig.appendChild(img);
                    if (b.gorsel && b.gorsel.aciklama) {
                        const cap = document.createElement("figcaption");
                        cap.className = "small opacity-75 text-center mt-1";
                        cap.textContent = b.gorsel.aciklama;
                        fig.appendChild(cap);
                    }
                    icerikAlani.appendChild(fig);
                } else if (b.tip === "galeri" && Array.isArray(b.ogeler)) {
                    const row = document.createElement("div");
                    row.className = "row g-2 my-1";
                    b.ogeler.forEach((o) => {
                        const col = document.createElement("div");
                        col.className = b.ogeler.length === 1 ? "col-12" : "col-6";
                        const img = document.createElement("img");
                        img.src = global.VeriYoneticisi.gorselUrlCoz(o);
                        img.alt = (o && o.alt) || "Galeri görseli";
                        img.className = "w-100 rounded-3 border";
                        img.style.height = "130px";
                        img.style.objectFit = "cover";
                        col.appendChild(img);
                        row.appendChild(col);
                    });
                    icerikAlani.appendChild(row);
                } else if (b.tip === "alinti") {
                    const bq = document.createElement("blockquote");
                    bq.className = "border-start border-4 border-primary ps-3 py-1 fst-italic mb-0";
                    bq.textContent = `"${b.metin || ""}"${b.kaynak ? " — " + b.kaynak : ""}`;
                    icerikAlani.appendChild(bq);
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
                    const lst = document.createElement(b.listeTipi === "numarali" ? "ol" : "ul");
                    lst.className = "mb-0 ps-3";
                    b.ogeler.forEach((oge) => {
                        const li = document.createElement("li");
                        li.textContent = oge;
                        lst.appendChild(li);
                    });
                    icerikAlani.appendChild(lst);
                } else if (b.tip === "kod") {
                    const pre = document.createElement("pre");
                    pre.className = "p-2 rounded-3 border small mb-0";
                    pre.style.backgroundColor = "var(--arka-plan)";
                    pre.textContent = (b.baslik ? `// ${b.baslik}\n` : "") + (b.icerik || "");
                    icerikAlani.appendChild(pre);
                } else if (b.tip === "tablo") {
                    const wrap = document.createElement("div");
                    wrap.className = "table-responsive";
                    const tbl = document.createElement("table");
                    tbl.className = "table table-bordered table-sm mb-0 small";
                    if (Array.isArray(b.basliklar) && b.basliklar.length > 0) {
                        const thd = document.createElement("thead");
                        const tr = document.createElement("tr");
                        b.basliklar.forEach((h) => {
                            const th = document.createElement("th");
                            th.textContent = h;
                            tr.appendChild(th);
                        });
                        thd.appendChild(tr);
                        tbl.appendChild(thd);
                    }
                    if (Array.isArray(b.satirlar) && b.satirlar.length > 0) {
                        const tbd = document.createElement("tbody");
                        b.satirlar.forEach((s) => {
                            if (!Array.isArray(s)) return;
                            const tr = document.createElement("tr");
                            s.forEach((c) => {
                                const td = document.createElement("td");
                                td.textContent = c;
                                tr.appendChild(td);
                            });
                            tbd.appendChild(tr);
                        });
                        tbl.appendChild(tbd);
                    }
                    wrap.appendChild(tbl);
                    icerikAlani.appendChild(wrap);
                } else if (b.tip === "ayirici") {
                    const hr = document.createElement("div");
                    hr.className = "text-center small opacity-75 border-top pt-2";
                    hr.textContent = b.etiket ? `— ${b.etiket} —` : "—";
                    icerikAlani.appendChild(hr);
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
            ? (haber.duzenlemeOnayBekliyor ? "Düzenleme Talebini İncele / Güncelle" : "Haberi Düzenle")
            : "Yeni Haber Ekle";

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

        const kaynakBloklar = gosterilen && Array.isArray(gosterilen.icerikBloklari) ? gosterilen.icerikBloklari : [];
        const zenginBlokVarMi = kaynakBloklar.some((b) => b && b.tip !== "paragraf");
        const icerikAlaniKutu = document.getElementById("duzenle_icerik_alani");
        const zenginNotKutu = document.getElementById("duzenle_zengin_icerik_notu");
        const yazarPaneliLink = document.getElementById("duzenle_yazar_paneli_link");

        if (icerikAlaniKutu) icerikAlaniKutu.classList.toggle("d-none", zenginBlokVarMi);
        if (zenginNotKutu) zenginNotKutu.classList.toggle("d-none", !zenginBlokVarMi);
        if (yazarPaneliLink && haber) {
            yazarPaneliLink.href = `pages/yazar-panel.html?duzenle=${encodeURIComponent(haber.id)}`;
        }

        const paragraflar = kaynakBloklar.map((b) => b.metin || "").filter(Boolean);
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
            sekme: "onay_bekleyen",
            durumFiltre: "tumu",
            arama: "",
            kategoriId: "tumu",
            sayfa: 1
        };

        kapsayici.innerHTML = `
            <div class="AdminPanelKart p-3 p-md-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2" data-rol="ozet-cipler"></div>
                    <button type="button" class="btn btn-sm rounded-pill px-3 fw-semibold AdminBtnBirincil" data-rol="yeni-haber-btn">
                        <i class="bi bi-plus-circle me-1"></i>Haber Ekle
                    </button>
                </div>

                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2" role="tablist" aria-label="Haber listesi görünümü">
                        <button type="button" class="AdminSekmeBtn Aktif" data-rol="sekme-btn" data-sekme="onay_bekleyen">
                            <i class="bi bi-hourglass-split me-1"></i>Onay Bekleyenler (<span data-rol="sekme-bekleyen-sayi">0</span>)
                        </button>
                        <button type="button" class="AdminSekmeBtn" data-rol="sekme-btn" data-sekme="tum_haberler">
                            <i class="bi bi-newspaper me-1"></i>Tüm Haberler (<span data-rol="sekme-tum-sayi">0</span>)
                        </button>
                    </div>
                </div>

                <div class="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-stretch align-items-md-center mb-3">
                    <div class="input-group input-group-sm" style="max-width: 340px;">
                        <span class="input-group-text AdminInputIkon"><i class="bi bi-search" aria-hidden="true"></i></span>
                        <input type="search" class="form-control AdminInput" data-rol="arama"
                            placeholder="Başlık, yazar veya etiket ara..." aria-label="Haberlerde ara">
                    </div>

                    <div class="d-flex flex-wrap gap-2">
                        <select class="form-select form-select-sm AdminInput d-none" style="max-width: 200px;" data-rol="durum-filtre" aria-label="Durum filtresi">
                            <option value="tumu">Tüm Durumlar</option>
                            <option value="yayinda">Yayında</option>
                            <option value="gizli">Gizli</option>
                            <option value="onay_bekliyor">Onay Bekliyor</option>
                            <option value="revize">Revize İstendi</option>
                            <option value="taslak">Taslak</option>
                            <option value="reddedildi">İptal Edildi</option>
                        </select>

                        <select class="form-select form-select-sm AdminInput" style="max-width: 220px;" data-rol="kategori-filtre" aria-label="Kategori filtresi">
                            <option value="tumu">Tüm Kategoriler</option>
                        </select>
                    </div>
                </div>

                <div data-rol="icerik-alani"></div>

                <div class="pt-3 mt-2 border-top d-flex flex-column gap-2" style="border-color: var(--kenarlik) !important;" data-rol="alt-bilgi"></div>
            </div>
        `;

        const ozetCipAlani = kapsayici.querySelector('[data-rol="ozet-cipler"]');
        const sekmeBtnler = kapsayici.querySelectorAll('[data-rol="sekme-btn"]');
        const sekmeBekleyenSayiEl = kapsayici.querySelector('[data-rol="sekme-bekleyen-sayi"]');
        const sekmeTumSayiEl = kapsayici.querySelector('[data-rol="sekme-tum-sayi"]');
        const aramaInput = kapsayici.querySelector('[data-rol="arama"]');
        const durumFiltreSelect = kapsayici.querySelector('[data-rol="durum-filtre"]');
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

        function durumRozetiOlustur(haber, duzenlemeMi) {
            const rozet = document.createElement("span");
            rozet.className = "badge mb-1 ";
            if (duzenlemeMi) {
                rozet.className += "text-bg-info text-dark";
                rozet.textContent = "Düzenleme Onayı";
            } else if (haber.durum === "onay_bekliyor") {
                rozet.className += "text-bg-warning text-dark";
                rozet.textContent = "Onay Bekliyor";
            } else if (haber.durum === "yayinda" || (!haber.durum && haber.gorunurMu !== false)) {
                rozet.className += "text-bg-success";
                rozet.textContent = "Yayında";
            } else if (haber.durum === "gizli") {
                rozet.className += "text-bg-secondary";
                rozet.textContent = "Gizli";
            } else if (haber.durum === "revize") {
                rozet.className += "text-bg-danger";
                rozet.textContent = "Revize İstendi";
            } else if (haber.durum === "reddedildi") {
                rozet.className += "text-bg-dark";
                rozet.textContent = "İptal Edildi";
            } else {
                rozet.className += "text-bg-secondary";
                rozet.textContent = "Taslak";
            }
            return rozet;
        }

        function listeyiYenile() {
            const bekleyenler = global.AdminOrtak.onayBekleyenHaberleriGetir();
            const tumHaberler = global.VeriYoneticisi.tumHaberleriGetir(false);
            const yayindaSayisi = tumHaberler.filter((h) => (h.durum || "yayinda") === "yayinda").length;
            const gizliSayisi = tumHaberler.filter((h) => h.durum === "gizli").length;
            const revizeSayisi = tumHaberler.filter((h) => h.durum === "revize").length;
            const taslakSayisi = tumHaberler.filter((h) => h.durum === "taslak").length;
            const iptalSayisi = tumHaberler.filter((h) => h.durum === "reddedildi").length;

            if (sekmeBekleyenSayiEl) sekmeBekleyenSayiEl.textContent = String(bekleyenler.length);
            if (sekmeTumSayiEl) sekmeTumSayiEl.textContent = String(tumHaberler.length);
            if (durumFiltreSelect) durumFiltreSelect.classList.toggle("d-none", durum.sekme !== "tum_haberler");

            ozetCipAlani.replaceChildren();
            [
                `Onay Bekleyen: ${bekleyenler.length}`,
                `Tüm Haber: ${tumHaberler.length}`,
                `Yayında: ${yayindaSayisi}`,
                `Gizli: ${gizliSayisi}`,
                `Revize: ${revizeSayisi}`,
                `Taslak: ${taslakSayisi}`,
                `İptal: ${iptalSayisi}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            const kaynakListe = durum.sekme === "tum_haberler" ? tumHaberler : bekleyenler;
            const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = kaynakListe.filter((h) => {
                const gosterilen = etkinVeriyiAl(h);
                const katIdler = global.AdminOrtak.haberKategoriIdleriniAl(gosterilen);
                if (durum.kategoriId !== "tumu" && !katIdler.includes(durum.kategoriId)) return false;

                if (durum.sekme === "tum_haberler" && durum.durumFiltre !== "tumu") {
                    const etkinDurum = h.durum || "yayinda";
                    if (durum.durumFiltre === "onay_bekliyor") {
                        if (etkinDurum !== "onay_bekliyor" && !h.duzenlemeOnayBekliyor) return false;
                    } else if (etkinDurum !== durum.durumFiltre) {
                        return false;
                    }
                }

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

            const sayfaSonuc = global.AdminOrtak.sayfala(filtrelenmis, durum.sayfa, SAYFA_BOYUTU);
            durum.sayfa = sayfaSonuc.sayfa;
            const gosterilecek = sayfaSonuc.parca;

            icerikAlani.replaceChildren();

            if (kaynakListe.length === 0 && durum.sekme === "onay_bekleyen") {
                const bosKutu = document.createElement("div");
                bosKutu.className = "text-center py-4 px-3 rounded-3 border";
                bosKutu.style.borderColor = "var(--kenarlik)";
                bosKutu.innerHTML = `
                    <i class="bi bi-check2-circle fs-2 d-block mb-2 opacity-75"></i>
                    <p class="fw-bold mb-1">Şu anda onay bekleyen haber veya düzenleme bulunmuyor.</p>
                    <p class="small opacity-75 mb-3">Onaylanmış veya yayındaki haberleri yönetmek için yukarıdan "Tüm Haberler" sekmesine geçebilirsiniz.</p>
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
                p.textContent = "Seçili filtrelere uygun haber bulunamadı.";
                icerikAlani.appendChild(p);
            } else {
                const wrap = document.createElement("div");
                wrap.className = "table-responsive";

                const table = document.createElement("table");
                table.className = "table table-hover align-middle AdminTablo";
                table.innerHTML = `
                    <thead>
                        <tr>
                            <th>Haber &amp; Durum</th>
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
                    const etkinDurum = h.durum || "yayinda";
                    const onayBekliyorMu = etkinDurum === "onay_bekliyor" || duzenlemeMi;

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
                    yazi.appendChild(durumRozetiOlustur(h, duzenlemeMi));

                    const baslikDiv = document.createElement("div");
                    baslikDiv.className = "fw-bold small mb-1";
                    baslikDiv.textContent = gosterilen.baslik;

                    const ozetDiv = document.createElement("div");
                    ozetDiv.className = "small opacity-75 text-truncate";
                    ozetDiv.style.maxWidth = "340px";
                    ozetDiv.textContent = gosterilen.ozet || "";

                    yazi.appendChild(baslikDiv);
                    yazi.appendChild(ozetDiv);

                    if (etkinDurum === "revize" && h.revizeMesaji) {
                        const revNot = document.createElement("div");
                        revNot.className = "small text-danger text-truncate mt-1";
                        revNot.style.maxWidth = "340px";
                        revNot.title = h.revizeMesaji;
                        revNot.textContent = `Revize: ${h.revizeMesaji}`;
                        yazi.appendChild(revNot);
                    }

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

                    btnGrup.appendChild(onizleBtn);
                    btnGrup.appendChild(duzenleBtn);

                    if (onayBekliyorMu) {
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
                                        ? `"${gosterilen.baslik}" düzenlemesi onaylandı (görünürlük ilk başta kapalı).`
                                        : `"${gosterilen.baslik}" onaylandı (görünürlük ilk başta kapalı).`
                                );
                                listeyiYenile();
                            } else {
                                global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Onaylama başarısız.");
                            }
                        });

                        const reddetBtn = document.createElement("button");
                        reddetBtn.type = "button";
                        reddetBtn.className = "btn btn-sm AdminBtnIkincil";
                        reddetBtn.innerHTML = '<i class="bi bi-x-lg me-1"></i>İptal Et';
                        reddetBtn.addEventListener("click", () => {
                            const sonuc = global.AdminOrtak.haberReddet(h.id, "reddedildi");
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster(
                                    "warning",
                                    sonuc.duzenlemeReddiMi
                                        ? `"${gosterilen.baslik}" düzenleme talebi iptal edildi.`
                                        : `"${gosterilen.baslik}" iptal edildi.`
                                );
                                listeyiYenile();
                            } else {
                                global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "İşlem başarısız.");
                            }
                        });

                        btnGrup.appendChild(onaylaBtn);
                        btnGrup.appendChild(reddetBtn);
                    } else if (etkinDurum === "yayinda") {
                        const gizleBtn = document.createElement("button");
                        gizleBtn.type = "button";
                        gizleBtn.className = "btn btn-sm AdminBtnIkincil";
                        gizleBtn.innerHTML = '<i class="bi bi-eye-slash me-1"></i>Gizle';
                        gizleBtn.addEventListener("click", () => {
                            const sonuc = global.AdminOrtak.haberGorunurlukDegistir(h.id, false);
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("info", `"${gosterilen.baslik}" görünürlüğü kapatıldı (Gizli).`);
                                listeyiYenile();
                            }
                        });
                        btnGrup.appendChild(gizleBtn);
                    } else if (etkinDurum === "gizli") {
                        const yayinlaBtn = document.createElement("button");
                        yayinlaBtn.type = "button";
                        yayinlaBtn.className = "btn btn-sm AdminBtnOnay";
                        yayinlaBtn.innerHTML = '<i class="bi bi-broadcast me-1"></i>Görünürlüğü Aç';
                        yayinlaBtn.addEventListener("click", () => {
                            const sonuc = global.AdminOrtak.haberGorunurlukDegistir(h.id, true);
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("success", `"${gosterilen.baslik}" yayına alındı.`);
                                listeyiYenile();
                            }
                        });
                        btnGrup.appendChild(yayinlaBtn);
                    } else {
                        const onaylaBtn = document.createElement("button");
                        onaylaBtn.type = "button";
                        onaylaBtn.className = "btn btn-sm AdminBtnOnay";
                        onaylaBtn.innerHTML = '<i class="bi bi-check-lg me-1"></i>Onayla';
                        onaylaBtn.addEventListener("click", () => {
                            const sonuc = global.AdminOrtak.haberOnayla(h.id);
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("success", `"${gosterilen.baslik}" onaylandı (görünürlük kapalı).`);
                                listeyiYenile();
                            }
                        });
                        btnGrup.appendChild(onaylaBtn);
                    }

                    const revizeBtn = document.createElement("button");
                    revizeBtn.type = "button";
                    revizeBtn.className = "btn btn-sm AdminBtnUyari";
                    revizeBtn.innerHTML = '<i class="bi bi-chat-left-text me-1"></i>Revize';
                    revizeBtn.addEventListener("click", () => revizeAc(h));
                    btnGrup.appendChild(revizeBtn);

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

            // Sayfalama + Alt bilgi
            altBilgi.replaceChildren();
            const sayfalamaEl = global.AdminOrtak.sayfalamaCubuguOlustur({
                toplamEleman: filtrelenmis.length,
                aktifSayfa: durum.sayfa,
                sayfaBoyutu: SAYFA_BOYUTU,
                birim: "haber",
                onDegis: (yeniSayfa) => {
                    durum.sayfa = yeniSayfa;
                    listeyiYenile();
                }
            });
            if (sayfalamaEl) {
                altBilgi.appendChild(sayfalamaEl);
            } else {
                const bosBilgi = document.createElement("span");
                bosBilgi.className = "small opacity-75";
                bosBilgi.textContent = "Gösterilecek kayıt yok.";
                altBilgi.appendChild(bosBilgi);
            }

            if (ozetModu) {
                const sag = document.createElement("div");
                sag.className = "d-flex justify-content-end";
                const sayfaLink = document.createElement("a");
                sayfaLink.href = "admin/onay-haberler.html";
                sayfaLink.className = "btn btn-sm AdminBtnBirincil rounded-pill px-3 fw-semibold";
                sayfaLink.innerHTML = 'Haber Yönetimi Sayfasına Git <i class="bi bi-arrow-right ms-1"></i>';
                sag.appendChild(sayfaLink);
                altBilgi.appendChild(sag);
            }
        }

        sekmeBtnler.forEach((btn) => {
            btn.addEventListener("click", () => {
                durum.sekme = btn.getAttribute("data-sekme") || "onay_bekleyen";
                durum.sayfa = 1;
                sekmeBtnler.forEach((b) => b.classList.toggle("Aktif", b === btn));
                listeyiYenile();
            });
        });

        if (durumFiltreSelect) {
            durumFiltreSelect.addEventListener("change", () => {
                durum.durumFiltre = durumFiltreSelect.value || "tumu";
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        if (yeniBtn) {
            yeniBtn.addEventListener("click", () => duzenlemeAc(null));
        }

        if (aramaInput) {
            aramaInput.addEventListener("input", () => {
                durum.arama = aramaInput.value;
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        if (katFiltreSelect) {
            katFiltreSelect.addEventListener("change", () => {
                durum.kategoriId = katFiltreSelect.value;
                durum.sayfa = 1;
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
