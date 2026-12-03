# MÉCA·3D — site vitrine conception 3D & calcul mécanique

Site statique (HTML/CSS/JS, sans build) avec motion design :
scènes 3D temps réel (Three.js), animations au scroll (GSAP + ScrollTrigger),
curseur « réticule CAO », galerie horizontale, estimateur de prix et formulaire de devis.

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | Contenu et sections du site |
| `styles.css` | Design (couleurs dans `:root`) |
| `main.js` | Animations, estimateur, FAQ, formulaire — **configuration en haut du fichier** |
| `scene3d.js` | Engrenages du hero et équerre (esquisse → modèle → rendu → simulation) |
| `vendor/` | Three.js r128, GSAP 3.12.5, ScrollTrigger (copies locales, pas de CDN) |

## À personnaliser

1. **Nom / marque** : remplacer `MÉCA·3D` dans `index.html` (logo, titre, footer).
2. **E-mail** : `CONTACT_EMAIL` en haut de `main.js` (et le lien dans `index.html`).
3. **Tarifs** : cartes de la section `#tarifs` dans `index.html` + objet `PRICING` dans `main.js` (estimateur).
4. **Délais, engagements, FAQ** : textes dans `index.html`.
5. **Mentions légales / CGV** : liens `#` du footer à compléter (obligatoire en France pour une activité commerciale).
6. **Réalisations** : les visuels des cartes « Livrables » sont générés. Vous pouvez les remplacer par
   vos propres plans, rendus Visualize ou captures (balises `<img>` dans `.dcard-media`).

## Formulaire

Sans serveur, le formulaire ouvre la messagerie du visiteur avec la demande pré-remplie (`mailto:`).
Pour recevoir les demandes directement (avec pièces jointes), branchez un service comme Formspree,
Netlify Forms ou Web3Forms sur `#contactForm`.

## Mise en ligne

Le dossier se déploie tel quel sur GitHub Pages, Netlify, Vercel ou n'importe quel hébergement statique.
En local, ouvrir `index.html` dans un navigateur suffit.
