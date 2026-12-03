# -*- coding: utf-8 -*-
"""Génère toutes les versions du site REKA3D (pays × langues).

    python3 site-src/build.py

Sources : template.html (page française avec des {{repères}}), translations.py, countries.py.
Sorties : index.html (international FR), en/, ar/, ma/{fr,en,ar}/, dz/…, tn/…
Ne modifiez pas les pages générées à la main : modifiez les sources puis relancez ce script.
"""
import json
import os
import posixpath
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from translations import T, JS  # noqa: E402
from countries import COUNTRIES, LANGS, PRICE_KEYS, texts  # noqa: E402

LANG_LABEL = {"fr": "FR", "en": "EN", "ar": "عربي"}
FROM = {"fr": "dès", "en": "from", "ar": "من"}
TAX = {"fr": "HT", "en": "excl. tax", "ar": "دون ضرائب"}
PACK_WAS = {"fr": "au lieu de {p} à l'unité", "en": "instead of {p} separately", "ar": "بدلًا من {p} بشكل منفصل"}
VERSION = {"fr": "VERSION :", "en": "VERSION:", "ar": "النسخة:"}
LOCALE = {"fr": "fr-FR", "en": "en-US", "ar": "fr-FR"}
FRENCH_MARKERS = re.compile(r"[éèêàùçôîœÉÈÀÇ]|\b(de|des|la|le|les|et|pour|vous|votre|une|du|au|sur)\b")


def page_dir(code, lang):
    """Dossier de sortie, relatif à la racine du site."""
    if code == "intl":
        return "" if lang == "fr" else lang
    return COUNTRIES[code]["dir"] + "/" + lang


def rel(src_dir, dst_dir):
    r = posixpath.relpath(dst_dir or ".", src_dir or ".")
    return "./" if r == "." else r + "/"


def money(n, code, lang):
    cur = COUNTRIES[code]["cur"][lang]
    if lang == "en":
        num = "{:,}".format(n)
        return "€" + num if cur == "€" else num + "\u00a0" + cur
    num = "{:,}".format(n).replace(",", " ")
    return num + " " + cur


def translate(html, lang):
    if lang == "fr":
        return html
    idx = 1 if lang == "en" else 2
    missing = []
    for row in sorted(T, key=lambda r: -len(r[0])):
        if row[0] not in html:
            missing.append(row[0])
            continue
        html = html.replace(row[0], row[idx])
    if missing:
        print("  ! segments absents du modèle :", *missing[:5], sep="\n    ")
    if lang == "ar":
        html = html.replace('<span class="arrow">→</span>', '<span class="arrow">←</span>')
    return html


def leftovers(html):
    """Repère les textes restés en français dans une page traduite."""
    body = re.sub(r"<script.*?</script>|<style.*?</style>", "", html, flags=re.S)
    body = re.sub(r'\s(d|transform|viewBox|points|class|style|href|src|id)="[^"]*"', "", body)
    found = []
    for t in re.findall(r">([^<>]+)<", body) + re.findall(r'(?:alt|aria-label|content|placeholder|value|data-offer)="([^"]*)"', body):
        t = t.strip()
        if t and '@' not in t and FRENCH_MARKERS.search(t):
            found.append(t)
    return found


def build_page(tpl, code, lang):
    c = COUNTRIES[code]
    here = page_dir(code, lang)
    base = rel(here, "")
    html = translate(tpl, lang)

    # Prix
    prices = dict(zip(PRICE_KEYS, c["prices"]))
    for k in PRICE_KEYS:
        html = html.replace("{{p.%s}}" % k, money(prices[k], code, lang))

    # Sélecteurs de langue et de pays
    langs = "".join('<a href="%s" hreflang="%s" lang="%s"%s>%s</a>' % (
        rel(here, page_dir(code, l)), l, l, ' class="on" aria-current="page"' if l == lang else "", LANG_LABEL[l]) for l in LANGS)
    langswitch = '<div class="lang" role="navigation" aria-label="Language">%s</div>' % langs
    countries = " · ".join('<a href="%s"%s>%s</a>' % (
        rel(here, page_dir(k, lang)), ' class="on" aria-current="page"' if k == code else "", COUNTRIES[k]["label"][lang]) for k in COUNTRIES)
    countryswitch = '<span class="country mono">%s %s</span>' % (VERSION[lang], countries)

    hreflang = []
    for k in COUNTRIES:
        for l in LANGS:
            tag = l + ("-" + COUNTRIES[k]["hreflang"] if COUNTRIES[k]["hreflang"] else "")
            hreflang.append('<link rel="alternate" hreflang="%s" href="%s">' % (tag, rel(here, page_dir(k, l))))
    hreflang.append('<link rel="alternate" hreflang="x-default" href="%s">' % base)

    p = c["prices"]
    site = {
        "lang": lang, "country": code, "locale": LOCALE[lang], "step": c["step"],
        "pricing": {"part": prices["model"],
                    "perPart": {"plan": prices["plan"], "dxf": prices["dxf"], "render": prices["render"], "fao": prices["fao"], "tools": prices["tools"]},
                    "flat": {"calc": prices["calc"], "sim": prices["sim"]},
                    "quoteAbove": round(400 * c["rate"])},
        "t": dict(JS[lang], tax=TAX[lang]),
    }

    values = {
        "htmllang": lang + ("-" + c["hreflang"] if c["hreflang"] else ""),
        "dir": "rtl" if lang == "ar" else "ltr",
        "arfont": "&family=IBM+Plex+Sans+Arabic:wght@400;500;600" if lang == "ar" else "",
        "hreflang": "\n".join(hreflang),
        "base": base,
        "cur": c["cur"][lang],
        "from": FROM[lang],
        "tax": TAX[lang],
        "packwas": PACK_WAS[lang].format(p=money(prices["packWas"], code, lang)),
        "langswitch": langswitch,
        "countryswitch": countryswitch,
        "sitejson": json.dumps(site, ensure_ascii=False),
    }
    for k, v in texts(code, lang).items():
        values["c." + k] = v
    html = re.sub(r"\{\{([\w.]+)\}\}", lambda m: values[m.group(1)], html)
    assert "{{" not in html, "repère non remplacé"
    return here, html


def main():
    tpl = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()
    problems = 0
    for code in COUNTRIES:
        for lang in LANGS:
            here, html = build_page(tpl, code, lang)
            out = os.path.join(ROOT, here, "index.html")
            os.makedirs(os.path.dirname(out), exist_ok=True)
            with open(out, "w", encoding="utf-8") as f:
                f.write(html)
            left = leftovers(html) if lang != "fr" else []
            problems += len(left)
            print("%-16s %s" % ((here or ".") + "/", "OK" if not left else "%d texte(s) non traduit(s)" % len(left)))
            for t in left[:8]:
                print("    ·", t[:110])
    print("Terminé." if not problems else "Terminé avec %d alerte(s)." % problems)


if __name__ == "__main__":
    main()
