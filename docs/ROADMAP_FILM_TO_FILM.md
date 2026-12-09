# CineFlow AI — Feuille de route Film-to-Film

## Orientation validée

- Produit prioritaire : transformation Film-to-Film.
- Interface : studio professionnel, responsive (mobile et ordinateur).
- Stratégie fournisseurs : phase d'exploration multi-fournisseurs. Aucun fournisseur exclusif n'est choisi pour le moment.
- Agnes AI reste intégré et doit être conservé comme fournisseur disponible.
- Priorité de démarrage : utiliser les crédits gratuits et essais disponibles, sans déclencher de dépense payante automatique.
- Parcours : importer une vidéo OU fournir un lien vidéo accessible, définir la transformation, lancer le traitement, suivre sa progression, prévisualiser et exporter le résultat.

## État actuel constaté

Le dépôt contient une application Next.js très minimale :
- une page d'accueil statique ;
- une route API vidéo qui envoie un prompt à Agnes AI ;
- aucune interface d'import de vidéo ;
- aucun stockage de fichiers ou de projets ;
- aucun traitement vidéo découpé en séquences ;
- aucun suivi durable des tâches ni assemblage final.

La route actuelle génère une courte séquence (121 images à 24 images/seconde, soit environ 5 secondes). Elle ne constitue donc pas encore un moteur de transformation d'un film complet.

## Stratégie fournisseurs — tester sans engagement

### Principes
- Ne pas désigner de fournisseur principal/exclusif maintenant.
- Conserver Agnes AI et son adaptateur.
- Ajouter les autres fournisseurs comme adaptateurs indépendants et activables seulement après configuration de leur clé.
- Afficher avant chaque génération le fournisseur, le modèle, le coût estimé et le solde de crédits disponible si l'API l'expose.
- Mode « crédits gratuits uniquement » activé par défaut : bloquer une demande si elle risque d'être facturée ou si le solde gratuit est insuffisant. Aucun achat ni dépassement automatique.
- Faire d'abord des tests courts, à faible résolution et sur des vidéos dont l'utilisateur possède les droits.
- Comparer qualité, cohérence, limites, latence, disponibilité, coût et conditions de licence.

### Agnes AI — à conserver
- Le code actuel utilise `agnes-video-v2.0`.
- La route actuelle demande une génération de 121 images à 24 fps, soit environ 5 secondes.
- Le dépôt ne prouve pas encore que l'API accepte une vidéo source pour du vrai Video-to-Video.
- Ne pas supprimer ni remplacer ce code ; le garder comme adaptateur distinct et vérifier son comportement avec la documentation et un test contrôlé.

### AIVeed API — essai gratuit possible, capacité V2V à confirmer
- La documentation officielle annonce jusqu'à 200 crédits gratuits pour les nouveaux comptes vérifiés.
- La documentation indique qu'un compte gratuit peut faire un seul rendu vidéo avec les options compatibles avec ce solde ; le quickstart donne un exemple Seedance V1 Pro 480p/5s à 30 crédits.
- L'API documente génération vidéo, images, audio, jobs et URLs de résultat.
- Les pages consultées mentionnent références vidéo pour certains modèles et des suppléments de crédits, mais il faut confirmer précisément quels modèles acceptent une vidéo source et s'il s'agit d'un vrai endpoint Video-to-Video utilisable pour notre cas.
- À tester avec les crédits de bienvenue uniquement, sans achat.

### Runway Dev API — candidat technique, pas gratuit par défaut
- La documentation officielle expose `POST /v1/video_to_video`.
- La tarification API est à l'usage ; la documentation indique 1 crédit = 0,01 USD et des frais à la seconde selon le modèle.
- Ne pas utiliser en mode gratuit ni lancer de requête facturable sans crédit gratuit confirmé et autorisation explicite.
- À garder dans la liste d'essais futurs, pas à sélectionner maintenant.

### VACE / Wan — piste open source à étudier
- VACE annonce Video-to-Video et Masked Video-to-Video, dont des fonctions de remplacement/édition d'éléments.
- Les poids et le code sont disponibles publiquement ; certains modèles listés sont sous Apache-2.0, d'autres sous licences différentes. Vérifier la licence du modèle exact avant usage commercial.
- « Open source » ne signifie pas calcul gratuit : il faut une machine GPU suffisamment puissante ou un hébergeur qui peut facturer l'inférence.
- Étudier une démonstration courte sur une instance communautaire ou une machine GPU temporaire, sans présumer d'un hébergement gratuit permanent.

### Hugging Face Inference Providers
- La documentation tarifaire indique que le quota gratuit des comptes Free peut être nul ou très limité selon la version actuelle de la documentation et qu'il faut vérifier le solde du compte.
- Ne pas compter sur Hugging Face comme fournisseur gratuit de Film-to-Film sans identifier un modèle vidéo compatible, un endpoint disponible et un quota confirmé.

## Architecture cible

### Importation par lien — exigence produit ajoutée
- Dans le studio Film-to-Film, proposer deux méthodes équivalentes : téléverser un fichier vidéo OU coller un lien vidéo.
- Accepter les URL directes HTTPS vers un fichier vidéo accessible, après validation serveur stricte.
- Accepter les liens de partage des réseaux sociaux uniquement dans les limites des intégrations officielles et des droits d'accès.
- Distinguer « prévisualiser/embarquer » une vidéo de « récupérer le fichier source pour le transformer » : une API oEmbed fournit généralement un lecteur intégré et des métadonnées, pas le fichier vidéo téléchargeable.
- TikTok documente un lecteur intégré et une API oEmbed ; Meta documente également oEmbed pour les vidéos publiques Facebook et Instagram. Cela ne donne pas automatiquement le droit ni la capacité de télécharger le média source.
- Si le lien social ne permet qu'un aperçu, afficher clairement cette limite et proposer à l'utilisateur d'importer le fichier qu'il est autorisé à utiliser ou de connecter une intégration officielle compatible.
- Ne jamais contourner les comptes privés, restrictions de téléchargement, DRM, authentification ou conditions des plateformes.
- Le backend doit prévenir les attaques SSRF : autoriser HTTPS uniquement, bloquer les IP privées/locales et les redirections dangereuses, vérifier le type réel et la taille du média, limiter les domaines et le temps de réponse.

### 1. Studio de création
- Deux moyens d'apporter la vidéo : téléverser un fichier MP4/MOV depuis l'appareil ou coller un lien vidéo.
- Lecteur de prévisualisation, métadonnées et validation avant traitement.
- Pour un lien, accepter en priorité une URL directe HTTPS vers un fichier vidéo ou une URL temporaire autorisée.
- Un lien de partage YouTube, TikTok, Instagram ou Facebook n'est pas nécessairement un fichier vidéo accessible. Ne pas contourner connexion, contrôle d'accès, DRM, restrictions de téléchargement ou conditions d'utilisation. Dans ces cas, demander à l'utilisateur de téléverser le fichier qu'il est autorisé à utiliser, ou prévoir une intégration officielle lorsque la plateforme l'autorise.
- Réglages : description de la transformation, personnages à remplacer, style visuel, conservation des décors/cadrages/mouvements, format de sortie, langue, voix et sous-titres.
- Consentement/confirmation des droits sur la vidéo importée.

### Décisions produit validées — expérience utilisateur Film-to-Film

Ces règles sont désormais des exigences produit et doivent guider l'interface, les API, le pipeline IA et les tests d'acceptation.

### Personnages : automatique OU contrôlé par l'utilisateur
- Mode par défaut recommandé : « Laisser l'IA choisir ». L'IA détecte les personnages présents, propose des remplaçants adaptés au contexte et maintient une identité visuelle cohérente d'une scène à l'autre.
- Mode personnalisé : l'utilisateur peut sélectionner le personnage à remplacer, importer une image de référence ou décrire le nouveau personnage.
- Les deux modes doivent coexister. L'utilisateur peut choisir le mode pour chaque projet et, à terme, pour chaque personnage.
- Avant génération, afficher clairement les personnages détectés et les remplacements proposés afin que l'utilisateur puisse les confirmer ou les corriger.
- Ne pas promettre une identité parfaite : la cohérence dépend du modèle, des références disponibles et des changements de scène. Prévoir un contrôle qualité et la possibilité de relancer un segment.

### Montage : automatique par défaut, avancé facultatif
- L'expérience standard ne doit pas ressembler à un logiciel de montage professionnel.
- L'IA analyse, découpe, transforme, assemble et synchronise automatiquement les segments.
- L'utilisateur suit une progression, consulte les scènes et prévisualise le résultat sans manipuler une timeline.
- Un espace de montage avancé reste facultatif, masqué derrière une action explicite « Ouvrir le montage avancé ».
- Cet espace pourra permettre de réordonner, couper, remplacer ou relancer des segments. Il ne doit jamais être requis pour terminer un projet.

### Fidélité au film source : priorité maximale
- Conserver autant que possible l'ordre des scènes, les actions, les décors, les cadrages, les mouvements de caméra, le rythme, les vêtements et les expressions.
- Ne modifier que les éléments demandés, en particulier les personnages et le style si l'utilisateur l'a demandé.
- Préserver la bande-son et les dialogues d'origine par défaut lorsque les droits et les capacités techniques le permettent ; proposer séparément leur modification.
- Utiliser l'analyse temporelle, les images de référence, les chevauchements de segments et les contrôles de continuité pour limiter les ruptures.
- Si le fournisseur ne peut pas préserver un élément, l'indiquer et proposer un aperçu ou une alternative avant de poursuivre.
- « Fidélité maximale » est un objectif de traitement et de contrôle qualité, pas une garantie de reproduction pixel par pixel.

### Parcours standard validé
1. L'utilisateur importe une vidéo qu'il est autorisé à transformer.
2. L'IA analyse automatiquement les scènes et détecte les personnages.
3. L'utilisateur choisit soit la sélection automatique des nouveaux personnages, soit le mode personnalisé (photo ou description).
4. L'IA affiche un résumé des transformations proposées et les éléments qui seront préservés.
5. L'utilisateur confirme le projet et les paramètres.
6. L'IA exécute le pipeline et assemble le film sans exiger de montage manuel.
7. L'utilisateur prévisualise le résultat, demande éventuellement des corrections, puis exporte.
8. Les commandes de montage avancé restent optionnelles.

## 2. Pipeline Film-to-Film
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
- Interface fournisseur commune et adaptateurs indépendants (Agnes AI, AIVeed, Runway, VACE/hébergement compatible).
- Registre des fournisseurs avec capacité V2V vérifiée/non vérifiée, limites et coûts.
- Garde-fou crédits : mode gratuit uniquement, estimation obligatoire, blocage des coûts payants par défaut.
- API de lancement de traitement.
- File de tâches asynchrones et workers.
- API de progression et de reprise après échec.
- Stockage des états, segments, sorties et métadonnées.
- API de prévisualisation et d'export.

### 4. Modèle de données minimal
- Project : propriétaire, nom, statut, paramètres, source, durée, format.
- Segment : projet, timecode début/fin, statut, entrée, sortie, erreurs.
- Job : étape, progression, tentatives, dates, fournisseur.
- ProviderConfig : nom, état de connexion, capacités confirmées, règles de facturation, mode gratuit.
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

### Phase 1 — Fondations et essais gratuits
- Garder Agnes AI.
- Créer un registre/adaptateur multi-fournisseurs.
- Vérifier les crédits disponibles et les capacités réelles avant tout test.
- Commencer par AIVeed avec son crédit de bienvenue si l'utilisateur crée/autorise un compte et fournit la clé.
- Étudier VACE/Wan comme piste auto-hébergée et tester les démos publiques avec les limites de quota.
- Documenter les résultats réels ; ne pas choisir de fournisseur exclusif.
- Construire le studio professionnel, import, URL directe, stockage et contrats API.

### Phase 2 — MVP Film-to-Film
- Import d'une vidéo courte ou URL directe autorisée et prévisualisation.
- Paramètres de transformation et création de projet.
- Traitement d'un segment par chaque fournisseur dont la capacité V2V est confirmée.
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
- Aucun appel payant ne part sans consentement explicite ; le mode crédits gratuits uniquement est actif par défaut.

## Références consultées
- Runway API Video-to-Video : https://docs.dev.runwayml.com/api/
- Runway API Pricing : https://docs.dev.runwayml.com/guides/pricing/
- AIVeed Quickstart : https://api.aiveed.io/docs/quickstart
- AIVeed Pricing : https://api.aiveed.io/docs/pricing
- VACE repository : https://github.com/ali-vilab/VACE
- Wan2.2 repository : https://github.com/Wan-Video/Wan2.2
- Hugging Face Inference Providers pricing : https://huggingface.co/docs/inference-providers/pricing


## Mise en œuvre — import vidéo privé (décembre 2026)

- Dépendance `@vercel/blob` ajoutée pour les transferts directs depuis le navigateur.
- Route `POST /api/upload/video` créée avec génération de jeton d'import côté serveur, stockage privé, types vidéo autorisés (MP4, QuickTime/MOV, WebM), multipart et plafond applicatif de 2 Go.
- La route exige un cookie de session `cineflow_session` signé en HMAC SHA-256 et vérifie son expiration. Le secret serveur attendu est `CINEFLOW_SESSION_SECRET`.
- Le jeton de stockage n'est délivré que si la session est valide et si le stockage est configuré via `BLOB_READ_WRITE_TOKEN`.
- Le navigateur envoie le fichier directement vers le stockage Blob en mode privé et affiche le progrès de transfert. Le secret Blob ne doit jamais être exposé au navigateur.
- Les fichiers sont acceptés dans le préfixe `cineflow/source/` et reçoivent un suffixe aléatoire.
- L'interface limite la sélection à 2 Go et vérifie le type MIME déclaré. Une validation serveur du contenu réel (signature du fichier, durée, codec, analyse antivirus si nécessaire) reste obligatoire avant tout traitement IA.
- L'authentification utilisateur n'est pas encore construite dans l'application. En conséquence, l'import sécurisé restera bloqué (401) tant qu'un fournisseur de connexion ne délivre pas le cookie signé attendu. Ne pas contourner cette protection par un mode anonyme.
- Le stockage privé Vercel Blob doit être créé et relié au projet pour fournir `BLOB_READ_WRITE_TOKEN`. La tarification et les limites du plan doivent être vérifiées avant activation ; aucun service de stockage ne doit être supposé gratuit.
- Aucun rendu IA, appel Agnes/AIVeed ou débit de crédits n'est déclenché par le transfert.

### Format du cookie de session attendu

Le cookie HTTP-only `cineflow_session` doit contenir `base64url(JSON.stringify({sub: userId, exp: unixSeconds})).base64url(HMAC_SHA256(payload, CINEFLOW_SESSION_SECRET))`. Il doit être émis uniquement après authentification réelle, avec les attributs `HttpOnly; Secure; SameSite=Lax; Path=/`. Ne jamais permettre au navigateur de signer lui-même ce cookie.

### Prochaine étape technique

1. Choisir et intégrer un fournisseur d'authentification pour émettre/valider les sessions.
2. Créer le stockage Blob privé et configurer les variables côté Vercel.
3. Ajouter une table de projets et d'assets pour rattacher chaque blob à son propriétaire.
4. Valider les octets réels de la vidéo, extraire durée/résolution/codec et créer le projet.
5. Seulement ensuite, proposer l'analyse de scènes et un fournisseur Video-to-Video vérifié.


## Mise en œuvre — authentification et projets (décembre 2026)

### Code ajouté sur la branche de développement
- Supabase Auth avec connexion par lien e-mail à usage unique (/connexion) et callback PKCE (/auth/callback).
- Clients Supabase navigateur et serveur utilisant des cookies sécurisés via @supabase/ssr.
- proxy.js rafraîchit la session côté serveur avec auth.getClaims().
- La route d'import vidéo vérifie maintenant l'identité avec supabase.auth.getUser() ; l'ancien cookie HMAC artisanal n'est plus utilisé.
- API /api/projects : liste et crée des projets appartenant à l'utilisateur connecté.
- Page /mes-projets : historique des projets personnels.
- Migration SQL supabase/migrations/0001_cineflow_projects.sql : tables projects et assets, index et politiques RLS.
- Après un upload Blob réussi, le studio crée un projet et rattache l'asset au propriétaire.
- Les projets Prompt-to-Film peuvent aussi être enregistrés, même si leur moteur de rendu n'est pas encore connecté.

### Configuration manuelle indispensable avant utilisation
1. Créer un projet Supabase.
2. Exécuter la migration supabase/migrations/0001_cineflow_projects.sql dans le SQL Editor Supabase.
3. Dans Vercel Preview, ajouter NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
4. Dans Supabase Auth > URL Configuration, définir l'URL Preview comme URL de site et autoriser https://<domaine-preview>/auth/callback dans les Redirect URLs.
5. Activer le fournisseur e-mail et configurer les modèles/limites d'envoi selon le compte Supabase.
6. Créer et connecter un Vercel Blob Store privé au projet Preview afin que BLOB_READ_WRITE_TOKEN soit disponible.
7. Redéployer la branche Preview puis tester inscription, confirmation e-mail, création de projet, import et isolation entre deux comptes.

### Limites connues
- Aucun compte Supabase n'a été créé par le code ; les identifiants de projet et secrets ne sont pas connus et ne doivent pas être inventés.
- L'authentification et la persistance restent inactives tant que les variables et la migration ne sont pas configurées.
- Les liens sociaux restent des sources enregistrées/identifiées, pas un fichier vidéo récupéré automatiquement.
- Le contenu du Blob doit encore passer par une validation réelle (signature MIME, durée, codecs et taille réelle) avant analyse IA.
- Aucun rendu IA, appel facturable Agnes/AIVeed ou achat de stockage n'est déclenché par cette étape.
