// Admin Paneli - Yorum Denetimi Modülü:
// Hem admin/yorumlar.html hem de admin/index.html içindeki 5. bölüm tarafından ortak kullanılır.

(function (global) {
    "use strict";

    const SAYFA_BOYUTU = 10;
    let seciliHaberId = null;
    let seciliYorumId = null;

    // Admin yorum denetimi sayfasında (admin/yorumlar.html) yorum kaldırma nedeni modalını hazırlar
    function modalHazirla() {
        if (document.getElementById("admin_yorum_sil_modal")) return;

        const modalEl = document.createElement("div");
        modalEl.className = "modal fade AdminModal";
        modalEl.id = "admin_yorum_sil_modal";
        modalEl.tabIndex = -1;
        modalEl.setAttribute("aria-hidden", "true");
        modalEl.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <form id="admin_yorum_sil_form" class="modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title h5 fw-bold mb-0">
                            <i class="bi bi-trash3 me-2 text-danger"></i>Yorumu Kaldır
                        </h2>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                    </div>
                    <div class="modal-body d-flex flex-column gap-3">
                        <div class="p-3 rounded-3 border small" style="border-color: var(--kenarlik); background-color: var(--arka-plan);">
                            <div class="fw-bold mb-1" id="admin_yorum_sil_yazar"></div>
                            <div class="opacity-75" id="admin_yorum_sil_icerik"></div>
                        </div>
                        <div>
                            <label for="admin_yorum_sil_neden" class="form-label small fw-bold">Silme Gerekçesi (İsteğe bağlı)</label>
                            <input type="text" id="admin_yorum_sil_neden" class="form-control AdminInput"
                                placeholder="Topluluk kurallarına aykırı içerik">
                            <div class="form-text small">
                                Yorum kaldırıldığında kullanıcılar "Admin tarafından silindi" bilgisini görür ve yorum sahibine bildirim gider.
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">Vazgeç</button>
                        <button type="submit" class="btn btn-sm rounded-pill px-4 fw-semibold AdminBtnTehlike">
                            <i class="bi bi-trash3 me-1"></i>Yorumu Kaldır
                        </button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modalEl);

        document.getElementById("admin_yorum_sil_form").addEventListener("submit", (olay) => {
            olay.preventDefault();
            if (!seciliHaberId || !seciliYorumId || !global.AdminOrtak) return;

            const nedenInput = document.getElementById("admin_yorum_sil_neden");
            const neden = nedenInput ? nedenInput.value.trim() : "";
            const sonuc = global.AdminOrtak.adminYorumSil(seciliHaberId, seciliYorumId, neden);

            if (sonuc && sonuc.basarili) {
                global.AdminOrtak.toastGoster("warning", "Yorum admin tarafından silindi olarak işaretlendi.");
                const inst = global.bootstrap ? global.bootstrap.Modal.getInstance(modalEl) : null;
                if (inst) inst.hide();
            } else {
                global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Yorum silinemedi.");
            }
        });
    }

    // Admin yorum denetimi modalını seçili yorumun yazar ve metin bilgisiyle açar
    function silModaliniAc(yorum) {
        if (!yorum) return;
        modalHazirla();
        seciliHaberId = yorum.haberId;
        seciliYorumId = yorum.id;

        const yazarEl = document.getElementById("admin_yorum_sil_yazar");
        const icerikEl = document.getElementById("admin_yorum_sil_icerik");
        const nedenEl = document.getElementById("admin_yorum_sil_neden");

        if (yazarEl) yazarEl.textContent = `${yorum.yazar || "Okuyucu"} • ${yorum.haberBaslik || "Haber"}`;
        if (icerikEl) icerikEl.textContent = yorum.metin || "";
        if (nedenEl) nedenEl.value = "";

        if (global.bootstrap) {
            const modalEl = document.getElementById("admin_yorum_sil_modal");
            global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    }

    // Admin yorumlar veya admin ana sayfasındaki yorum denetim listesini ve filtreleri çizer
    function bolumCiz(hedefId, secenekler = {}) {
        const kapsayici = document.getElementById(hedefId);
        if (!kapsayici || !global.VeriYoneticisi || !global.AdminOrtak) return;

        modalHazirla();
        const ozetModu = Boolean(secenekler.ozetModu);
        const durum = {
            filtre: "tumu",
            arama: "",
            sayfa: 1
        };

        kapsayici.innerHTML = `
            <div class="AdminPanelKart p-3 p-md-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="d-flex flex-wrap gap-2" data-rol="ozet-cipler"></div>
                </div>

                <div class="d-flex flex-column flex-lg-row gap-2 justify-content-between align-items-stretch align-items-lg-center mb-3">
                    <div class="input-group input-group-sm" style="max-width: 360px;">
                        <span class="input-group-text AdminInputIkon"><i class="bi bi-search" aria-hidden="true"></i></span>
                        <input type="search" class="form-control AdminInput" data-rol="arama"
                            placeholder="Yorum metni, yazar veya haber ara..." aria-label="Yorumlarda ara">
                    </div>

                    <div class="btn-group btn-group-sm flex-wrap" role="group" aria-label="Yorum durumu filtresi">
                        <button type="button" class="btn AdminFiltreBtn Aktif" data-filtre="tumu">Tümü</button>
                        <button type="button" class="btn AdminFiltreBtn" data-filtre="aktif">Aktif</button>
                        <button type="button" class="btn AdminFiltreBtn" data-filtre="silindi">Kaldırılanlar</button>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle AdminTablo">
                        <thead>
                            <tr>
                                <th>Yorum &amp; Durum</th>
                                <th>Yazar &amp; Tarih</th>
                                <th>Haber</th>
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
        const filtreBtnler = kapsayici.querySelectorAll("[data-filtre]");
        const tbody = kapsayici.querySelector('[data-rol="liste"]');
        const altBilgi = kapsayici.querySelector('[data-rol="alt-bilgi"]');

        function listeyiYenile() {
            const yorumlar = global.AdminOrtak.tumYorumlariGetir();
            const silinenSayisi = yorumlar.filter((y) => Boolean(y.adminTarafindanSilindi)).length;
            const aktifSayisi = yorumlar.length - silinenSayisi;

            ozetCipAlani.replaceChildren();
            [
                `Toplam Yorum: ${yorumlar.length}`,
                `Aktif: ${aktifSayisi}`,
                `Kaldırılan: ${silinenSayisi}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = yorumlar.filter((y) => {
                const silindiMi = Boolean(y.adminTarafindanSilindi);
                if (durum.filtre === "aktif" && silindiMi) return false;
                if (durum.filtre === "silindi" && !silindiMi) return false;
                if (!sorgu) return true;

                const birlesik = [
                    y.metin,
                    y.silinenOncekiMetin,
                    y.silinmeNedeni,
                    y.yazar,
                    y.eposta,
                    y.haberBaslik,
                    y.haberKategori
                ].join(" ").toLocaleLowerCase("tr-TR");
                return birlesik.includes(sorgu);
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
                td.textContent = "Filtreye uygun yorum bulunamadı.";
                tr.appendChild(td);
                tbody.appendChild(tr);
            } else {
                gosterilecek.forEach((y) => {
                    const silindiMi = Boolean(y.adminTarafindanSilindi);
                    const tr = document.createElement("tr");

                    // 1. Yorum & Durum
                    const tdYorum = document.createElement("td");
                    const durumBadge = document.createElement("span");
                    durumBadge.className = silindiMi ? "badge text-bg-danger mb-1" : "badge text-bg-success mb-1";
                    durumBadge.textContent = silindiMi ? "Kaldırıldı" : "Aktif";
                    tdYorum.appendChild(durumBadge);

                    if (silindiMi) {
                        const bilgi = document.createElement("div");
                        bilgi.className = "small fw-semibold text-danger";
                        bilgi.textContent = y.silinmeNedeni
                            ? `Admin tarafından silindi (${y.silinmeNedeni})`
                            : "Admin tarafından silindi";
                        tdYorum.appendChild(bilgi);

                        const oncekiMetin = y.silinenOncekiMetin || y.metin;
                        if (oncekiMetin) {
                            const eski = document.createElement("div");
                            eski.className = "small opacity-75 text-decoration-line-through";
                            eski.style.maxWidth = "380px";
                            eski.textContent = oncekiMetin;
                            tdYorum.appendChild(eski);
                        }
                    } else {
                        const metinDiv = document.createElement("div");
                        metinDiv.className = "small";
                        metinDiv.style.maxWidth = "380px";
                        metinDiv.textContent = y.metin || "";
                        tdYorum.appendChild(metinDiv);
                    }

                    // 2. Yazar & Tarih
                    const tdYazar = document.createElement("td");
                    tdYazar.className = "small";
                    const adDiv = document.createElement("div");
                    adDiv.className = "fw-bold";
                    adDiv.textContent = y.yazar || "Okuyucu";
                    const postaDiv = document.createElement("div");
                    postaDiv.className = "opacity-75";
                    postaDiv.textContent = y.eposta || "-";
                    const tarihDiv = document.createElement("div");
                    tarihDiv.className = "opacity-75";
                    tarihDiv.textContent = silindiMi && y.silinmeTarihi
                        ? `${y.tarih || ""} • Silinme: ${y.silinmeTarihi}`
                        : (y.tarih || "Bugün");
                    tdYazar.appendChild(adDiv);
                    tdYazar.appendChild(postaDiv);
                    tdYazar.appendChild(tarihDiv);

                    // 3. Haber
                    const tdHaber = document.createElement("td");
                    tdHaber.className = "small";
                    const katSpan = document.createElement("span");
                    katSpan.className = "badge EditorRozet text-uppercase mb-1 d-inline-block";
                    katSpan.textContent = y.haberKategori || "Genel";

                    const haberLink = document.createElement("a");
                    haberLink.href = `pages/haber-detay.html?id=${encodeURIComponent(y.haberId)}#yorumlar`;
                    haberLink.target = "_blank";
                    haberLink.rel = "noopener";
                    haberLink.className = "d-block fw-semibold text-decoration-none";
                    haberLink.style.maxWidth = "250px";
                    haberLink.textContent = y.haberBaslik || "Haber";

                    tdHaber.appendChild(katSpan);
                    tdHaber.appendChild(haberLink);

                    // 4. İşlemler
                    const tdIslem = document.createElement("td");
                    tdIslem.className = "text-end";
                    const btnGrup = document.createElement("div");
                    btnGrup.className = "d-inline-flex flex-wrap justify-content-end gap-1";

                    if (!silindiMi) {
                        const silBtn = document.createElement("button");
                        silBtn.type = "button";
                        silBtn.className = "btn btn-sm AdminBtnTehlike";
                        silBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Yorumu Kaldır';
                        silBtn.addEventListener("click", () => silModaliniAc(y));
                        btnGrup.appendChild(silBtn);
                    } else {
                        const geriAlBtn = document.createElement("button");
                        geriAlBtn.type = "button";
                        geriAlBtn.className = "btn btn-sm AdminBtnOnay";
                        geriAlBtn.innerHTML = '<i class="bi bi-arrow-counterclockwise me-1"></i>Geri Al';
                        geriAlBtn.addEventListener("click", () => {
                            const sonuc = global.AdminOrtak.adminYorumGeriAl(y.haberId, y.id);
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("success", "Yorum tekrar görünür hale getirildi.");
                            }
                        });
                        btnGrup.appendChild(geriAlBtn);

                        const kaliciSilBtn = document.createElement("button");
                        kaliciSilBtn.type = "button";
                        kaliciSilBtn.className = "btn btn-sm AdminBtnIkincil";
                        kaliciSilBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Kalıcı Kaldır';
                        kaliciSilBtn.addEventListener("click", () => {
                            if (!global.confirm("Bu yorumu veriden kalıcı olarak kaldırmak istiyor musunuz?")) return;
                            const sonuc = global.AdminOrtak.yorumKaliciSil(y.haberId, y.id);
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("info", "Yorum kalıcı olarak kaldırıldı.");
                            }
                        });
                        btnGrup.appendChild(kaliciSilBtn);
                    }

                    tdIslem.appendChild(btnGrup);
                    tr.appendChild(tdYorum);
                    tr.appendChild(tdYazar);
                    tr.appendChild(tdHaber);
                    tr.appendChild(tdIslem);
                    tbody.appendChild(tr);
                });
            }

            altBilgi.replaceChildren();
            const sayfalamaEl = global.AdminOrtak.sayfalamaCubuguOlustur({
                toplamEleman: filtrelenmis.length,
                aktifSayfa: durum.sayfa,
                sayfaBoyutu: SAYFA_BOYUTU,
                birim: "yorum",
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
                bosBilgi.textContent = "Gösterilecek yorum yok.";
                altBilgi.appendChild(bosBilgi);
            }

            if (ozetModu) {
                const sag = document.createElement("div");
                sag.className = "d-flex justify-content-end";
                const sayfaLink = document.createElement("a");
                sayfaLink.href = "admin/yorumlar.html";
                sayfaLink.className = "btn btn-sm AdminBtnBirincil rounded-pill px-3 fw-semibold";
                sayfaLink.innerHTML = 'Yorumlar Sayfasına Git <i class="bi bi-arrow-right ms-1"></i>';
                sag.appendChild(sayfaLink);
                altBilgi.appendChild(sag);
            }
        }

        if (aramaInput) {
            aramaInput.addEventListener("input", () => {
                durum.arama = aramaInput.value;
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        filtreBtnler.forEach((btn) => {
            btn.addEventListener("click", () => {
                durum.filtre = btn.getAttribute("data-filtre") || "tumu";
                durum.sayfa = 1;
                filtreBtnler.forEach((b) => b.classList.toggle("Aktif", b === btn));
                listeyiYenile();
            });
        });

        global.addEventListener("tbd:haberlerDegisti", listeyiYenile);
        listeyiYenile();
    }

    global.AdminYorumlar = { bolumCiz };

    document.addEventListener("DOMContentLoaded", async function () {
        if (document.body.dataset.adminSayfa !== "yorumlar") return;
        if (!global.VeriYoneticisi || !global.AdminOrtak) return;

        await global.VeriYoneticisi.hazirla();
        global.AdminOrtak.baslat("yorumlar");
        if (!global.AdminOrtak.yetkiKontrolEt()) return;

        bolumCiz("admin_yorumlar_alani", { ozetModu: false });
    });
})(window);
