# ZenChiot : modèle financier

Kits d'accessoires pour chiots + formation vidéo « Éduquer son chiot en 30 jours », vendus en France sur Shopify.

## Fichiers

- `modele_financier.py` : toutes les hypothèses (coûts d'achat par lot, prix, mix des offres, commandes et budget pub par mois, stock initial, investissement) sont en tête de fichier.
- `previsionnel_annee1.csv` : prévisionnel mensuel généré par le script (février 2027 à janvier 2028).

## Utilisation

```bash
python3 business/modele_financier.py
```

Le script affiche le prévisionnel mois par mois, la marge par commande, les trois scénarios, la projection sur 3 ans et le plan de stock, puis réécrit `previsionnel_annee1.csv`. Modifiez une hypothèse et relancez pour voir l'effet.

## Résultats du scénario réaliste

| Indicateur | Valeur |
| --- | --- |
| Investissement de départ | 1 838 € |
| Stock initial | 215 pièces, 808 € |
| Chiffre d'affaires année 1 | 61 766 € (1 070 commandes) |
| Résultat année 1 | 22 524 € |
| Mise récupérée | 4e mois (mai 2027) |
| Trésorerie la plus basse | 500 € |

Taux URSSAF, seuils de TVA et coûts fournisseurs sont des estimations à vérifier avant le lancement.
