# CineFlow AI — Feuille de route Film-to-Film

## Orientation validée

- Produit prioritaire : transformation Film-to-Film.
- Interface : studio professionnel, responsive (mobile et ordinateur).
- Parcours principal : importer une vidéo OU fournir un lien vidéo accessible, définir la transformation, lancer le traitement, suivre sa progression, prévisualiser et exporter le résultat.

## État actuel constaté

Le dépôt contient une application Next.js très minimale :
- une page d'accueil statique ;
- une route API vidéo qui envoie un prompt à Agnes AI ;
- aucune interface d'import de vidéo ;
- aucun stockage de fichiers ou de projets ;
- aucun traitement vidéo découpé en séquences ;
- aucun suivi durable des tâches ni assemblage final.

La route actuelle génère une courte séquence (121 images à 24 images/seconde, soit environ 5 secondes). Elle ne constitue donc pas encore un moteur de transformation d'un film complet.

## Fournisseurs vidéo — présélection à valider

### Runway API — candidat principal pour le prototype Film-to-Film
- La documentation officielle expose un endpoint Video-to-Video et une API d'upload de fichiers.
- La documentation de tarification consultée indique un coût à la seconde ; l'endpoint vidéo-vers-vidéo est limité à une courte entrée (jusqu'à 10 secondes selon la documentation de prix consultée).
- Le plan gratuit de l'application Runway mentionne des crédits ponctuels pour tester des outils, mais cela ne signifie pas que l'API développeur Film-to-Film est gratuite.
- À vérifier avant intégration : accès API du compte, formats/durée acceptés, procédure d'upload, prix exact et droits d'utilisation commerciale.

### AIVEED — candidat pour un test API à faible coût
- Le site annonce jusqu'à 200 crédits gratuits pour les nouveaux comptes et une possibilité de faire un premier essai API.
- Les informations consultées mettent en avant text-to-video, image-to-video, références et extension vidéo ; elles ne prouvent pas encore un véritable endpoint vidéo-vers-vidéo adapté à notre besoin.
- Ne pas le sélectionner pour Film-to-Film avant validation explicite de cette capacité.

### Agnes AI — fournisseur actuel à conserver provisoirement
- Le code existant envoie un prompt et demande une courte génération.
- Le dépôt ne prouve pas que l'API accepte une vidéo source pour la transformer.
- Ne pas supprimer l'intégration avant d'avoir validé un remplaçant.

### Règle de sélection
Aucun fournisseur n'est déclaré « gratuit et adapté » avant un test réel. Comparer : vidéo source acceptée, durée maximale, cohérence, qualité, coût par seconde, crédits d'essai, stockage, latence, disponibilité au Bénin et licence commerciale. Concevoir un adaptateur fournisseur pour pouvoir en changer.

## Architecture cible

### 1. Studio de création
- Deux moyens d'apporter la vidéo : téléverser un fichier MP4/MOV depuis l'appareil ou coller un lien vidéo.
- Lecteur de prévisualisation, métadonnées et validation avant traitement.
- Pour un lien, accepter en priorité une URL directe HTTPS vers un fichier vidéo ou une URL temporaire autorisée.
- Un lien de partage YouTube, TikTok, Instagram ou Facebook n'est pas nécessairement un fichier vidéo accessible. Ne pas contourner connexion, contrôle d'accès, DRM, restrictions de téléchargement ou conditions d'utilisation. Dans ces cas, demander à l'utilisateur de téléverser le fichier qu'il est autorisé à utiliser, ou prévoir une intégration officielle lorsque la plateforme l'autorise.
- Réglages : description de la transformation, personnages à remplacer, style visuel, conservation des décors/cadrages/mouvements, format de sortie, langue, voix et sous-titres.
- Consentement/confirmation des droits sur la vidéo importée.

### 2. Pipeline Film-to-Film
1. Réception sécurisée du fichier ou récupération contrôlée d'une URL directe autorisée.
2. Création d'un projet et analyse des métadonnées.
3. Analyse de la vidéo et extraction d'une timeline.
4. Découpage en segments avec chevauchement contrôlé.
5. Analyse des scènes, personnages, vêtements, décors et continuité.
6. Génération/transformation des segments avec un fournisseur vidéo compatible.
7. Contrôle de cohérence et nouvelle tentative des segments en échec.
8. Assemblage, synchronisation audio, voix, musique et sous-titres.
9. Export MP4 et création d'un lien de téléchargement.

Les vidéos longues seront traitées par lots/segments, avec limites explicites selon le stockage, le fournisseur, les quotas et le coût. Une durée infinie ne peut pas être garantie.

### 3. Services backend à construire
- API de création de projet et d'upload direct vers un stockage objet.
- API d'import depuis une URL avec liste de domaines autorisés, blocage des IP privées/locales, validation du type réel de fichier, limite de taille et de durée, délais d'expiration et protection SSRF.
- Adaptateur fournisseur indépendant de l'interface.
- API de lancement de traitement.
- File de tâches asynchrones et workers.
- API de progression et de reprise après échec.
- Stockage des états, segments, sorties et métadonnées.
- API de prévisualisation et d'export.

### 4. Modèle de données minimal
- Project : propriétaire, nom, statut, paramètres, source, durée, format.
- Segment : projet, timecode début/fin, statut, entrée, sortie, erreurs.
- Job : étape, progression, tentatives, dates, fournisseur.
- Asset : type, emplacement de stockage, taille, durée, métadonnées.

### 5. Sécurité et droits
- Clés fournisseurs uniquement côté serveur, jamais dans le navigateur.
- Contrôle d'accès par propriétaire de projet.
- Validation réelle des fichiers et limites de taille/durée.
- URLs de stockage temporaires et sécurisées.
- Ne jamais télécharger automatiquement un contenu privé ou protégé depuis un réseau social.
- Suppression des fichiers selon une politique de conservation.
- Demander à l'utilisateur de confirmer qu'il possède les droits ou autorisations nécessaires. Ne pas faciliter la copie non autorisée d'œuvres protégées ; proposer une adaptation originale lorsque les droits ne sont pas établis.

## Plan de réalisation

### Phase 1 — Fondations
- Créer un test comparatif réel des fournisseurs, en commençant par Runway Video-to-Video.
- Vérifier l'upload et le traitement d'une courte vidéo autorisée.
- Vérifier les coûts avant chaque génération.
- Choisir stockage objet, base de données et système de tâches.
- Remplacer la page statique par le studio professionnel.
- Définir les contrats API et les statuts de traitement.

### Phase 2 — MVP Film-to-Film
- Import d'une vidéo courte ou URL directe autorisée et prévisualisation.
- Paramètres de transformation et création de projet.
- Traitement d'un segment via le fournisseur validé.
- Suivi du job et affichage des erreurs.
- Prévisualisation et export du résultat.

### Phase 3 — Vidéos longues
- Découpage automatique en segments.
- Continuité des personnages et des scènes entre segments.
- Reprise après interruption, assemblage et synchronisation audio.
- Quotas, estimation des coûts et progression globale.

### Phase 4 — Production
- Comptes utilisateurs, historique, stockage durable.
- Paiements et plans d'utilisation.
- Observabilité, tests, sécurité, sauvegardes et déploiement.

## Critères d'acceptation du premier MVP

- L'utilisateur peut importer ou fournir un lien direct vers une vidéo autorisée et la prévisualiser.
- Les paramètres sont enregistrés dans un projet.
- Le backend valide la source et lance un traitement réel auprès d'un fournisseur vérifié.
- L'utilisateur voit les étapes et les erreurs sans perdre son projet.
- Le résultat peut être prévisualisé et exporté.
- Les secrets API ne sont jamais exposés au client.

## Points non confirmés à ce stade

Le code existant mentionne Agnes AI et le modèle `agnes-video-v2.0`, mais le dépôt ne prouve pas que ce service accepte une vidéo source pour une transformation Film-to-Film. Runway documente un endpoint vidéo-vers-vidéo et un endpoint d'upload ; c'est le premier candidat à tester, sans présumer de l'accès gratuit. AIVEED annonce des crédits d'essai, mais la capacité vidéo-vers-vidéo doit être confirmée. Ne pas présenter une interface de démonstration comme un moteur opérationnel.
