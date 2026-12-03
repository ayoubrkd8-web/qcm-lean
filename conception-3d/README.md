# REKA3D — site vitrine conception 3D, calcul & FAO

Site statique (HTML/CSS/JS, sans build) avec motion design :
scènes 3D temps réel (Three.js), animations au scroll (GSAP + ScrollTrigger),
curseur « réticule CAO », galerie horizontale, estimateur de prix et formulaire de devis.

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | Version internationale (prix en euros) |
| `maroc/index.html` | Version Maroc (prix en dirhams, contenus adaptés) — partage CSS/JS avec la racine |
| `styles.css` | Design (couleurs dans `:root`) |
| `main.js` | Animations, estimateur, FAQ, formulaire — **configuration en haut du fichier** |
| `scene3d.js` | Engrenages du hero et équerre (esquisse → modèle → rendu → simulation) |
| `logo/` | Logo REKA3D (SVG vectoriel + PNG) : version fond sombre, fond clair, icône seule |
| `vendor/` | Three.js r128, GSAP 3.12.5, ScrollTrigger (copies locales, pas de CDN) |

## Logo

- `reka3d-logo.svg` / `.png` : logo complet pour fond sombre
- `reka3d-logo-light.svg` / `.png` : logo complet pour fond clair (devis, factures, cartes de visite)
- `reka3d-logo-cote.svg` : variante avec ligne de cote
- `reka3d-icon.svg` / `.png` / `-fond.png` : icône seule (photo de profil, favicon)

Couleurs : orange `#ff6b1a`, orange foncé `#b8470c`, acier `#c4ccd6`, fond `#07090d`, bleu `#3ec5ff`.

## À personnaliser

1. **E-mail** : `CONTACT_EMAIL` en haut de `main.js` (et le lien `#contactMail` dans `index.html`).
2. **Tarifs** : section `#tarifs` dans `index.html` et `maroc/index.html` + objet `PRICING` dans `main.js` (prix de base en euros ; la page Maroc les convertit via `data-rate="10"` sur `<body>`).
   Une modification de contenu commun doit être reportée dans les deux pages.
3. **Moyens de paiement** : bloc « Paiement sécurisé » (section tarifs) et FAQ « Comment se passe le paiement ? ».
4. **Mentions légales / CGV** : liens `#` du footer à compléter.
5. **Réalisations** : remplacer les visuels générés des cartes « Livrables » par vos vrais plans, rendus ou programmes.

## Formulaire

Sans serveur, le formulaire ouvre la messagerie du visiteur avec la demande pré-remplie (`mailto:`).
Pour recevoir les demandes directement (avec pièces jointes), branchez Formspree, Netlify Forms ou Web3Forms sur `#contactForm`.

## Mise en ligne

Le dossier se déploie tel quel sur GitHub Pages, Netlify, Vercel ou n'importe quel hébergement statique.
En local, ouvrir `index.html` dans un navigateur suffit.
