// Admin Paneli - Kategorileri Düzenleme Modülü:
// Hem admin/kategoriler.html hem de admin/index.html içindeki 3. bölüm tarafından ortak kullanılır.

(function (global) {
    "use strict";

    let duzenlenenKategoriId = null;

    // Admin kategori sayfasında (admin/kategoriler.html) kategori düzenleme modalında sunulan ikonları listeler
    const HAZIR_IKONLAR = [
        { sinif: "bi-cpu", ad: "İşlemci / Yapay Zeka" },
        { sinif: "bi-stars", ad: "Uzay / Yıldız" },
        { sinif: "bi-heart-pulse", ad: "Biyoteknoloji" },
        { sinif: "bi-motherboard", ad: "Donanım" },
        { sinif: "bi-shield-lock", ad: "Siber Güvenlik" },
        { sinif: "bi-lightning-charge", ad: "Enerji" },
        { sinif: "bi-robot", ad: "Robotik" },
        { sinif: "bi-code-slash", ad: "Yazılım" },
        { sinif: "bi-tag", ad: "Genel Etiket" }
    ];

    // Admin kategori sayfasında yeni kategori ekleme ve düzenleme modalını oluşturur
    function modalHazirla() {
        if (document.getElementById("admin_kategori_modal")) return;

        const modalEl = document.createElement("div");
        modalEl.className = "modal fade AdminModal";
        modalEl.id = "admin_kategori_modal";
        modalEl.tabIndex = -1;
        modalEl.setAttribute("aria-hidden", "true");
        modalEl.innerHTML = `
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                <form id="admin_kategori_form" class="modal-content">
                    <div class="modal-header">
                        <h2 id="kategori_modal_baslik" class="modal-title h5 fw-bold mb-0">Yeni Kategori Ekle</h2>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                    </div>
                    <div class="modal-body d-flex flex-column gap-3">
                        <div>
                            <label for="kat_form_ad" class="form-label small fw-bold">Kategori Adı</label>
                            <input type="text" id="kat_form_ad" class="form-control AdminInput" required placeholder="Örn: Kuantum Bilgisayar">
                        </div>

                        <div>
                            <label for="kat_form_aciklama" class="form-label small fw-bold">Açıklama</label>
                            <textarea id="kat_form_aciklama" rows="2" class="form-control AdminInput" placeholder="Kısa kategori açıklaması..."></textarea>
                        </div>

                        <div class="row g-3">
                            <div class="col-md-8">
                                <label for="kat_form_ikon_sec" class="form-label small fw-bold">İkon (Bootstrap Icons)</label>
                                <select id="kat_form_ikon_sec" class="form-select AdminInput mb-2">
                                    ${HAZIR_IKONLAR.map((ik) => `<option value="${ik.sinif}">${ik.ad} (${ik.sinif})</option>`).join("")}
                                </select>
                                <input type="text" id="kat_form_ikon" class="form-control form-control-sm AdminInput" value="bi-tag" placeholder="bi-tag">
                            </div>
                            <div class="col-md-4">
                                <label for="kat_form_sira" class="form-label small fw-bold">Sıra</label>
                                <input type="number" id="kat_form_sira" class="form-control AdminInput" min="1" value="1">
                            </div>
                        </div>

                        <div class="form-check pt-1">
                            <input class="form-check-input" type="checkbox" id="kat_form_one_cikan">
                            <label class="form-check-label small fw-semibold" for="kat_form_one_cikan">
                                Öne Çıkan Kategori (Üst menüde ve footer'da göster)
                            </label>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">İptal</button>
                        <button type="submit" class="btn btn-sm rounded-pill px-4 fw-semibold AdminBtnBirincil">
                            <i class="bi bi-check2 me-1"></i>Kaydet
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modalEl);

        const ikonSec = document.getElementById("kat_form_ikon_sec");
        const ikonInput = document.getElementById("kat_form_ikon");
        ikonSec.addEventListener("change", () => {
            ikonInput.value = ikonSec.value;
        });

        document.getElementById("admin_kategori_form").addEventListener("submit", (olay) => {
            olay.preventDefault();
            const ad = document.getElementById("kat_form_ad").value.trim();
            const aciklama = document.getElementById("kat_form_aciklama").value.trim();
            const ikon = ikonInput.value.trim() || "bi-tag";
            const sira = Number(document.getElementById("kat_form_sira").value || 1);
            const oneCikan = document.getElementById("kat_form_one_cikan").checked;

            if (!ad) {
                global.AdminOrtak.toastGoster("danger", "Kategori adı boş olamaz.");
                return;
            }

            let sonuc;
            if (duzenlenenKategoriId) {
                sonuc = global.VeriYoneticisi.kategoriGuncelle(duzenlenenKategoriId, {
                    ad,
                    aciklama,
                    ikon,
                    sira,
                    oneCikan
                });
            } else {
                sonuc = global.VeriYoneticisi.kategoriEkle({
                    ad,
                    aciklama,
                    ikon,
                    sira,
                    oneCikan
                });
            }

            if (!sonuc || !sonuc.basarili) {
                global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Kategori kaydedilemedi.");
                return;
            }

            global.AdminOrtak.toastGoster(
                "success",
                duzenlenenKategoriId ? `"${ad}" kategorisi güncellendi.` : `"${ad}" kategorisi eklendi.`
            );

            const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(modalEl) : null;
            if (inst) inst.hide();
        });
    }

    function kategoriModaliAc(kategori) {
        modalHazirla();
        duzenlenenKategoriId = kategori ? kategori.id : null;

        document.getElementById("kategori_modal_baslik").textContent = kategori
            ? `Kategoriyi Düzenle: ${kategori.ad}`
            : "Yeni Kategori Ekle";

        const toplamKategori = global.VeriYoneticisi.kategorileriGetir().length;
        document.getElementById("kat_form_ad").value = kategori ? (kategori.ad || "") : "";
        document.getElementById("kat_form_aciklama").value = kategori ? (kategori.aciklama || "") : "";
        const ikonSinifi = kategori ? (kategori.ikon || "bi-tag") : "bi-tag";
        document.getElementById("kat_form_ikon").value = ikonSinifi;

        const ikonSec = document.getElementById("kat_form_ikon_sec");
        if ([...ikonSec.options].some((o) => o.value === ikonSinifi)) {
            ikonSec.value = ikonSinifi;
        }

        document.getElementById("kat_form_sira").value = kategori ? Number(kategori.sira || 1) : (toplamKategori + 1);
        document.getElementById("kat_form_one_cikan").checked = Boolean(
            kategori && (kategori.oneCikan === true || (kategori.oneCikan === undefined && kategori.navbarGoster === true))
        );

        if (global.bootstrap) {
            const modalEl = document.getElementById("admin_kategori_modal");
            global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    }

    const SAYFA_BOYUTU = 10;

    function bolumCiz(hedefId, secenekler = {}) {
        const kapsayici = document.getElementById(hedefId);
        if (!kapsayici || !global.VeriYoneticisi || !global.AdminOrtak) return;

        modalHazirla();
        const ozetModu = Boolean(secenekler.ozetModu);
        const durum = {
            arama: "",
            sayfa: 1
        };

        kapsayici.innerHTML = `
            <div class="AdminPanelKart p-3 p-md-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2" data-rol="ozet-cipler"></div>
                    <button type="button" class="btn btn-sm rounded-pill px-3 fw-semibold AdminBtnBirincil" data-rol="ekle-btn">
                        <i class="bi bi-plus-circle me-1"></i>Yeni Kategori Ekle
                    </button>
                </div>

                <div class="mb-3" style="max-width: 360px;">
                    <div class="input-group input-group-sm">
                        <span class="input-group-text AdminInputIkon"><i class="bi bi-search" aria-hidden="true"></i></span>
                        <input type="search" class="form-control AdminInput" data-rol="arama"
                            placeholder="Kategori adı veya açıklama ara..." aria-label="Kategori ara">
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle AdminTablo">
                        <thead>
                            <tr>
                                <th>Sıra</th>
                                <th>Kategori</th>
                                <th>Bağlı Haber</th>
                                <th>Öne Çıkan</th>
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
        const aramaInput = kapsayici.querySelector('[data-rol="arama"]');
        const ekleBtn = kapsayici.querySelector('[data-rol="ekle-btn"]');
        const tbody = kapsayici.querySelector('[data-rol="liste"]');
        const altBilgi = kapsayici.querySelector('[data-rol="alt-bilgi"]');

        function listeyiYenile() {
            const kategoriler = global.VeriYoneticisi.kategorileriGetir();
            const haberler = global.VeriYoneticisi.tumHaberleriGetir(false);

            const oneCikanSayi = kategoriler.filter((k) =>
                k.oneCikan === true || (k.oneCikan === undefined && k.navbarGoster === true)
            ).length;

            ozetCipAlani.replaceChildren();
            [
                `Toplam Kategori: ${kategoriler.length}`,
                `Öne Çıkan (Navbar): ${oneCikanSayi}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = kategoriler.filter((k) => {
                if (!sorgu) return true;
                const birlesik = [k.ad, k.slug, k.aciklama].join(" ").toLocaleLowerCase("tr-TR");
                return birlesik.includes(sorgu);
            });

            const sayfaSonuc = global.AdminOrtak.sayfala(filtrelenmis, durum.sayfa, SAYFA_BOYUTU);
            durum.sayfa = sayfaSonuc.sayfa;
            const gosterilecek = sayfaSonuc.parca;

            tbody.replaceChildren();

            if (gosterilecek.length === 0) {
                const tr = document.createElement("tr");
                const td = document.createElement("td");
                td.colSpan = 5;
                td.className = "text-center py-4 opacity-75";
                td.textContent = "Eşleşen kategori bulunamadı.";
                tr.appendChild(td);
                tbody.appendChild(tr);
            } else {
                gosterilecek.forEach((k) => {
                    const bagliHaberSayisi = haberler.filter((h) =>
                        global.AdminOrtak.haberKategoriIdleriniAl(h).includes(k.id)
                    ).length;
                    const oneCikanMi = k.oneCikan === true || (k.oneCikan === undefined && k.navbarGoster === true);

                    const tr = document.createElement("tr");

                    // 1. Sıra
                    const tdSira = document.createElement("td");
                    tdSira.className = "fw-bold small";
                    tdSira.textContent = `#${k.sira || 99}`;

                    // 2. Kategori adı ve açıklama
                    const tdAd = document.createElement("td");
                    const adKutu = document.createElement("div");
                    adKutu.className = "d-flex align-items-center gap-2";

                    const ikonKutu = document.createElement("span");
                    ikonKutu.className = "AdminAvatarMini";
                    const ikon = document.createElement("i");
                    ikon.className = `bi ${k.ikon || "bi-tag"}`;
                    ikonKutu.appendChild(ikon);

                    const metin = document.createElement("div");
                    const baslik = document.createElement("div");
                    baslik.className = "fw-bold small";
                    baslik.textContent = k.ad;
                    const alt = document.createElement("div");
                    alt.className = "small opacity-75";
                    alt.textContent = k.aciklama ? `${k.slug} • ${k.aciklama}` : k.slug;

                    metin.appendChild(baslik);
                    metin.appendChild(alt);
                    adKutu.appendChild(ikonKutu);
                    adKutu.appendChild(metin);
                    tdAd.appendChild(adKutu);

                    // 3. Bağlı haber sayısı
                    const tdSayi = document.createElement("td");
                    const sayiBadge = document.createElement("span");
                    sayiBadge.className = "badge rounded-pill AdminOzetCip";
                    sayiBadge.textContent = `${bagliHaberSayisi} haber`;
                    tdSayi.appendChild(sayiBadge);

                    // 4. Öne çıkan switch
                    const tdOne = document.createElement("td");
                    const switchWrap = document.createElement("div");
                    switchWrap.className = "form-check form-switch mb-0";
                    const switchInput = document.createElement("input");
                    switchInput.type = "checkbox";
                    switchInput.className = "form-check-input";
                    switchInput.checked = oneCikanMi;
                    switchInput.setAttribute("aria-label", `${k.ad} öne çıkan durumu`);
                    switchInput.addEventListener("change", () => {
                        const sonuc = global.VeriYoneticisi.kategoriOneCikanDegistir(k.id, switchInput.checked);
                        if (sonuc && sonuc.basarili) {
                            global.AdminOrtak.toastGoster(
                                "success",
                                switchInput.checked
                                    ? `"${k.ad}" navbar ve öne çıkanlara eklendi.`
                                    : `"${k.ad}" öne çıkanlardan çıkarıldı.`
                            );
                        }
                    });
                    switchWrap.appendChild(switchInput);
                    tdOne.appendChild(switchWrap);

                    // 5. İşlemler
                    const tdIslem = document.createElement("td");
                    tdIslem.className = "text-end";
                    const btnKutu = document.createElement("div");
                    btnKutu.className = "d-inline-flex gap-1";

                    const duzenleBtn = document.createElement("button");
                    duzenleBtn.type = "button";
                    duzenleBtn.className = "btn btn-sm AdminBtnIkincil";
                    duzenleBtn.innerHTML = '<i class="bi bi-pencil me-1"></i>Düzenle';
                    duzenleBtn.addEventListener("click", () => kategoriModaliAc(k));

                    const silBtn = document.createElement("button");
                    silBtn.type = "button";
                    silBtn.className = "btn btn-sm AdminBtnTehlike";
                    silBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Sil';
                    silBtn.addEventListener("click", () => {
                        const uyari = bagliHaberSayisi > 0
                            ? `"${k.ad}" kategorisine bağlı ${bagliHaberSayisi} haber bulunuyor. Yine de bu kategoriyi silmek istiyor musunuz?`
                            : `"${k.ad}" kategorisini silmek istiyor musunuz?`;
                        if (!global.confirm(uyari)) return;

                        const sonuc = global.VeriYoneticisi.kategoriSil(k.id);
                        if (!sonuc || !sonuc.basarili) {
                            global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Kategori silinemedi.");
                            return;
                        }
                        global.AdminOrtak.toastGoster("success", `"${k.ad}" kategorisi silindi.`);
                        listeyiYenile();
                    });

                    btnKutu.appendChild(duzenleBtn);
                    btnKutu.appendChild(silBtn);
                    tdIslem.appendChild(btnKutu);

                    tr.appendChild(tdSira);
                    tr.appendChild(tdAd);
                    tr.appendChild(tdSayi);
                    tr.appendChild(tdOne);
                    tr.appendChild(tdIslem);
                    tbody.appendChild(tr);
                });
            }

            altBilgi.replaceChildren();
            const sayfalamaEl = global.AdminOrtak.sayfalamaCubuguOlustur({
                toplamEleman: filtrelenmis.length,
                aktifSayfa: durum.sayfa,
                sayfaBoyutu: SAYFA_BOYUTU,
                birim: "kategori",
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
                bosBilgi.textContent = "Gösterilecek kategori yok.";
                altBilgi.appendChild(bosBilgi);
            }

            if (ozetModu) {
                const sag = document.createElement("div");
                sag.className = "d-flex justify-content-end";

                const sayfaLink = document.createElement("a");
                sayfaLink.href = "admin/kategoriler.html";
                sayfaLink.className = "btn btn-sm AdminBtnBirincil rounded-pill px-3 fw-semibold";
                sayfaLink.innerHTML = 'Kategoriler Sayfasına Git <i class="bi bi-arrow-right ms-1"></i>';
                sag.appendChild(sayfaLink);
                altBilgi.appendChild(sag);
            }
        }

        if (ekleBtn) {
            ekleBtn.addEventListener("click", () => kategoriModaliAc(null));
        }

        if (aramaInput) {
            aramaInput.addEventListener("input", () => {
                durum.arama = aramaInput.value;
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        global.addEventListener("tbd:kategorilerDegisti", listeyiYenile);
        global.addEventListener("tbd:haberlerDegisti", listeyiYenile);
        listeyiYenile();
    }

    global.AdminKategoriler = { bolumCiz };

    document.addEventListener("DOMContentLoaded", async function () {
        if (document.body.dataset.adminSayfa !== "kategoriler") return;
        if (!global.VeriYoneticisi || !global.AdminOrtak) return;

        await global.VeriYoneticisi.hazirla();
        global.AdminOrtak.baslat("kategoriler");
        if (!global.AdminOrtak.yetkiKontrolEt()) return;

        bolumCiz("admin_kategoriler_alani", { ozetModu: false });
    });
})(window);
