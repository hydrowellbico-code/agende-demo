# AGENDES — reproduction de boutique Shopify (Next.js + thème Liquid)

**Démo en ligne : https://hydrowellbico-code.github.io/agende-demo/**

![Page d'accueil](docs/home.jpg)

Reproduction fidèle d'une boutique Shopify de planners A5 en cuir, réalisée pour mon portfolio, en deux versions :

1. **Front-end Next.js** (dossier `src/`) — la boutique reconstruite composant par composant et exportée en site statique (la démo ci-dessus).
2. **Thème Shopify Online Store 2.0** (dossier `shopify-theme/`) — le même design converti en thème Liquid installable sur une boutique.

## Ce qui a été réalisé

**Site Next.js**
- Accueil : hero responsive (image desktop / mobile), collections mises en avant, blocs image + texte, apparitions au scroll.
- Collections et « Shop All » : grilles produits avec image au survol et tri côté client.
- Fiches produit : galerie avec miniatures et lightbox, sélecteur de quantité, accordéons, barre d'ajout au panier collante, onglets « Pair it with ».
- **Configurateur « Build your Agenda »** en 5 étapes (agenda, pochette, tableau blanc, miroir, inserts) avec règles par étape, récapitulatif et ajout groupé au panier.
- Panier tiroir + page panier (état React côté client), recherche instantanée, pages de contenu (About, Contact, politique, livraison), fenêtre VIP / liste d'attente.

**Thème Shopify Liquid (OS 2.0)**
- 21 sections (`header`, `hero`, `featured-collection`, `main-product`, `main-collection`, `cart-drawer`, `build-your-agenda`, `pair-it-with`, `contact-form`…), groupes header/footer en JSON.
- Snippets réutilisables : `product-card`, `product-price`, `colour-swatches`, `preorder-date`, `localization-form`, `meta-tags`, `icon`.
- 16 templates JSON (produit, collection, liste de collections, panier, recherche, blog, pages About / Contact / Promise / Build your Agenda, 404, mot de passe).
- `settings_schema.json` (logo, couleurs, panier, réseaux sociaux, précommande) éditable dans l'éditeur de thème Shopify.

## Stack

Next.js 16 (App Router, export statique) · React 19 · TypeScript · CSS Modules · Shopify Liquid · Online Store 2.0 (sections, blocs, templates JSON)

## Lancer en local

```bash
npm ci
npm run dev
```

## Notes sur la démo

- Paiement désactivé : aucun achat n'est possible, aucun formulaire n'envoie de données.
- Polices libres utilisées à la place des polices sous licence de la marque.

---

> Reproduction réalisée à des fins de portfolio ; ce n'est pas le site officiel de la marque. La marque, les textes et les images appartiennent à leurs propriétaires respectifs.
