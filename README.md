# PRIMS-TECH · Vœux de fin d'année

Page de vœux de Noël et de Nouvel An de **Samson LOKO et de l'équipe PRIMS-TECH**.

👉 https://samsun243.github.io/voeux-noel-nouvel-an/

## Ce que fait la page

- **Enveloppe d'ouverture** : le visiteur reçoit une enveloppe scellée du cachet PT (« Marie, une carte de vœux vous attend ») et l'ouvre pour découvrir la page. Elle ne s'affiche qu'une fois par visite.
- **En-tête** avec le portrait de Samson LOKO dans une arche dorée, des boules de Noël suspendues et un compteur « J-21 ».
- **Mosaïque de vœux**, **lettre du fondateur** sur papier « par avion » signée et scellée, et **calendrier de l'Avent** (une case à ouvrir chaque jour de décembre). En mode Nouvel An, le calendrier devient « 12 mois, 12 vœux ».
- **Une seule page, deux fêtes** : Noël et Nouvel An, avec un sélecteur en haut à droite.
  La bonne fête s'affiche toute seule selon la date (Noël jusqu'au 26 décembre, Nouvel An ensuite et tout le mois de janvier).
- **Compte à rebours** jusqu'à Noël ou jusqu'au 1er janvier, puis message de fête et grand feu d'artifice à minuit.
- **Animations** : neige et étoiles pour Noël, feux d'artifice pour le Nouvel An. En touchant le ciel, on déclenche un effet.
  Les animations s'arrêtent si l'appareil demande de « réduire les animations ».
- **Vœux personnalisés** : le bouton « Envoyer des vœux personnalisés » crée un lien au nom de la personne,
  à envoyer par WhatsApp ou à copier.
- **Aperçu du lien** : image et titre affichés automatiquement quand on partage le lien (WhatsApp, Facebook, LinkedIn…).

## Les liens utiles

| Lien | Résultat |
| --- | --- |
| `…/` | Fête choisie selon la date |
| `…/?fete=noel` | Page de Noël |
| `…/?fete=nouvel-an` | Page du Nouvel An |
| `…/?fete=noel&pour=Marie` | Noël, « Spécialement pour Marie » |
| `…/?sans-enveloppe` | Page affichée directement, sans l'enveloppe |

Les anciennes adresses (`noel.html`, `noël.html`, `index_nouvelan.html`) et `nouvel-an.html` redirigent vers la page unique, sans perdre le nom de la personne.

## Organisation des fichiers

```
index.html              la page
assets/css/style.css    le design (couleurs, polices, mise en page)
assets/js/app.js        enveloppe, fête, compte à rebours, calendrier, personnalisation, partage
assets/js/sky.js        ciel animé : étoiles, neige, feux d'artifice
assets/img/             logo PT (bleu, or, clair, cire), portrait, favicon, image d'aperçu
```

Les messages du calendrier (24 pour l'Avent, 12 pour l'année) sont au début de `assets/js/app.js`,
dans les listes `ADVENT` et `MONTHS`.

Les années (2026, 2027…) sont calculées automatiquement : la page reste à jour l'an prochain.
Seule l'image d'aperçu `assets/img/og-image.jpg` affiche « 2027 » en dur ; il faudra la refaire pour 2028.

## Modifier les textes

Tous les textes sont dans `index.html`. Ce qui ne concerne qu'une fête est marqué
`data-only="noel"` ou `data-only="nouvel-an"`.

## Voir la page en local

Ouvrir `index.html` dans un navigateur suffit. Les liens créés en local pointent vers l'adresse publique du site.
