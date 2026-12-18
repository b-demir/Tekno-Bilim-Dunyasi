// Admin Paneli - Etiketleri Düzenleme Modülü:
// Hem admin/etiketler.html hem de admin/index.html içindeki 4. bölüm tarafından ortak kullanılır.

(function (global) {
    "use strict";

    let duzenlenenEskiEtiket = null;

    // Admin etiket yönetimi sayfasında (admin/etiketler.html) etiket adı düzenleme modalını oluşturur
    function modalHazirla() {
        if (document.getElementById("admin_etiket_duzenle_modal")) return;

        const modalEl = document.createElement("div");
        modalEl.className = "modal fade AdminModal";
        modalEl.id = "admin_etiket_duzenle_modal";
        modalEl.tabIndex = -1;
        modalEl.setAttribute("aria-hidden", "true");
        modalEl.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <form id="admin_etiket_duzenle_form">
                        <div class="modal-header">
                            <h2 class="modal-title h5 fw-bold mb-0">Etiketi Düzenle</h2>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                        </div>
                        <div class="modal-body d-flex flex-column gap-3">
                            <p class="small opacity-75 mb-0">
                                Etiket adını güncellediğinizde bu etiketi kullanan tüm haberlerdeki etiket adı da otomatik olarak yenilenir.
                            </p>
                            <div>
                                <label for="etiket_duzenle_input" class="form-label small fw-bold">Yeni Etiket Adı</label>
                                <div class="input-group">
                                    <span class="input-group-text AdminInputIkon">#</span>
                                    <input type="text" id="etiket_duzenle_input" class="form-control AdminInput" required placeholder="Etiket adı">
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">İptal</button>
                            <button type="submit" class="btn btn-sm rounded-pill px-4 fw-semibold AdminBtnBirincil">
                                <i class="bi bi-check2 me-1"></i>Güncelle
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modalEl);

        document.getElementById("admin_etiket_duzenle_form").addEventListener("submit", (olay) => {
            olay.preventDefault();
            if (!duzenlenenEskiEtiket) return;
            const yeniAd = document.getElementById("etiket_duzenle_input").value.replace(/^#/, "").trim();
            if (!yeniAd) {
                global.AdminOrtak.toastGoster("danger", "Etiket adı boş olamaz.");
                return;
            }

            const sonuc = global.AdminOrtak.etiketGuncelle(duzenlenenEskiEtiket, yeniAd);
            if (!sonuc || !sonuc.basarili) {
                global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Etiket güncellenemedi.");
                return;
            }

            global.AdminOrtak.toastGoster("success", sonuc.mesaj || "Etiket güncellendi.");
            const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(modalEl) : null;
            if (inst) inst.hide();
        });
    }

    // Admin etiket yönetimi modalını seçilen etiket adıyla doldurup ekranda açar
    function duzenleModaliniAc(etiketAd) {
        modalHazirla();
        duzenlenenEskiEtiket = etiketAd;
        document.getElementById("etiket_duzenle_input").value = etiketAd;
        if (global.bootstrap) {
            const modalEl = document.getElementById("admin_etiket_duzenle_modal");
            global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    }

    const SAYFA_BOYUTU = 10;

    // Admin etiketler veya admin ana sayfasındaki etiket yönetimi bölümünü ve tablosunu çizer
    function bolumCiz(hedefId, secenekler = {}) {
        const kapsayici = document.getElementById(hedefId);
        if (!kapsayici || !global.VeriYoneticisi || !global.AdminOrtak) return;

        modalHazirla();
        const ozetModu = Boolean(secenekler.ozetModu);
        const durum = {
            arama: "",
            siralama: "kullanim",
            sayfa: 1
        };

        kapsayici.innerHTML = `
            <div class="AdminPanelKart p-3 p-md-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2" data-rol="ozet-cipler"></div>
                </div>

                <div class="row g-2 align-items-center mb-3">
                    <div class="col-lg-5">
                        <form class="input-group input-group-sm" data-rol="ekle-form">
                            <span class="input-group-text AdminInputIkon">#</span>
                            <input type="text" class="form-control AdminInput" data-rol="ekle-input"
                                placeholder="Yeni etiket adı ekle (örn: Nöromorfik)" aria-label="Yeni etiket adı">
                            <button type="submit" class="btn AdminBtnBirincil fw-semibold px-3">
                                <i class="bi bi-plus-lg me-1"></i>Ekle
                            </button>
                        </form>
                    </div>

                    <div class="col-md-6 col-lg-4">
                        <div class="input-group input-group-sm">
                            <span class="input-group-text AdminInputIkon"><i class="bi bi-search" aria-hidden="true"></i></span>
                            <input type="search" class="form-control AdminInput" data-rol="arama"
                                placeholder="Etiket ara..." aria-label="Etiket ara">
                        </div>
                    </div>

                    <div class="col-md-6 col-lg-3">
                        <select class="form-select form-select-sm AdminInput" data-rol="siralama" aria-label="Etiket sıralaması">
                            <option value="kullanim">Kullanıma Göre (Çoktan Aza)</option>
                            <option value="alfabetik">Alfabetik (A-Z)</option>
                        </select>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle AdminTablo">
                        <thead>
                            <tr>
                                <th>Etiket</th>
                                <th>Slug</th>
                                <th>Kullanılan Haber</th>
                                <th class="text-end">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody data-rol="liste"></tbody>
                    </table>
                </div>

                <div class="pt-3 mt-2 border-top d-flex flex-column gap-2" style="border-color: var(--kenarlik) !important;" data-rol="alt-bilgi"></div>
            </div>
        `;

        const ozetCipAlani = kapsayici.querySelector('[data-rol="ozet-cipler"]');
        const ekleForm = kapsayici.querySelector('[data-rol="ekle-form"]');
        const ekleInput = kapsayici.querySelector('[data-rol="ekle-input"]');
        const aramaInput = kapsayici.querySelector('[data-rol="arama"]');
        const siralamaSelect = kapsayici.querySelector('[data-rol="siralama"]');
        const tbody = kapsayici.querySelector('[data-rol="liste"]');
        const altBilgi = kapsayici.querySelector('[data-rol="alt-bilgi"]');

        function listeyiYenile() {
            const etiketler = [...global.AdminOrtak.etiketleriGetir()];

            const toplamKullanim = etiketler.reduce((acc, e) => acc + Number(e.kullanimSayisi || 0), 0);
            ozetCipAlani.replaceChildren();
            [
                `Toplam Etiket: ${etiketler.length}`,
                `Toplam Etiketleme: ${toplamKullanim}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            if (durum.siralama === "alfabetik") {
                etiketler.sort((a, b) => a.ad.localeCompare(b.ad, "tr-TR"));
            } else {
                etiketler.sort((a, b) => b.kullanimSayisi - a.kullanimSayisi || a.ad.localeCompare(b.ad, "tr-TR"));
            }

            const sorgu = durum.arama.replace(/^#/, "").trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = etiketler.filter((e) => {
                if (!sorgu) return true;
                return e.ad.toLocaleLowerCase("tr-TR").includes(sorgu) || e.slug.includes(sorgu);
            });

            const sayfaSonuc = global.AdminOrtak.sayfala(filtrelenmis, durum.sayfa, SAYFA_BOYUTU);
            durum.sayfa = sayfaSonuc.sayfa;
            const gosterilecek = sayfaSonuc.parca;

            tbody.replaceChildren();

            if (gosterilecek.length === 0) {
                const tr = document.createElement("tr");
                const td = document.createElement("td");
                td.colSpan = 4;
                td.className = "text-center py-4 opacity-75";
                td.textContent = "Eşleşen etiket bulunamadı.";
                tr.appendChild(td);
                tbody.appendChild(tr);
            } else {
                gosterilecek.forEach((e) => {
                    const tr = document.createElement("tr");

                    // 1. Etiket adı (tıklanınca sitede aramaya gider)
                    const tdAd = document.createElement("td");
                    const link = document.createElement("a");
                    link.href = `pages/arama.html?q=${encodeURIComponent(e.ad)}`;
                    link.target = "_blank";
                    link.rel = "noopener";
                    link.className = "badge rounded-pill AdminEtiketCip text-decoration-none px-3 py-2 fs-6 fw-semibold";
                    link.textContent = `#${e.ad}`;
                    tdAd.appendChild(link);

                    // 2. Slug
                    const tdSlug = document.createElement("td");
                    tdSlug.className = "small opacity-75";
                    tdSlug.textContent = e.slug;

                    // 3. Kullanım sayısı
                    const tdSayi = document.createElement("td");
                    const sayiBadge = document.createElement("span");
                    sayiBadge.className = "badge rounded-pill AdminOzetCip";
                    sayiBadge.textContent = `${e.kullanimSayisi} haber`;
                    tdSayi.appendChild(sayiBadge);

                    // 4. İşlemler
                    const tdIslem = document.createElement("td");
                    tdIslem.className = "text-end";
                    const btnKutu = document.createElement("div");
                    btnKutu.className = "d-inline-flex gap-1";

                    const duzenleBtn = document.createElement("button");
                    duzenleBtn.type = "button";
                    duzenleBtn.className = "btn btn-sm AdminBtnIkincil";
                    duzenleBtn.innerHTML = '<i class="bi bi-pencil me-1"></i>Düzenle';
                    duzenleBtn.addEventListener("click", () => duzenleModaliniAc(e.ad));

                    const silBtn = document.createElement("button");
                    silBtn.type = "button";
                    silBtn.className = "btn btn-sm AdminBtnTehlike";
                    silBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Sil';
                    silBtn.addEventListener("click", () => {
                        const uyari = e.kullanimSayisi > 0
                            ? `"#${e.ad}" etiketi ${e.kullanimSayisi} haberde kullanılıyor. Silerseniz bu haberlerden de kaldırılacak. Devam edilsin mi?`
                            : `"#${e.ad}" etiketini silmek istiyor musunuz?`;
                        if (!global.confirm(uyari)) return;

                        const sonuc = global.AdminOrtak.etiketSil(e.ad);
                        if (!sonuc || !sonuc.basarili) {
                            global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Etiket silinemedi.");
                            return;
                        }
                        global.AdminOrtak.toastGoster("success", sonuc.mesaj || "Etiket silindi.");
                        listeyiYenile();
                    });

                    btnKutu.appendChild(duzenleBtn);
                    btnKutu.appendChild(silBtn);
                    tdIslem.appendChild(btnKutu);

                    tr.appendChild(tdAd);
                    tr.appendChild(tdSlug);
                    tr.appendChild(tdSayi);
                    tr.appendChild(tdIslem);
                    tbody.appendChild(tr);
                });
            }

            altBilgi.replaceChildren();
            const sayfalamaEl = global.AdminOrtak.sayfalamaCubuguOlustur({
                toplamEleman: filtrelenmis.length,
                aktifSayfa: durum.sayfa,
                sayfaBoyutu: SAYFA_BOYUTU,
                birim: "etiket",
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
                bosBilgi.textContent = "Gösterilecek etiket yok.";
                altBilgi.appendChild(bosBilgi);
            }

            if (ozetModu) {
                const sag = document.createElement("div");
                sag.className = "d-flex justify-content-end";

                const sayfaLink = document.createElement("a");
                sayfaLink.href = "admin/etiketler.html";
                sayfaLink.className = "btn btn-sm AdminBtnBirincil rounded-pill px-3 fw-semibold";
                sayfaLink.innerHTML = 'Etiketler Sayfasına Git <i class="bi bi-arrow-right ms-1"></i>';
                sag.appendChild(sayfaLink);
                altBilgi.appendChild(sag);
            }
        }

        if (ekleForm) {
            ekleForm.addEventListener("submit", (olay) => {
                olay.preventDefault();
                const ad = ekleInput.value.replace(/^#/, "").trim();
                const sonuc = global.AdminOrtak.etiketEkle(ad);
                if (!sonuc || !sonuc.basarili) {
                    global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Etiket eklenemedi.");
                    return;
                }
                ekleInput.value = "";
                global.AdminOrtak.toastGoster("success", `"#${ad}" etiketi eklendi.`);
                listeyiYenile();
            });
        }

        if (aramaInput) {
            aramaInput.addEventListener("input", () => {
                durum.arama = aramaInput.value;
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        if (siralamaSelect) {
            siralamaSelect.addEventListener("change", () => {
                durum.siralama = siralamaSelect.value;
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        global.addEventListener("tbd:etiketlerDegisti", listeyiYenile);
        global.addEventListener("tbd:haberlerDegisti", listeyiYenile);
        listeyiYenile();
    }

    global.AdminEtiketler = { bolumCiz };

    document.addEventListener("DOMContentLoaded", async function () {
        if (document.body.dataset.adminSayfa !== "etiketler") return;
        if (!global.VeriYoneticisi || !global.AdminOrtak) return;

        await global.VeriYoneticisi.hazirla();
        global.AdminOrtak.baslat("etiketler");
        if (!global.AdminOrtak.yetkiKontrolEt()) return;

        bolumCiz("admin_etiketler_alani", { ozetModu: false });
    });
})(window);
