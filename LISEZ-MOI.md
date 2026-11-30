# Ma petite sirène — application cadeau + espace personnel (PWA)

## Ce que contient l'app
1. **Le cadeau** (s'ouvre le 13 décembre 2026 à minuit, code 1313) : lettre, vœux, 18 coquillages (18 raisons), quiz, cartes à gratter, coffre, gâteau.
2. **Son espace personnel**, utilisable toute l'année :
   - 🏠 Accueil : petit mot du jour, prochains événements, statistiques, raccourcis
   - 🖼️ Galerie privée : import de photos, albums, favoris, visionneuse plein écran
   - 📅 Agenda : calendrier mensuel, événements, anniversaires annuels, rappels
   - 📖 Journal : une page par jour, humeur, série d'écriture, recherche
   - 📚 Lectures : livres à lire / en cours / lus, progression par pages, notes, citations, objectif annuel
   - 🎵 Musique : lecteur avec bibliothèque importée (hors ligne) + playlist offerte
   - 💌 Enveloppes « Ouvre quand… » (depuis l'Accueil) : 6 messages à relire selon l'humeur
   - 🔒 Verrou : elle peut choisir son propre code à 4 chiffres (Accueil > Réglages)
   - 💾 Sauvegarde / restauration en un fichier

## 1. Personnaliser (fichier config.js uniquement)
- **from** : remplace "Ton prénom" par ta signature (obligatoire !)
- **since** : date de début de votre histoire (ex. "2025-12-01") pour afficher les jours ensemble
- **letter, wishes, reasons (18 raisons), envelopes, quiz, scratch, chest, finalMessage, dailyMessages** : tous les textes
- Photos des souvenirs du cadeau : dossier photos/ puis photo: "photos/1.jpg"
- Playlist offerte : mets des mp3 dans music/ et complète `songs`
- Test sans attendre la date : ajoute ?preview à l'adresse

## 2. Mettre en ligne (GitHub Pages, gratuit)
1. Nouveau dépôt GitHub (nom discret, public), envoie TOUT le contenu du dossier (index.html à la racine).
2. Settings > Pages > Branch main / root > Save.
3. Lien : https://TON-PSEUDO.github.io/NOM-DU-DEPOT/

## 3. Installer sur SON téléphone (Android / Chrome)
Ouvrir le lien > menu ⋮ > « Installer l'application ». Elle ouvre ensuite en plein écran, même sans internet.
Après toute modification : change VERSION dans sw.js (v2 -> v3...) pour forcer la mise à jour.

## À savoir (honnêtement)
- Ses photos, son journal, son agenda restent UNIQUEMENT sur son téléphone (jamais envoyés nulle part, pas même à toi).
  Conséquence : si elle efface les données du navigateur ou désinstalle l'app, tout est perdu -> lui conseiller
  d'utiliser Réglages > Sauvegarder de temps en temps (la musique n'est pas incluse).
- Les rappels d'agenda se déclenchent quand l'app est ouverte ou récemment utilisée ; Chrome ne permet pas
  de réveiller une PWA à une heure précise quand elle est fermée.
- Le code 1313 et le verrou personnel sont des barrières de confort ; le contenu du cadeau reste lisible dans les fichiers.
