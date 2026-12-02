# Section d’honneur de la fondatrice
- [x] Retoucher le portrait : tenue et foulard émeraude, broderies dorées, visage préservé.
- [x] Ajouter la biographie bilingue, la citation et la moralité sur l’accueil et dans le Patrimoine.
- [x] Ajouter l’écoute et conserver la transcription écrite visible (audio reçu avec succès).
- [x] Vérifier les deux emplacements sur téléphone et ordinateur, sans modifier les hommages.

# Icône officielle et sauvegarde GitHub
- [x] Remplacer l’icône portrait par l’arbre émeraude et or envoyé par Aissata.
- [x] Générer et installer les icônes portrait 512/192 et le favicon.
- [x] Vérifier le manifeste et les fichiers servis.
- [ ] Sauvegarder le code complet vers pulaar-explorer, branche main — 287 fichiers envoyés et commit préparé ; mise à jour de main non autorisée par l’utilisateur.

# Choix des langues et variantes
- [x] Vérifier et enrichir le choix des langues de l’interface et des variantes pulaar (catalogue mondial, langue nommée et traduction espagnole testée).

# Survol cinématique de Sadel
- [x] Générer le survol et la narration Pulaar Fuuta Tooro avec sous-titres dorés.
- [x] Installer la vidéo sur l’accueil, l’Atlas/globe et la fiche Sadel.
- [ ] Vérifier la traduction de l’Encyclopédie, des jeux en famille et de la fiche Sadel dans la langue choisie — non revérifié.
- [ ] Traduire les descriptions des 195 pays et foyers peuls dans la langue choisie et conserver l’écoute en Pulaar — non revérifié.
- [x] Vérifier lecture, sous-titres et affichage sur téléphone et ordinateur.

# Comptes PULAAR
- [x] Ajouter connexion, inscription et récupération du mot de passe.
- [x] Suivre les 15 minutes gratuites et l’état de l’abonnement mensuel par compte.
- [x] Rendre la connexion obligatoire hors introduction, biographie et hommages, avec vérification 12+ et profils prénom/nom/âge.
- [x] Relier mineurs et parents, protéger le PIN parental et les réglages de temps d’écran/progrès.
- [x] Relier le bannissement au compte et vérifier les protections des traitements texte/image/audio.
- [ ] Relier les paiements réels et leur expiration au compte — prestataire non activé sur demande.

# Compatibilité multi-plateforme
- [x] Ajouter les balises Apple et viewport-fit cover.
- [x] Vérifier les encoches et l’affichage téléphone, tablette et ordinateur.
- [x] Ajouter le bandeau multi-écrans et le guide d’installation.
- [x] Créer public/sw.js (fichier servi, non enregistré volontairement pour éviter un cache périmé dans l’aperçu).

# Paiement réel 29,90 € / mois (carte, PayPal, Play Store selon le pays)
- [ ] Activer le prestataire de paiement (carte + moyens locaux), avec renouvellement automatique.
- [ ] Achat Google Play dans l'appli Android (nécessite la console Play de l'utilisatrice).
- [ ] Brancher le bouton « S’abonner » sur un vrai paiement et l’écran de confirmation.
- [ ] Enregistrer l’abonnement en base et débloquer l’application tant qu’il est actif.

# PIN parental & temps d’écran
- [x] Permettre au parent de créer et changer son PIN parental à 4 chiffres.
- [x] Compter le temps d’écran quotidien et bloquer la lecture au-delà de la limite.
- [x] Vérifier l’espace parental sur téléphone et ordinateur.

# Bannissement définitif
- [x] Verrouiller le compte en base dès une infraction (image ou texte) et couper tout accès.
- [x] Afficher l’écran de verrouillage permanent avec le message clair.

# Application native Android & iOS
- [ ] Décider la voie de sortie du navigateur (reprise du TWA Android existant, ou Capacitor).
- [ ] Vérifier l’icône baobab doré sur les deux plateformes.

# Publication
- [x] Lancer le contrôle de sécurité (aucun problème relevé).
- [ ] Publier.

- [x] Minuteur d’essai masqué (seul « Essai terminé · S’abonner » apparaît à la fin)
- [ ] Page admin créée (/admin) — admin auto pour l’e-mail de la fondatrice après confirmation
- [x] Accès mondial : aucun blocage par pays
- [ ] Paiement réel : reporté par l’utilisatrice (« Pas maintenant ») ; Paddle recommandé
- Fichier Android (TWA) vers pulaar-voice-heritage.lovable.app : préparé ; envoi Google Play à faire par l'utilisatrice

# Renommage « Pulaagu »
- [x] Nom retenu et confirmé par l'utilisatrice : Pulaagu.
- [x] Renommer l'application en Pulaagu : titre de page, en-tête, écrans d'accueil, manifeste (name + short_name).
- [x] Garder intacts le logo baobab doré, les icônes et public/.well-known/assetlinks.json.
- [x] Vérifier le renommage : titre de page, en-tête, écrans, manifestes (aperçu 390 px, typecheck, 26 tests).
- [x] Prévenir l'utilisatrice que deux phrases de sa biographie et le titre « Fondatrice & Créatrice de… » portent désormais le nouveau nom (texte restaurable).

# Redéploiement Vercel pour les testeurs
- [ ] Pousser la version sans minuteur vers pulaar-explorer (branche main) pour que Vercel se redéploie.
  - [x] Diff calculé : 67 fichiers à pousser, 1 à supprimer (public/sw.js) ; payload prêt dans /tmp/tree_payload.json.
  - [ ] Envoi refusé par l'utilisatrice (autorisation GitHub non accordée) — attendre son accord ou passer par Publier dans Lovable.
- [x] Comparer l'URL servie par Vercel avec celle attendue par Google Play (TWA) et dire laquelle les testeurs ouvrent.
  - [x] pulaar-explorer-eight.vercel.app et pulaar-voice-heritage.lovable.app servent tous deux l'ancienne version (titre « PULAAR ») et le même assetlinks.json (package app.vercel.pulaar_explorer_eight.twa).
- [x] assetlinks : app.lovable.pulaar_voice_heritage.twa ajoutée (ancienne appli conservée)
