# Saisonia — ajouter le côté entreprise au prototype

## Pourquoi
Sacha présente Saisonia à une personne qui l'évalue, avec un QR code dans son diaporama. La personne
doit pouvoir simuler elle-même les deux parcours sur son téléphone : celui d'un **jeune** (s'inscrire,
trouver une offre, postuler, suivre sa candidature) et celui d'une **entreprise** (s'inscrire, publier
une offre, voir les candidats classés, répondre). Elle doit comprendre comment l'appli relie les deux.

## Objectifs
- Choix du côté dès le premier écran : « Je cherche un job » / « Je recrute ».
- Un parcours entreprise complet et crédible, au même niveau de finition que le côté jeune
  (même style Apple / Liquid Glass, même bleu, mêmes composants).
- Les deux côtés partagent les données : une offre publiée côté entreprise apparaît côté jeune, une
  candidature envoyée côté jeune arrive côté entreprise, et la réponse de l'entreprise revient au jeune.
- Rendre l'algorithme visible : un **score de compatibilité en %** avec le détail des critères, des deux côtés.
- Compléter l'inscription du jeune avec ses **atouts** (compétences, disponibilités), que l'algorithme utilise.
- Un seul lien, donc un seul QR code : https://sackroy7-png.github.io/portfolio/saisonia/

## Hors sujet
- Vrai serveur, vrais comptes, vraie messagerie : tout reste dans le navigateur du visiteur (localStorage).
- Vue double (deux téléphones côte à côte) : écartée par Sacha.

## À éviter (échec même si « ça marche »)
- Un côté entreprise vide ou fait de faux écrans sans action possible.
- Des chiffres présentés comme réels : entreprises, offres et candidats restent fictifs et marqués comme tels.
- Toute mention du portfolio ou de Sacha dans le prototype.
- Une personne qui scanne le QR et se perd : chaque écran doit dire quoi faire ensuite.

## Approches envisagées
1. **Un seul prototype avec choix du côté au démarrage + bouton « changer de côté »** — retenue par Sacha :
   simple sur téléphone, un seul QR code pour le diaporama.
2. Deux téléphones côte à côte sur ordinateur (même chose + vue double) — plus parlante en face à face, mais
   inutile pour un évaluateur qui scanne un QR sur son téléphone.
3. Deux prototypes séparés — les deux côtés ne se parlent pas, on ne voit pas le lien.

## Le design

### Accueil commun
Premier écran : logo, « Saisonia relie les jeunes d'Auvergne et les entreprises qui recrutent », deux
grands boutons : **Je cherche un job** · **Je recrute**. Petite mention « Prototype : données fictives ».

### Côté jeune (existant, complété)
- Inscription : bienvenue → Qui es-tu ? → Tu cherches… → Où ? → **Tes atouts** (nouveau : compétences et
  disponibilités, choix en puces).
- Score de compatibilité en % sur les cartes d'offres et dans la fiche (« Pourquoi cette offre » montre
  chaque critère validé ou non et le %).
- Si l'entreprise de la démo répond (côté entreprise), le statut et la notification arrivent ici. Le bouton
  « Simuler la réponse » reste pour les autres entreprises fictives.
- Onglet Profil : bouton **Passer côté entreprise**.

### Côté entreprise (nouveau)
- **Inscription** (3 écrans) : Ton entreprise (nom, secteur) → Où ? (ville) → Tu recrutes pour… (types de
  contrat). Prérempli avec une entreprise fictive de démo (Altitude Sport, Riom) qui possède déjà les offres
  fictives à son nom, pour que les candidats soient là tout de suite.
- **Onglets** :
  - *Accueil* : bonjour + chiffres de la démo (offres en ligne, nouvelles candidatures, entretiens à venir),
    le meilleur candidat du moment, bouton « Publier une offre ».
  - *Mes offres* : liste avec le nombre de candidats ; « Publier une offre » ouvre un formulaire en 3 étapes
    (le poste : titre, contrat, dates, salaire, horaires → le profil recherché : âge minimum, niveaux,
    compétences → aperçu tel que les jeunes le verront → Publier). L'offre publiée apparaît côté jeune.
  - *Candidats* : toutes les candidatures reçues, **classées par score de compatibilité**, filtrables par offre
    et par statut (Nouvelles, Entretiens, Terminées).
  - *Profil* : infos de l'entreprise, **Passer côté jeune**, réinitialiser la démo.
- **Fiche candidat** : prénom, âge, niveau, ville et distance, compétences, disponibilités, message, score
  avec le détail des critères. Actions : **Proposer un entretien** (choix d'un créneau), **Retenir**,
  **Ne pas retenir**. Ouvrir la fiche passe la candidature en « Vue ». Chaque action met à jour le statut vu
  par le jeune.

### Données (fictives)
- Une petite liste de 6 à 8 candidats fictifs (prénom, âge, niveau, ville, compétences, disponibilités, message)
  déjà postulés aux offres de l'entreprise de démo : `src/content/saisonia-candidats.json`.
- Le profil jeune de la personne qui teste devient un candidat comme les autres quand il postule à une offre
  de l'entreprise de démo.

### L'algorithme (le même des deux côtés)
5 critères, 20 points chacun : âge minimum, niveau d'études, type de contrat voulu, distance dans le rayon
choisi, compétences en commun (au prorata). Score affiché en %. Une offre est « pour toi » à partir de 60 %,
et seulement si l'âge et le niveau sont bons.

## Laissé au builder
- Détail visuel des nouveaux écrans, dans le style existant (`saisonia/src/styles.css`).
- Créneaux d'entretien proposés, textes exacts des notifications.
- Migration de l'état sauvegardé (nouvelle clé localStorage si besoin).

## Vérification
Parcours Playwright complet sur téléphone (390 × 844) : accueil → côté jeune → postuler à une offre de
l'entreprise de démo → passer côté entreprise → voir la candidature classée → proposer un entretien →
repasser côté jeune → statut « Entretien » et notification. Puis publier une offre côté entreprise et la
retrouver côté jeune. Aucune erreur dans la console, aucune mention du portfolio.
