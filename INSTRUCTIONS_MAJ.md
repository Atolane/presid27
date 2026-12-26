# Consignes de mise à jour de La Prez 27

Pour lancer une mise à jour dans une nouvelle conversation, écrire :

> Lis INSTRUCTIONS_MAJ.md dans mon dépôt Atolane/presid27 et lance la mise à jour du matin (ou du soir, ou du dimanche).

Ces consignes ont été reconstituées le 25 décembre 2026 à partir du `README.md`, du garde-fou et des mises à jour passées. Le `README.md` reste la référence détaillée sur le format des données. Les mises à jour ne sont plus programmées : elles se lancent à la demande.

## 0. Règles qui ne se discutent pas

- **Neutralité stricte** : même structure et même traitement pour chaque candidat.
- **Rien d'inventé** : aucune position, aucun chiffre, aucune date ni citation sans source lue. Sans source lisible, on ne publie pas.
- Ne jamais supprimer ni modifier `CNAME`, `sw.js`, `manifest.webmanifest`, `og.png`, le dossier `fonts/` ni les icônes.
- Travailler uniquement sur la branche `main`, sans toucher aux branches `refonte-v9` et `sauvegarde-avant-v9`.
- Aucune ressource externe, avec deux exceptions voulues par l'éditeur : les vidéos YouTube des actus, chargées seulement après accord au clic (§ 8), et la mesure d'audience GoatCounter (fonction `gcCount`, vers presid27.goatcounter.com). Ne pas retirer GoatCounter, ne pas la modifier, n'ajouter aucun autre outil de mesure. Tally reste un simple lien.
- Ne pas toucher au code de masquage des sondages (`BLK` / blackout), au message d'accueil, à la page « Notre méthode » (`#methode`) ni aux mentions légales.
- Pas de photos de presse ni de logos de médias.
- Le site de référence est **laprez27.fr** : ne pas republier de copie ailleurs. Ne pas toucher au dépôt `presid27-redirection`.
- Messages de commit en français. Résumé à l'éditeur en français, court (lu sur téléphone).

## 1. Mise à jour du matin ou du soir (contenu seulement)

1. `git pull`. Lire `UPDATED` et les dernières actus de `NEWS` pour ne rien répéter.
2. **Veille depuis `UPDATED`**, en cherchant chaque camp séparément :
   - extrême gauche (LFI, Mélenchon, petits partis) ;
   - gauche (Glucksmann, PS, PCF et Roussel, Écologistes) ;
   - centre (Attal, Philippe) ;
   - droite (Lisnard, Retailleau, Villepin) ;
   - extrême droite (Le Pen et RN, Zemmour) ;
   - gouvernement, Parlement, justice, règles de l'élection, jeunesse et études ;
   - nouveaux sondages (Commission des sondages, instituts).
3. **Actus** (`NEWS`, ajoutées en tête) : `id` court et unique, `d` (date), `g` (rubrique), `h` (titre), `t` (résumé), `w` (pourquoi c'est important), `s` (sources). Uniquement les infos majeures. Ne jamais retirer une actu ni changer un `id`. **Pour chaque nouvelle actu, chercher une vidéo (voir § 8).**
4. **Flash info** (`TICKER`) : 4 ou 5 titres de 55 caractères au plus. Le 1er, seul affiché, est l'info la plus importante et mène à `#actu-<id>`.
5. **En-tête** : `UPDATED` au format `'AAAA-MM-JJTHH:MM'`, heure de Paris, jamais dans le futur. La pastille J- est automatique.
6. **Story** (`STORY`) : date du jour, 4 à 6 écrans ; le 1er donne le J-, le dernier renvoie au Match.
7. **Sondages**, seulement s'il y en a de nouveaux :
   - `POLLS` : fiche complète (institut, commanditaire, dates, échantillon, marge d'erreur, lien) ;
   - puis `POLL_DEF`, les fourchettes `C.poll`, `DUELS`, `TLDR` si besoin ;
   - `AGG` : date et 3 chiffres de chaque agrégateur.
8. **Agenda, FAQ, fiches, Match** : ajouter ce qui est nouveau et sourcé. Une position du Match vient du programme officiel ou d'un grand média.
9. **Corrections** : toute erreur factuelle corrigée dans un contenu déjà publié va dans `CORRECTIONS` (la plus récente en premier).
10. `node outils/pages.js` : refait les pages candidats et lance le garde-fou. **Tant qu'il affiche ✗, on ne publie pas.**
11. `node outils/neutralite.js` : si un camp est nettement moins cité, rechercher de nouveau son actu (sans rien inventer).
12. Tout commiter (`index.html`, `candidats/`, `404.html`, `sitemap.xml`) : « Mise à jour du matin (ou du soir) du <date> : <sujets> ». Puis `git pull --rebase && git push` (en session Claude : `git -c push.negotiate=true push`).
13. Vérifier sur laprez27.fr que la nouvelle heure « À jour » s'affiche.
14. **Résumé** : ce qui a été ajouté, les actus restées sans vidéo, les sondages, ce qui n'a pas pu être vérifié, les sources.

## 2. Vérification du dimanche (en plus)

- **Une semaine sur deux** (numéro de semaine ISO, `date +%V`) :
  - semaine paire : candidats, classement, programmes, liens Découvrir, Match, profils ;
  - semaine impaire : actus, story, Flash info, sondages, agenda, liens des sources.
- **Chaque semaine** :
  - lancer `python3 -m http.server 8765`, puis `python3 outils/contraste.py` (attendu : « 0 issues ») et `python3 outils/affichage.py` ;
  - équilibre des camps (`node outils/neutralite.js`) et équilibre du Match (répondre toujours pareil ne doit placer personne au-dessus d'environ 60 %) ;
  - liens morts.
- Un défaut d'affichage peut être corrigé : `node outils/pages.js --mise-en-page`, et le dire dans le résumé.

## 3. Règles légales sur les sondages

- **Fiche technique obligatoire** pour tout sondage repris (loi du 19 juillet 1977) : institut, commanditaire, dates, échantillon, marge d'erreur. La mention reste visible sous chaque sondage.
- Un baromètre de popularité est aussi un sondage : même fiche.
- **Veille et jour du vote** (du samedi 0 h au lundi 0 h, heure de Paris : 10-11 avril et 24-25 avril 2027) : aucun sondage ni commentaire de sondage. L'appli les masque toute seule ; ne rien ajouter qui en parle. Test : `?test-blackout`.
- **Veille et jour du vote, par prudence** (code électoral, article L49) : ne publier aucune actu de campagne ni nouvelle vidéo.
- **Aucun résultat ni estimation avant dimanche 20 h** (code électoral, article L52-2). `RESULTS` ne se remplit qu'après.

## 4. Sources autorisées

- **Oui** : AFP (y compris reprise intégrale, en le signalant), presse nationale et régionale, LCP, Public Sénat, franceinfo, France 24, RFI, Euronews, radios et télés nationales, Toute l'Europe, Acteurs publics, L'Express, instituts de sondage, Commission des sondages, sites officiels (gouvernement, service-public, Conseil constitutionnel, Sénat, Assemblée), sites de campagne officiels pour les programmes.
- **Non** : réseaux sociaux, blogs, Wikipédia, agrégateurs de contenus, sites anonymes ou peu connus, L'Express Éducation.
- Un grand quotidien étranger de référence peut compléter une source française, pas la remplacer.
- Préférer les liens qui durent : les dépêches reprises par Orange, Yahoo, Boursorama ou Bourse Direct disparaissent souvent.
- N'ouvrir que des adresses trouvées par une recherche ou déjà présentes dans le dépôt.

## 5. Équilibre des camps

- Chercher l'actu de chaque camp à chaque mise à jour, même quand un seul fait la une.
- Même ton, mêmes mots neutres ; attribuer chaque jugement à son auteur.
- Classement gauche-droite : suivre la règle du `README.md` (nuances du ministère de l'Intérieur), ne pas l'ajuster de mémoire.

## 6. Mise en page V9 et garde-fou

- Tout le style est dans `app.css`. Aucun bloc `<style>` dans `index.html`.
- **Une mise à jour de contenu ne touche jamais à `app.css` ni à rien en dehors du bloc `DONNÉES`** : `outils/garde.js` le vérifie.
- `--mise-en-page` seulement pour un changement de mise en page demandé, ou une date ou un chiffre écrit en dur devenu faux.
- Après un changement voulu d'`app.css` : augmenter le numéro `app.css?v=N` dans `index.html`.
- Pas de `light-dark()` en CSS ni de `(?<=…)` / `(?<!…)` dans les expressions régulières (anciens iPhone).

## 7. Jeux (#jeux)

Données dans le bloc `DONNÉES` d'`index.html` ; le garde-fou les contrôle.

- `QUIPROPOSE` : **à vérifier à chaque changement de position** d'un des 8 candidats de `MAIN`. Même nombre de mesures par candidat, et aucune mesure portée aussi par un autre des huit.
- `VRAIFAUX` : règles du vote et de l'institution, chacune avec une source officielle. À corriger si une règle change (dates, procuration, inscription).
- `MOTS` : un mot par jour à partir du 26 décembre 2026, en boucle. Ajouter les nouveaux mots à la fin, sans réordonner.
- La liste « Prêt à voter » cite la date limite d'inscription et les dates du vote en dur (code des jeux) : à corriger avec `--mise-en-page` si elles changent.
- Aucun jeu ne classe les candidats ni ne dit à quelqu'un pour qui voter.

## 8. Vidéos des actus (champ `v`)

- **Obligatoire : chercher une vidéo pour chaque nouvelle actu.** Si aucune ne correspond au sujet, ne pas en mettre et publier l'actu sans vidéo.
- Format : `v:['identifiant YouTube','chaîne','titre court']`, à placer juste avant `s:` dans l'actu. Lecteur au clic, rien à changer ailleurs.
- **Chaînes publiques en priorité** : franceinfo, France 24, Public Sénat, LCP, et les antennes « ici » de France Télévisions (`author_name` commençant par « France TV - ICI » ; noter la chaîne « ici » suivi de la région, avec l'apostrophe ’).
- **Sinon, médias d'information reconnus**, privés compris, avec la même règle pour tous les candidats : RFI, AFP, Euronews, TF1 INFO, LCI, BFMTV, BFM Business, CNEWS, Le Figaro, Le Monde, Le Parisien, Libération, Les Echos, Ouest-France (liste contrôlée par `outils/garde.js`).
- Reportage ou annonce seulement : pas d'éditorial, de chronique, de débat ni de titre d'opinion. Jamais la chaîne d'un candidat ou d'un parti.
- Vérifier la chaîne avant d'ajouter : lire `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=ID&format=json` et contrôler `author_name` et `title`. Si la lecture échoue, pas de vidéo.
- La vidéo doit traiter le sujet de l'actu. Dans le doute, pas de vidéo. Ne jamais inventer un identifiant.
- Retirer le champ `v` d'une vidéo supprimée ou bloquée.
- Le lecteur, le texte d'accord et les mentions légales ne changent pas lors d'une mise à jour de contenu.
