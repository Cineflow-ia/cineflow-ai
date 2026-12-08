# CineFlow AI — Feuille de route Film-to-Film

## Orientation validée

- Produit prioritaire : transformation Film-to-Film.
- Interface : studio professionnel, responsive (mobile et ordinateur).
- Parcours principal : importer une vidéo, définir la transformation, lancer le traitement, suivre sa progression, prévisualiser et exporter le résultat.

## État actuel constaté

Le dépôt contient une application Next.js très minimale :
- une page d'accueil statique ;
- une route API vidéo qui envoie un prompt à Agnes AI ;
- aucune interface d'import de vidéo ;
- aucun stockage de fichiers ou de projets ;
- aucun traitement vidéo découpé en séquences ;
- aucun suivi durable des tâches ni assemblage final.

La route actuelle génère une courte séquence (121 images à 24 images/seconde, soit environ 5 secondes). Elle ne constitue donc pas encore un moteur de transformation d'un film complet.

## Architecture cible

### 1. Studio de création
- Import MP4/MOV avec validation du format, de la taille et de la durée.
- Lecture des métadonnées : durée, résolution, fréquence d'images et format.
- Lecteur de prévisualisation de la vidéo source.
- Réglages : description de la transformation, personnages à remplacer, style visuel, conservation des décors/cadrages/mouvements, format de sortie, langue, voix et sous-titres.
- Consentement/confirmation des droits sur la vidéo importée.

### 2. Pipeline Film-to-Film
1. Réception sécurisée du fichier et création d'un projet.
2. Analyse de la vidéo et extraction d'une timeline.
3. Découpage en segments avec chevauchement contrôlé.
4. Analyse des scènes, personnages, vêtements, décors et continuité.
5. Génération/transformation des segments avec un fournisseur vidéo compatible.
6. Contrôle de cohérence et nouvelle tentative des segments en échec.
7. Assemblage, synchronisation audio, voix, musique et sous-titres.
8. Export MP4 et création d'un lien de téléchargement.

Les vidéos longues seront traitées par lots/segments, avec limites explicites selon le stockage, le fournisseur, les quotas et le coût. Une durée infinie ne peut pas être garantie.

### 3. Services backend à construire
- API de création de projet et d'upload direct vers un stockage objet.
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
- Suppression des fichiers selon une politique de conservation.
- Demander à l'utilisateur de confirmer qu'il possède les droits ou autorisations nécessaires. Ne pas faciliter la copie non autorisée d'œuvres protégées ; proposer une adaptation originale lorsque les droits ne sont pas établis.

## Plan de réalisation

### Phase 1 — Fondations
- Définir le fournisseur vidéo et vérifier son API réelle : upload, transformation vidéo-vers-vidéo, durée maximale, références vidéo, cohérence des personnages, statut, téléchargement, quotas et tarifs.
- Choisir stockage objet, base de données et système de tâches.
- Remplacer la page statique par le studio professionnel.
- Définir les contrats API et les statuts de traitement.

### Phase 2 — MVP Film-to-Film
- Import d'une vidéo courte et prévisualisation.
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

- L'utilisateur peut importer et prévisualiser une vidéo autorisée.
- Les paramètres sont enregistrés dans un projet.
- Le backend valide le fichier et lance un traitement réel auprès d'un fournisseur vérifié.
- L'utilisateur voit les étapes et les erreurs sans perdre son projet.
- Le résultat peut être prévisualisé et exporté.
- Les secrets API ne sont jamais exposés au client.

## Points non confirmés à ce stade

Le code existant mentionne Agnes AI et le modèle `agnes-video-v2.0`, mais le dépôt ne prouve pas que ce service accepte une vidéo source pour une transformation Film-to-Film. Il faut vérifier cette capacité et le schéma exact de l'API avant de connecter le parcours d'import à la génération. Ne pas présenter une interface de démonstration comme un moteur opérationnel.
