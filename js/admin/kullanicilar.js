// Admin Paneli - Kullanıcıları Düzenleme Modülü:
// Hem admin/kullanicilar.html hem de admin/index.html içindeki 1. bölüm tarafından ortak kullanılır.

(function (global) {
    "use strict";

    // Admin kullanıcılar sayfasında (admin/kullanicilar.html) tek sayfada gösterilecek üye sayısını belirler
    const SAYFA_BOYUTU = 10;

    // Admin kullanıcılar sayfasında veya admin ana sayfasında üye yönetimi tablosunu oluşturur
    function bolumCiz(hedefId, secenekler = {}) {
        const kapsayici = document.getElementById(hedefId);
        if (!kapsayici || !global.VeriYoneticisi || !global.AdminOrtak) return;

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
                            placeholder="Ad soyad, kullanıcı adı veya e-posta ara..." aria-label="Kullanıcı ara">
                    </div>

                    <div class="btn-group btn-group-sm flex-wrap" role="group" aria-label="Kullanıcı filtreleri">
                        <button type="button" class="btn AdminFiltreBtn Aktif" data-filtre="tumu">Tümü</button>
                        <button type="button" class="btn AdminFiltreBtn" data-filtre="admin">Adminler</button>
                        <button type="button" class="btn AdminFiltreBtn" data-filtre="yazar">Yazarlar</button>
                        <button type="button" class="btn AdminFiltreBtn" data-filtre="uye">Standart Üye</button>
                        <button type="button" class="btn AdminFiltreBtn" data-filtre="engelli">Engelliler</button>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle AdminTablo">
                        <thead>
                            <tr>
                                <th>Kullanıcı</th>
                                <th>E-posta &amp; Kayıt</th>
                                <th>Durum &amp; Yetkiler</th>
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
            const aktifKullanici = global.VeriYoneticisi.aktifKullaniciyiGetir();
            const kullanicilar = global.VeriYoneticisi.kullanicilariGetir();
            const haberler = global.VeriYoneticisi.tumHaberleriGetir(false);

            const toplam = kullanicilar.length;
            const adminSayisi = kullanicilar.filter((k) => k.rol === "admin").length;
            const yazarSayisi = kullanicilar.filter((k) => Boolean(k.yazarMi)).length;
            const engelliSayisi = kullanicilar.filter((k) => Boolean(k.engelliMi)).length;

            ozetCipAlani.replaceChildren();
            [
                `Toplam: ${toplam}`,
                `Admin: ${adminSayisi}`,
                `Yazar: ${yazarSayisi}`,
                `Engelli: ${engelliSayisi}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = kullanicilar.filter((k) => {
                if (durum.filtre === "admin" && k.rol !== "admin") return false;
                if (durum.filtre === "yazar" && !k.yazarMi) return false;
                if (durum.filtre === "uye" && (k.rol === "admin" || k.yazarMi)) return false;
                if (durum.filtre === "engelli" && !k.engelliMi) return false;

                if (!sorgu) return true;
                const birlesik = [k.adSoyad, k.kullaniciAdi, k.eposta].join(" ").toLocaleLowerCase("tr-TR");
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
                td.textContent = "Filtreye uygun kullanıcı bulunamadı.";
                tr.appendChild(td);
                tbody.appendChild(tr);
            } else {
                gosterilecek.forEach((k) => {
                    const kendiMi = aktifKullanici && aktifKullanici.id === k.id;
                    const haberSayisi = haberler.filter((h) => h.yazar && h.yazar.id === k.id).length;

                    const tr = document.createElement("tr");

                    // 1. Kullanıcı sütunu
                    const tdKul = document.createElement("td");
                    const kulKutu = document.createElement("div");
                    kulKutu.className = "d-flex align-items-center gap-2";

                    const avatar = document.createElement("span");
                    avatar.className = "AdminAvatarMini";
                    avatar.textContent = k.basHarf || "TB";

                    const metinKutu = document.createElement("div");
                    const adSatir = document.createElement("div");
                    adSatir.className = "fw-bold small d-flex align-items-center gap-1 flex-wrap";
                    adSatir.textContent = k.adSoyad || "İsimsiz";
                    if (kendiMi) {
                        const senBadge = document.createElement("span");
                        senBadge.className = "badge text-bg-info text-dark ms-1";
                        senBadge.textContent = "Siz";
                        adSatir.appendChild(senBadge);
                    }

                    const altSatir = document.createElement("div");
                    altSatir.className = "small opacity-75";
                    altSatir.textContent = `@${k.kullaniciAdi || "-"} • ${haberSayisi} haber`;

                    metinKutu.appendChild(adSatir);
                    metinKutu.appendChild(altSatir);
                    kulKutu.appendChild(avatar);
                    kulKutu.appendChild(metinKutu);
                    tdKul.appendChild(kulKutu);

                    // 2. E-posta & Tarih sütunu
                    const tdPosta = document.createElement("td");
                    tdPosta.className = "small";
                    const epostaDiv = document.createElement("div");
                    epostaDiv.className = "text-break";
                    epostaDiv.textContent = k.eposta || "-";
                    const tarihDiv = document.createElement("div");
                    tarihDiv.className = "opacity-75";
                    tarihDiv.textContent = k.kayitTarihi ? `Kayıt: ${k.kayitTarihi}` : "";
                    tdPosta.appendChild(epostaDiv);
                    tdPosta.appendChild(tarihDiv);

                    // 3. Durum & Yetkiler sütunu
                    const tdDurum = document.createElement("td");
                    const rozetKutu = document.createElement("div");
                    rozetKutu.className = "d-flex flex-wrap gap-1";

                    const rolBadge = document.createElement("span");
                    rolBadge.className = k.rol === "admin"
                        ? "badge text-bg-warning text-dark"
                        : "badge text-bg-secondary";
                    rolBadge.textContent = k.rol === "admin" ? "Admin" : "Üye";
                    rozetKutu.appendChild(rolBadge);

                    if (k.yazarMi) {
                        const yazarBadge = document.createElement("span");
                        yazarBadge.className = "badge EditorRozet";
                        yazarBadge.textContent = "Yazar";
                        rozetKutu.appendChild(yazarBadge);
                    }

                    if (k.engelliMi) {
                        const engelBadge = document.createElement("span");
                        engelBadge.className = "badge text-bg-danger";
                        engelBadge.textContent = "Engelli";
                        rozetKutu.appendChild(engelBadge);
                    }
                    tdDurum.appendChild(rozetKutu);

                    // 4. İşlemler sütunu
                    const tdIslem = document.createElement("td");
                    tdIslem.className = "text-end";
                    const btnKutu = document.createElement("div");
                    btnKutu.className = "d-inline-flex flex-wrap justify-content-end gap-1";

                    // Admin atama / çıkarma butonu
                    const adminBtn = document.createElement("button");
                    adminBtn.type = "button";
                    adminBtn.className = k.rol === "admin"
                        ? "btn btn-sm AdminBtnIkincil"
                        : "btn btn-sm AdminBtnUyari";
                    adminBtn.innerHTML = k.rol === "admin"
                        ? '<i class="bi bi-shield-minus me-1"></i>Adminliği Al'
                        : '<i class="bi bi-shield-check me-1"></i>Admin Yap';

                    if (kendiMi) {
                        adminBtn.disabled = true;
                        adminBtn.title = "Kendi admin yetkinizi kaldıramazsınız";
                    }

                    adminBtn.addEventListener("click", () => {
                        const yeniRol = k.rol === "admin" ? "uye" : "admin";
                        if (yeniRol === "uye" && adminSayisi <= 1) {
                            global.AdminOrtak.toastGoster("warning", "Sistemde en az bir admin bulunmalıdır.");
                            return;
                        }
                        const sonuc = global.VeriYoneticisi.kullaniciRolDegistir(k.id, yeniRol);
                        if (!sonuc.basarili) {
                            global.AdminOrtak.toastGoster("danger", sonuc.mesaj || "Rol değiştirilemedi.");
                            return;
                        }
                        global.AdminOrtak.toastGoster(
                            "success",
                            yeniRol === "admin"
                                ? `${k.adSoyad} admin olarak atandı.`
                                : `${k.adSoyad} admin yetkisinden çıkarıldı.`
                        );
                        listeyiYenile();
                    });
                    btnKutu.appendChild(adminBtn);

                    // Yazar atama / çıkarma butonu
                    const yazarBtn = document.createElement("button");
                    yazarBtn.type = "button";
                    yazarBtn.className = k.yazarMi
                        ? "btn btn-sm AdminBtnIkincil"
                        : "btn btn-sm AdminBtnOnay";
                    yazarBtn.innerHTML = k.yazarMi
                        ? '<i class="bi bi-pen me-1"></i>Yazarlığı Al'
                        : '<i class="bi bi-pen-fill me-1"></i>Yazar Yap';

                    yazarBtn.addEventListener("click", () => {
                        const yeniYazarDurumu = !k.yazarMi;
                        const sonuc = global.VeriYoneticisi.kullaniciYazarDurumuDegistir(k.id, yeniYazarDurumu);
                        if (!sonuc.basarili) {
                            global.AdminOrtak.toastGoster("danger", sonuc.mesaj || "Yazar durumu değiştirilemedi.");
                            return;
                        }
                        if (yeniYazarDurumu) {
                            global.AdminOrtak.bildirimEkle({
                                kullaniciId: k.id,
                                tur: "yazar_atama",
                                baslik: "Yazar Olarak Atandınız!",
                                ozet: `Tebrikler ${k.adSoyad}, admin tarafından yazar olarak atandınız. Artık içerik üretebilirsiniz.`,
                                kategoriAdi: "Yazar Yetkisi",
                                yazar: {
                                    ad: aktifKullanici ? aktifKullanici.adSoyad : "Admin",
                                    basHarf: aktifKullanici ? aktifKullanici.basHarf : "AD"
                                }
                            });
                        }
                        global.AdminOrtak.toastGoster("success", sonuc.mesaj || "Yazar yetkisi güncellendi.");
                        listeyiYenile();
                    });
                    btnKutu.appendChild(yazarBtn);

                    // Engelleme / engel kaldırma butonu
                    const engelBtn = document.createElement("button");
                    engelBtn.type = "button";
                    engelBtn.className = k.engelliMi
                        ? "btn btn-sm AdminBtnOnay"
                        : "btn btn-sm AdminBtnTehlike";
                    engelBtn.innerHTML = k.engelliMi
                        ? '<i class="bi bi-unlock-fill me-1"></i>Engeli Kaldır'
                        : '<i class="bi bi-slash-circle me-1"></i>Engelle';

                    if (kendiMi) {
                        engelBtn.disabled = true;
                        engelBtn.title = "Kendi hesabınızı engelleyemezsiniz";
                    }

                    engelBtn.addEventListener("click", () => {
                        const yeniEngel = !k.engelliMi;
                        const sonuc = global.AdminOrtak.kullaniciEngelDurumuDegistir(k.id, yeniEngel);
                        if (!sonuc.basarili) {
                            global.AdminOrtak.toastGoster("danger", sonuc.mesaj || "Engelleme işlemi başarısız.");
                            return;
                        }
                        global.AdminOrtak.toastGoster(yeniEngel ? "warning" : "success", sonuc.mesaj);
                        listeyiYenile();
                    });
                    btnKutu.appendChild(engelBtn);

                    tdIslem.appendChild(btnKutu);

                    tr.appendChild(tdKul);
                    tr.appendChild(tdPosta);
                    tr.appendChild(tdDurum);
                    tr.appendChild(tdIslem);
                    tbody.appendChild(tr);
                });
            }

            // Sayfalama + Alt bilgi
            altBilgi.replaceChildren();
            const sayfalamaEl = global.AdminOrtak.sayfalamaCubuguOlustur({
                toplamEleman: filtrelenmis.length,
                aktifSayfa: durum.sayfa,
                sayfaBoyutu: SAYFA_BOYUTU,
                birim: "kullanıcı",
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
                bosBilgi.textContent = "Gösterilecek kullanıcı yok.";
                altBilgi.appendChild(bosBilgi);
            }

            if (ozetModu) {
                const sagAlan = document.createElement("div");
                sagAlan.className = "d-flex justify-content-end";

                const sayfaLink = document.createElement("a");
                sayfaLink.href = "admin/kullanicilar.html";
                sayfaLink.className = "btn btn-sm AdminBtnBirincil rounded-pill px-3 fw-semibold";
                sayfaLink.innerHTML = 'Kullanıcı Sayfasına Git <i class="bi bi-arrow-right ms-1"></i>';
                sagAlan.appendChild(sayfaLink);
                altBilgi.appendChild(sagAlan);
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

        global.addEventListener("tbd:kullanicilarDegisti", listeyiYenile);
        listeyiYenile();
    }

    global.AdminKullanicilar = { bolumCiz };

    document.addEventListener("DOMContentLoaded", async function () {
        if (document.body.dataset.adminSayfa !== "kullanicilar") return;
        if (!global.VeriYoneticisi || !global.AdminOrtak) return;

        await global.VeriYoneticisi.hazirla();
        global.AdminOrtak.baslat("kullanicilar");
        if (!global.AdminOrtak.yetkiKontrolEt()) return;

        bolumCiz("admin_kullanicilar_alani", { ozetModu: false });
    });
})(window);
