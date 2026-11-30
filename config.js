/* ============================================================
   CONFIG — le SEUL fichier à modifier pour personnaliser l'app
   ============================================================ */
window.CONFIG = {
  // ---------- Identité ----------
  // Le prénom et le nom sont saisis par elle au premier lancement (rien de nominatif ici).
  // Dans les textes, {prenom} est remplacé par son prénom.
  nickname: "Ma petite sirène",
  age: 18,
  from: "Ton prénom",                       // <-- À REMPLACER : ta signature
  subtitle: "Il était une fois une petite sirène, un livre et la mer…",
  theme: { accent: "#7a2a3c", soft: "#f8e1e4", gold: "#c9a24b" },

  // ---------- Verrouillage du cadeau ----------
  secretCode: "1313",
  codeHint: "Indice : ton jour de naissance, deux fois.",

  // ---------- Date d'ouverture ----------
  // L'app reste fermée jusqu'à cette date/heure (heure du téléphone).
  // Ouvre l'app avec ?preview pour tester sans attendre.
  unlockDate: "2026-12-01T00:00:00",
  eventDate: "13 décembre 2026",
  birthday: "2008-12-13",                   // utilisé pour l'agenda (rappel annuel)

  // ---------- Jours ensemble (optionnel) ----------
  since: "",                                // ex: "2025-12-01" ("" = masqué)

  // ---------- Musique du cadeau (optionnel) ----------
  music: "",                                // ex: "music/chanson.mp3"

  // ---------- Playlist offerte (onglet Musique, optionnel) ----------
  // Mets les mp3 dans music/ . Ils sont téléchargés puis gardés sur son téléphone à la 1re écoute.
  songs: [
    // { title: "Titre", artist: "Artiste", file: "music/titre.mp3" }
  ],

  // ---------- Lettre ----------
  letter: [
    "Ce 13 décembre 2026.",
    "Il y a dix-huit ans, une petite sirène est venue au monde, et le monde est devenu un peu plus lumineux. Je crois qu'elle n'a jamais cessé de l'éclairer.",
    "Ton surnom, c'est la plage qui me l'a soufflé : le sable, les vagues, un livre ouvert sur les genoux. Une sirène qui lit au bord de l'eau, voilà comment je te vois.",
    "Il y a environ un an que nos chemins se sont croisés. Depuis, ta voix, tes mots, ta façon de tout dire avec tant d'élégance et de justesse ont pris une place dans mes journées. Tu parles comme on écrit les plus belles pages : avec grâce, avec esprit, et toujours avec cœur.",
    "Personne n'est parfait, tu le sais mieux que quiconque. Mais chez toi, l'intelligence, la finesse, la douceur et la force l'emportent largement sur le reste. Et puis il y a ce talent rare : être la reine incontestée de la grasse matinée.",
    "Aujourd'hui, tu passes un cap. Que cette nouvelle année ait la profondeur d'un chocolat noir et la finesse d'un grand cru, intense, délicate, et qui laisse longtemps un souvenir heureux.",
    "{prenom}, pour moi tu resteras toujours ma petite sirène. Tu mérites tout le bonheur du monde, et je ne le dis pas pour dire."
  ],


  // ---------- Vœux (cartes à retourner) ----------
  wishes: [
    { icon: "❤️", title: "Amour",       text: "sincère, doux et durable" },
    { icon: "☀️", title: "Joie",        text: "pour illuminer tes jours" },
    { icon: "🌿", title: "Santé",       text: "car sans elle, rien ne compte" },
    { icon: "🏆", title: "Succès",      text: "pour concrétiser tes rêves" },
    { icon: "💬", title: "Éloquence",   text: "que tes mots ouvrent toutes les portes" },
    { icon: "🍫", title: "Douceur",     text: "intense et profonde, comme un chocolat noir" },
    { icon: "🍷", title: "Raffinement", text: "un grand cru, rien de moins" },
    { icon: "📚", title: "Lectures",    text: "des pages qui te transportent" },
    { icon: "🌊", title: "Évasion",     text: "les vagues, le sable, le grand large" },
    { icon: "💞", title: "Nous",        text: "et que ça dure longtemps" }
  ],


  // ---------- 18 coquillages : une raison par coquillage ----------
  reasonsIntro: "Ouvre-les un à un. Chacun cache une raison.",
  reasons: [
    "Ton élégance, qui ne doit rien à personne : elle est simplement toi.",
    "Ta façon de parler : chaque phrase semble choisie avec soin.",
    "Ton sourire, qui change le climat d'une pièce entière.",
    "Ta douceur, qui n'a rien de fragile.",
    "Ta force tranquille, celle qu'on remarque quand on te connaît vraiment.",
    "Ton amour des livres, et tous les mondes que tu portes en toi.",
    "Ta sincérité, même quand elle est difficile à dire.",
    "Ton rapport à la mer : calme en surface, profonde en dessous.",
    "Ta curiosité, qui donne envie d'apprendre à tes côtés.",
    "Ton goût du beau et du bon : chocolat noir, grands crus, belles choses.",
    "Ta façon d'écouter, pleinement, comme si rien d'autre n'existait.",
    "Ton rire, que je voudrais entendre encore plus souvent.",
    "Ta vive intelligence, qui comprend tout avant même que les mots soient finis.",
    "Ton art de dormir comme une reine : même ton repos a de l'élégance.",
    "Ta fidélité envers les gens que tu aimes.",
    "Ton courage, même les jours où tu doutes.",
    "Cette manière qu'ont tes mots de me rassurer.",
    "Tout simplement parce que c'est toi, {prenom}."
  ],
  reasonsDone: "Dix-huit coquillages, et il en reste des milliers sur la plage…",

  // ---------- Enveloppes « Ouvre quand… » (dans son espace) ----------
  envelopes: [
    { icon: "🌧️", title: "Ouvre quand tu es triste", text: "{prenom}, les nuages passent, même les plus sombres. Pose ton livre un instant et respire. Ta douceur est une force, pas une faiblesse.\nJe ne suis jamais loin, même quand les mots manquent. Offre-toi un carré de chocolat noir, puis une grande respiration : tu n'es pas seule." },
    { icon: "🌫️", title: "Ouvre quand tu doutes de toi", text: "Tu parles avec grâce, tu comprends avec finesse, tu avances avec courage. Ceux qui t'entourent le voient, même quand tu l'oublies.\nLe doute prouve que tu veux bien faire, pas que tu en es incapable. Fais-toi confiance : moi, je le fais déjà pour deux." },
    { icon: "💭", title: "Ouvre quand je te manque", text: "Ferme les yeux et pense à un bord de mer. Chaque vague qui revient te redit que je pense à toi.\nÉcris-moi, appelle-moi, ou garde simplement ce sourire un moment : je reviens toujours." },
    { icon: "😄", title: "Ouvre quand tu as besoin de sourire", text: "Souviens-toi de la sirène qui lit au bord de l'eau en faisant semblant de ne pas voir qu'on l'admire.\nVoilà. Tu souris ? Parfait. Je savais que cette enveloppe serait efficace." },
    { icon: "🌟", title: "Ouvre quand tu as réussi quelque chose", text: "Bravo, {prenom} ! Je ne suis pas surpris : je savais que tu y arriverais. Savoure ce moment, tu l'as mérité.\nEt tu sais comment on fête ça : chocolat noir, et pourquoi pas un bon verre de vin à partager. Je suis fier de toi." },
    { icon: "🌙", title: "Ouvre quand tu n'arrives pas à dormir", text: "Toi qui dors si bien d'habitude, c'est que quelque chose trotte dans ta tête : laisse les pensées s'en aller comme la marée. Imagine une plage au clair de lune, le bruit des vagues, une page de ton livre préféré.\nDemain est une nouvelle page. Bonne nuit, ma petite sirène." }
  ],

  // ---------- Quiz ----------
  quiz: [
    { q: "Depuis combien de temps se connaît-on ?", options: ["Quelques jours", "Environ 1 an", "10 ans", "Depuis toujours"], answer: 1, ok: "Exact !", ko: "Presque… environ 1 an." },
    { q: "Quel surnom je te donne ?", options: ["Ma petite sirène", "Ma reine des neiges", "Mon étoile filante", "Ma princesse"], answer: 0, ok: "Bien sûr 🧜‍♀️", ko: "Raté… c'est ma petite sirène !" },
    { q: "Quelle douceur ne refuses-tu jamais ?", options: ["Chocolat au lait", "Chocolat noir", "Bonbons", "Glace"], answer: 1, ok: "Intense, comme toi 🍫", ko: "Voyons… le chocolat noir, évidemment !" },
    { q: "Quel est ton plus beau talent ?", options: ["Une éloquence élégante", "Un humour piquant", "Les mots justes", "Tout à la fois"], answer: 3, ok: "Tout à la fois, en effet ✨", ko: "Trop modeste : c'était tout à la fois ✨" },
    { q: "Où te sens-tu le mieux ?", options: ["En boîte de nuit", "Sur la plage, un livre à la main", "Dans les embouteillages", "Devant un tableur"], answer: 1, ok: "La sirène est dans son élément 🌊", ko: "Voyons… sur la plage, un livre à la main 🌊" },
    { q: "Quel est ton plus grand talent caché ?", options: ["Le judo", "Dormir comme une reine", "La cuisine de compétition", "Le saut à l'élastique"], answer: 1, ok: "La reine du sommeil 😴", ko: "Voyons… dormir comme une reine 😴" },
    { q: "Qui est la plus belle du monde ?", options: ["Toi", "Toi", "Toi aussi", "Encore toi"], answer: 0, ok: "Aucune erreur possible 😄", ko: "Impossible de se tromper pourtant 😄" }
  ],


  // ---------- Cartes à gratter ----------
  scratch: [
    { label: "Carte 1", reveal: "📚 Bon pour un livre de ton choix (je t'accompagne en librairie)" },
    { label: "Carte 2", reveal: "🌊 Bon pour une journée à la plage, rien que nous deux" },
    { label: "Carte 3", reveal: "🍫 Bon pour une tablette de chocolat noir de ton choix" },
    { label: "Carte 4", reveal: "🍷 Bon pour un bon verre de vin, à partager avec moi" }
  ],



  // ---------- Coffre ----------
  chest: "💝 Ton cadeau continue : cette application est à toi pour toujours. Ouvre ton espace !",

  // ---------- Message final ----------
  finalMessage: "Joyeux anniversaire mon cœur. Que cette 18e année ait la profondeur du chocolat noir, la finesse d'un grand cru, et l'horizon sans fin de la mer. Avec tout mon amour.",

  // ---------- Petit mot du jour (Accueil, change chaque jour) ----------
  dailyMessages: [
    "{prenom}, tu es plus forte que tu ne le crois.",
    "Respire. Tu fais déjà de ton mieux, et c'est largement assez.",
    "Ton sourire est la meilleure chose qui soit arrivée à ma journée.",
    "N'oublie pas de boire de l'eau et de sourire un peu 💧",
    "Tout ce que tu rêves est possible, un pas après l'autre.",
    "{prenom}, tu comptes énormément pour moi.",
    "Prends le temps de te féliciter pour tout ce que tu as accompli.",
    "Une belle journée commence par une belle pensée : toi.",
    "Tu n'as pas besoin d'être parfaite pour être incroyable.",
    "Même les jours difficiles finissent par passer. Je suis là.",
    "Fais quelque chose rien que pour toi aujourd'hui.",
    "{prenom}, tu es courageuse, même quand tu n'en as pas l'impression.",
    "Le monde est plus beau avec toi dedans.",
    "Je suis fier de la personne que tu deviens.",
    "Offre-toi un carré de chocolat noir : tu l'as mérité 🍫",
    "Tes mots ont plus de pouvoir que tu ne le crois. Utilise-les.",
    "Une bonne sieste est aussi une forme de sagesse 😴",
    "{prenom}, ton intelligence est ta plus belle élégance.",
    "Prends un livre, trouve un coin calme : la lecture t'attend 📚",
    "Même loin de la mer, garde le bruit des vagues avec toi 🌊",
    "L'élégance, chez toi, ce n'est pas un effort : c'est naturel."
  ]
};
