/* =====================================================================
   RAPIDE & CURIEUX — cartes de base
   Ces cartes servent de point de départ. Tout ce que tu modifies dans
   l'appli (« Mes cartes ») est enregistré à part : ce fichier ne change pas.
   Format d'une ligne :
     - catégorie « choix »    : Choix A|Choix B
                                ou  Question|Choix A|Choix B
     - catégorie « possible » : l'énoncé seul (réponses OUI / NON)
   ===================================================================== */

/* ---------- CLASSIQUES (cartes jaunes et blanches) ---------- */
const RC_RAW_CLASSIQUES = `Instagram|TikTok
Créer|Regarder
Voir|Entendre
Film|Série
Agir|Réfléchir
Solo|Collectif
Animé|Manga
Film drôle|Film sérieux
Zoo|Parc d'attraction
Plage|Montagne
YouTube|Netflix
Jeu vidéo PC|Jeu vidéo console
Instagram|YouTube
Nike|Adidas
Puma|Adidas
Rap|Rock
Hiver|Été
Printemps|Automne
Film frisson|Film drôle
Japon|Corée du Sud
Espagne|Italie
One Piece|Naruto
Game of Thrones|Breaking Bad
Soda|Jus
Batman|Iron Man
Adulte|Ado
Foot|Basket
Pointer du doigt|Être pointé du doigt
Être blessé|Blesser quelqu'un
Trop chaud|Trop froid
Dessiner|Écrire
Fiction|Réalité
OM|PSG
Android|Apple
Xbox|PlayStation
Juger|Se faire juger
Chat|Chien
Or|Argent
Ski nautique|Surf
Cuisine à la maison|Restau
Dessert|Fromage
Danser|Chanter
Pâtes|Riz
Natation|Endurance
SMS|Appel
Vélo en montagne|Rando
Roman|BD
Bœuf|Poulet
Jardinage|Bricolage
Rock|Pop
Photo|Vidéo
Mac|PC
Métier passionnant|Métier lucratif
Cinéma|Film à la maison
Courir|Marcher
Frites|Potatoes
Bonnet|Casquette
Nouvel An|Noël
Shopping|Achat en ligne
Glace|Gâteau
Atelier cuisine|Atelier artistique
Vacances à la mer|Vacances à la campagne
Batman|Joker
Café|Thé
Matin|Soir
Pizza|Burger
Ville|Campagne
Avion|Train
Livre|Film
Sucré|Salé
Douche|Bain
Marvel|DC
Disney|Pixar
Mario|Sonic
Harry Potter|Le Seigneur des anneaux
Ketchup|Mayonnaise
Chocolat noir|Chocolat au lait
Sushi|Tacos
Mer|Piscine
Concert|Festival
Lève-tôt|Couche-tard
Appartement|Maison
Voiture|Moto
Tatouage|Piercing
Crêpe|Gaufre
Escape game|Bowling
Karaoké|Boîte de nuit
Pokémon|Digimon
Minecraft|Fortnite
Soleil|Pluie
Pain au chocolat|Chocolatine
Messi|Ronaldo
Tennis|Ping-pong
Parler|Écouter
Avoir raison|Être heureux
Montagnes russes|Grande roue
Voyager seul|Voyager en groupe
Message vocal|Message écrit
Petit-déjeuner|Dîner
Super-héros|Super-vilain
Nouveaux amis|Vieux amis
Snapchat|WhatsApp
Spotify|Deezer
Raclette|Fondue
Plan prévu|Improvisation`;

/* ---------- WHAT THE F*CK (cartes rouges) ---------- */
const RC_RAW_WTF = `Peau violette|Peau verte
Passer 24 h à 4 pattes|Passer 24 h à cloche-pied
Baby Shark pendant 10 h|René la Taupe pendant 10 h
Vivre sans la vue|Vivre sans l'ouïe
Corps sublime, visage affreux|Visage sublime, corps affreux
Un bras immense|Une jambe immense
Arrêter le temps|Déplacer les objets par la pensée
Odeur de pied|Odeur de transpi
Chaque personne que tu regardes meurt|Chaque personne que tu regardes devient violente avec toi
Savoir quand tu vas mourir|Savoir comment tu vas mourir
Plus jamais de soirée|Être en soirée tous les soirs
Être différent|Être comme les autres
Des doigts en saucisse|Des cheveux en spaghettis
Éternuer des paillettes|Roter des bulles de savon
Parler uniquement en chantant|Parler uniquement en rimes
Avoir une queue de chat|Avoir des oreilles d'âne
Transpirer du ketchup|Pleurer de la mayonnaise
Un bruit de pet à chaque pas|Un klaxon à chaque éternuement
Être suivi par un pigeon toute ta vie|Être suivi par un mime toute ta vie
Des mains à la place des pieds|Des pieds à la place des mains
Ne plus jamais pouvoir t'asseoir|Ne plus jamais pouvoir t'allonger
Rétrécir de 1 cm par an|Grandir de 1 cm par an
Un 3e œil dans le dos|Un 3e bras sur le front
La voix de Bob l'éponge|La voix de Dark Vador
Voir tout en noir et blanc|Entendre tout en accéléré
Un nez de clown à vie|Une perruque de clown à vie
Ne marcher qu'en arrière|Ne parler qu'en verlan
Dormir debout comme un cheval|Dormir la tête en bas comme une chauve-souris
Affronter 100 canards de la taille d'un chat|Affronter 1 chat de la taille d'un camion
Des dents en chewing-gum|Des ongles en chocolat
Ton historique internet affiché en public|Tes pensées affichées sur ton front
Sentir le fromage pour toujours|Sentir le poisson pour toujours
Des pieds palmés|Des mains en ventouses
Un monde sans couleurs|Un monde sans musique
Être un chat qui parle|Être un humain qui miaule
Le hoquet pendant 1 an|Une démangeaison dans le dos pendant 1 an
Faire le même rêve toutes les nuits|Ne plus jamais rêver
Cheveux qui poussent de 10 cm par jour|Ongles qui poussent de 10 cm par jour
Lire dans les pensées des animaux|Lire dans les pensées des bébés
Ne porter que des Crocs|Ne porter que des talons
Ton rire est un cri de chèvre|Ton éternuement est un rugissement de lion
Manger uniquement froid|Manger uniquement mixé
Une moustache de 30 cm|Des sourcils de 30 cm
Avoir des yeux de mouche|Avoir une langue de caméléon
Marcher comme un pingouin à vie|Courir comme un poulet à vie
Mâcher une chaussette sale|Lécher une poignée de métro
Vivre dans un igloo|Vivre dans une cabane dans un arbre
Être poursuivi par une oie|Être poursuivi par un lama
Ta mère lit tous tes messages|Ton patron lit tous tes messages
Ne manger que des brocolis|Ne manger que des sardines
Avoir des nageoires|Avoir des ailes de poulet
Ronfler comme un ours|Parler en dormant tous tes secrets
Te réveiller chaque matin dans un endroit inconnu|Te réveiller chaque matin avec 80 ans
Une barbe de 2 mètres|Pas de cheveux mais une crête rose
Ne plus pouvoir cligner des yeux|Ne plus pouvoir fermer la bouche
Habiter avec ton ex|Habiter avec ta belle-mère
Toutes tes chansons préférées en flûte à bec|Tous tes films préférés en version muette
Transpirer de la colle|Saliver du dentifrice
Ton reflet te fait des grimaces|Ton ombre fait ce qu'elle veut
Chaque fois que tu mens, tu louches|Chaque fois que tu mens, tu glousses
Être collé à un inconnu 24 h|Être menotté à ton ex 24 h
Ne plus sentir le goût|Ne plus sentir les odeurs
Manger un ver de terre vivant|Boire un verre de jus de cornichon
Ne jamais pouvoir enlever tes chaussettes|Ne jamais pouvoir mettre de chaussettes
Être une pizza|Être un burger
Avoir le cou d'une girafe|Avoir les jambes d'un flamant rose
Faire pipi en couleur arc-en-ciel|Avoir des larmes pailletées
Vivre une journée dans la peau de ton chien|Vivre une journée dans la peau de ta mamie
Ne plus pouvoir dire non|Ne plus pouvoir dire oui
Ta voix devient celle d'un GPS|Ta voix devient celle d'un commentateur de foot
Un poisson rouge qui te juge|Un perroquet qui répète tes secrets
Glisser à chaque pas comme sur du savon|Rebondir à chaque pas comme sur un trampoline
Ton visage sur tous les billets|Ton nom sur tous les panneaux de toilettes
Être allergique à l'eau|Être allergique au soleil
Avoir 10 enfants|Avoir 10 chats
Dormir dans un cercueil|Dormir dans une baignoire
Danser chaque fois que tu entends une musique|Pleurer chaque fois que tu entends une musique
Avoir des moufles collées aux mains|Avoir des palmes collées aux pieds
Ne plus jamais utiliser de toilettes|Ne plus jamais utiliser de lit
Vomir des papillons|Éternuer des bulles
Vivre dans un jeu vidéo|Vivre dans un dessin animé
Avoir un corps de 5 ans|Avoir un corps de 90 ans
Tout ce que tu touches devient du fromage|Tout ce que tu touches devient de la gelée
Te battre contre un kangourou|Te battre contre une autruche
Ton cri du cœur sort en klaxon|Tes applaudissements font des bruits de pet
Ne parler qu'en emojis|Ne parler qu'en langage de chat
Tout le monde t'appelle « Bébou »|Tout le monde t'appelle « Monsieur / Madame »
Lécher le sol d'un fast-food|Lécher la barre d'un bus
Avoir un 6e doigt|Avoir un 2e nombril
Être chauve et poilu du dos|Être chevelu et sans sourcils
Marcher sur des Lego pieds nus|Te cogner le petit orteil 10 fois
Pouvoir parler aux plantes|Pouvoir parler aux meubles
Une vie sans fromage|Une vie sans chocolat
Être un pigeon à Paris|Être un écureuil à New York
Ton prénom devient « Patate »|Ton prénom devient « Jean-Michel »
Revivre ta pire honte en boucle|Que tout le monde revive ta pire honte une fois
Que tes pets sentent la fraise|Que tes pieds sentent la vanille
Te téléporter mais toujours tout nu|Voler mais seulement à 2 km/h
Une vie entière en pyjama|Une vie entière en costume
Parler à l'envers|Écrire à l'envers`;

/* ---------- POSSIBLE OU PAS ? (cartes jaunes) ---------- */
const RC_RAW_POSSIBLE = `Une journée sans portable
Courir un marathon
Passer une journée sans parler
Une journée sans internet
Une journée sans musique
Camper en pleine nuit dans la forêt
Camper en pleine nuit seul(e) dans la forêt
Regarder un film d'horreur tout(e) seul(e)
Une semaine sans réseaux sociaux
Manger un insecte
Sauter en parachute
Dormir une nuit dans un cimetière
Une journée entière sans manger
Te raser la tête
Chanter seul(e) sur scène devant 500 personnes
Un mois sans sucre
Une douche froide tous les jours pendant 1 mois
Rester 24 h sans dormir
Tenir un serpent dans tes mains
Faire du saut à l'élastique
Manger uniquement des légumes pendant 1 mois
Parler 10 min avec un(e) inconnu(e) dans la rue
Danser seul(e) au milieu d'un supermarché
Rester une semaine sans voir personne
Nager avec des requins
Passer une nuit seul(e) dans une maison hantée
Faire un tatouage choisi par un ami
Prêter ton téléphone déverrouillé à un ami pendant 1 h
Vivre un an sans voiture
Manger le piment le plus fort du monde
Partir vivre à l'étranger demain
Monter la tour Eiffel à pied
Une semaine sans café ni soda
Marcher pieds nus sur des braises
Regarder 10 films d'affilée
Te lever à 5 h tous les jours pendant 1 mois
Rester 1 h seul(e) dans le noir complet
Envoyer « tu me manques » à ton ex
Lire à voix haute tes derniers messages
Une semaine sans te regarder dans un miroir
Faire 100 pompes d'affilée
Apprendre une langue en 6 mois
Vivre une semaine dans la nature sans rien
Faire le tour du monde en sac à dos
Une semaine sans te plaindre
Dire « je t'aime » en premier
Faire un discours devant 1 000 personnes
Passer une nuit dans un hôtel de glace
Tenir une araignée dans ta main
Faire une plongée sous-marine
Monter sur un cheval
Faire du stop pour traverser la France
Vivre une semaine chez des inconnus
Teindre tes cheveux en bleu
Manger seul(e) au restaurant
Aller au cinéma seul(e)
Quitter ton travail pour ta passion
Rester 3 jours sans te laver
Tenir 2 minutes en apnée
Faire un saut de 10 m dans l'eau
Écrire un livre
Monter un mont de 4 000 m
Adopter un animal sur un coup de tête
Dormir à la belle étoile en hiver
Vivre sans canapé ni télé
Faire un pique-nique sous la pluie
Rester 24 h dans un aéroport
Passer un mois sans dépenser d'argent
Pardonner une trahison
Retourner vivre chez tes parents
Partir en vacances sans rien prévoir
Te lancer dans le stand-up
Dormir dans une tente en pleine ville
Faire une journée « oui à tout »
Couper les ponts avec un ami toxique
Monter dans une montgolfière
Une journée entière sans mentir
Te faire un piercing au nez
Danser seul(e) en boîte devant tout le monde
Manger un repas que tu n'as jamais goûté
Appeler un ancien prof pour le remercier
Faire une vidéo qui devient virale
Parler en public sans préparer
Faire un road trip sans GPS
Supprimer Instagram pour de bon
Vivre une semaine sans miroir ni photo
Garder un secret toute ta vie
Faire une semaine de jeûne de réseaux et de séries
Cuisiner un repas gastronomique
Rester une journée sans regarder l'heure
Recommencer tes études demain
Lâcher tout pour vivre sur une île
Passer une semaine sans écouter de musique
Faire du bénévolat tous les week-ends
Manger épicé à chaque repas pendant 1 semaine
Apprendre à jouer d'un instrument en 1 an
Vivre dans une tiny house
Monter sur un taureau mécanique devant tout le monde
Te présenter à une émission de télé
Changer de prénom`;

/* ---------- DATE (cartes bleues) : Question|Choix A|Choix B ---------- */
const RC_RAW_DATE = `Ta soirée idéale|Ciné|Resto
Ta soirée idéale|Canapé et série|Sortie en ville
Ta soirée idéale|Jeux de société|Karaoké
Ta soirée idéale|Pique-nique au coucher du soleil|Bar à cocktails
Un week-end à deux, tu le vois comment ?|À la mer|À la montagne
Un week-end à deux, tu le vois comment ?|Programme minuté|Rien de prévu
Un week-end à deux, tu le vois comment ?|Grande ville|Cabane perdue
Un week-end à deux, tu le vois comment ?|Grasse mat'|Réveil aux aurores
Le pire défaut chez l'autre|Jaloux / jalouse|Menteur / menteuse
Le pire défaut chez l'autre|Radin(e)|Toujours en retard
Le pire défaut chez l'autre|Accro au téléphone|Ne rit jamais
Le pire défaut chez l'autre|Bordélique|Maniaque
La meilleure qualité|L'humour|La gentillesse
La meilleure qualité|L'intelligence|La loyauté
La meilleure qualité|La confiance en soi|L'écoute
La meilleure qualité|L'ambition|La douceur
Le premier rendez-vous parfait|Un café|Un verre
Le premier rendez-vous parfait|Une balade|Une activité (bowling, escape game…)
Le premier rendez-vous parfait|Il / elle invite|On partage l'addition
Le premier rendez-vous parfait|Se faire la bise|Se prendre dans les bras
Tes vacances de rêve|Road trip|Club tout compris
Tes vacances de rêve|Plage au soleil|Ski à la montagne
Tes vacances de rêve|Visiter des musées|Faire la fête
Tes vacances de rêve|Sac à dos|Valise à roulettes
Ton dimanche parfait|Brunch|Grasse mat' jusqu'à midi
Ton dimanche parfait|Repas de famille|Journée en amoureux
Ton dimanche parfait|Balade en forêt|Marathon de séries
En couple, tu es plutôt…|Câlin|Indépendant(e)
En couple, tu es plutôt…|Bisous en public|Discret / discrète
En couple, tu es plutôt…|Messages toute la journée|Un appel le soir
En couple, tu es plutôt…|Surprises|Tout prévu ensemble
Ce qui te fait craquer en premier|Le sourire|Le regard
Ce qui te fait craquer en premier|La voix|Le style
Ce qui te fait craquer en premier|Le parfum|Les mains
Ce qui te fait fuir direct|Impoli avec le serveur|Parle de son ex
Ce qui te fait fuir direct|Ne pose aucune question|Regarde son téléphone
Pendant une dispute, tu…|Parles tout de suite|As besoin d'espace
Pendant une dispute, tu…|Fais le premier pas|Attends des excuses
Pendant une dispute, tu…|Cries|Boudes
Ton petit-déjeuner idéal|Sucré|Salé
Ton petit-déjeuner idéal|Au lit|En terrasse
Ton plat réconfort|Pâtes|Pizza
Ton plat réconfort|Plat de mamie|Fast-food
Ton plat réconfort|Chocolat|Chips
La déclaration parfaite|Une lettre|Un message vocal
La déclaration parfaite|En public|En tête à tête
La déclaration parfaite|Une chanson|Un voyage surprise
Le cadeau idéal|Un objet|Une expérience
Le cadeau idéal|Fait main|Acheté
Le cadeau idéal|Surprise totale|Sur ma liste
Ton anniversaire de rêve|Grosse fête|Dîner à deux
Ton anniversaire de rêve|Surprise organisée|Je choisis tout
Ta maison plus tard|Ville|Campagne
Ta maison plus tard|Appartement avec vue|Maison avec jardin
Ta maison plus tard|En France|À l'étranger
Ta vie dans 10 ans|Des enfants|Des voyages
Ta vie dans 10 ans|Ton propre business|Un poste stable
Ta vie dans 10 ans|Une grande famille|Une petite tribu
L'animal du foyer|Chien|Chat
L'animal du foyer|Un seul|Une ménagerie
Le film à regarder à deux|Comédie romantique|Film d'horreur
Le film à regarder à deux|Animé|Action
Le film à regarder à deux|Un vieux classique|La dernière sortie
En voiture, la musique…|Chanter à fond|Écouter un podcast
En voiture, la musique…|C'est le / la conducteur·rice qui choisit|C'est le / la passager·ère
Pour te faire rire, il faut…|De l'absurde|Des taquineries
Pour te faire rire, il faut…|Des mèmes|Des imitations
Tes amis te décrivent comme…|Le / la drôle de la bande|Le / la confident(e)
Tes amis te décrivent comme…|L'organisateur·rice|Le / la retardataire
Tes amis te décrivent comme…|Le / la fêtard(e)|Le / la casanier·ère
Le plus important en amour|La confiance|La passion
Le plus important en amour|La complicité|L'attirance
Le plus important en amour|Les projets communs|Les moments présents
Le message du matin|« Bonjour ❤️ »|Un mème
Le message du matin|Dès le réveil|Après le café
L'argent dans le couple|Compte commun|Chacun son compte
L'argent dans le couple|Économiser|Se faire plaisir
La famille de l'autre|La rencontrer vite|Prendre son temps
La famille de l'autre|Repas tous les dimanches|Une fois par an
Ta façon de montrer que tu aimes|Les mots|Les gestes
Ta façon de montrer que tu aimes|Les cadeaux|Le temps passé ensemble
Ta façon de montrer que tu aimes|Les petits services|Les câlins
Le pire red flag|Ne s'excuse jamais|Fouille ton téléphone
Le pire red flag|Ment sur des détails|Critique tes amis
Plutôt…|Dormir collé(e)s|Chacun son côté du lit
Plutôt…|Couette partagée|Deux couettes
Plutôt…|Climatisation|Fenêtre ouverte
Le sport à deux|Salle de sport ensemble|Chacun son sport
Le sport à deux|Rando|Danse
Les réseaux sociaux en couple|Photos ensemble|Rien en ligne
Les réseaux sociaux en couple|Partager son mot de passe|Garder son jardin secret
L'ex|Rester amis|Couper les ponts
L'ex|En parler|Ne jamais en parler
Ton premier voyage à deux|Paris|Rome
Ton premier voyage à deux|New York|Tokyo
Ton premier voyage à deux|Avion|Train de nuit
Un compliment qui te touche|Sur ton physique|Sur ta personnalité
Un compliment qui te touche|Devant les autres|En privé
Tu préfères qu'on te…|Fasse rire|Fasse rêver
Tu préfères qu'on te…|Rassure|Surprenne`;

window.RC_DEFAULT = (function () {
  const cats = [
    {id: 'classiques', name: 'Classiques', color: 'y', kind: 'choix', paths: ['potes', 'date']},
    {id: 'wtf', name: 'What the F*ck', color: 'r', kind: 'choix', paths: ['potes', 'date']},
    {id: 'possible', name: 'Possible ou pas ?', color: 'w', kind: 'possible', paths: ['potes', 'date']},
    {id: 'date', name: 'Partie', color: 'b', kind: 'choix', paths: ['date']}
  ];
  const raw = {classiques: RC_RAW_CLASSIQUES, wtf: RC_RAW_WTF, possible: RC_RAW_POSSIBLE, date: RC_RAW_DATE};
  const cards = [];
  let n = 0;
  for (const c of cats) {
    for (const line of raw[c.id].trim().split('\n')) {
      const l = line.trim(); if (!l) continue;
      const p = l.split('|').map(s => s.trim());
      n++;
      const id = 'd' + n;
      if (c.kind === 'possible') cards.push({id, cat: c.id, q: p[0], a: 'OUI', b: 'NON'});
      else if (p.length >= 3) cards.push({id, cat: c.id, q: p[0], a: p[1], b: p[2]});
      else cards.push({id, cat: c.id, q: '', a: p[0], b: p[1] || ''});
    }
  }
  return {v: 1, cats, cards};
})();
