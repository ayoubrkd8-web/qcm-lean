"""Modèle financier ZenChiot — kits chiot + formation, marché France.

Toutes les hypothèses sont en tête de fichier : modifiez-les puis relancez
`python3 modele_financier.py` pour recalculer le prévisionnel, la trésorerie,
le ROI et le plan de stock. Montants en euros. Prix affichés TTC ; en année 1
la micro-entreprise est en franchise de TVA (pas de TVA facturée).
"""
import csv, json, math, os

OUT = os.path.dirname(os.path.abspath(__file__))

# ---------------------------------------------------------------- produits
# coût d'achat rendu France (achat + transport + douane) en €/unité
COMPOSANTS = {
    #  clé        nom                              lot1 (AliExpress/CJ)  lot2 (1688 petites qtés)  lot3 (Alibaba vrac)  poids g
    "lick":    ("Tapis de léchage",                2.20, 1.60, 1.20, 150),
    "snuffle": ("Tapis de fouille",                6.50, 5.00, 4.20, 350),
    "teeth":   ("Set 3 jouets de dentition",       2.80, 2.10, 1.70, 180),
    "bowl":    ("Gamelle anti-glouton",            3.00, 2.30, 1.80, 250),
    "harness": ("Harnais anti-traction + laisse",  4.80, 3.80, 3.20, 200),
    "clicker": ("Clicker + sac à friandises",      3.00, 2.30, 1.80, 120),
}
PRIX_UNITAIRE = {"lick": 14.90, "snuffle": 24.90, "teeth": 14.90, "bowl": 16.90, "harness": 29.90, "clicker": 14.90}

# offres : prix TTC, composition, part des commandes, frais de port facturés, coût d'envoi, formation incluse
OFFRES = {
    "Kit Chiot Complet + Formation": dict(prix=79.90, compo=list(COMPOSANTS), part=0.40, port_facture=0.0, port_cout=5.20, formation=True),
    "Kit Éveil":                     dict(prix=39.90, compo=["lick", "snuffle", "teeth"], part=0.25, port_facture=4.90, port_cout=4.40, formation=False),
    "Kit Éducation + Formation":     dict(prix=54.90, compo=["harness", "clicker"], part=0.15, port_facture=0.0, port_cout=3.90, formation=True),
    "Accessoire à l'unité":          dict(prix=sum(PRIX_UNITAIRE.values()) / 6, compo="unite", part=0.10, port_facture=4.90, port_cout=3.90, formation=False),
    "Formation seule (digitale)":    dict(prix=39.00, compo=[], part=0.10, port_facture=0.0, port_cout=0.0, formation=True),
}

# ---------------------------------------------------------------- hypothèses année 1
MOIS = ["févr. 27", "mars 27", "avr. 27", "mai 27", "juin 27", "juil. 27", "août 27", "sept. 27", "oct. 27", "nov. 27", "déc. 27", "janv. 28"]
COMMANDES = [15, 30, 50, 70, 85, 80, 75, 95, 110, 140, 170, 150]          # scénario réaliste
LOT_PAR_MOIS = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3]                       # niveau de prix d'achat atteint
PUB = [150, 300, 500, 700, 850, 950, 850, 800, 950, 1100, 1400, 1300]      # Meta + TikTok Ads (€)
EMBALLAGE = 0.80          # carton, papier de soie, carte de remerciement
FRAIS_PAIEMENT = (0.018, 0.25)  # % + fixe par commande (Shopify Payments, cartes UE, approximatif)
SAV = 0.03                # provision retours / casse en % du CA produits
ROYALTIE_FORMATION_SEULE = 0.25  # part reversée à l'éducateur canin partenaire
ROYALTIE_PAR_KIT = 2.00          # par kit incluant la formation
URSSAF_MARCHANDISES = 0.124      # 12,3 % + 0,1 % formation pro (vente de marchandises)
URSSAF_SERVICES = 0.213          # 21,2 % + 0,1 % (prestations de services, formation seule)
FIXES = lambda m: 21 if m < 3 else 76   # Shopify 1 €/mois 3 mois puis 36 €, applis, banque, RC Pro
CADEAUX_INFLUENCEURS = 8         # kits offerts à des micro-influenceurs au lancement

INVESTISSEMENT = {
    "Échantillons (2 fournisseurs par produit)": 60,
    "Stock initial (voir plan de stock)": None,   # calculé
    "Emballages et cartes imprimées (150 colis)": 90,
    "Shopify 3 premiers mois + nom de domaine": 20,
    "Matériel formation (micro-cravate, lumière)": 45,
    "Assurance RC Pro (1er mois)": 15,
    "Budget publicité de lancement (mois 1 à 2)": 450,
    "Réserve de trésorerie": 350,
}
STOCK_INITIAL = {"lick": 40, "snuffle": 40, "teeth": 40, "bowl": 25, "harness": 35, "clicker": 35}


def cout_offre(o, lot):
    if o["compo"] == "unite":
        return sum(COMPOSANTS[k][lot] for k in COMPOSANTS) / 6
    return sum(COMPOSANTS[k][lot] for k in o["compo"])


def demande_composants_par_commande():
    d = {k: 0.0 for k in COMPOSANTS}
    for o in OFFRES.values():
        if o["compo"] == "unite":
            for k in d:
                d[k] += o["part"] / 6
        else:
            for k in o["compo"]:
                d[k] += o["part"]
    return d


def unitaire(lot):
    """Économie moyenne d'une commande pour un niveau de prix d'achat."""
    ca_prod = sum(o["part"] * o["prix"] for o in OFFRES.values())
    ca_port = sum(o["part"] * o["port_facture"] for o in OFFRES.values())
    ca_form = OFFRES["Formation seule (digitale)"]["part"] * OFFRES["Formation seule (digitale)"]["prix"]
    cogs = sum(o["part"] * cout_offre(o, lot) for o in OFFRES.values())
    port = sum(o["part"] * o["port_cout"] for o in OFFRES.values())
    phys = sum(o["part"] for o in OFFRES.values() if o["compo"])
    emb = phys * EMBALLAGE
    paiement = (ca_prod + ca_port) * FRAIS_PAIEMENT[0] + FRAIS_PAIEMENT[1]
    roy = ca_form * ROYALTIE_FORMATION_SEULE + sum(o["part"] for k, o in OFFRES.items() if o["formation"] and o["compo"]) * ROYALTIE_PAR_KIT
    sav = SAV * ca_prod
    urssaf = (ca_prod - ca_form + ca_port) * URSSAF_MARCHANDISES + ca_form * URSSAF_SERVICES
    return dict(ca=ca_prod + ca_port, ca_prod=ca_prod, ca_port=ca_port, cogs=cogs, port=port, emballage=emb,
                paiement=paiement, royalties=roy, sav=sav, urssaf=urssaf)


def annee1(mult=1.0, pub_mult=None):
    pub_mult = mult if pub_mult is None else pub_mult
    cmd = [round(c * mult) for c in COMMANDES]
    pub = [round(p * pub_mult) for p in PUB]
    dem = demande_composants_par_commande()
    stock_val = sum(STOCK_INITIAL[k] * COMPOSANTS[k][1] for k in COMPOSANTS)
    inv = dict(INVESTISSEMENT); inv["Stock initial (voir plan de stock)"] = round(stock_val)
    capital = sum(inv.values())
    depense_m0 = capital - inv["Budget publicité de lancement (mois 1 à 2)"] - inv["Réserve de trésorerie"]
    tresorerie = capital - depense_m0
    cadeaux = CADEAUX_INFLUENCEURS * cout_offre(OFFRES["Kit Chiot Complet + Formation"], 1)
    # commandes des mois 13-14 (pour les achats de stock de fin d'année)
    futur = cmd + [round(c * 1.6) for c in cmd[:2]]
    lots = LOT_PAR_MOIS + [3, 3]
    rows, cumul_cash, cumul_res = [], -capital, 0.0
    payback = None
    for m in range(12):
        u = unitaire(lots[m])
        n = cmd[m]
        ca = n * u["ca"]
        var = n * (u["cogs"] + u["port"] + u["emballage"] + u["paiement"] + u["royalties"] + u["sav"])
        urssaf = n * u["urssaf"]
        marketing = pub[m] + (cadeaux if m == 0 else 0)
        res = ca - var - urssaf - marketing - FIXES(m)
        # achats de stock : on achète au mois m le stock des ventes du mois m+2 (+10 % de marge)
        achat = futur[m + 2] * unitaire(lots[m + 2])["cogs"] * 1.10
        cash_out_hors_stock = var - n * u["cogs"] + urssaf + pub[m] + FIXES(m)
        flux = ca - cash_out_hors_stock - achat
        tresorerie += flux
        cumul_cash += flux + (0 if m else 0)
        cumul_res += res
        rows.append(dict(mois=MOIS[m], commandes=n, ca=ca, cogs=n * u["cogs"], logistique=n * (u["port"] + u["emballage"]),
                         frais=n * (u["paiement"] + u["royalties"] + u["sav"]), urssaf=urssaf, marketing=marketing,
                         fixes=FIXES(m), resultat=res, achat_stock=achat, tresorerie=tresorerie))
    # trésorerie finale = capital récupéré + bénéfice - stock restant immobilisé
    for i, r in enumerate(rows):
        if payback is None and r["tresorerie"] >= capital:
            payback = i + 1
    tot = {k: sum(r[k] for r in rows) for k in ["commandes", "ca", "cogs", "logistique", "frais", "urssaf", "marketing", "fixes", "resultat", "achat_stock"]}
    return dict(rows=rows, total=tot, capital=capital, investissement=inv, payback=payback,
                tresorerie_min=min(r["tresorerie"] for r in rows), tresorerie_fin=rows[-1]["tresorerie"],
                roi=tot["resultat"] / capital)


def trois_ans():
    a1 = annee1()
    t1 = a1["total"]
    u3 = unitaire(3)
    out = [dict(annee="Année 1 (2027)", commandes=t1["commandes"], ca=t1["ca"], resultat=t1["resultat"], marge=t1["resultat"] / t1["ca"])]
    # années 2 et 3 : TVA 20 % (CA > seuil de franchise), logistique sous-traitée, panier +5 %/an
    for an, cmd, pub_pct, fixes, logi_extra, label in [(2, 2400, 0.18, 2600, 2.50, "Année 2 (2028)"), (3, 3800, 0.18, 6500, 2.50, "Année 3 (2029)")]:
        panier = 1.05 ** (an - 1)
        ca_ttc = cmd * u3["ca"] * panier
        ca_ht = ca_ttc / 1.20
        cogs = cmd * u3["cogs"] * (0.95 if an == 3 else 1.0)
        logi = cmd * (u3["port"] + u3["emballage"] + logi_extra)
        frais = cmd * (u3["paiement"] * panier + u3["royalties"] + u3["sav"] * panier)
        charges_soc = ca_ht * 0.13 if an == 2 else 0.0   # micro en année 2 ; société à l'IS en année 3
        pub = ca_ht * pub_pct
        res = ca_ht - cogs - logi - frais - charges_soc - pub - fixes
        out.append(dict(annee=label, commandes=cmd, ca=ca_ttc, ca_ht=ca_ht, resultat=res, marge=res / ca_ht))
    return out


def plan_stock():
    dem = demande_composants_par_commande()
    lignes = []
    for k, (nom, c1, c2, c3, poids) in COMPOSANTS.items():
        conso_m4 = COMMANDES[3] * dem[k]
        delai_jours = 12                      # fret aérien / express depuis la Chine
        stock_secu = math.ceil(conso_m4 / 30 * delai_jours * 0.5)
        point_cmd = math.ceil(conso_m4 / 30 * delai_jours) + stock_secu
        lignes.append(dict(cle=k, nom=nom, qte_initiale=STOCK_INITIAL[k], cout_lot1=c1, valeur=STOCK_INITIAL[k] * c1,
                           cout_lot3=c3, demande_par_commande=dem[k], conso_m4=conso_m4, stock_secu=stock_secu,
                           point_commande=point_cmd, prix_vente=PRIX_UNITAIRE[k]))
    achats = []
    for m in range(6):
        achats.append({k: math.ceil(COMMANDES[m + 2] * dem[k] * 1.10) for k in COMPOSANTS})
    return lignes, achats


if __name__ == "__main__":
    res = {}
    for nom, mult, pubm in [("pessimiste", 0.5, 0.6), ("realiste", 1.0, 1.0), ("optimiste", 1.6, 1.4)]:
        a = annee1(mult, pubm)
        res[nom] = a
        t = a["total"]
        print(f"\n== Scénario {nom} : {t['commandes']} commandes, CA {t['ca']:.0f} €, résultat {t['resultat']:.0f} €, "
              f"ROI {a['roi']*100:.0f} %, tréso min {a['tresorerie_min']:.0f} €, tréso fin {a['tresorerie_fin']:.0f} €, payback mois {a['payback']}")
    a = res["realiste"]
    print("\nInvestissement :", a["investissement"], "total", a["capital"])
    print("\nMois | cmd | CA | COGS | logist | frais | urssaf | mkt | fixes | résultat | achat stock | tréso")
    for r in a["rows"]:
        print(f"{r['mois']:9} {r['commandes']:4} {r['ca']:8.0f} {r['cogs']:7.0f} {r['logistique']:7.0f} {r['frais']:6.0f} {r['urssaf']:7.0f} {r['marketing']:6.0f} {r['fixes']:4.0f} {r['resultat']:8.0f} {r['achat_stock']:7.0f} {r['tresorerie']:8.0f}")
    for lot in (1, 2, 3):
        u = unitaire(lot)
        marge = u["ca"] - u["cogs"] - u["port"] - u["emballage"] - u["paiement"] - u["royalties"] - u["sav"]
        print(f"\nCommande moyenne lot {lot}: " + ", ".join(f"{k} {v:.2f}" for k, v in u.items()) + f" | marge sur coûts variables {marge:.2f} ({marge/u['ca']*100:.0f} %), après URSSAF {marge-u['urssaf']:.2f}")
    print("\nOffres :")
    for k, o in OFFRES.items():
        for lot in (1, 3):
            c = cout_offre(o, lot)
            print(f"  {k:32} prix {o['prix']:6.2f} coût lot{lot} {c:5.2f} coef {o['prix']/c if c else 0:4.1f}")
    print("\n3 ans :")
    for y in trois_ans():
        print("  ", {k: (round(v) if isinstance(v, float) and k != 'marge' else (round(v, 3) if k == 'marge' else v)) for k, v in y.items()})
    lignes, achats = plan_stock()
    print("\nPlan de stock :")
    for l in lignes:
        print("  ", {k: (round(v, 2) if isinstance(v, float) else v) for k, v in l.items()})
    print("  valeur stock initial :", round(sum(l["valeur"] for l in lignes)))
    for i, a_ in enumerate(achats):
        print(f"  achat au mois {i+1} (pour {MOIS[i+2]}):", a_)
    with open(os.path.join(OUT, "previsionnel_annee1.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(res["realiste"]["rows"][0].keys()))
        w.writeheader()
        for r in res["realiste"]["rows"]:
            w.writerow({k: (round(v, 2) if isinstance(v, float) else v) for k, v in r.items()})
