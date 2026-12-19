// Tema Uyumlu Zengin Metin Düzenleyici ve Temizleyici Modülü:
// Yazarların paragraf, alt başlık, alıntı, bilgi kutusu, liste maddeleri ve tablo hücrelerinde kelime/bölüm bazlı
// kalın, italik, altı/üstü çizili, satır içi kod, boyut, yazı tipi, vurgu, aktif yazım biçimi / biçim temizleme ve
// açık/koyu temaya otomatik uyarlanan renk stilleri uygulamasını ve bunların XSS-güvenli biçimde çizilmesini sağlar.

(function (global) {
    "use strict";

    const RENK_SECENEKLERI = [
        { anahtar: "varsayilan", ad: "Varsayılan (Tema)", onizleme: "currentColor" },
        { anahtar: "siyah", ad: "Siyah / Beyaz (Otomatik)", onizleme: "#0F172A" },
        { anahtar: "gri", ad: "Gri", onizleme: "#64748B" },
        { anahtar: "kirmizi", ad: "Kırmızı", onizleme: "#DC2626" },
        { anahtar: "turuncu", ad: "Turuncu", onizleme: "#EA580C" },
        { anahtar: "sari", ad: "Amber / Sarı", onizleme: "#CA8A04" },
        { anahtar: "yesil", ad: "Yeşil", onizleme: "#16A34A" },
        { anahtar: "turkuaz", ad: "Turkuaz", onizleme: "#0D9488" },
        { anahtar: "mavi", ad: "Mavi", onizleme: "#2563EB" },
        { anahtar: "mor", ad: "Mor", onizleme: "#7C3AED" },
        { anahtar: "pembe", ad: "Pembe", onizleme: "#DB2777" }
    ];

    const ZEMIN_SECENEKLERI = [
        { anahtar: "yok", ad: "Vurgu Yok" },
        { anahtar: "sari", ad: "Sarı Vurgu" },
        { anahtar: "yesil", ad: "Yeşil Vurgu" },
        { anahtar: "mavi", ad: "Mavi Vurgu" },
        { anahtar: "kirmizi", ad: "Kırmızı Vurgu" },
        { anahtar: "mor", ad: "Mor Vurgu" }
    ];

    const BOYUT_SECENEKLERI = [
        { anahtar: "normal", ad: "Normal Boyut" },
        { anahtar: "xs", ad: "Küçük (0.84em)" },
        { anahtar: "lg", ad: "Orta Büyük (1.15em)" },
        { anahtar: "xl", ad: "Büyük (1.35em)" },
        { anahtar: "2xl", ad: "Çok Büyük (1.6em)" }
    ];

    const FONT_SECENEKLERI = [
        { anahtar: "varsayilan", ad: "Varsayılan Font" },
        { anahtar: "sans", ad: "Sans-Serif (Modern)" },
        { anahtar: "serif", ad: "Serif (Klasik)" },
        { anahtar: "mono", ad: "Monospace (Kod/Daktilo)" }
    ];

    const IZINLI_SINIF_ONEKLERI = [
        "tbd-renk-",
        "tbd-zemin-",
        "tbd-boyut-",
        "tbd-font-"
    ];
    const IZINLI_TEK_SINIFLAR = new Set(["tbd-satir-kod", "tbd-ozel-renk"]);
    const IZINLI_ETIKETLER = new Set(["STRONG", "B", "EM", "I", "U", "S", "MARK", "CODE", "BR", "SPAN"]);
    const BICIM_ETIKETLERI = new Set(["STRONG", "B", "EM", "I", "U", "S", "MARK", "CODE", "SPAN"]);
    const BLOK_ETIKETLER = new Set(["P", "DIV", "LI", "H1", "H2", "H3", "H4"]);
    const HEX_DESENI = /^#[0-9a-fA-F]{6}$/;
    const HTML_VEYA_ENTITY_DESENI = /(<[a-zA-Z!/]|&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);)/;

    function rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h = 0;
        let s = 0;
        const l = (max + min) / 2;

        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r:
                    h = (g - b) / d + (g < b ? 6 : 0);
                    break;
                case g:
                    h = (b - r) / d + 2;
                    break;
                case b:
                    h = (r - g) / d + 4;
                    break;
            }
            h /= 6;
        }
        return { h, s, l };
    }

    function hslToHex(h, s, l) {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        let r;
        let g;
        let b;
        if (s === 0) {
            r = g = b = l;
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        const hexParca = (x) => Math.round(Math.min(255, Math.max(0, x * 255))).toString(16).padStart(2, "0");
        return `#${hexParca(r)}${hexParca(g)}${hexParca(b)}`.toUpperCase();
    }

    // Seçilen herhangi bir özel renk için açık ve koyu temada okunaklı renk çifti hesaplar (#000000 -> koyuda #F8FAFC)
    function ozelRenkCiftiHesapla(hex) {
        const temiz = String(hex || "").trim();
        if (!HEX_DESENI.test(temiz)) {
            return { acik: "#0F172A", koyu: "#F8FAFC" };
        }
        const r = parseInt(temiz.slice(1, 3), 16);
        const g = parseInt(temiz.slice(3, 5), 16);
        const b = parseInt(temiz.slice(5, 7), 16);
        const { h, s, l } = rgbToHsl(r, g, b);

        // Açık modda okunaklı koyu/doygun ton
        let acikL = l;
        if (l > 0.78) acikL = Math.max(0.18, 0.94 - l * 0.85);
        else if (l > 0.52) acikL = 0.44;
        const acik = hslToHex(h, s, acikL);

        // Koyu modda okunaklı açık/canlı ton (siyah seçildiyse beyaza döner)
        let koyuL = l;
        if (l < 0.16 && s < 0.18) {
            return { acik: temiz.toUpperCase(), koyu: "#F8FAFC" };
        }
        if (l < 0.58) {
            koyuL = Math.max(0.64, Math.min(0.95, 0.96 - l * 0.52));
        }
        const koyu = hslToHex(h, Math.min(1, s * 1.05), koyuL);

        return { acik, koyu };
    }

    function sinifGecerliMi(sinif) {
        if (!sinif) return false;
        if (IZINLI_TEK_SINIFLAR.has(sinif)) return true;
        return IZINLI_SINIF_ONEKLERI.some((onek) => sinif.startsWith(onek) && /^[a-z0-9-]+$/.test(sinif));
    }

    function dugumTemizleVeKopyala(kaynakDugum, hedefParent) {
        if (!kaynakDugum) return;

        if (kaynakDugum.nodeType === Node.TEXT_NODE) {
            if (kaynakDugum.nodeValue) {
                hedefParent.appendChild(document.createTextNode(kaynakDugum.nodeValue));
            }
            return;
        }

        if (kaynakDugum.nodeType !== Node.ELEMENT_NODE) return;

        const etiket = kaynakDugum.tagName.toUpperCase();

        if (etiket === "BR") {
            hedefParent.appendChild(document.createElement("br"));
            return;
        }

        if (BLOK_ETIKETLER.has(etiket)) {
            const icerdeCocukVar = kaynakDugum.childNodes && kaynakDugum.childNodes.length > 0;
            if (hedefParent.childNodes.length > 0) {
                const son = hedefParent.lastChild;
                if (!son || son.nodeName !== "BR") {
                    hedefParent.appendChild(document.createElement("br"));
                }
            }
            if (icerdeCocukVar) {
                Array.from(kaynakDugum.childNodes).forEach((c) => dugumTemizleVeKopyala(c, hedefParent));
            }
            return;
        }

        if (!IZINLI_ETIKETLER.has(etiket)) {
            Array.from(kaynakDugum.childNodes || []).forEach((c) => dugumTemizleVeKopyala(c, hedefParent));
            return;
        }

        let hedefEtiket = etiket.toLowerCase();
        if (hedefEtiket === "b") hedefEtiket = "strong";
        if (hedefEtiket === "i") hedefEtiket = "em";

        const yeniEl = document.createElement(hedefEtiket);

        if (hedefEtiket === "span") {
            const siniflar = Array.from(kaynakDugum.classList || []).filter(sinifGecerliMi);
            if (siniflar.length > 0) {
                yeniEl.className = siniflar.join(" ");
            }
            const lightVal = kaynakDugum.style ? String(kaynakDugum.style.getPropertyValue("--tbd-c-light") || "").trim() : "";
            const darkVal = kaynakDugum.style ? String(kaynakDugum.style.getPropertyValue("--tbd-c-dark") || "").trim() : "";
            if (HEX_DESENI.test(lightVal)) yeniEl.style.setProperty("--tbd-c-light", lightVal.toUpperCase());
            if (HEX_DESENI.test(darkVal)) yeniEl.style.setProperty("--tbd-c-dark", darkVal.toUpperCase());
        } else if (hedefEtiket === "code") {
            yeniEl.className = "tbd-satir-kod";
        }

        Array.from(kaynakDugum.childNodes || []).forEach((c) => dugumTemizleVeKopyala(c, yeniEl));

        // Özniteliği olmayan boş span gereksizse içeriğini doğrudan çıkar
        if (hedefEtiket === "span" && yeniEl.classList.length === 0 && !yeniEl.style.cssText) {
            while (yeniEl.firstChild) {
                hedefParent.appendChild(yeniEl.firstChild);
            }
            return;
        }

        if (yeniEl.childNodes.length > 0) {
            hedefParent.appendChild(yeniEl);
        }
    }

    function htmlOlarakTemizle(htmlStr) {
        const sablon = document.createElement("template");
        sablon.innerHTML = String(htmlStr || "");
        const kap = document.createElement("div");
        Array.from(sablon.content.childNodes).forEach((n) => dugumTemizleVeKopyala(n, kap));

        // Sondaki gereksiz tek <br> düğümlerini temizle
        while (kap.lastChild && kap.lastChild.nodeName === "BR") {
            kap.removeChild(kap.lastChild);
        }
        return kap.innerHTML;
    }

    function temizle(hamIcerik) {
        if (hamIcerik === null || hamIcerik === undefined) return "";
        const str = String(hamIcerik);
        if (!str.trim()) return "";

        // Yalnızca gerçek düz metinlerdeki satır sonlarını <br>'ye dönüştür (HTML/entity içerenleri çift kaçıştan koru)
        if (!HTML_VEYA_ENTITY_DESENI.test(str)) {
            const satirlar = str.split(/\r?\n/);
            const parcalar = [];
            satirlar.forEach((satir, idx) => {
                if (idx > 0) parcalar.push("<br>");
                const textEl = document.createElement("span");
                textEl.textContent = satir;
                parcalar.push(textEl.innerHTML);
            });
            return parcalar.join("");
        }

        return htmlOlarakTemizle(str);
    }

    function duzMetneCevir(htmlVeyaMetin) {
        const str = String(htmlVeyaMetin || "");
        if (!str) return "";
        if (!HTML_VEYA_ENTITY_DESENI.test(str)) return str.replace(/\u00A0/g, " ");

        const kap = document.createElement("div");
        kap.innerHTML = htmlOlarakTemizle(str);

        let cikti = "";
        const gez = (dugum) => {
            if (dugum.nodeType === Node.TEXT_NODE) {
                cikti += dugum.nodeValue;
                return;
            }
            if (dugum.nodeName === "BR") {
                cikti += "\n";
                return;
            }
            Array.from(dugum.childNodes || []).forEach(gez);
        };
        gez(kap);
        return cikti.replace(/\u00A0/g, " ");
    }

    function hedefeRenderEt(hedefEl, icerik, duzMetinFallback = "") {
        if (!hedefEl) return;
        hedefEl.replaceChildren();
        const kaynak = icerik || duzMetinFallback || "";
        if (!kaynak) return;

        if (!HTML_VEYA_ENTITY_DESENI.test(String(kaynak))) {
            hedefEl.style.whiteSpace = "pre-line";
            hedefEl.textContent = String(kaynak);
            return;
        }

        hedefEl.style.whiteSpace = "";
        const temizHtml = htmlOlarakTemizle(kaynak);
        const sablon = document.createElement("template");
        sablon.innerHTML = temizHtml;
        hedefEl.appendChild(sablon.content);
    }

    function dugumIcerikVarMi(dugum) {
        if (!dugum) return false;
        if (dugum.nodeType === Node.TEXT_NODE) {
            return dugum.nodeValue.length > 0;
        }
        if (dugum.nodeType === Node.ELEMENT_NODE) {
            if (dugum.tagName === "BR") return true;
            return Array.from(dugum.childNodes || []).some(dugumIcerikVarMi);
        }
        if (dugum.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
            return Array.from(dugum.childNodes || []).some(dugumIcerikVarMi);
        }
        return false;
    }

    function dugumdenDuzFragmentOlustur(kaynak) {
        const frag = document.createDocumentFragment();
        const gez = (dugum) => {
            if (!dugum) return;
            if (dugum.nodeType === Node.TEXT_NODE) {
                const metin = String(dugum.nodeValue || "").replace(/\u00A0/g, " ");
                if (metin) {
                    const son = frag.lastChild;
                    if (son && son.nodeType === Node.TEXT_NODE) {
                        son.nodeValue += metin;
                    } else {
                        frag.appendChild(document.createTextNode(metin));
                    }
                }
                return;
            }
            if (dugum.nodeType === Node.ELEMENT_NODE) {
                if (dugum.tagName === "BR") {
                    frag.appendChild(document.createElement("br"));
                    return;
                }
                if (BLOK_ETIKETLER.has(dugum.tagName) && frag.childNodes.length > 0) {
                    const son = frag.lastChild;
                    if (!son || son.nodeName !== "BR") {
                        frag.appendChild(document.createElement("br"));
                    }
                }
                Array.from(dugum.childNodes || []).forEach(gez);
                return;
            }
            if (dugum.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
                Array.from(dugum.childNodes || []).forEach(gez);
            }
        };
        gez(kaynak);
        return frag;
    }

    function atalariAraliktaBol(kok, range) {
        if (!kok || !range) return;
        while (range.startContainer && range.startContainer !== kok && kok.contains(range.startContainer)) {
            const dugum = range.startContainer;
            if (dugum.nodeType === Node.TEXT_NODE) {
                const ebeveyn = dugum.parentNode;
                if (!ebeveyn) break;
                const dugumIndeks = Array.prototype.indexOf.call(ebeveyn.childNodes, dugum);
                if (range.startOffset <= 0) {
                    range.setStart(ebeveyn, dugumIndeks);
                } else if (range.startOffset >= dugum.nodeValue.length) {
                    range.setStart(ebeveyn, dugumIndeks + 1);
                } else {
                    dugum.splitText(range.startOffset);
                    range.setStart(ebeveyn, dugumIndeks + 1);
                }
                range.collapse(true);
                continue;
            }

            if (dugum.nodeType === Node.ELEMENT_NODE) {
                const ebeveyn = dugum.parentNode;
                if (!ebeveyn) break;
                const offset = range.startOffset;
                const sagAralik = document.createRange();
                sagAralik.setStart(dugum, offset);
                sagAralik.setEnd(dugum, dugum.childNodes.length);
                const sagFrag = sagAralik.extractContents();

                const ebeveynIndeks = Array.prototype.indexOf.call(ebeveyn.childNodes, dugum);
                if (dugumIcerikVarMi(sagFrag)) {
                    const klon = dugum.cloneNode(false);
                    klon.appendChild(sagFrag);
                    ebeveyn.insertBefore(klon, dugum.nextSibling);
                }

                if (dugumIcerikVarMi(dugum)) {
                    range.setStart(ebeveyn, ebeveynIndeks + 1);
                } else {
                    ebeveyn.removeChild(dugum);
                    range.setStart(ebeveyn, ebeveynIndeks);
                }
                range.collapse(true);
                continue;
            }

            break;
        }
    }

    function bosBicimDugumleriniTemizle(kok) {
        if (!kok) return;
        const elemanlar = Array.from(kok.querySelectorAll("*")).reverse();
        elemanlar.forEach((el) => {
            if (BICIM_ETIKETLERI.has(el.tagName) && !dugumIcerikVarMi(el)) {
                el.remove();
            }
        });
    }

    function aralikIcindeMi(kap, range) {
        if (!kap || !range) return false;
        return kap.contains(range.commonAncestorContainer);
    }

    function varsayilanStilOlustur() {
        return {
            strong: false,
            em: false,
            u: false,
            s: false,
            code: false,
            boyut: "",
            font: "",
            renk: "",
            ozelRenk: null,
            zemin: ""
        };
    }

    function stilBosMu(stil) {
        if (!stil) return true;
        return !stil.strong &&
            !stil.em &&
            !stil.u &&
            !stil.s &&
            !stil.code &&
            !stil.boyut &&
            !stil.font &&
            !stil.renk &&
            !stil.ozelRenk &&
            !stil.zemin;
    }

    function etiketEslesirMi(tagAdi, hedefTag) {
        const t = String(tagAdi || "").toLowerCase();
        if (hedefTag === "strong") return t === "strong" || t === "b";
        if (hedefTag === "em") return t === "em" || t === "i";
        return t === hedefTag;
    }

    function imlectenStilOku(kok, dugum) {
        const stil = varsayilanStilOlustur();
        if (!kok || !dugum || !kok.contains(dugum)) return stil;

        let imlec = dugum.nodeType === Node.TEXT_NODE ? dugum.parentNode : dugum;
        while (imlec && imlec !== kok) {
            if (imlec.nodeType === Node.ELEMENT_NODE) {
                const tag = imlec.tagName.toLowerCase();
                if (tag === "strong" || tag === "b") stil.strong = true;
                else if (tag === "em" || tag === "i") stil.em = true;
                else if (tag === "u") stil.u = true;
                else if (tag === "s") stil.s = true;
                else if (tag === "code") stil.code = true;
                else if (tag === "span") {
                    Array.from(imlec.classList || []).forEach((sinif) => {
                        if (!stil.boyut && sinif.startsWith("tbd-boyut-")) {
                            const val = sinif.slice("tbd-boyut-".length);
                            if (val !== "normal") stil.boyut = val;
                        } else if (!stil.font && sinif.startsWith("tbd-font-")) {
                            const val = sinif.slice("tbd-font-".length);
                            if (val !== "varsayilan") stil.font = val;
                        } else if (!stil.renk && !stil.ozelRenk && sinif.startsWith("tbd-renk-")) {
                            const val = sinif.slice("tbd-renk-".length);
                            if (val !== "varsayilan") stil.renk = val;
                        } else if (!stil.renk && !stil.ozelRenk && sinif === "tbd-ozel-renk") {
                            const acik = imlec.style ? String(imlec.style.getPropertyValue("--tbd-c-light") || "").trim() : "";
                            const koyu = imlec.style ? String(imlec.style.getPropertyValue("--tbd-c-dark") || "").trim() : "";
                            if (HEX_DESENI.test(acik)) {
                                stil.ozelRenk = {
                                    acik: acik.toUpperCase(),
                                    koyu: HEX_DESENI.test(koyu) ? koyu.toUpperCase() : acik.toUpperCase()
                                };
                            }
                        } else if (!stil.zemin && sinif.startsWith("tbd-zemin-")) {
                            const val = sinif.slice("tbd-zemin-".length);
                            if (val !== "yok") stil.zemin = val;
                        }
                    });
                }
            }
            imlec = imlec.parentNode;
        }
        return stil;
    }

    function aktifStilIleSar(icerikDugum, stil) {
        if (!icerikDugum || stilBosMu(stil)) return icerikDugum;
        let mevcut = icerikDugum;

        const spanSiniflar = [];
        if (stil.boyut) spanSiniflar.push(`tbd-boyut-${stil.boyut}`);
        if (stil.font) spanSiniflar.push(`tbd-font-${stil.font}`);
        if (stil.ozelRenk) spanSiniflar.push("tbd-ozel-renk");
        else if (stil.renk) spanSiniflar.push(`tbd-renk-${stil.renk}`);
        if (stil.zemin) spanSiniflar.push(`tbd-zemin-${stil.zemin}`);

        if (spanSiniflar.length > 0) {
            const spanEl = document.createElement("span");
            spanEl.className = spanSiniflar.join(" ");
            if (stil.ozelRenk) {
                spanEl.style.setProperty("--tbd-c-light", stil.ozelRenk.acik);
                spanEl.style.setProperty("--tbd-c-dark", stil.ozelRenk.koyu);
            }
            spanEl.appendChild(mevcut);
            mevcut = spanEl;
        }

        if (stil.code) {
            const codeEl = document.createElement("code");
            codeEl.className = "tbd-satir-kod";
            codeEl.appendChild(mevcut);
            mevcut = codeEl;
        }
        if (stil.s) {
            const sEl = document.createElement("s");
            sEl.appendChild(mevcut);
            mevcut = sEl;
        }
        if (stil.u) {
            const uEl = document.createElement("u");
            uEl.appendChild(mevcut);
            mevcut = uEl;
        }
        if (stil.em) {
            const emEl = document.createElement("em");
            emEl.appendChild(mevcut);
            mevcut = emEl;
        }
        if (stil.strong) {
            const strongEl = document.createElement("strong");
            strongEl.appendChild(mevcut);
            mevcut = strongEl;
        }

        return mevcut;
    }

    function ayniEtiketIcindeMi(kok, dugum, hedefEtiket) {
        let imlec = dugum;
        while (imlec && imlec !== kok) {
            if (imlec.nodeType === Node.ELEMENT_NODE && etiketEslesirMi(imlec.tagName, hedefEtiket)) {
                return imlec;
            }
            imlec = imlec.parentNode;
        }
        return null;
    }

    function ayniEtiketiSoy(kok, hedefEtiket) {
        if (!kok) return;
        const secici = hedefEtiket === "strong"
            ? "strong, b"
            : (hedefEtiket === "em" ? "em, i" : hedefEtiket);
        const adaylar = Array.from(kok.querySelectorAll(secici)).reverse();
        adaylar.forEach((el) => {
            while (el.firstChild) {
                el.parentNode.insertBefore(el.firstChild, el);
            }
            el.remove();
        });
    }

    function secimEtiketiTasiyorMu(kok, range, hedefTag) {
        if (!kok || !range) return false;
        if (ayniEtiketIcindeMi(kok, range.startContainer, hedefTag) && ayniEtiketIcindeMi(kok, range.endContainer, hedefTag)) {
            return true;
        }
        const klon = range.cloneContents();
        const tekElemanlar = Array.from(klon.childNodes).filter((n) => {
            if (n.nodeType === Node.TEXT_NODE) return n.nodeValue.trim().length > 0;
            return n.nodeType === Node.ELEMENT_NODE;
        });
        return tekElemanlar.length > 0 && tekElemanlar.every((n) =>
            n.nodeType === Node.ELEMENT_NODE && etiketEslesirMi(n.tagName, hedefTag)
        );
    }

    function paylasimliToolbarOlustur() {
        const toolbar = document.createElement("div");
        toolbar.className = "YazarZenginToolbar d-flex flex-wrap align-items-center gap-1 p-2";

        const bagliAlanlar = new Map();
        let aktifAlan = null;
        let kayitliAralik = null;
        let aktifStil = varsayilanStilOlustur();
        let aktifStilKilitliMi = false;

        function alanDegisimiBildir(el) {
            const onDegis = bagliAlanlar.get(el);
            if (typeof onDegis !== "function") return;
            const html = htmlOlarakTemizle(el.innerHTML);
            const metin = duzMetneCevir(html).trim();
            onDegis({ html, metin });
        }

        function secimiKaydet(hedefEl) {
            const alan = hedefEl || aktifAlan;
            if (!alan) return;
            const sel = global.getSelection();
            if (!sel || sel.rangeCount === 0) return;
            const range = sel.getRangeAt(0);
            if (aralikIcindeMi(alan, range)) {
                aktifAlan = alan;
                kayitliAralik = range.cloneRange();
            }
        }

        function secimiGeriYukle() {
            if (!aktifAlan || !bagliAlanlar.has(aktifAlan)) {
                aktifAlan = bagliAlanlar.keys().next().value || null;
            }
            if (!aktifAlan) return null;
            aktifAlan.focus();
            const sel = global.getSelection();
            if (kayitliAralik && aralikIcindeMi(aktifAlan, kayitliAralik)) {
                if (sel) {
                    sel.removeAllRanges();
                    sel.addRange(kayitliAralik);
                }
                return kayitliAralik;
            }
            const yeniRange = document.createRange();
            yeniRange.selectNodeContents(aktifAlan);
            yeniRange.collapse(false);
            if (sel) {
                sel.removeAllRanges();
                sel.addRange(yeniRange);
            }
            kayitliAralik = yeniRange.cloneRange();
            return yeniRange;
        }

        function aralikSeciminiAyarla(range, ilkDugum, sonDugum) {
            const sel = global.getSelection();
            if (!sel || !aktifAlan) return;
            const yeniRange = document.createRange();
            if (ilkDugum && sonDugum && aktifAlan.contains(ilkDugum) && aktifAlan.contains(sonDugum)) {
                yeniRange.setStartBefore(ilkDugum);
                yeniRange.setEndAfter(sonDugum);
            } else {
                yeniRange.setStart(range.startContainer, range.startOffset);
                yeniRange.collapse(true);
            }
            sel.removeAllRanges();
            sel.addRange(yeniRange);
            kayitliAralik = yeniRange.cloneRange();
        }

        function butonOlustur(ikonHtml, baslik, tiklaFn) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-sm YazarZenginBtn";
            btn.title = baslik;
            btn.setAttribute("aria-label", baslik);
            btn.setAttribute("aria-pressed", "false");
            btn.innerHTML = ikonHtml;
            btn.addEventListener("mousedown", (e) => {
                e.preventDefault();
                secimiKaydet();
            });
            btn.addEventListener("click", tiklaFn);
            return btn;
        }

        const boldBtn = butonOlustur('<i class="bi bi-type-bold"></i>', "Kalın (Aç / Kapat)", () => etiketToggleUygula("strong"));
        const italicBtn = butonOlustur('<i class="bi bi-type-italic"></i>', "İtalik (Aç / Kapat)", () => etiketToggleUygula("em"));
        const underlineBtn = butonOlustur('<i class="bi bi-type-underline"></i>', "Altı Çizili (Aç / Kapat)", () => etiketToggleUygula("u"));
        const strikeBtn = butonOlustur('<i class="bi bi-type-strikethrough"></i>', "Üstü Çizili (Aç / Kapat)", () => etiketToggleUygula("s"));
        const codeBtn = butonOlustur('<i class="bi bi-code"></i>', "Satır İçi Kod (Aç / Kapat)", () => etiketToggleUygula("code", "tbd-satir-kod"));

        toolbar.appendChild(boldBtn);
        toolbar.appendChild(italicBtn);
        toolbar.appendChild(underlineBtn);
        toolbar.appendChild(strikeBtn);
        toolbar.appendChild(codeBtn);

        // Boyut seçici
        const boyutSelect = document.createElement("select");
        boyutSelect.className = "form-select form-select-sm YazarZenginSelect";
        boyutSelect.title = "Yazı Boyutu";
        boyutSelect.setAttribute("aria-label", "Yazı Boyutu");
        const boyutBas = document.createElement("option");
        boyutBas.value = "";
        boyutBas.textContent = "Boyut";
        boyutSelect.appendChild(boyutBas);
        BOYUT_SECENEKLERI.forEach((b) => {
            const opt = document.createElement("option");
            opt.value = b.anahtar;
            opt.textContent = b.ad;
            boyutSelect.appendChild(opt);
        });
        boyutSelect.addEventListener("mousedown", () => secimiKaydet());
        boyutSelect.addEventListener("change", () => {
            if (!boyutSelect.value) return;
            spanStilUygula("boyut", boyutSelect.value);
        });
        toolbar.appendChild(boyutSelect);

        // Yazı tipi seçici
        const fontSelect = document.createElement("select");
        fontSelect.className = "form-select form-select-sm YazarZenginSelect";
        fontSelect.title = "Yazı Tipi";
        fontSelect.setAttribute("aria-label", "Yazı Tipi");
        const fontBas = document.createElement("option");
        fontBas.value = "";
        fontBas.textContent = "Font";
        fontSelect.appendChild(fontBas);
        FONT_SECENEKLERI.forEach((f) => {
            const opt = document.createElement("option");
            opt.value = f.anahtar;
            opt.textContent = f.ad;
            fontSelect.appendChild(opt);
        });
        fontSelect.addEventListener("mousedown", () => secimiKaydet());
        fontSelect.addEventListener("change", () => {
            if (!fontSelect.value) return;
            spanStilUygula("font", fontSelect.value);
        });
        toolbar.appendChild(fontSelect);

        // Tema uyumlu metin rengi seçici
        const renkSelect = document.createElement("select");
        renkSelect.className = "form-select form-select-sm YazarZenginSelect";
        renkSelect.title = "Metin Rengi (Açık/Koyu tema uyumlu)";
        renkSelect.setAttribute("aria-label", "Metin Rengi");
        const renkBas = document.createElement("option");
        renkBas.value = "";
        renkBas.textContent = "Renk";
        renkSelect.appendChild(renkBas);
        RENK_SECENEKLERI.forEach((r) => {
            const opt = document.createElement("option");
            opt.value = r.anahtar;
            opt.textContent = r.ad;
            renkSelect.appendChild(opt);
        });
        renkSelect.addEventListener("mousedown", () => secimiKaydet());
        renkSelect.addEventListener("change", () => {
            if (!renkSelect.value) return;
            spanStilUygula("renk", renkSelect.value);
        });
        toolbar.appendChild(renkSelect);

        // Özel renk seçici (Açık/Koyu temada otomatik kontrast uyarlamalı)
        const ozelRenkLbl = document.createElement("label");
        ozelRenkLbl.className = "btn btn-sm YazarZenginBtn d-inline-flex align-items-center gap-1 mb-0";
        ozelRenkLbl.title = "Özel Renk Seç (Koyu/Açık moda otomatik uyarlanır)";
        ozelRenkLbl.innerHTML = '<i class="bi bi-palette"></i>';
        const ozelRenkInp = document.createElement("input");
        ozelRenkInp.type = "color";
        ozelRenkInp.value = "#2563EB";
        ozelRenkInp.className = "YazarZenginRenkInput";
        ozelRenkInp.setAttribute("aria-label", "Özel renk seç");
        ozelRenkLbl.addEventListener("mousedown", () => secimiKaydet());
        ozelRenkInp.addEventListener("change", () => {
            const cift = ozelRenkCiftiHesapla(ozelRenkInp.value);
            spanStilUygula("ozelRenk", ozelRenkInp.value, cift);
        });
        ozelRenkLbl.appendChild(ozelRenkInp);
        toolbar.appendChild(ozelRenkLbl);

        // Vurgu arka plan rengi
        const zeminSelect = document.createElement("select");
        zeminSelect.className = "form-select form-select-sm YazarZenginSelect";
        zeminSelect.title = "Vurgu Arka Planı";
        zeminSelect.setAttribute("aria-label", "Vurgu Arka Planı");
        const zeminBas = document.createElement("option");
        zeminBas.value = "";
        zeminBas.textContent = "Vurgu";
        zeminSelect.appendChild(zeminBas);
        ZEMIN_SECENEKLERI.forEach((z) => {
            const opt = document.createElement("option");
            opt.value = z.anahtar;
            opt.textContent = z.ad;
            zeminSelect.appendChild(opt);
        });
        zeminSelect.addEventListener("mousedown", () => secimiKaydet());
        zeminSelect.addEventListener("change", () => {
            if (!zeminSelect.value) return;
            spanStilUygula("zemin", zeminSelect.value);
        });
        toolbar.appendChild(zeminSelect);

        // Seçili metin stilini sil / yazım stilini sıfırla
        const silBtn = butonOlustur(
            '<i class="bi bi-eraser"></i>',
            "Stili Temizle (Seçim varsa seçili metni, yoksa sonraki yazımı sıfırlar)",
            bicimiTemizle
        );
        toolbar.appendChild(silBtn);

        function toolbarDurumunuGuncelle() {
            const esles = [
                [boldBtn, Boolean(aktifStil.strong)],
                [italicBtn, Boolean(aktifStil.em)],
                [underlineBtn, Boolean(aktifStil.u)],
                [strikeBtn, Boolean(aktifStil.s)],
                [codeBtn, Boolean(aktifStil.code)]
            ];
            esles.forEach(([btn, aktif]) => {
                btn.classList.toggle("Aktif", aktif);
                btn.setAttribute("aria-pressed", aktif ? "true" : "false");
            });

            ozelRenkLbl.classList.toggle("Aktif", Boolean(aktifStil.ozelRenk));
            if (aktifStil.ozelRenk && HEX_DESENI.test(aktifStil.ozelRenk.acik)) {
                ozelRenkInp.value = aktifStil.ozelRenk.acik;
            }

            boyutSelect.value = aktifStil.boyut || "";
            boyutSelect.classList.toggle("Aktif", Boolean(aktifStil.boyut));
            fontSelect.value = aktifStil.font || "";
            fontSelect.classList.toggle("Aktif", Boolean(aktifStil.font));
            renkSelect.value = aktifStil.renk || "";
            renkSelect.classList.toggle("Aktif", Boolean(aktifStil.renk));
            zeminSelect.value = aktifStil.zemin || "";
            zeminSelect.classList.toggle("Aktif", Boolean(aktifStil.zemin));
        }

        function secimdenStilSenkronizeEt(editEl) {
            const sel = global.getSelection();
            if (!sel || sel.rangeCount === 0) return;
            const range = sel.getRangeAt(0);
            if (!aralikIcindeMi(editEl, range)) return;
            aktifAlan = editEl;
            kayitliAralik = range.cloneRange();
            aktifStil = imlectenStilOku(editEl, range.startContainer);
            aktifStilKilitliMi = false;
            toolbarDurumunuGuncelle();
        }

        function etiketToggleUygula(etiketAdi, sinifAdi = "") {
            const range = secimiGeriYukle();
            if (!range || !aktifAlan) return;

            const hedefTag = String(etiketAdi || "").toLowerCase();
            const anahtar = hedefTag === "b" ? "strong" : (hedefTag === "i" ? "em" : hedefTag);

            if (range.collapsed) {
                aktifStil[anahtar] = !aktifStil[anahtar];
                aktifStilKilitliMi = true;
                toolbarDurumunuGuncelle();
                return;
            }

            if (secimEtiketiTasiyorMu(aktifAlan, range, hedefTag)) {
                const ustStil = imlectenStilOku(aktifAlan, range.startContainer);
                const seciliFrag = range.extractContents();
                ayniEtiketiSoy(seciliFrag, hedefTag);

                const ataVarMi = !stilBosMu(ustStil);
                let eklenecek = seciliFrag;
                if (ataVarMi) {
                    ustStil[anahtar] = false;
                    atalariAraliktaBol(aktifAlan, range);
                    eklenecek = aktifStilIleSar(seciliFrag, ustStil);
                }

                const ilkDugum = eklenecek.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? eklenecek.firstChild : eklenecek;
                const sonDugum = eklenecek.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? eklenecek.lastChild : eklenecek;
                if (ilkDugum && sonDugum) {
                    range.insertNode(eklenecek);
                }
                bosBicimDugumleriniTemizle(aktifAlan);
                aralikSeciminiAyarla(range, ilkDugum, sonDugum);
                aktifStil = imlectenStilOku(aktifAlan, ilkDugum || range.startContainer);
                aktifStilKilitliMi = false;
                toolbarDurumunuGuncelle();
                alanDegisimiBildir(aktifAlan);
                return;
            }

            if (hedefTag === "code" && ayniEtiketIcindeMi(aktifAlan, range.commonAncestorContainer, "code")) {
                const seciliKodFrag = range.extractContents();
                atalariAraliktaBol(aktifAlan, range);
                const yeniKod = document.createElement("code");
                if (sinifAdi) yeniKod.className = sinifAdi;
                yeniKod.appendChild(seciliKodFrag);
                ayniEtiketiSoy(yeniKod, "code");
                range.insertNode(yeniKod);
                bosBicimDugumleriniTemizle(aktifAlan);
                aralikSeciminiAyarla(range, yeniKod, yeniKod);
                aktifStil = imlectenStilOku(aktifAlan, yeniKod);
                aktifStilKilitliMi = false;
                toolbarDurumunuGuncelle();
                alanDegisimiBildir(aktifAlan);
                return;
            }

            const sarmalayici = document.createElement(etiketAdi);
            if (sinifAdi) sarmalayici.className = sinifAdi;
            const fragment = range.extractContents();
            sarmalayici.appendChild(fragment);
            ayniEtiketiSoy(sarmalayici, hedefTag);
            range.insertNode(sarmalayici);
            bosBicimDugumleriniTemizle(aktifAlan);
            aralikSeciminiAyarla(range, sarmalayici, sarmalayici);
            aktifStil = imlectenStilOku(aktifAlan, sarmalayici);
            aktifStilKilitliMi = false;
            toolbarDurumunuGuncelle();
            alanDegisimiBildir(aktifAlan);
        }

        function spanKategoriTemizle(kok, kategori) {
            if (!kok) return;
            const onek = kategori === "boyut"
                ? "tbd-boyut-"
                : (kategori === "font"
                    ? "tbd-font-"
                    : (kategori === "zemin" ? "tbd-zemin-" : "tbd-renk-"));

            Array.from(kok.querySelectorAll("span")).reverse().forEach((icSpan) => {
                Array.from(icSpan.classList).forEach((c) => {
                    if (c.startsWith(onek) || ((kategori === "renk" || kategori === "ozelRenk") && (c.startsWith("tbd-renk-") || c === "tbd-ozel-renk"))) {
                        icSpan.classList.remove(c);
                    }
                });
                if (kategori === "renk" || kategori === "ozelRenk") {
                    icSpan.style.removeProperty("--tbd-c-light");
                    icSpan.style.removeProperty("--tbd-c-dark");
                }
                if (icSpan.classList.length === 0 && !icSpan.style.cssText) {
                    while (icSpan.firstChild) {
                        icSpan.parentNode.insertBefore(icSpan.firstChild, icSpan);
                    }
                    icSpan.remove();
                }
            });
        }

        function spanStilUygula(kategori, deger, stilCifti = null) {
            const range = secimiGeriYukle();
            if (!range || !aktifAlan) return;

            const sifirlaMi = (kategori === "boyut" && deger === "normal") ||
                (kategori === "font" && deger === "varsayilan") ||
                (kategori === "renk" && deger === "varsayilan") ||
                (kategori === "zemin" && deger === "yok");

            if (range.collapsed) {
                if (kategori === "ozelRenk") {
                    aktifStil.renk = "";
                    aktifStil.ozelRenk = stilCifti || null;
                } else if (kategori === "renk") {
                    aktifStil.ozelRenk = null;
                    aktifStil.renk = sifirlaMi ? "" : deger;
                } else {
                    aktifStil[kategori] = sifirlaMi ? "" : deger;
                }
                aktifStilKilitliMi = true;
                toolbarDurumunuGuncelle();
                return;
            }

            if (sifirlaMi) {
                const ustStil = imlectenStilOku(aktifAlan, range.startContainer);
                const seciliFrag = range.extractContents();
                spanKategoriTemizle(seciliFrag, kategori);

                const ataVarMi = !stilBosMu(ustStil);
                let eklenecek = seciliFrag;
                if (ataVarMi) {
                    if (kategori === "renk") {
                        ustStil.renk = "";
                        ustStil.ozelRenk = null;
                    } else {
                        ustStil[kategori] = "";
                    }
                    atalariAraliktaBol(aktifAlan, range);
                    eklenecek = aktifStilIleSar(seciliFrag, ustStil);
                }

                const ilkDugum = eklenecek.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? eklenecek.firstChild : eklenecek;
                const sonDugum = eklenecek.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? eklenecek.lastChild : eklenecek;
                if (ilkDugum && sonDugum) {
                    range.insertNode(eklenecek);
                }
                bosBicimDugumleriniTemizle(aktifAlan);
                aralikSeciminiAyarla(range, ilkDugum, sonDugum);
                aktifStil = imlectenStilOku(aktifAlan, ilkDugum || range.startContainer);
                aktifStilKilitliMi = false;
                toolbarDurumunuGuncelle();
                alanDegisimiBildir(aktifAlan);
                return;
            }

            const sinifAdi = kategori === "ozelRenk"
                ? "tbd-ozel-renk"
                : `tbd-${kategori}-${deger}`;

            const sarmalayici = document.createElement("span");
            sarmalayici.className = sinifAdi;
            if (kategori === "ozelRenk" && stilCifti) {
                sarmalayici.style.setProperty("--tbd-c-light", stilCifti.acik);
                sarmalayici.style.setProperty("--tbd-c-dark", stilCifti.koyu);
            }

            const fragment = range.extractContents();
            spanKategoriTemizle(fragment, kategori);
            sarmalayici.appendChild(fragment);

            range.insertNode(sarmalayici);
            bosBicimDugumleriniTemizle(aktifAlan);
            aralikSeciminiAyarla(range, sarmalayici, sarmalayici);
            aktifStil = imlectenStilOku(aktifAlan, sarmalayici);
            aktifStilKilitliMi = false;
            toolbarDurumunuGuncelle();
            alanDegisimiBildir(aktifAlan);
        }

        function bicimiTemizle() {
            const range = secimiGeriYukle();
            if (!range || !aktifAlan) return;

            if (!range.collapsed) {
                const seciliFrag = range.extractContents();
                const duzFrag = dugumdenDuzFragmentOlustur(seciliFrag);
                atalariAraliktaBol(aktifAlan, range);

                const ilkDugum = duzFrag.firstChild;
                const sonDugum = duzFrag.lastChild;
                if (ilkDugum && sonDugum) {
                    range.insertNode(duzFrag);
                }
                bosBicimDugumleriniTemizle(aktifAlan);
                aralikSeciminiAyarla(range, ilkDugum, sonDugum);
                aktifStil = varsayilanStilOlustur();
                aktifStilKilitliMi = false;
                toolbarDurumunuGuncelle();
                alanDegisimiBildir(aktifAlan);
                return;
            }

            // Seçim yoksa önceki metne dokunmadan sonraki yazım stilini sıfırla
            aktifStil = varsayilanStilOlustur();
            aktifStilKilitliMi = true;
            toolbarDurumunuGuncelle();
        }

        function hucreBagla(editEl, secenekler = {}) {
            if (!editEl) return editEl;
            const baslangicDeger = secenekler.deger || "";
            const placeholder = secenekler.placeholder || "";
            const onDegis = typeof secenekler.onDegis === "function" ? secenekler.onDegis : () => { };

            editEl.contentEditable = "true";
            editEl.setAttribute("role", "textbox");
            editEl.setAttribute("aria-multiline", "true");
            if (placeholder) editEl.setAttribute("data-placeholder", placeholder);

            if (baslangicDeger) {
                hedefeRenderEt(editEl, baslangicDeger);
                editEl.style.whiteSpace = "";
            }

            bagliAlanlar.set(editEl, onDegis);
            if (!aktifAlan) aktifAlan = editEl;

            editEl.addEventListener("focus", () => {
                aktifAlan = editEl;
                secimdenStilSenkronizeEt(editEl);
            });
            editEl.addEventListener("mousedown", () => {
                aktifAlan = editEl;
            });
            editEl.addEventListener("mouseup", () => secimdenStilSenkronizeEt(editEl));
            editEl.addEventListener("keyup", (e) => {
                const gezintiTusu = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Backspace", "Delete"].includes(e.key);
                if (gezintiTusu) {
                    secimdenStilSenkronizeEt(editEl);
                } else {
                    secimiKaydet(editEl);
                }
            });

            editEl.addEventListener("beforeinput", (e) => {
                if (e.isComposing || !aktifStilKilitliMi) return;
                if (e.inputType !== "insertText" || typeof e.data !== "string" || e.data.length === 0) return;

                const sel = global.getSelection();
                if (!sel || sel.rangeCount === 0) return;
                const range = sel.getRangeAt(0);
                if (!aralikIcindeMi(editEl, range)) return;

                e.preventDefault();
                if (!range.collapsed) {
                    range.deleteContents();
                }

                atalariAraliktaBol(editEl, range);
                const textNode = document.createTextNode(e.data);
                const eklenecek = aktifStilIleSar(textNode, aktifStil);
                range.insertNode(eklenecek);

                const yeniRange = document.createRange();
                yeniRange.setStart(textNode, textNode.nodeValue.length);
                yeniRange.collapse(true);
                sel.removeAllRanges();
                sel.addRange(yeniRange);
                kayitliAralik = yeniRange.cloneRange();
                aktifStilKilitliMi = false;
                bosBicimDugumleriniTemizle(editEl);
                toolbarDurumunuGuncelle();
                alanDegisimiBildir(editEl);
            });

            editEl.addEventListener("keydown", (e) => {
                if (e.ctrlKey || e.metaKey) {
                    const tus = String(e.key || "").toLowerCase();
                    if (tus === "b") {
                        e.preventDefault();
                        secimiKaydet(editEl);
                        etiketToggleUygula("strong");
                        return;
                    }
                    if (tus === "i") {
                        e.preventDefault();
                        secimiKaydet(editEl);
                        etiketToggleUygula("em");
                        return;
                    }
                    if (tus === "u") {
                        e.preventDefault();
                        secimiKaydet(editEl);
                        etiketToggleUygula("u");
                        return;
                    }
                }

                if (e.key === "Enter") {
                    e.preventDefault();
                    const sel = global.getSelection();
                    if (!sel || sel.rangeCount === 0) return;
                    const range = sel.getRangeAt(0);
                    if (!aralikIcindeMi(editEl, range)) return;
                    range.deleteContents();
                    const br = document.createElement("br");
                    range.insertNode(br);
                    const yeniRange = document.createRange();
                    yeniRange.setStartAfter(br);
                    yeniRange.collapse(true);
                    sel.removeAllRanges();
                    sel.addRange(yeniRange);
                    kayitliAralik = yeniRange.cloneRange();
                    alanDegisimiBildir(editEl);
                }
            });

            editEl.addEventListener("paste", (e) => {
                e.preventDefault();
                const pano = e.clipboardData || global.clipboardData;
                const hamMetin = pano ? pano.getData("text/plain") : "";
                const sel = global.getSelection();
                if (!sel || sel.rangeCount === 0) return;
                const range = sel.getRangeAt(0);
                if (!aralikIcindeMi(editEl, range)) return;
                range.deleteContents();

                const ozelStilKullan = aktifStilKilitliMi;
                if (ozelStilKullan) {
                    atalariAraliktaBol(editEl, range);
                }

                const parcalar = String(hamMetin || "").split(/\r?\n/);
                const frag = document.createDocumentFragment();
                let sonMetin = null;
                let sonDugum = null;
                parcalar.forEach((satir, i) => {
                    if (i > 0) {
                        const br = document.createElement("br");
                        frag.appendChild(br);
                        sonDugum = br;
                        sonMetin = null;
                    }
                    if (satir) {
                        const tn = document.createTextNode(satir);
                        const sarili = ozelStilKullan ? aktifStilIleSar(tn, aktifStil) : tn;
                        frag.appendChild(sarili);
                        sonMetin = tn;
                        sonDugum = sarili;
                    }
                });
                range.insertNode(frag);
                if (sonMetin) {
                    const yeniRange = document.createRange();
                    yeniRange.setStart(sonMetin, sonMetin.nodeValue.length);
                    yeniRange.collapse(true);
                    sel.removeAllRanges();
                    sel.addRange(yeniRange);
                    kayitliAralik = yeniRange.cloneRange();
                } else if (sonDugum) {
                    const yeniRange = document.createRange();
                    yeniRange.setStartAfter(sonDugum);
                    yeniRange.collapse(true);
                    sel.removeAllRanges();
                    sel.addRange(yeniRange);
                    kayitliAralik = yeniRange.cloneRange();
                }
                aktifStilKilitliMi = false;
                bosBicimDugumleriniTemizle(editEl);
                toolbarDurumunuGuncelle();
                alanDegisimiBildir(editEl);
            });

            editEl.addEventListener("input", () => alanDegisimiBildir(editEl));
            return editEl;
        }

        return {
            toolbar,
            hucreBagla
        };
    }

    function editorOlustur(secenekler = {}) {
        const sarma = document.createElement("div");
        sarma.className = "YazarZenginKapsayici";

        const kontrol = paylasimliToolbarOlustur();
        const editAlani = document.createElement("div");
        editAlani.className = "YazarZenginEditor form-control form-control-sm YazarInput";
        editAlani.style.minHeight = `${Number(secenekler.minYukseklik) || 96}px`;

        kontrol.hucreBagla(editAlani, {
            deger: secenekler.deger || "",
            placeholder: secenekler.placeholder || "Metni yazın...",
            onDegis: secenekler.onDegis
        });

        sarma.appendChild(kontrol.toolbar);
        sarma.appendChild(editAlani);
        return sarma;
    }

    global.ZenginMetin = {
        RENK_SECENEKLERI,
        ZEMIN_SECENEKLERI,
        BOYUT_SECENEKLERI,
        FONT_SECENEKLERI,
        ozelRenkCiftiHesapla,
        temizle,
        duzMetneCevir,
        hedefeRenderEt,
        paylasimliToolbarOlustur,
        editorOlustur
    };
})(window);
