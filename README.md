# La Prez 27 (anciennement La Prez 27) 🗳️

👉 **[laprez27.fr](https://laprez27.fr)** (l'ancienne adresse presid27.fr redirige vers la même page, via le dépôt `presid27-redirection`)

Une appli web pour suivre la **présidentielle française 2027** (1er tour le 11 avril, second tour le 25 avril 2027 : dates avancées d'une semaine par l'Élysée le 23 décembre 2026, au lieu des 18 avril et 2 mai), pensée pour les 16-30 ans : rapide, mobile d'abord, une rubrique par page avec une barre d'onglets en bas, mode jour/nuit (automatique, ou au choix avec le bouton en haut à droite), zéro pub, zéro tracking.

## Les rubriques

| Rubrique | Ce qu'on y trouve |
| --- | --- |
| **Brief** | Story du jour à faire défiler, compte à rebours J-xx, hémicycle des intentions de vote, l'essentiel en 30 secondes, les 3 dernières actus et les prochaines dates |
| **Candidats** | Toutes les candidatures déclarées, filtrables par famille politique et par recherche, avec une fiche détaillée (statut, sondages, propositions, sources) et un lien partageable |
| **Positions** | « Ce que ça change pour toi » selon ton profil, l'échiquier gauche-droite, les propositions thème par thème (retraites, économie, immigration, écologie…) et un **mode duel** pour comparer deux candidats |
| **Match** | Un quiz à swiper : 50 affirmations tirées des programmes, ton classement de proximité avec les 8 principaux candidats, et une image format story pour partager ton résultat |
| **Jeux** | Le mot du jour, « Qui propose ça ? », « Vrai ou faux » sur le vote et la liste « Prêt à voter » avec son badge (#jeux, accès depuis l'accueil). Données : `MOTS`, `QUIPROPOSE`, `VRAIFAUX` |
| **Sondages** | Fourchettes du 1er tour, moyennes des agrégateurs, seconds tours testés et l'humeur du pays |
| **Actus** | Uniquement les infos majeures, chacune avec un résumé et un « pourquoi c'est important ». Certaines ont une vidéo d'une chaîne publique (champ `v`), lue par YouTube sans cookie et seulement après accord |
| **Voter** | L'agenda complet jusqu'au second tour, le mode d'emploi du vote (inscription, procuration, parrainages) et le dico de la campagne |

## Principes

- **Neutralité** : même structure et même traitement pour chaque candidat. Le classement gauche-droite suit l'usage des principaux médias et reste indicatif.
- **Tout est sourcé** : chaque proposition, chiffre et actu renvoie à son article d'origine.
- **Honnêteté** : quand un candidat n'a rien publié de précis sur un thème, l'appli l'écrit au lieu d'inventer.
- **Vie privée** : aucun cookie ni traceur publicitaire ; mesure d'audience anonyme avec GoatCounter (tableau de bord : https://presid27.goatcounter.com), voulue par l'éditeur : une simple requête par page vue envoyée par la fonction `gcCount` (pas de script externe, pas de cookie), seulement sur presid27.fr, désactivable par le visiteur (« Ne pas être compté », clé `p27nocount`) ; les navigateurs pilotés par un robot (`navigator.webdriver`, par exemple les tests Playwright de Claude) ne sont jamais comptés. Ne pas la retirer et ne pas ajouter d'autre outil de mesure ; les réponses au quiz restent dans le navigateur (localStorage) et s'effacent depuis « Confidentialité et mentions ». Les polices (Inter, Archivo Black, licence OFL) sont hébergées dans `fonts/` : aucune connexion à Google.
- **Partage** : `og.jpg` sert d'aperçu quand on envoie le lien du site (WhatsApp, X, iMessage, Insta…) ; `og.png` reste pour les anciens liens. Chaque candidat a sa propre image dans `partage/<id>.jpg` (même modèle pour tous : nom, parti, pastille de la famille, aucun sondage). Après l'ajout d'un candidat ou un changement de nom ou de parti : `python3 outils/partage.py`, puis `node outils/pages.js`. Sans image, la page du candidat utilise l'image générale. Dans l'appli, « Partager cette fiche » envoie l'adresse de la page fixe, pour que l'aperçu soit celui du candidat.

## Le Match (`Q`)

- 50 affirmations réparties en 14 thèmes, mélangées entre les thèmes pour que les positions de chaque candidat soient réparties tout au long du quiz (une personne qui s'arrête à mi-chemin doit pouvoir être comparée à tout le monde). Chaque entrée : `th` (thème), `s` (affirmation courte et claire, sans double négation ni formule ambiguë), `c` (explication neutre affichée par le bouton « i » : définitions et faits, jamais d'argument pour ou contre), `p` (positions des candidats : 1 d'accord, -1 pas d'accord, absent si aucune prise de position publique et sourcée).
- Équilibre obligatoire : répondre « d'accord » à tout ou « pas d'accord » à tout ne doit placer aucun candidat au-dessus d'environ 60 %. Si une modification déséquilibre, retourner une phrase (la reformuler dans l'autre sens et inverser les positions).
- Il faut au moins 5 sujets en commun (`MINQ`) pour être classé ; en dessous, le candidat est listé à part (« Pas encore classés »), sans pourcentage. Chaque candidat de `MAIN` doit donc avoir au moins 5 positions.
- Classement par pourcentage d'accord réel (accords / sujets, le chiffre affiché), puis par nombre de sujets à égalité. Ne pas revenir à un score lissé : le classement ne correspondait plus aux pourcentages affichés, ce qui pouvait faire croire à une erreur ou à un favoritisme.
- Compléter en priorité les positions des candidats qui en ont peu, uniquement à partir de leur programme officiel ou d'un grand média ; noter la source dans le commentaire au-dessus de `Q`.
- Si on change la liste ou l'ordre des affirmations, changer aussi `QV` : les réponses enregistrées des visiteurs sont alors remises à zéro (sinon elles seraient décalées). Exception : une phrase seulement retournée (même numéro, sens inversé) garde les réponses : nouvelle valeur de `QV`, plus une ligne dans la petite table des réponses déjà données, juste avant `const deck` (hors données, donc `node outils/pages.js --mise-en-page`).

## Couleurs et contraste

Tous les textes respectent le contraste WCAG AA (4,5:1, ou 3:1 pour les gros titres), en mode clair comme en mode sombre. Couleurs de fond autorisées pour la story : `#2b35ff`, `#e0213f`, `#0e1033`, `#c2456e`, `#9c6a12` (texte blanc). Sur une couleur de famille politique, utiliser `onCol(couleur)` pour choisir automatiquement un texte blanc ou foncé. Toute nouvelle couleur doit être vérifiée avant d'être ajoutée.

## Sources autorisées

- **Oui** : AFP (y compris reprise intégrale par un autre site, en le signalant), presse nationale et régionale (Le Monde, Le Figaro, Libération, Les Echos, Le Parisien, Ouest-France…), LCP, Public Sénat, franceinfo, France 24, RFI, Euronews, radios et télés nationales, Toute l'Europe, Acteurs publics, L'Express, instituts de sondage, Commission des sondages, sites officiels (gouvernement, service-public.fr, Conseil constitutionnel, senat.fr et assemblee-nationale.fr pour les résultats officiels des votes), sites de campagne officiels pour les programmes.
- **Si une page ne s'ouvre pas** (certains sites, comme franceinfo, Ouest-France ou France 24, bloquent parfois l'outil de lecture) : passer par une autre source reconnue lisible, par exemple Public Sénat, LCP, senat.fr ou assemblee-nationale.fr pour les votes au Parlement, ou une dépêche AFP reprise par un autre site. Sans source lisible, ne rien publier : la mise à jour suivante reprendra le sujet.
- **Liens qui durent** : une dépêche AFP reprise par Orange, Boursorama, Bourse Direct ou Yahoo disparaît souvent au bout de quelques semaines (9 liens morts trouvés le 24 décembre 2026). Pour une proposition de candidat ou une position du Match, citer d'abord une page qui reste en ligne : site officiel du candidat, LCP, Public Sénat, Euronews, Europe 1, Le JDD… La dépêche vient seulement en complément. Pour une actu, ajouter si possible une deuxième source de ce genre.
- **Médias étrangers** : un grand quotidien étranger de référence (Le Temps, Le Soir, RTBF…) peut compléter une source française, jamais la remplacer quand une source française reconnue existe.
- **Non** comme source : réseaux sociaux, blogs, Wikipédia, agrégateurs de contenus, sites anonymes ou peu connus (Cryptoast, Touch Actu, Le Tribunal du Net, Quartz FR…), ni **L'Express Éducation** (lexpress-education.com : plateforme d'orientation où les écoles paient pour être mises en avant, distincte de la rédaction de L'Express ; ses articles reprennent d'autres médias sans lien, il faut citer la source d'origine). Si une info ne vient que d'une source fragile, on ne la publie pas.
- **Exception « Découvrir »** : chaque fiche candidat a un bouton « Découvrir » vers son article Wikipédia en français (constante `DECOUVRIR`, juste après `C`). C'est un lien pour aller plus loin, pas une source des fiches. Pour un nouveau candidat, ajouter une ligne dans `DECOUVRIR` (titre exact de l'article) ; sans article Wikipédia, mettre `['Nom du média', 'adresse']` vers un article fiable sur sa candidature. Sans ligne, le bouton lance une recherche Wikipédia.
- **Rubrique « Ce que ça change pour toi » (`PROFILS`)** : chaque mesure doit se retrouver dans une des sources listées pour le profil (média reconnu ou programme officiel du candidat). Le 13 décembre 2026, les sources de L'Express Éducation ont été remplacées par des sources reconnues et les programmes officiels ; la prochaine vérification « contenus » du dimanche doit contrôler chaque mesure des profils Lycéen et Étudiant une par une et retirer celles qu'aucune de ces sources ne confirme.
- La page `#methode` (« Notre méthode ») explique ces règles au public : la garder à jour si elles changent.

## Classement gauche-droite des candidats (à respecter à chaque mise à jour)

- **Cinq familles** dans `BLOCS` : `eg` extrême gauche, `g` gauche, `c` centre, `d` droite, `ed` extrême droite, plus `x` « Non classés » réservé aux petits candidats qu'aucune source ne situe.
- **Règle** : le champ `b` d'un candidat vient de la grille officielle des nuances du ministère de l'Intérieur (circulaires de février et août 2026, validées par le Conseil d'État) selon le parti qui le soutient : LO, NPA, NPA-R, Révolution permanente et LFI en extrême gauche ; PCF, PS, Place publique, Les Écologistes, divers gauche en gauche ; Renaissance, MoDem, Horizons, UDI en centre ; LR, divers droite, souverainistes (Debout la France, UPR…) et UDR selon la circulaire en vigueur en droite ou extrême droite ; RN, Reconquête, Les Patriotes en extrême droite.
- **Parti sans nuance** : dans l'ordre, la nuance officielle reçue à sa dernière élection, puis ce qu'il dit de lui-même, puis le classement d'un grand média. Toujours l'écrire dans `cl:['explication', 'clé de source', …]`, affiché sur la fiche (« Pourquoi … ? »). Sans aucune source : `b:'x'`.
- **Position sur l'arc** : le champ `x` n'est plus saisi, il est calculé (famille, puis ordre alphabétique). Ne pas inventer d'ordre à l'intérieur d'une famille.
- Si une nouvelle circulaire change le classement d'un parti, suivre la nouvelle circulaire et le dire dans `cl`.

## Programmes des candidats

- **Où lire les propositions officielles** (adresses vérifiées le 24 décembre 2026) : Attal `attalpresident.fr/programme` ; Glucksmann `glucks2027.fr` et `place-publique.eu` (Le projet) ; Le Pen `marinelepen.com/actualites` ; Lisnard `unenouvelleenergie.fr/questions/` (une page par question) ; Mélenchon `melenchon2027.fr/programme/livre/` ; Philippe `edouardphilippe.fr/programme` (une page par thème) ; Retailleau `avecretailleau.fr/projet` (une page par thème) ; Zemmour `ericzemmour.fr/priorites` et `budget2027.fr`. Objectif : les 8 candidats de `MAIN` comparables sur les 9 thèmes. Au 24 décembre, il ne manque que les retraites d'Éric Zemmour.
- **Bouton « Voir le programme complet »** : constante `PROGRAMMES` (après `DECOUVRIR`). `[libellé, adresse]` vers le programme sur le site officiel du candidat ou de son parti ; `[libellé, adresse, 'note']` quand le site officiel existe mais que le programme n'est pas complet (le bouton devient « Aller sur son site officiel » et la note s'affiche dessous) ; `[null, null, 'note']` quand rien n'est publié (la fiche affiche la note). Sans ligne, la fiche dit « pas encore trouvé de programme complet publié en ligne ». Quand un candidat publie son programme, ajouter la ligne.
- **Résumés par thème** (`t` de chaque candidat) : une phrase neutre par thème, tirée du programme officiel ou d'un grand média (LCP, Public Sénat, Toute l'Europe…), et la source ajoutée dans `s`. Un thème sans source reste vide : la fiche affiche « Pas de proposition précise publiée sur ce thème dans nos sources ». Ne jamais compléter de mémoire.

## Outils de vérification (dossier `outils/`)

- `outils/contraste.py` : contraste des textes sur toutes les rubriques, en clair et en sombre (attendu : « 0 issues »).
- `outils/affichage.py` : affichage de 320 à 1920 px (débordements, textes coupés, petits boutons).
- Les deux s'utilisent avec un serveur local lancé dans le dossier du dépôt : `python3 -m http.server 8765`. La vérification du dimanche les lance ; corriger dans `index.html` ce qu'ils signalent.
- `node outils/pages.js` : fabrique les pages fixes des candidats (`candidats/index.html` et `candidats/<id>/index.html`) et `sitemap.xml` à partir du bloc DONNÉES. **À lancer après chaque mise à jour des données, juste avant le commit**, et commiter ce qu'il produit. Ne jamais modifier ces pages à la main (elles sont effacées et refaites à chaque fois).
- **Garde-fou** (`outils/garde.js`), lancé tout seul à la fin de `node outils/pages.js`. Il s'arrête avec une erreur (✗) si : `app.css`, `sw.js`, une police, une icône ou quoi que ce soit d'`index.html` **en dehors du bloc DONNÉES** a changé ; une actu ou un candidat a disparu ; un sondage n'a pas sa fiche complète ; un lien, une story ou un titre Flash mène nulle part ; une affirmation du Match n'a plus de position ; le masquage légal des sondages, les soirées électorales ou les rappels d'agenda ne suivent plus `ELECTION` et `ELECTION2` ; l'heure de `UPDATED` est fausse. **Tant qu'il y a une erreur, on ne publie pas** : chaque message dit quoi faire. Pour un changement de mise en page voulu (ou une date écrite en dur à corriger) : `node outils/pages.js --mise-en-page`.
- **Vérification du dimanche, une semaine sur deux** : semaine ISO paire (`date +%V`) = candidats, classement, programmes, liens Découvrir, Match et profils ; semaine impaire = actus, story, bandeau, sondages, agenda et liens des sources. Les vérifications techniques et l'équilibre se font chaque semaine. Le site de référence est laprez27.fr : les mises à jour automatiques ne republient plus de copie ailleurs.
- `node outils/neutralite.js` (ou `node outils/neutralite.js 14` pour 14 jours) : combien d'actus, d'écrans de story et de titres du bandeau citent chaque candidat et chaque famille sur 30 jours. Indicateur de présence, pas de ton. La vérification du dimanche le lance et commente le résultat.
- `outils/donnees.js` : lit le bloc DONNÉES d'index.html pour les deux outils ci-dessus (pas besoin de navigateur).

## Règles légales sur les sondages (à respecter à chaque mise à jour)

- **Fiche technique obligatoire** : tout sondage repris doit être accompagné de l'institut, du commanditaire, des dates, de l'échantillon et de la marge d'erreur (loi du 19 juillet 1977, modifiée en 2016 et 2021). Ces infos sont dans `POLLS` ; `POLL_DEF` indique l'enquête utilisée pour `C.poll`, et `pk` (sur un candidat, une actu de `NEWS`, un écran de `STORY` ou un titre de `TICKER` en 4e position) renvoie à la fiche à afficher. Quand on change de sondage de référence, on met à jour `POLLS` avec la notice publiée sur commission-des-sondages.fr.
- **Veille et jour du vote** : du samedi 0 h au lundi 0 h (heure de Paris) avant chaque tour (10-11 avril et 24-25 avril 2027, depuis l'avancement des dates le 23 décembre 2026 ; le samedi 0 h de Paris couvre aussi les territoires d'outre-mer qui votent le samedi), l'appli masque automatiquement tous les sondages et leurs commentaires (`BLK` en haut du script). Test : ajouter `?test-blackout` à l'adresse. Pendant ces périodes, ne rien ajouter qui parle de sondage.
- **Résultats** : aucun résultat ni estimation avant la fermeture du dernier bureau de vote (dimanche 20 h, code électoral L52-2).

## Changer de police (à lire avant, pour rester conforme RGPD)

Ne jamais charger une police depuis Google Fonts ou un autre site : ça envoie l'adresse IP des visiteurs à un tiers. À la place :

1. Prendre une police sous licence libre (OFL), en version `.woff2` ou `.woff`.
2. La réduire aux caractères latins (par exemple avec `pyftsubset` de fontTools) et la placer dans `fonts/`, avec son fichier de licence.
3. Mettre à jour les règles `@font-face` et les `<link rel="preload">` en haut de `index.html`.
4. Ajouter les nouveaux fichiers à la liste `CORE` de `sw.js` et changer le nom du `CACHE` (par exemple `laprez27-v7`) pour que l'appli installée se mette à jour.
Polices actuelles : **Plus Jakarta Sans** (titres et chiffres, police variable 500-800) et **Inter** (texte, police variable 400-700), toutes deux sous licence SIL OFL 1.1, réduites au latin et hébergées dans `fonts/` (aucune connexion à Google). Noms dans le code : `Jakarta` et `Inter`.

5. Tester via un serveur local (`python3 -m http.server`), pas en `file://` : vérifier que les polices s'affichent et qu'aucune requête ne part vers un autre site.

## Mettre en ligne (GitHub Pages)

1. *Settings* → *Pages* → *Source* : `Deploy from a branch`
2. Branche `main`, dossier `/ (root)` → *Save*
3. L'appli est en ligne en une minute environ. Ici, elle est servie sur le domaine **laprez27.fr** (fichier `CNAME`, DNS chez IONOS : 4 enregistrements A et AAAA vers GitHub Pages, CNAME `www` vers `atolane.github.io`).

## Moteurs de recherche
- `404.html` (page introuvable) est fabriquée par `node outils/pages.js`, comme les pages fixes. Les pages fixes suivent le thème choisi dans l'appli.

- Titre de la page d'accueil (onglet et Google) : « Présidentielle 2027 : candidats, sondages, programmes | La Prez 27 », description de 149 caractères (« La présidentielle 2027 expliquée simplement, en 30 secondes… ») ; garder la page d'accueil avec ce titre (`HOME_TITLE`), les autres rubriques ont leur propre titre.
- `robots.txt` autorise l'indexation et indique `sitemap.xml`. Les rubriques (#candidats, #sondages…) ne sont pas des pages séparées pour les moteurs : c'est pourquoi chaque candidat a aussi une **page fixe** (https://laprez27.fr/candidats/<id>/, plus la liste https://laprez27.fr/candidats/), avec son titre et sa description pour Google, fabriquée par `node outils/pages.js` (voir Outils), qui refait aussi `sitemap.xml`. Ces pages reprennent la fiche (statut, bio, classement, propositions, programme, sources) mais **jamais de chiffre de sondage** : les phrases qui en parlent sont retirées, pour rester conforme la veille et le jour du vote ; elles renvoient vers l'appli. Elles ont la même mesure d'audience GoatCounter que l'appli. Ne pas supprimer `robots.txt` ni `sitemap.xml`.
- Le site est déclaré dans Google Search Console et Bing Webmaster Tools par l'éditeur (vérification par un enregistrement TXT dans les DNS chez IONOS, à ne pas supprimer).

## Partager, agenda, soirées électorales, équilibre, corrections

- **Story du Match** : le bouton « Partager en story » fabrique sur le téléphone une image 1080 × 1920 aux couleurs de l'appli (3 candidats les plus proches, %, « pas une consigne de vote »), à partager ou enregistrer. Rien n'est envoyé.
- **Dates clés dans l'agenda** : bouton « Ajouter les dates clés à mon agenda » (Voter, sous Voter 101, et tiroir du compte à rebours). Il fabrique un fichier `.ics` avec 3 dates : fin des inscriptions (5 mars 2027, rappel 7 jours avant), 1er tour (11 avril) et 2nd tour (25 avril), rappel la veille. Dates dans `ICS_EV` : à corriger si une date officielle change.
- **Soirées électorales** : page `#resultats` (raccourci « Résultats » dans Voter), remplie par la constante `RESULTS` du bloc DONNÉES (format expliqué au-dessus). L'appli n'affiche rien avant 20 h (heure de Paris) le soir du vote, même si `RESULTS` est rempli. Dès qu'un tour a des résultats, un bandeau « En direct · Résultats du … tour » apparaît en haut du Brief. Sources : estimations des instituts à 20 h (avec leur nom), puis résultats du ministère de l'Intérieur.
- **Équilibre des actus** (Notre méthode) : calculé dans le navigateur à partir de `NEWS` : sur 30 jours, nombre d'actus qui citent au moins un candidat de chaque famille. Même logique que `outils/neutralite.js`.
- **Journal des corrections** (Notre méthode) : constante `CORRECTIONS` du bloc DONNÉES. Chaque erreur factuelle corrigée dans un contenu déjà publié y est notée (date, ce qui a été corrigé, lien facultatif), la plus récente en premier.

## Installer l'appli sur son téléphone

Pas de store : La Prez 27 est une appli web installable (PWA).
- **Android / Chrome** : bouton « Installer » sur la page d'accueil de l'appli (ou menu ⋮ → « Installer l'application »).
- **iPhone** : bouton « Installer » qui montre la marche à suivre (Partager → « Sur l'écran d'accueil »).
- Depuis Insta, Snap ou TikTok : ouvrir d'abord le lien dans Safari ou Chrome.

L'appli installée s'ouvre en plein écran, se met à jour toute seule et fonctionne entièrement hors connexion (`sw.js` : réseau d'abord, copie locale en secours ; une page fixe jamais ouverte renvoie vers la fiche dans l'appli). Si l'appli reste ouverte en arrière-plan, elle vérifie au retour (au plus toutes les 10 minutes) si une mise à jour est sortie ou si on a changé de jour, et se recharge ; à minuit, la veille d'un tour, elle se recharge aussi pour que le masquage des sondages s'applique.

## Mettre à jour les données

Tout est dans `index.html`, dans le bloc `DONNÉES (à mettre à jour)` en haut du script :

- `C` : les candidats (parti, statut, fourchette de sondage `poll`, propositions par thème `t`, sources `s`)
- `S` : la liste des sources citées
- **Mobile (820 px et moins)** : les actus (#actu-<id>) et les fiches candidats s'ouvrent dans une « feuille » qui monte du bas, par-dessus la page en cours (`#amodal`/`#asheet` pour les actus, `#modal` pour les fiches), avec une poignée : on la glisse vers le bas pour la fermer (fonction `swipeClose`). Sur ordinateur, une actu reste une page à part (`#v-article`). C'est voulu : les tests en 390 px doivent chercher le titre et les sources de l'actu dans `#asheet`.
- **Téléphone (600 px et moins, `PHONE()`)** : tout est plus compact pour éviter de scroller. « À la une » devient un carrousel horizontal ; les cartes d'actu montrent date, titre et 3 lignes de résumé (le « pourquoi c'est important » et les sources sont dans la feuille) et 10 actus par page au lieu de 25 ; l'encadré « Comment lire les fourchettes ? » (qui reprend la légende du graphique), « Moyennes des agrégateurs », « L'humeur du pays » et les définitions du glossaire sont repliés (`details.mfold`, ouverts d'office sur ordinateur) ; l'agenda montre la dernière échéance passée et les 6 suivantes, avec « Voir tout l'agenda ». La fiche technique des sondages reste toujours visible (obligation légale). Sur ordinateur, rien ne change.
- **V9 « éditorial » (déc. 2026) : la mise en page actuelle.** Tout le style est dans **`app.css`** (une seule feuille, dans l'ordre : polices, jetons, base, en-tête et navigation, composants, fenêtres, Brief, puis chaque rubrique). Plus aucun bloc `<style>` dans `index.html` : pour changer un style, modifier la règle dans `app.css`, ne jamais empiler une couche de correction. Après une modification d'`app.css`, augmenter le numéro dans `app.css?v=9` (index.html) ; `CACHE` dans `sw.js` ne change que si la liste des fichiers change. Les mises à jour de contenu du matin et du soir ne touchent jamais à `app.css`. La version d'avant est gardée dans la branche `sauvegarde-avant-v9`.
  - Couleurs : fond #F8F9FA / #0E1033, cartes blanches / #161A45, bleu #2B35FF et rouge #E0213F réservés à l'interface (jamais à un camp). Les familles gardent les couleurs de `BLOCS`. Thème clair par défaut, réglage dans `p27mode2` (clair, sombre, automatique).
  - **V9.1 (audit du 24 déc. 2026)** : rayons limités à 20 px (cartes, fenêtres), 14 px (intérieur) et 10 px (icônes, étiquettes) ; chiffres à chasse fixe par une seule règle, **en dernier** dans `app.css` (la propriété `font` remet `font-variant-numeric` à zéro) ; cibles d'au moins 44 px au doigt par une zone invisible (`::after`).
  - **Compatibilité** : pas de `light-dark()` dans le CSS (couleurs absentes avant iOS 17.5) ni de « lookbehind » `(?<=…)` ou `(?<!…)` dans les expressions régulières d'`index.html` (toute l'appli tombait avant iOS 16.4). Les couleurs sont deux jeux de variables, `:root` et `:root[data-theme=dark]` ; le script pose toujours `data-theme`.
  - Navigation : barre flottante en bas sur téléphone et tablette, barre en haut à partir de 1024 px. La pastille J- de l'en-tête ouvre le compte à rebours et les prochaines dates.
  - Brief : carte Match, « L'essentiel en 30 sec » (1er titre de `TICKER` + story), radar des sondages (les filtres estompent les autres bulles sans les retirer), Repères (`TLDR`, phrases entières avec la mention du sondage), À la une (3 actus, sans répéter celle du Flash).
  - Candidats et Actus : `.fbar`, barre de filtres collante d'une seule ligne (56 px) ; la recherche s'ouvre sur toute la largeur quand on la touche.
  - Match : `bindDrag` (geste), `answer` (carte qui part dans `#deckfx`), `#live` (podium discret à côté de la barre d'avancement), `fitDeck` (texte plus petit si la question est longue sur un petit écran). Le défilement vertical reste au navigateur et un geste interrompu ne répond jamais.
  - Sondages : colonnes fixes et chiffres à chasse fixe (`tabular-nums`) ; mention légale courte toujours visible sous chaque sondage.
  - Actus : le fil montre image, rubrique, date, titre et extrait ; le texte complet, « pourquoi c'est important » et les sources sont sur la page de l'actu.
  - Typographie : les espaces insécables (devant ? ! : ; » % €, dans les milliers) sont posées à l'affichage, rien à saisir dans les données.
- **Accessibilité** : lien « Aller au contenu », annonce de la rubrique (`#routeann`) et focus sur son titre, contour de focus visible, cibles d'au moins 44 px, bouton « revenir en haut », animations coupées si l'appareil le demande.
- **Affichage progressif** : explications derrière les boutons « ? » (tiroirs), candidats non testés et anciens duels derrière « Voir les… », liens `data-to` vers la bonne section (ex. `m-match`, `agenda`).
- **Mouvement (déc. 2026)** : changement de rubrique direct, sans fondu ni transition native (ils provoquaient un flash blanc), avec un léger glissement ; les titres ne s'animent qu'au premier chargement ; apparitions progressives au défilement (`reveal()`, classe `.rv`, seulement pour ce qui est sous l'écran) ; micro-interactions au survol et au toucher ; sur téléphone, le dock affiche le nom de chaque rubrique (icônes seules si l'écran est très court). Tout est coupé si l'appareil demande moins d'animations. Aucune nouvelle couleur.
- **Navigation (structure V3, déc. 2026)** : 5 rubriques dans `#nav` : Brief, Candidats, Match, Actus, Voter. Candidats et Positions sont regroupés (sous-onglets `.rsw` en haut des deux pages), de même qu'Actus et Sondages. Toutes les anciennes adresses restent valables (#positions, #echiquier, #pourtoi, #themes, #duel, #sondages, #methode, #faq) : la rubrique parente est simplement mise en surbrillance. Sur ordinateur (≥ 1024 px), `#nav` est une barre en haut, centrée ; en dessous, une barre flottante en bas de l'écran.
- **Signalements** : formulaire Tally « Signaler un problème » (https://tally.so/r/8NKV75, constante `SIGNAL`), lié depuis le pied de page, la page Méthode, les mentions, chaque actu et chaque fiche candidat ; la page concernée est transmise dans le paramètre `page`. C'est un simple lien (aucun script Tally sur le site).
- `GLOSS` : le lexique (rubrique Voter). Dans les actus, la 1re occurrence de chaque mot du lexique devient cliquable et ouvre sa définition : ajouter ici tout mot technique qui revient souvent (définition courte, neutre et exacte).
- `MAIN` : les candidats comparés dans le Match (les principaux candidats ; le nombre affiché sur la page s'adapte tout seul).
- `POLLS.<clé>.sc` (optionnel) : nombre de scénarios (listes de candidats) testés par l'enquête. Il sert à l'explication « Comment lire les fourchettes ? » sous l'hémicycle : une fourchette va du score le plus bas au plus haut d'un candidat selon les scénarios ; ce n'est ni une moyenne ni la marge d'erreur. À mettre à jour si on change d'enquête de référence.
- `NEWS` : le fil d'actus (`id` unique et court en minuscules sans accents, par exemple `lecornu-annonce-2-milliards`, date, rubrique, titre, résumé, pourquoi c'est important, sources). Chaque actu a sa propre page à l'adresse `#actu-<id>` ; ne jamais changer l'`id` d'une actu existante, sinon les liens partagés cassent. **Ne jamais retirer une actu** : le fil affiche les 25 plus récentes, les plus anciennes restent accessibles par le bouton « Voir les actus plus anciennes » et par leur lien. Ajouter les nouvelles actus en tête de `NEWS`
- `AGENDA`, `AGG` (agrégateurs), `DUELS` (seconds tours), `MOOD` (chiffres d'opinion)
- **Page Sondages, dans l'ordre** : « L'essentiel » (4 lignes écrites **automatiquement** à partir de `AGG`, `AGG_C` et `DUELS` : rien à rédiger à la main), « 3 mots pour tout comprendre » (moyenne, fourchette, marge d'erreur), la moyenne des agrégateurs, le détail du dernier grand sondage (`POLL_DEF`), les duels de second tour, l'humeur du pays. `AGG` : [site, date, % du 1er candidat de `AGG_C`, % du 2e, % du 3e, adresse] ; `AGG_C` liste les 3 candidats des colonnes (à changer si le trio de tête change). `DUELS` : [candidat A, % A, candidat B, % B, clé `POLLS`] ; les duels sont regroupés par enquête, et chaque clé doit exister dans `POLLS`. Garder le même candidat à gauche pour qu'on puisse comparer les lignes. Le TLDR doit reprendre les mêmes chiffres que les agrégateurs.
- `Q` : les affirmations du quiz Match et la position de chaque candidat (`1` d'accord, `-1` contre, absent = pas de position publique)
- `ELECTION` et `ELECTION2` : les dates du 1er et du 2nd tour. La pastille J-, le compte à rebours et les textes du tiroir en découlent (après le 1er tour, ils passent au 2nd). Si une date change un jour, décaler en même temps `BLK`, `RES_T`, `ICS_EV`, l'agenda, la FAQ et la carte des parrainages : le garde-fou liste ce qui manque.
- `TICKER` : les titres « Flash info » (4 ou 5 titres courts : rubrique, titre, lien, clé `POLLS` si c'est un sondage). **Seul le 1er s'affiche**, en grand, dans « L'essentiel en 30 sec » du Brief : ce doit être l'info la plus importante, avec un lien `#actu-<id>` (« À la une » évite alors de la répéter). Les suivants sont la réserve : si le 1er est masqué la veille d'un vote (sondage), le suivant prend sa place. Il n'y a plus de bandeau défilant depuis la V9
- `FAQ` : la page « Questions fréquentes » (#faq, lien depuis Voter et le bas des pages) : [groupe, [[question, réponse en HTML], …]]. Réponses courtes et neutres avec un lien officiel (service-public.gouv.fr, info.gouv.fr…). **Si une date ou une règle change** (dates de l'élection, date limite d'inscription, parrainages, liste officielle des candidats), mettre à jour la FAQ en même temps que `AGENDA` et la carte « Voter 101 ». Le site génère aussi automatiquement, à partir de `FAQ`, les données structurées FAQPage lues par Google.
- `STORY` : la story du jour (date `d` et 4 à 6 écrans `slides`, jamais plus de 6 : le soir, un nouvel écran remplace l'écran d'actu le moins important s'il y en a déjà 6 : `k` sur-titre, `h` titre, `t` texte, `bg` couleur, `n` id de l'actu de `NEWS` dont parle l'écran : le bouton « Voir plus » ouvre sa page ; sinon `go` lien vers une rubrique)
- `PROFILS` : « Ce que ça change pour toi », les mesures de chaque candidat par profil (lycéen, étudiant, jeune actif ; la retraite reprend le thème Retraites)

Pas de build, pas de dépendance : on modifie, on commit, c'est en ligne.

*Données arrêtées au 15 décembre 2026.*
