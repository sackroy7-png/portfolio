# Saisonia côté entreprise — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter au prototype Saisonia un côté entreprise complet, relié au côté jeune, avec un score de compatibilité visible.

**Architecture:** Un seul état React (useReducer + localStorage) partagé par les deux côtés ; `state.role` choisit l'interface. Le score est une fonction pure dans `saisonia/src/match.js`, testée avec `node --test`. Les offres affichées = offres fictives du JSON + offres publiées par l'entreprise.

**Tech Stack:** React 19, Vite 8, CSS existant (Liquid Glass), Playwright pour le parcours complet.

**Spec:** `docs/superpowers/specs/2026-12-01-saisonia-cote-entreprise-design.md`

## Global Constraints
- Un seul lien : `/portfolio/saisonia/` (QR inchangé).
- Aucune mention du portfolio ni de Sacha dans le prototype.
- Tout est fictif et dit comme tel (« Prototype : données fictives »).
- Style et composants existants (`components/ui.jsx`, `styles.css`), bleu `#316fdf`.
- Score : 5 critères × 20 points (âge, niveau, contrat, distance, compétences au prorata) ; « pour toi » si ≥ 60 % et âge + niveau OK.

## Review Focus
- Ancien état localStorage (clé v1) : la démo doit démarrer proprement → nouvelle clé `saisonia-app-v2`.
- Offre sans compétence demandée : le critère compétences vaut 20 points (rien à combler), pas une division par zéro.
- Passer de côté avant d'avoir fait l'inscription de l'autre côté : on arrive sur l'inscription de ce côté.
- Le jeune postule deux fois à la même offre : une seule candidature côté entreprise.
- Réinitialiser la démo depuis un côté remet les deux côtés à zéro et ramène au choix du côté.

---

### Task 1: Score de compatibilité
**Files:** Create `saisonia/src/match.js`, `saisonia/tests/match.test.mjs` ; Modify `saisonia/src/data.js` (fit utilise match), `package.json` (script `test:saisonia`: `node --test saisonia/tests/`).
**Interfaces — Produces:** `compat(offer, profile) -> { pct, criteria: [{ key, label, ok }], match, skills }` (offer porte `km`) ; `fit()` garde ses champs et ajoute `pct` ; `score = pct`.
- [ ] Tests : profil parfait → 100 ; âge trop jeune → `match=false`, pct 80 ; offre sans compétences → critère compétences ok ; 1 compétence sur 2 → 90 ; contrat non voulu mais reste ok → 80 et match vrai.
- [ ] `npm run test:saisonia` échoue, implémenter, repasse au vert, commit.

### Task 2: État partagé jeune + entreprise
**Files:** Create `src/content/saisonia-entreprise.json` (entreprise de démo, 1 offre en plus, 6 candidats fictifs avec candidatures) ; Modify `saisonia/src/store.js`, `saisonia/src/data.js` (`withDistance(city, extraOffers)`).
**Interfaces — Produces:** état `{ role, onboarded, employerOnboarded, company, myOffers, received, … }` ; actions `setRole`, `onboardEmployer`, `company`, `publishOffer`, `decide { source: "self"|"seed", id, status }` ; `employerOffers(state)` ; `employerApplications(state, offersById)` (reçues + celles du jeune sur les offres de l'entreprise, avec score).
- [ ] Clé `saisonia-app-v2` ; `reset` revient à `role: null`.

### Task 3: Choix du côté + inscription jeune complétée
**Files:** Create `saisonia/src/screens/RoleChoice.jsx` ; Modify `Onboarding.jsx` (étape « Tes atouts » : compétences + disponibilités), `Profile.jsx` (« Passer côté entreprise »), `App.jsx`.

### Task 4: Score visible côté jeune
**Files:** Modify `components/ui.jsx` (badge % sur `OfferCard`), `OfferDetail.jsx` (« Compatibilité 80 % » + 5 critères), `Home.jsx`, `Explore.jsx`.

### Task 5: Côté entreprise — inscription, accueil, offres, publication
**Files:** Create `saisonia/src/screens/employer/EmployerOnboarding.jsx`, `EmployerHome.jsx`, `EmployerOffers.jsx` (avec `PublishSheet` en 3 étapes : poste, profil recherché, aperçu), `EmployerProfile.jsx` ; Modify `App.jsx` (onglets entreprise : Accueil, Offres, Candidats, Profil), `styles.css`.

### Task 6: Candidats classés et réponses
**Files:** Create `saisonia/src/screens/employer/Candidates.jsx` (liste triée par score, filtres Nouvelles / Entretiens / Terminées), `CandidateDetail.jsx` (fiche, score détaillé, Proposer un entretien → créneau, Retenir, Ne pas retenir ; ouvrir = « Vue »).
- [ ] La réponse sur la candidature du jeune met à jour son statut et sa notification ; notification ajoutée pour « Non retenue ».

### Task 7: Finitions et vérification
**Files:** Modify `App.jsx` (texte du panneau ordinateur : les deux côtés), `README.md`.
- [ ] Parcours Playwright 390 × 844 de la spec, zéro erreur console, aucune mention « portfolio/Sacha ».
- [ ] `npm run check && npm run build`, commit, push, vérifier le déploiement.
