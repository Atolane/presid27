# Présid'27 🗳️

Une appli web pour suivre la **présidentielle française 2027** (1er tour le 18 avril, second tour le 2 mai 2027), pensée pour les 16-30 ans : rapide, mobile d'abord, mode sombre automatique, zéro pub, zéro tracking.

## Les rubriques

| Rubrique | Ce qu'on y trouve |
| --- | --- |
| **Brief** | Compte à rebours J-xx, hémicycle des intentions de vote, l'essentiel en 30 secondes, agenda des échéances, « Voter 101 » (inscription, procuration, parrainages) et le dico de la campagne |
| **Candidats** | Toutes les candidatures déclarées, filtrables par famille politique et par recherche, avec une fiche détaillée (statut, sondages, propositions, sources) et un lien partageable |
| **Positions** | L'échiquier gauche-droite, les propositions thème par thème (retraites, économie, immigration, écologie…) et un **mode duel** pour comparer deux candidats |
| **Match** | Un quiz à swiper : 13 affirmations tirées des programmes, ton classement de proximité avec 8 candidats |
| **Sondages** | Fourchettes du 1er tour, moyennes des agrégateurs, seconds tours testés et l'humeur du pays |
| **Actus** | Uniquement les infos majeures, chacune avec un résumé et un « pourquoi c'est important » |

## Principes

- **Neutralité** : même structure et même traitement pour chaque candidat. Le classement gauche-droite suit l'usage des principaux médias et reste indicatif.
- **Tout est sourcé** : chaque proposition, chiffre et actu renvoie à son article d'origine.
- **Honnêteté** : quand un candidat n'a rien publié de précis sur un thème, l'appli l'écrit au lieu d'inventer.
- **Vie privée** : les réponses au quiz restent dans le navigateur (localStorage), rien n'est envoyé.

## Mettre en ligne (GitHub Pages)

1. *Settings* → *Pages* → *Source* : `Deploy from a branch`
2. Branche `main`, dossier `/ (root)` → *Save*
3. L'appli est en ligne à `https://<ton-pseudo>.github.io/<nom-du-repo>/` en une minute environ.

Sur mobile, « Ajouter à l'écran d'accueil » l'installe comme une appli.

## Mettre à jour les données

Tout est dans `index.html`, dans le bloc `DONNÉES (à mettre à jour)` en haut du script :

- `C` : les candidats (parti, statut, fourchette de sondage `poll`, propositions par thème `t`, sources `s`)
- `S` : la liste des sources citées
- `NEWS` : le fil d'actus (date, rubrique, titre, résumé, pourquoi c'est important, sources)
- `AGENDA`, `AGG` (agrégateurs), `DUELS` (seconds tours), `MOOD` (chiffres d'opinion)
- `Q` : les affirmations du quiz Match et la position de chaque candidat (`1` d'accord, `-1` contre, absent = pas de position publique)

Pas de build, pas de dépendance : on modifie, on commit, c'est en ligne.

*Données arrêtées au 7 décembre 2026.*
