// Ce que voit l'entreprise : ses offres et les candidatures reçues, classées par l'algorithme.
import { distanceKm, fit } from "./data.js";

export const employerOffers = (state, offers) => offers.filter((o) => o.company === state.company.name);

// Candidatures fictives + celles du visiteur côté jeune sur les offres de l'entreprise.
export function employerApplications(state, offersById) {
  const mine = new Set(employerOffers(state, Object.values(offersById)).map((o) => o.id));
  const seed = state.received
    .filter((r) => mine.has(r.offerId))
    .map((r) => ({ key: r.id, source: "seed", id: r.id, offerId: r.offerId, profile: r.profile, status: r.status, history: r.history, message: r.message, interview: r.interview, when: r.when }));
  const self = state.apps
    .filter((a) => mine.has(a.id))
    .map((a) => ({ key: `self-${a.id}`, source: "self", id: a.id, offerId: a.id, profile: state.profile, status: a.status, history: a.history, message: a.message, interview: a.interview, when: a.history[0]?.[1], isYou: true }));
  return [...self, ...seed].map((c) => {
    const offer = offersById[c.offerId];
    // La distance se calcule depuis la ville du candidat jusqu'au lieu de l'offre.
    const f = fit({ ...offer, km: distanceKm(c.profile.city, offer.city) }, c.profile);
    return { ...c, offer, fit: f, km: distanceKm(c.profile.city, offer.city) };
  });
}

export const byScore = (a, b) => b.fit.pct - a.fit.pct;
