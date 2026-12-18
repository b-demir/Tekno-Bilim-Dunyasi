// jQuery Etkileşim ve Efekt Modülü: tüm genel sayfalarda seçiciler, olay yönetimi ve 4 jQuery efekti sağlar.

(function ($) {
    "use strict";

    // Sayfa DOM yapısı hazır olduğunda tüm genel ve sayfaya özel jQuery etkileşimlerini başlatır.
    $(function () {
        if (typeof $ !== "function") {
            return;
        }

        // 1. Yukarı Çık butonu (ortak-yerlesim.js tarafından eklenir): jQuery animate ile yumuşak yukarı kaydırma uygular.
        $("#yukari_cik_butonu").on("click", function () {
            $("html, body").stop(true).animate({ scrollTop: 0 }, 450);
        });

        // 2. Masaüstü arama çubuğu: arama kutusu açıldığında jQuery animate ile genişlik vurgusu uygular.
        $("#masaustu_arama_butonu").on("click", function () {
            const $aramaKutusu = $("#masaustu_arama_input");
            if ($aramaKutusu.hasClass("Acik")) {
                $aramaKutusu.stop(true).animate({ opacity: 0.7 }, 100).animate({ opacity: 1 }, 180);
            }
        });

        // 3. Kategoriler sayfası (pages/kategoriler.html): filtre gövdesini slideToggle ile açar veya daraltır.
        $("#kategori_filtre_toggle_btn").on("click", function () {
            const $btn = $(this);
            const $govde = $("#kategori_filtre_govde");
            $govde.stop(true, true).slideToggle(240, function () {
                const gorunurMu = $govde.is(":visible");
                $btn.attr("aria-expanded", String(gorunurMu));
                $btn.html(
                    gorunurMu
                        ? '<i class="bi bi-chevron-up me-1"></i>Filtreleri Gizle'
                        : '<i class="bi bi-chevron-down me-1"></i>Filtreleri Göster'
                );
            });
        });

        // Kategoriler sayfasında filtre butonuna veya sıralamaya basınca sonuç ızgarasını fadeIn ile yumuşak gösterir.
        $("#kategoriler_filtre_butonlari").on("click", ".KategoriFiltreBtn", function () {
            $("#kategori_haber_izgarasi").stop(true, true).hide().fadeIn(240);
        });

        $("#kategori_siralama_select").on("change", function () {
            $("#kategori_haber_izgarasi").stop(true, true).hide().fadeIn(240);
        });

        // 4. Arama sayfası (pages/arama.html): popüler arama çiplerini show/hide ve fadeIn ile yönetir.
        $("#arama_populer_toggle_btn").on("click", function () {
            const $liste = $("#arama_populer_liste");
            const $btn = $(this);
            if ($liste.is(":visible")) {
                $liste.hide(200);
                $btn.text("Göster");
            } else {
                $liste.show(200);
                $btn.text("Gizle");
            }
        });

        // Arama sayfasında görünüm değiştiğinde veya öneriye tıklandığında sonuç listesini fadeIn ile tazeler.
        $("#gorunum_liste_btn, #gorunum_grid_btn, .AramaOneriBtn").on("click", function () {
            $("#arama_sonuc_listesi").stop(true, true).hide().fadeIn(220);
        });

        // 5. Hakkımızda sayfası (pages/hakkimizda.html): yayın ilkeleri panelini slideToggle ve show/hide ile kontrol eder.
        $("#hakkimizda_ilkeler_btn").on("click", function () {
            const $panel = $("#hakkimizda_ilkeler_panel");
            const $btn = $(this);
            $panel.stop(true, true).slideToggle(260, function () {
                const acikMi = $panel.is(":visible");
                $btn.attr("aria-expanded", String(acikMi));
                $btn.html(
                    acikMi
                        ? '<i class="bi bi-eye-slash me-2"></i>Yayın İlkelerini Gizle'
                        : '<i class="bi bi-shield-check me-2"></i>Yayın İlkelerini Göster'
                );
            });
        });

        // 6. İletişim sayfası (pages/iletisim.html): iletişim bilgileri listesini başlığa tıklayarak slideToggle ile daraltıp açar.
        $("#iletisim_bilgi_toggle_btn").on("click", function () {
            const $liste = $("#iletisim_bilgi_listesi");
            const $ikon = $(this).find(".IletisimToggleIkon");
            $liste.stop(true, true).slideToggle(220, function () {
                const acikMi = $liste.is(":visible");
                $ikon.toggleClass("bi-chevron-up", acikMi).toggleClass("bi-chevron-down", !acikMi);
            });
        });
    });
})(window.jQuery);
