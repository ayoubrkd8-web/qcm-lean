# -*- coding: utf-8 -*-
"""Pays, devises, prix et textes propres à chaque version du site."""

LANGS = ["fr", "en", "ar"]

# Prix de départ dans la devise du pays.
# model, plan, dxf, modif, render | calc, sim, fao, tools, gamme | pack, prix séparé du pack
PRICE_KEYS = ["model", "plan", "dxf", "modif", "render", "calc", "sim", "fao", "tools", "gamme", "pack", "packWas"]

COUNTRIES = {
    "intl": {"dir": "", "hreflang": "", "rate": 1, "step": 5,
             "prices": [15, 10, 8, 8, 15, 25, 35, 25, 10, 20, 39, 50],
             "cur": {"fr": "€", "en": "€", "ar": "€"},
             "label": {"fr": "INTERNATIONAL", "en": "INTERNATIONAL", "ar": "دولية"}},
    "ma": {"dir": "ma", "hreflang": "MA", "rate": 10, "step": 50,
           "prices": [150, 100, 80, 80, 150, 250, 350, 250, 100, 200, 390, 500],
           "cur": {"fr": "DH", "en": "MAD", "ar": "د.م."},
           "label": {"fr": "MAROC", "en": "MOROCCO", "ar": "المغرب"}},
    "dz": {"dir": "dz", "hreflang": "DZ", "rate": 150, "step": 500,
           "prices": [2200, 1500, 1200, 1200, 2200, 3800, 5200, 3800, 1500, 3000, 5800, 7500],
           "cur": {"fr": "DA", "en": "DZD", "ar": "د.ج"},
           "label": {"fr": "ALGÉRIE", "en": "ALGERIA", "ar": "الجزائر"}},
    "tn": {"dir": "tn", "hreflang": "TN", "rate": 3.4, "step": 5,
           "prices": [50, 35, 28, 28, 50, 85, 120, 85, 35, 70, 130, 170],
           "cur": {"fr": "DT", "en": "TND", "ar": "د.ت"},
           "label": {"fr": "TUNISIE", "en": "TUNISIA", "ar": "تونس"}},
}


def faq(items):
    """Blocs FAQ. Le premier <div class="faq-item"> est déjà ouvert dans le modèle."""
    out = []
    for i, (q, a) in enumerate(items):
        block = ('<button class="faq-q" aria-expanded="false">%s<span class="pm"></span></button>\n'
                 '        <div class="faq-a"><p>%s</p></div>\n      </div>' % (q, a))
        if i:
            block = '\n      <div class="faq-item reveal-faq">\n        ' + block
        out.append(block)
    return "".join(out)


def note(text):
    return '\n    <p class="price-note reveal">%s</p>\n' % text


INTL = {
    "fr": {
        "title": "REKA3D — Conception 3D, calcul &amp; FAO",
        "desc": "REKA3D : conception 3D SolidWorks &amp; Fusion 360, mises en plan, fichiers DXF, programmation FAO, notes de calcul et simulation. Service 100 % à distance pour les ateliers d'usinage. Devis rapide.",
        "tag": "Disponible · devis rapide et gratuit",
        "herosub": "Votre bureau d'études à distance, pensé pour les ateliers qui usinent beaucoup.",
        "servlead": "",
        "pricelead": "Prix de départ HT en euros, pour une pièce simple.",
        "pricenote": "",
        "faq": faq([("Travaillez-vous avec des clients à l'étranger ?",
                     "Oui, tout se fait à distance : échanges par e-mail ou messagerie, fichiers envoyés par lien de téléchargement, paiement international. Où que soit votre atelier, le fonctionnement est le même.")]),
        "payfaq": "",
        "where": "100 % à distance · clients à l'international",
        "footdesc": "Conception 3D, mise en plan, calcul et FAO à distance pour les ateliers d'usinage, artisans et industriels.",
    },
    "en": {
        "title": "REKA3D — 3D design, calculation &amp; CAM",
        "desc": "REKA3D: SolidWorks &amp; Fusion 360 3D design, technical drawings, DXF files, CAM programming, calculation notes and simulation. 100 % remote service for machine shops. Fast quote.",
        "tag": "Available · fast, free quote",
        "herosub": "Your remote design office, built for workshops that machine a lot.",
        "servlead": "",
        "pricelead": "Starting prices excluding tax, in euros, for a simple part.",
        "pricenote": "",
        "faq": faq([("Do you work with clients abroad?",
                     "Yes, everything is done remotely: email or messaging, files sent via download link, international payment. Wherever your workshop is, it works the same way.")]),
        "payfaq": "",
        "where": "100 % remote · international clients",
        "footdesc": "Remote 3D design, technical drawings, calculation and CAM for machine shops, craftsmen and manufacturers.",
    },
    "ar": {
        "title": "REKA3D — تصميم ثلاثي الأبعاد، حساب وبرمجة CAM",
        "desc": "REKA3D: تصميم ثلاثي الأبعاد على SolidWorks وFusion 360، رسومات تنفيذية، ملفات DXF، برمجة CAM، مذكرات حسابية ومحاكاة. خدمة عن بُعد 100 % لورشات التشغيل الميكانيكي. عرض سعر سريع.",
        "tag": "متاح · عرض سعر سريع ومجاني",
        "herosub": "مكتب دراساتك عن بُعد، مصمَّم للورشات ذات الإنتاج الكبير في التشغيل الميكانيكي.",
        "servlead": "",
        "pricelead": "أسعار ابتدائية دون احتساب الضرائب، باليورو، لقطعة بسيطة.",
        "pricenote": "",
        "faq": faq([("هل تعمل مع عملاء من الخارج؟",
                     "نعم، كل شيء يتم عن بُعد: التواصل عبر البريد الإلكتروني أو تطبيقات المراسلة، الملفات عبر رابط تحميل، والدفع دولي. أينما كانت ورشتك، فطريقة العمل نفسها.")]),
        "payfaq": "",
        "where": "100 % عن بُعد · عملاء دوليون",
        "footdesc": "تصميم ثلاثي الأبعاد ورسومات تنفيذية وحسابات وبرمجة CAM عن بُعد لورشات التشغيل والحرفيين والصناعيين.",
    },
}

# Données par pays du Maghreb : noms, villes, devise en toutes lettres
MAGHREB = {
    "ma": {"fr": {"name": "Maroc", "in": "au Maroc", "adj": "marocains", "cities": "Casablanca, Tanger, Kénitra, Fès, Agadir…", "money": "dirhams"},
           "en": {"name": "Morocco", "in": "in Morocco", "adj": "Moroccan", "cities": "Casablanca, Tangier, Kenitra, Fez, Agadir…", "money": "Moroccan dirhams"},
           "ar": {"name": "المغرب", "in": "في المغرب", "adj": "المغربية", "cities": "الدار البيضاء، طنجة، القنيطرة، فاس، أكادير…", "money": "بالدرهم المغربي"}},
    "dz": {"fr": {"name": "Algérie", "in": "en Algérie", "adj": "algériens", "cities": "Alger, Oran, Constantine, Sétif, Annaba…", "money": "dinars algériens"},
           "en": {"name": "Algeria", "in": "in Algeria", "adj": "Algerian", "cities": "Algiers, Oran, Constantine, Setif, Annaba…", "money": "Algerian dinars"},
           "ar": {"name": "الجزائر", "in": "في الجزائر", "adj": "الجزائرية", "cities": "الجزائر العاصمة، وهران، قسنطينة، سطيف، عنابة…", "money": "بالدينار الجزائري"}},
    "tn": {"fr": {"name": "Tunisie", "in": "en Tunisie", "adj": "tunisiens", "cities": "Tunis, Sfax, Sousse, Bizerte, Nabeul…", "money": "dinars tunisiens"},
           "en": {"name": "Tunisia", "in": "in Tunisia", "adj": "Tunisian", "cities": "Tunis, Sfax, Sousse, Bizerte, Nabeul…", "money": "Tunisian dinars"},
           "ar": {"name": "تونس", "in": "في تونس", "adj": "التونسية", "cities": "تونس العاصمة، صفاقس، سوسة، بنزرت، نابل…", "money": "بالدينار التونسي"}},
}


def maghreb_texts(code, lang):
    d = MAGHREB[code][lang]
    if lang == "fr":
        return {
            "title": "REKA3D %s — Conception 3D, plans &amp; FAO pour ateliers d'usinage" % d["name"],
            "desc": "REKA3D accompagne les ateliers d'usinage %s : modélisation 3D SolidWorks &amp; Fusion 360, plans cotés, DXF, programmation FAO, pièces de rechange et notes de calcul. Prix en %s, devis gratuit." % (d["in"], d["money"]),
            "tag": "Ateliers %s · devis gratuit" % d["in"],
            "herosub": "Le bureau d'études à distance des ateliers d'usinage %s : %s" % (d["adj"], d["cities"]),
            "servlead": " Idéal aussi pour fabriquer %s des pièces aujourd'hui importées." % d["in"],
            "pricelead": "Prix de départ HT en %s, pour une pièce simple." % d["money"],
            "pricenote": note("Prix indicatifs en %s. La facture est établie en euros, au taux du jour ; une facture pro forma vous est remise au préalable pour vos démarches auprès de votre banque." % d["money"]),
            "faq": faq([
                ("Comment travaillez-vous avec les entreprises %s ?" % d["in"],
                 "Tout se fait à distance : échanges par e-mail, WhatsApp ou messagerie, fichiers envoyés par lien de téléchargement. Vous recevez un devis, une facture pro forma puis une facture définitive, en bonne et due forme : les documents que votre banque demande en général pour un paiement vers l'étranger."),
                ("Pouvez-vous refaire une pièce de rechange importée ?",
                 "Oui. À partir de la pièce d'origine (photos et cotes relevées, ou pièce envoyée par vos soins), je la remodélise et je fais le plan, pour que vous puissiez l'usiner localement au lieu de la commander à l'étranger."),
            ]),
            "payfaq": " Les prix sont indiqués en %s à titre indicatif ; la facture est en euros." % d["money"],
            "where": "100 %% à distance · ateliers partout %s" % d["in"],
            "footdesc": "Conception 3D, mise en plan, calcul et FAO à distance pour les ateliers d'usinage et industriels %s." % d["in"],
        }
    if lang == "en":
        return {
            "title": "REKA3D %s — 3D design, drawings &amp; CAM for machine shops" % d["name"],
            "desc": "REKA3D supports machine shops %s: SolidWorks &amp; Fusion 360 3D modelling, dimensioned drawings, DXF, CAM programming, spare parts and calculation notes. Prices in %s, free quote." % (d["in"], d["money"]),
            "tag": "Workshops %s · free quote" % d["in"],
            "herosub": "The remote design office for %s machine shops: %s" % (d["adj"], d["cities"]),
            "servlead": " Also ideal for making parts %s that are imported today." % d["in"],
            "pricelead": "Starting prices excluding tax, in %s, for a simple part." % d["money"],
            "pricenote": note("Indicative prices in %s. Invoices are issued in euros at the day's exchange rate; a pro forma invoice is provided beforehand for your bank formalities." % d["money"]),
            "faq": faq([
                ("How do you work with companies %s?" % d["in"],
                 "Everything is done remotely: email, WhatsApp or messaging, files sent via download link. You receive a quote, a pro forma invoice and then a final invoice, all properly drawn up: the documents your bank usually asks for a payment abroad."),
                ("Can you remake an imported spare part?",
                 "Yes. From the original part (photos and measured dimensions, or the part sent by you), I remodel it and produce the drawing, so you can machine it locally instead of ordering it from abroad."),
            ]),
            "payfaq": " Prices are shown in %s as a guide; invoices are in euros." % d["money"],
            "where": "100 %% remote · workshops all over %s" % d["name"],
            "footdesc": "Remote 3D design, technical drawings, calculation and CAM for machine shops and manufacturers %s." % d["in"],
        }
    return {
        "title": "REKA3D %s — تصميم ثلاثي الأبعاد ورسومات وبرمجة CAM لورشات التشغيل" % d["name"],
        "desc": "ترافق REKA3D ورشات التشغيل الميكانيكي %s: نمذجة ثلاثية الأبعاد على SolidWorks وFusion 360، رسومات بالأبعاد، DXF، برمجة CAM، قطع الغيار ومذكرات حسابية. الأسعار %s، وعرض السعر مجاني." % (d["in"], d["money"]),
        "tag": "ورشات %s · عرض سعر مجاني" % d["in"],
        "herosub": "مكتب الدراسات عن بُعد لورشات التشغيل الميكانيكي %s: %s" % (d["adj"], d["cities"]),
        "servlead": " مثالي أيضًا لتصنيع قطع %s يتم استيرادها اليوم." % d["in"],
        "pricelead": "أسعار ابتدائية دون احتساب الضرائب، %s، لقطعة بسيطة." % d["money"],
        "pricenote": note("الأسعار %s استرشادية. تُحرَّر الفاتورة باليورو بسعر صرف اليوم، وتُسلَّم لك مسبقًا فاتورة شكلية (Pro forma) لإجراءاتك لدى البنك." % d["money"]),
        "faq": faq([
            ("كيف تتعامل مع الشركات %s؟" % d["in"],
             "كل شيء يتم عن بُعد: التواصل عبر البريد الإلكتروني أو واتساب أو تطبيقات المراسلة، والملفات عبر رابط تحميل. تستلم عرض سعر ثم فاتورة شكلية (Pro forma) ثم فاتورة نهائية وفق الأصول: وهي الوثائق التي يطلبها البنك عادةً للدفع نحو الخارج."),
            ("هل يمكنك إعادة إنجاز قطعة غيار مستوردة؟",
             "نعم. انطلاقًا من القطعة الأصلية (صور وأبعاد مقاسة، أو القطعة نفسها ترسلها إليّ)، أعيد نمذجتها وأنجز رسمها، لتتمكن من تصنيعها محليًا بدل طلبها من الخارج."),
        ]),
        "payfaq": " الأسعار معروضة %s على سبيل الاسترشاد، والفاتورة باليورو." % d["money"],
        "where": "100 %% عن بُعد · ورشات في كل أنحاء %s" % d["name"],
        "footdesc": "تصميم ثلاثي الأبعاد ورسومات تنفيذية وحسابات وبرمجة CAM عن بُعد لورشات التشغيل والصناعيين %s." % d["in"],
    }


def texts(code, lang):
    return INTL[lang] if code == "intl" else maghreb_texts(code, lang)
