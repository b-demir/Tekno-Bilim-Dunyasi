// Admin Paneli - İletişim Talepleri Modülü:
// Hem admin/iletisim.html hem de admin/index.html içindeki 6. bölüm tarafından ortak kullanılır.
// Durum geçmişi, kalıcı silme yasağı, kapatma/arşivleme koruması ve karşılıklı talep mesajlaşma akışını yönetir.

(function (global) {
    "use strict";

    const SAYFA_BOYUTU = 10;

    // Admin iletişim sayfasında (admin/iletisim.html) talep durumlarını ve etiketlerini eşler
    const KONU_ETIKETLERI = {
        haber_onerisi: "Haber / İçerik Önerisi",
        duzeltme: "Hata veya Bilgi Düzeltme",
        teknik_destek: "Teknik Destek",
        is_birligi: "İş Birliği ve Reklam",
        diger: "Diğer"
    };

    // Admin iletişim sayfasındaki (admin/iletisim.html) öncelik rozeti renk ve metinlerini tanımlar
    const ONCELIK_ETIKETLERI = {
        normal: { metin: "Normal", sinif: "text-bg-secondary" },
        acil: { metin: "Acil", sinif: "text-bg-danger" },
        bilgi: { metin: "Sadece Bilgi", sinif: "text-bg-info text-dark" }
    };

    // Admin iletişim sayfasındaki talep durumu rozeti renk ve metinlerini tanımlar
    const DURUM_ETIKETLERI = {
        beklemede: { metin: "Beklemede", sinif: "text-bg-warning text-dark" },
        inceleniyor: { metin: "İnceleniyor", sinif: "text-bg-info text-dark" },
        yanitlandi: { metin: "Yanıtlandı", sinif: "text-bg-success" },
        kapatildi: { metin: "Kapatıldı", sinif: "text-bg-secondary" },
        arsivlendi: { metin: "Arşivlendi", sinif: "text-bg-dark" },
        spam: { metin: "Spam / Geçersiz", sinif: "text-bg-danger" }
    };
    const KAPALI_DURUMLAR = new Set(["kapatildi", "arsivlendi", "spam"]);

    let aktifTalepId = null;

    function modalHazirla() {
        if (document.getElementById("admin_iletisim_modal")) return;

        const modalEl = document.createElement("div");
        modalEl.className = "modal fade AdminModal";
        modalEl.id = "admin_iletisim_modal";
        modalEl.tabIndex = -1;
        modalEl.setAttribute("aria-hidden", "true");
        modalEl.innerHTML = `
            <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <form id="admin_iletisim_yanit_form" class="modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title h5 fw-bold mb-0">
                            <i class="bi bi-envelope-open-fill me-2"></i>İletişim Talebini İncele ve Yanıtla
                        </h2>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button>
                    </div>
                    <div class="modal-body d-flex flex-column gap-3">
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                            <div id="admin_talep_rozetler" class="d-flex flex-wrap gap-2"></div>
                            <span id="admin_talep_tarih" class="small opacity-75"></span>
                        </div>

                        <div class="p-3 rounded-3 border small" style="border-color: var(--kenarlik); background-color: var(--arka-plan);">
                            <div class="fw-bold mb-1" id="admin_talep_gonderen"></div>
                            <div class="fw-semibold mb-2" id="admin_talep_konu"></div>
                            <div id="admin_talep_mesaj" style="white-space: pre-line;"></div>
                        </div>

                        <div>
                            <div class="small fw-bold mb-2">Yanıt Geçmişi</div>
                            <div id="admin_talep_yanitlar" class="d-flex flex-column gap-2"></div>
                        </div>

                        <div>
                            <div class="small fw-bold mb-2">İşlem Geçmişi (Denetim İzi)</div>
                            <div id="admin_talep_gecmis" class="d-flex flex-column gap-1"></div>
                        </div>

                        <div class="alert alert-secondary py-2 px-3 small mb-0">
                            <i class="bi bi-shield-lock me-1"></i>Hesap verebilirlik gereği iletişim talepleri kalıcı olarak silinemez; durum değişiklikleri ve yanıtlar admin adı ve zamanıyla kaydedilir.
                        </div>

                        <div class="row g-3 pt-2 border-top" style="border-color: var(--kenarlik) !important;">
                            <div class="col-md-5">
                                <label for="admin_talep_durum_select" class="form-label small fw-bold">Talep Durumu</label>
                                <select id="admin_talep_durum_select" class="form-select AdminInput">
                                    <option value="beklemede">Beklemede</option>
                                    <option value="inceleniyor">İnceleniyor</option>
                                    <option value="yanitlandi">Yanıtlandı</option>
                                    <option value="kapatildi">Kapatıldı</option>
                                    <option value="arsivlendi">Arşivlendi</option>
                                    <option value="spam">Spam / Geçersiz</option>
                                </select>
                            </div>
                            <div class="col-md-7 d-flex align-items-end">
                                <button type="button" id="admin_talep_durum_kaydet_btn" class="btn btn-sm rounded-pill px-3 fw-semibold AdminBtnIkincil">
                                    <i class="bi bi-arrow-repeat me-1"></i>Sadece Durumu Güncelle
                                </button>
                            </div>

                            <div class="col-12">
                                <div id="admin_talep_kapali_uyari" class="alert alert-warning py-2 px-3 small mb-2 d-none">
                                    <i class="bi bi-lock-fill me-1"></i>Bu talep kapatıldığı / arşivlendiği veya spam işaretlendiği için artık yanıt verilemez. Yanıtlamak için önce yukarıdan durumu <strong>İnceleniyor</strong> veya <strong>Beklemede</strong> yapıp güncelleyin.
                                </div>
                                <label for="admin_talep_yanit_metin" class="form-label small fw-bold">Yanıtınız</label>
                                <textarea id="admin_talep_yanit_metin" rows="4" class="form-control AdminInput"
                                    placeholder="Kullanıcıya görüntülenecek yanıtı yazın..."></textarea>
                                <div class="form-text small" id="admin_talep_yanit_not">
                                    Takip açık olan taleplerde yanıtınız kullanıcının sorgulama ekranında görünür; kayıtlı üyelerde ayrıca bildirim gönderilir.
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-sm rounded-pill px-3 AdminBtnIkincil" data-bs-dismiss="modal">Kapat</button>
                        <button type="submit" id="admin_talep_yanit_gonder_btn" class="btn btn-sm rounded-pill px-4 fw-semibold AdminBtnOnay">
                            <i class="bi bi-send-check me-1"></i>Yanıtı Gönder
                        </button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modalEl);

        document.getElementById("admin_talep_durum_kaydet_btn").addEventListener("click", () => {
            if (!aktifTalepId || !global.VeriYoneticisi || !global.AdminOrtak) return;
            const durumSelect = document.getElementById("admin_talep_durum_select");
            const yeniDurum = durumSelect ? durumSelect.value : "inceleniyor";
            const sonuc = global.VeriYoneticisi.iletisimMesajiGuncelle(aktifTalepId, {
                durum: yeniDurum,
                okundu: true
            });
            if (sonuc && sonuc.basarili) {
                global.AdminOrtak.toastGoster("success", "Talep durumu güncellendi.");
                modalIceriginiDoldur(sonuc.veri);
            } else {
                global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Durum güncellenemedi.");
            }
        });

        document.getElementById("admin_iletisim_yanit_form").addEventListener("submit", (olay) => {
            olay.preventDefault();
            if (!aktifTalepId || !global.VeriYoneticisi || !global.AdminOrtak) return;

            const metinEl = document.getElementById("admin_talep_yanit_metin");
            const durumSelect = document.getElementById("admin_talep_durum_select");
            const metin = metinEl ? metinEl.value.trim() : "";
            const secilenDurum = durumSelect ? durumSelect.value : "yanitlandi";
            const hedefDurum = ["yanitlandi", "kapatildi", "arsivlendi"].includes(secilenDurum) ? secilenDurum : "yanitlandi";

            const sonuc = global.VeriYoneticisi.iletisimMesajiYanitla(aktifTalepId, metin, hedefDurum);
            if (sonuc && sonuc.basarili) {
                global.AdminOrtak.toastGoster("success", "Yanıtınız kaydedildi ve kullanıcıya iletildi.");
                if (metinEl) metinEl.value = "";
                modalIceriginiDoldur(sonuc.veri);
            } else {
                global.AdminOrtak.toastGoster("danger", (sonuc && sonuc.mesaj) || "Yanıt gönderilemedi.");
            }
        });
    }

    function modalIceriginiDoldur(talep) {
        if (!talep) return;

        const rozetAlani = document.getElementById("admin_talep_rozetler");
        const tarihEl = document.getElementById("admin_talep_tarih");
        const gonderenEl = document.getElementById("admin_talep_gonderen");
        const konuEl = document.getElementById("admin_talep_konu");
        const mesajEl = document.getElementById("admin_talep_mesaj");
        const yanitlarEl = document.getElementById("admin_talep_yanitlar");
        const gecmisEl = document.getElementById("admin_talep_gecmis");
        const durumSelect = document.getElementById("admin_talep_durum_select");
        const yanitMetinEl = document.getElementById("admin_talep_yanit_metin");
        const kapaliUyariEl = document.getElementById("admin_talep_kapali_uyari");
        const yanitGonderBtn = document.getElementById("admin_talep_yanit_gonder_btn");
        const notEl = document.getElementById("admin_talep_yanit_not");

        if (rozetAlani) {
            rozetAlani.replaceChildren();
            const durumBilgi = DURUM_ETIKETLERI[talep.durum] || DURUM_ETIKETLERI.beklemede;
            const dBadge = document.createElement("span");
            dBadge.className = `badge ${durumBilgi.sinif}`;
            dBadge.textContent = durumBilgi.metin;
            rozetAlani.appendChild(dBadge);

            const kodBadge = document.createElement("span");
            kodBadge.className = talep.takipEdilebilir && talep.takipKodu ? "badge text-bg-primary" : "badge text-bg-secondary";
            kodBadge.textContent = talep.takipEdilebilir && talep.takipKodu ? talep.takipKodu : "Takipsiz";
            rozetAlani.appendChild(kodBadge);

            const oncelikBilgi = ONCELIK_ETIKETLERI[talep.oncelik] || ONCELIK_ETIKETLERI.normal;
            const oBadge = document.createElement("span");
            oBadge.className = `badge ${oncelikBilgi.sinif}`;
            oBadge.textContent = oncelikBilgi.metin;
            rozetAlani.appendChild(oBadge);
        }

        if (tarihEl) {
            tarihEl.textContent = talep.guncellemeTarihi && talep.guncellemeTarihi !== talep.tarih
                ? `${talep.tarih} • Güncelleme: ${talep.guncellemeTarihi}`
                : (talep.tarih || "");
        }

        if (gonderenEl) {
            const uyeMetin = talep.kullaniciId ? " • Kayıtlı Üye" : " • Ziyaretçi";
            gonderenEl.textContent = `${talep.adSoyad} (${talep.eposta})${uyeMetin}`;
        }

        if (konuEl) {
            konuEl.textContent = `Konu: ${KONU_ETIKETLERI[talep.konu] || talep.konu}`;
        }

        if (mesajEl) {
            mesajEl.textContent = talep.mesaj || "";
        }

        if (durumSelect) {
            durumSelect.value = talep.durum || "beklemede";
        }

        const kapaliMi = KAPALI_DURUMLAR.has(talep.durum);
        if (kapaliUyariEl) {
            kapaliUyariEl.classList.toggle("d-none", !kapaliMi);
        }
        if (yanitMetinEl) {
            yanitMetinEl.disabled = kapaliMi;
            if (kapaliMi) yanitMetinEl.value = "";
        }
        if (yanitGonderBtn) {
            yanitGonderBtn.classList.toggle("d-none", kapaliMi);
            yanitGonderBtn.disabled = kapaliMi;
        }

        if (notEl) {
            if (!talep.takipEdilebilir && !talep.kullaniciId) {
                notEl.textContent = "Not: Bu talep takipsiz ziyaretçi mesajı olduğu için kullanıcı kodu ile sorgulanamaz; kayıt amaçlı panelde tutulur.";
            } else if (talep.kullaniciId) {
                notEl.textContent = "Bu talep kayıtlı bir üyeye ait: yanıt gönderdiğinizde üyeye bildirim gider ve sorgulama ekranında görünür.";
            } else {
                notEl.textContent = "Takip açık talep: yanıtınız kullanıcının Talep Kodu + Şifre ile yaptığı sorgulamada görünür.";
            }
        }

        if (yanitlarEl) {
            yanitlarEl.replaceChildren();
            const yanitlar = Array.isArray(talep.yanitlar) ? talep.yanitlar : [];
            if (yanitlar.length === 0) {
                const bos = document.createElement("div");
                bos.className = "small opacity-75 fst-italic";
                bos.textContent = "Henüz bir yanıt gönderilmemiş.";
                yanitlarEl.appendChild(bos);
            } else {
                yanitlar.forEach((y) => {
                    const kullaniciMi = y.gonderenTipi === "kullanici";
                    const kutu = document.createElement("div");
                    kutu.className = `p-2 px-3 rounded-3 border small${kullaniciMi ? " border-start border-3 border-primary" : ""}`;
                    kutu.style.borderColor = "var(--kenarlik)";
                    kutu.style.backgroundColor = "var(--arka-plan)";

                    const ust = document.createElement("div");
                    ust.className = "d-flex justify-content-between align-items-center gap-2 mb-1";
                    const solUst = document.createElement("div");
                    solUst.className = "d-flex align-items-center gap-2";
                    const ad = document.createElement("strong");
                    ad.textContent = y.adminAd || (kullaniciMi ? "Kullanıcı" : "Site Yönetimi");
                    const rolRozet = document.createElement("span");
                    rolRozet.className = kullaniciMi ? "badge text-bg-primary" : "badge text-bg-success";
                    rolRozet.textContent = kullaniciMi ? "Kullanıcı Yanıtı" : "Site Yönetimi";
                    solUst.append(ad, rolRozet);

                    const tr = document.createElement("span");
                    tr.className = "opacity-75";
                    tr.textContent = y.tarih || "";
                    ust.appendChild(solUst);
                    ust.appendChild(tr);

                    const met = document.createElement("div");
                    met.style.whiteSpace = "pre-line";
                    met.textContent = y.metin || "";

                    kutu.appendChild(ust);
                    kutu.appendChild(met);
                    yanitlarEl.appendChild(kutu);
                });
            }
        }

        if (gecmisEl) {
            gecmisEl.replaceChildren();
            const gecmis = Array.isArray(talep.islemGecmisi) ? talep.islemGecmisi : [];
            if (gecmis.length === 0) {
                const bos = document.createElement("div");
                bos.className = "small opacity-75 fst-italic";
                bos.textContent = `Talep ${talep.tarih || ""} tarihinde oluşturuldu.`;
                gecmisEl.appendChild(bos);
            } else {
                gecmis.forEach((g) => {
                    const satir = document.createElement("div");
                    satir.className = "p-2 px-3 rounded-3 border small d-flex flex-wrap justify-content-between align-items-center gap-2";
                    satir.style.borderColor = "var(--kenarlik)";
                    satir.style.backgroundColor = "var(--arka-plan)";

                    const sol = document.createElement("div");
                    const yapanAd = document.createElement("strong");
                    yapanAd.textContent = g.yapan || "Sistem";
                    const islemYazi = document.createElement("span");
                    const oncekiBilgi = g.oncekiDurum
                        ? ` (${(DURUM_ETIKETLERI[g.oncekiDurum] && DURUM_ETIKETLERI[g.oncekiDurum].metin) || g.oncekiDurum} → ${(DURUM_ETIKETLERI[g.durum] && DURUM_ETIKETLERI[g.durum].metin) || g.durum})`
                        : (g.durum ? ` (${(DURUM_ETIKETLERI[g.durum] && DURUM_ETIKETLERI[g.durum].metin) || g.durum})` : "");
                    islemYazi.textContent = ` • ${g.islem || "İşlem"}${oncekiBilgi}`;
                    sol.append(yapanAd, islemYazi);

                    const sag = document.createElement("span");
                    sag.className = "opacity-75";
                    sag.textContent = g.tarih || "";

                    satir.append(sol, sag);
                    gecmisEl.appendChild(satir);
                });
            }
        }
    }

    function inceleModaliniAc(talep) {
        if (!talep || !global.VeriYoneticisi) return;
        modalHazirla();
        aktifTalepId = talep.id;

        if (!talep.okundu) {
            global.VeriYoneticisi.iletisimMesajiGuncelle(talep.id, { okundu: true });
        }

        const guncel = global.VeriYoneticisi.iletisimMesajlariniGetir().find((m) => m.id === talep.id) || talep;
        modalIceriginiDoldur(guncel);

        const metinEl = document.getElementById("admin_talep_yanit_metin");
        if (metinEl) metinEl.value = "";

        if (global.bootstrap) {
            const modalEl = document.getElementById("admin_iletisim_modal");
            global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    }

    function bolumCiz(hedefId, secenekler = {}) {
        const kapsayici = document.getElementById(hedefId);
        if (!kapsayici || !global.VeriYoneticisi || !global.AdminOrtak) return;

        const ozetModu = Boolean(secenekler.ozetModu);
        const durum = { arama: "", durumFiltre: "tumu", konuFiltre: "tumu", sayfa: 1 };

        kapsayici.innerHTML = `
            <div class="AdminPanelKart p-3 p-md-4">
                <div class="d-flex flex-wrap gap-2 mb-3" data-rol="ozet-cipler"></div>

                <div class="d-flex flex-column flex-lg-row gap-2 justify-content-between align-items-stretch align-items-lg-center mb-3">
                    <div class="input-group input-group-sm" style="max-width: 340px;">
                        <span class="input-group-text AdminInput"><i class="bi bi-search"></i></span>
                        <input type="search" class="form-control AdminInput" data-rol="arama"
                            placeholder="Kod, ad soyad, e-posta veya mesaj ara..." aria-label="İletişim taleplerinde ara">
                    </div>

                    <div class="d-flex flex-wrap flex-sm-nowrap gap-2">
                        <select class="form-select form-select-sm AdminInput" style="width: auto; min-width: 170px; max-width: 100%;" data-rol="durum-filtre" aria-label="Durum filtresi">
                            <option value="tumu">Tüm Durumlar</option>
                            <option value="beklemede">Beklemede</option>
                            <option value="inceleniyor">İnceleniyor</option>
                            <option value="yanitlandi">Yanıtlandı</option>
                            <option value="kapatildi">Kapatıldı</option>
                            <option value="arsivlendi">Arşivlendi</option>
                            <option value="spam">Spam / Geçersiz</option>
                        </select>

                        <select class="form-select form-select-sm AdminInput" style="width: auto; min-width: 170px; max-width: 100%;" data-rol="konu-filtre" aria-label="Konu filtresi">
                            <option value="tumu">Tüm Konular</option>
                            <option value="haber_onerisi">Haber / İçerik Önerisi</option>
                            <option value="duzeltme">Hata veya Bilgi Düzeltme</option>
                            <option value="teknik_destek">Teknik Destek</option>
                            <option value="is_birligi">İş Birliği ve Reklam</option>
                            <option value="diger">Diğer</option>
                        </select>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table align-middle AdminTablo mb-0">
                        <thead>
                            <tr>
                                <th>Talep / Gönderen</th>
                                <th>Konu &amp; Özet</th>
                                <th style="min-width: 120px;">Durum</th>
                                <th class="text-end" style="min-width: 210px;">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody data-rol="tablo-govde"></tbody>
                    </table>
                </div>

                <div class="pt-3 mt-2 border-top d-flex flex-column gap-2" style="border-color: var(--kenarlik) !important;" data-rol="alt-bilgi"></div>
            </div>
        `;

        const ozetCipAlani = kapsayici.querySelector('[data-rol="ozet-cipler"]');
        const aramaInput = kapsayici.querySelector('[data-rol="arama"]');
        const durumSelect = kapsayici.querySelector('[data-rol="durum-filtre"]');
        const konuSelect = kapsayici.querySelector('[data-rol="konu-filtre"]');
        const tbody = kapsayici.querySelector('[data-rol="tablo-govde"]');
        const altBilgi = kapsayici.querySelector('[data-rol="alt-bilgi"]');

        function listeyiYenile() {
            const tumTalepler = global.VeriYoneticisi.iletisimMesajlariniGetir();
            const beklemedeSayi = tumTalepler.filter((m) => m.durum === "beklemede").length;
            const inceleniyorSayi = tumTalepler.filter((m) => m.durum === "inceleniyor").length;
            const yanitlandiSayi = tumTalepler.filter((m) => m.durum === "yanitlandi").length;
            const kapatildiSayi = tumTalepler.filter((m) => m.durum === "kapatildi").length;
            const arsivlendiSayi = tumTalepler.filter((m) => m.durum === "arsivlendi").length;
            const spamSayi = tumTalepler.filter((m) => m.durum === "spam").length;
            const takipsizSayi = tumTalepler.filter((m) => !m.takipEdilebilir).length;

            ozetCipAlani.replaceChildren();
            [
                `Toplam Talep: ${tumTalepler.length}`,
                `Beklemede: ${beklemedeSayi}`,
                `İnceleniyor: ${inceleniyorSayi}`,
                `Yanıtlandı: ${yanitlandiSayi}`,
                `Kapatıldı: ${kapatildiSayi}`,
                `Arşivlendi: ${arsivlendiSayi}`,
                `Spam / Geçersiz: ${spamSayi}`,
                `Takipsiz: ${takipsizSayi}`
            ].forEach((yazi) => {
                const cip = document.createElement("span");
                cip.className = "badge rounded-pill px-3 py-2 AdminOzetCip";
                cip.textContent = yazi;
                ozetCipAlani.appendChild(cip);
            });

            const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
            const filtrelenmis = tumTalepler.filter((m) => {
                if (durum.durumFiltre !== "tumu" && m.durum !== durum.durumFiltre) return false;
                if (durum.konuFiltre !== "tumu" && m.konu !== durum.konuFiltre) return false;
                if (!sorgu) return true;
                const birlesik = [
                    m.takipKodu,
                    m.adSoyad,
                    m.eposta,
                    KONU_ETIKETLERI[m.konu] || m.konu,
                    m.mesaj
                ].join(" ").toLocaleLowerCase("tr-TR");
                return birlesik.includes(sorgu);
            });

            const sayfaSonuc = global.AdminOrtak.sayfala(filtrelenmis, durum.sayfa, SAYFA_BOYUTU);
            durum.sayfa = sayfaSonuc.sayfa;
            const gosterilecek = sayfaSonuc.parca;

            tbody.replaceChildren();

            if (gosterilecek.length === 0) {
                const tr = document.createElement("tr");
                tr.innerHTML = `<td colspan="4" class="text-center py-4 opacity-75">Eşleşen iletişim talebi bulunamadı.</td>`;
                tbody.appendChild(tr);
            } else {
                gosterilecek.forEach((m) => {
                    const tr = document.createElement("tr");

                    // 1. Hücre: Talep Kodu + Gönderen
                    const tdKimlik = document.createElement("td");
                    const ustSatir = document.createElement("div");
                    ustSatir.className = "d-flex flex-wrap align-items-center gap-1 mb-1";

                    const kodRozet = document.createElement("span");
                    kodRozet.className = m.takipEdilebilir && m.takipKodu ? "badge text-bg-primary" : "badge text-bg-secondary";
                    kodRozet.textContent = m.takipEdilebilir && m.takipKodu ? m.takipKodu : "Takipsiz";
                    ustSatir.appendChild(kodRozet);

                    const oncelikBilgi = ONCELIK_ETIKETLERI[m.oncelik] || ONCELIK_ETIKETLERI.normal;
                    const oRozet = document.createElement("span");
                    oRozet.className = `badge ${oncelikBilgi.sinif}`;
                    oRozet.textContent = oncelikBilgi.metin;
                    ustSatir.appendChild(oRozet);

                    if (!m.okundu) {
                        const yeniRozet = document.createElement("span");
                        yeniRozet.className = "badge text-bg-danger";
                        yeniRozet.textContent = "Yeni";
                        ustSatir.appendChild(yeniRozet);
                    }

                    const adDiv = document.createElement("div");
                    adDiv.className = "fw-bold small";
                    adDiv.textContent = m.adSoyad;

                    const epostaDiv = document.createElement("div");
                    epostaDiv.className = "small opacity-75";
                    epostaDiv.textContent = `${m.eposta} • ${m.tarih}`;

                    tdKimlik.appendChild(ustSatir);
                    tdKimlik.appendChild(adDiv);
                    tdKimlik.appendChild(epostaDiv);

                    // 2. Hücre: Konu + Mesaj Özeti
                    const tdKonu = document.createElement("td");
                    const konuDiv = document.createElement("div");
                    konuDiv.className = "fw-semibold small mb-1";
                    konuDiv.textContent = KONU_ETIKETLERI[m.konu] || m.konu || "İletişim";

                    const mesajDiv = document.createElement("div");
                    mesajDiv.className = "small opacity-75";
                    mesajDiv.textContent = m.mesaj.length > 105 ? `${m.mesaj.slice(0, 105)}…` : m.mesaj;

                    tdKonu.appendChild(konuDiv);
                    tdKonu.appendChild(mesajDiv);

                    if (Array.isArray(m.yanitlar) && m.yanitlar.length > 0) {
                        const yanitSayisi = document.createElement("div");
                        yanitSayisi.className = "small mt-1 fw-semibold text-success";
                        yanitSayisi.innerHTML = `<i class="bi bi-reply-fill me-1"></i>${m.yanitlar.length} yanıt`;
                        tdKonu.appendChild(yanitSayisi);
                    }

                    // 3. Hücre: Durum
                    const tdDurum = document.createElement("td");
                    const durumBilgi = DURUM_ETIKETLERI[m.durum] || DURUM_ETIKETLERI.beklemede;
                    const durumRozet = document.createElement("span");
                    durumRozet.className = `badge ${durumBilgi.sinif}`;
                    durumRozet.textContent = durumBilgi.metin;
                    tdDurum.appendChild(durumRozet);

                    // 4. Hücre: İşlemler
                    const tdIslem = document.createElement("td");
                    tdIslem.className = "text-end";

                    const btnGrup = document.createElement("div");
                    btnGrup.className = "d-inline-flex flex-wrap justify-content-end gap-1";

                    const inceleBtn = document.createElement("button");
                    inceleBtn.type = "button";
                    inceleBtn.className = "btn btn-sm AdminBtnBirincil";
                    inceleBtn.innerHTML = KAPALI_DURUMLAR.has(m.durum)
                        ? '<i class="bi bi-eye me-1"></i>İncele'
                        : '<i class="bi bi-chat-left-text me-1"></i>İncele / Yanıtla';
                    inceleBtn.addEventListener("click", () => inceleModaliniAc(m));
                    btnGrup.appendChild(inceleBtn);

                    if (m.durum === "beklemede") {
                        const incelemeyeAlBtn = document.createElement("button");
                        incelemeyeAlBtn.type = "button";
                        incelemeyeAlBtn.className = "btn btn-sm AdminBtnIkincil";
                        incelemeyeAlBtn.title = "İnceleniyor olarak işaretle";
                        incelemeyeAlBtn.innerHTML = '<i class="bi bi-eye"></i>';
                        incelemeyeAlBtn.addEventListener("click", () => {
                            const sonuc = global.VeriYoneticisi.iletisimMesajiGuncelle(m.id, {
                                durum: "inceleniyor",
                                okundu: true
                            });
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("info", "Talep incelemeye alındı.");
                            }
                        });
                        btnGrup.appendChild(incelemeyeAlBtn);
                    }

                    if (m.durum !== "arsivlendi") {
                        const arsivleBtn = document.createElement("button");
                        arsivleBtn.type = "button";
                        arsivleBtn.className = "btn btn-sm AdminBtnIkincil";
                        arsivleBtn.title = "Talebi Arşivle (Silinmez, denetim kaydı korunur)";
                        arsivleBtn.setAttribute("aria-label", "Talebi Arşivle");
                        arsivleBtn.innerHTML = '<i class="bi bi-archive"></i>';
                        arsivleBtn.addEventListener("click", () => {
                            const sonuc = global.VeriYoneticisi.iletisimMesajiGuncelle(m.id, {
                                durum: "arsivlendi",
                                okundu: true
                            });
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("info", "Talep arşivlendi (kayıt silinmeden korundu).");
                            }
                        });
                        btnGrup.appendChild(arsivleBtn);
                    }

                    if (m.durum !== "spam") {
                        const spamBtn = document.createElement("button");
                        spamBtn.type = "button";
                        spamBtn.className = "btn btn-sm AdminBtnUyari";
                        spamBtn.title = "Spam / Geçersiz Olarak İşaretle";
                        spamBtn.setAttribute("aria-label", "Spam veya Geçersiz İşaretle");
                        spamBtn.innerHTML = '<i class="bi bi-shield-exclamation"></i>';
                        spamBtn.addEventListener("click", () => {
                            const etiket = m.takipKodu || m.adSoyad;
                            if (!global.confirm(`"${etiket}" talebini Spam / Geçersiz olarak işaretlemek istiyor musunuz? (Kayıt denetim için korunur.)`)) return;
                            const sonuc = global.VeriYoneticisi.iletisimMesajiGuncelle(m.id, {
                                durum: "spam",
                                okundu: true
                            });
                            if (sonuc && sonuc.basarili) {
                                global.AdminOrtak.toastGoster("warning", "Talep Spam / Geçersiz olarak işaretlendi.");
                            }
                        });
                        btnGrup.appendChild(spamBtn);
                    }

                    tdIslem.appendChild(btnGrup);

                    tr.appendChild(tdKimlik);
                    tr.appendChild(tdKonu);
                    tr.appendChild(tdDurum);
                    tr.appendChild(tdIslem);
                    tbody.appendChild(tr);
                });
            }

            altBilgi.replaceChildren();
            const sayfalamaEl = global.AdminOrtak.sayfalamaCubuguOlustur({
                toplamEleman: filtrelenmis.length,
                aktifSayfa: durum.sayfa,
                sayfaBoyutu: SAYFA_BOYUTU,
                birim: "talep",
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
                bosBilgi.textContent = "Gösterilecek talep yok.";
                altBilgi.appendChild(bosBilgi);
            }

            if (ozetModu) {
                const sag = document.createElement("div");
                sag.className = "d-flex justify-content-end";
                const sayfaLink = document.createElement("a");
                sayfaLink.href = "admin/iletisim.html";
                sayfaLink.className = "btn btn-sm rounded-pill px-3 fw-semibold AdminAyrıSayfaLink";
                sayfaLink.innerHTML = 'İletişim Talepleri Sayfasına Git <i class="bi bi-arrow-right ms-1"></i>';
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

        if (durumSelect) {
            durumSelect.addEventListener("change", () => {
                durum.durumFiltre = durumSelect.value;
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        if (konuSelect) {
            konuSelect.addEventListener("change", () => {
                durum.konuFiltre = konuSelect.value;
                durum.sayfa = 1;
                listeyiYenile();
            });
        }

        global.addEventListener("tbd:iletisimDegisti", listeyiYenile);
        global.addEventListener("storage", (olay) => {
            if (!olay || !olay.key || olay.key === "tbd_iletisim_mesajlari") {
                listeyiYenile();
            }
        });
        listeyiYenile();
    }

    global.AdminIletisim = { bolumCiz };

    document.addEventListener("DOMContentLoaded", async function () {
        if (document.body.dataset.adminSayfa !== "iletisim") return;
        if (!global.VeriYoneticisi || !global.AdminOrtak) return;

        await global.VeriYoneticisi.hazirla();
        global.AdminOrtak.baslat("iletisim");
        if (!global.AdminOrtak.yetkiKontrolEt()) return;

        bolumCiz("admin_iletisim_alani", { ozetModu: false });
    });
})(window);
