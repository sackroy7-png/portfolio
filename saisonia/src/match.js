// L'algorithme de Saisonia, le même des deux côtés : 5 critères de 20 points.
// Une offre est proposée au jeune (« pour toi ») dès 60 %, si son âge et son niveau conviennent.
export const MATCH_THRESHOLD = 60;

export function compat(offer, profile) {
  const skills = offer.skills.filter((s) => profile.skills.includes(s));
  const skillShare = offer.skills.length ? skills.length / offer.skills.length : 1;
  const criteria = [
    { key: "age", label: `Âge minimum : ${offer.minAge} ans`, ok: profile.age >= offer.minAge, points: 20 },
    { key: "level", label: "Niveau d'études accepté", ok: offer.levels.includes(profile.level), points: 20 },
    { key: "contract", label: `Type de contrat recherché : ${offer.contract}`, ok: !profile.wanted.length || profile.wanted.includes(offer.contract), points: 20 },
    { key: "distance", label: `Dans la zone (${profile.radius} km)`, ok: offer.km <= profile.radius, points: 20 },
    {
      key: "skills",
      label: offer.skills.length ? `Compétences en commun : ${skills.length}/${offer.skills.length}` : "Aucune compétence exigée",
      ok: skillShare === 1,
      points: Math.round(20 * skillShare),
    },
  ];
  const pct = criteria.reduce((sum, c) => sum + (c.key === "skills" ? c.points : c.ok ? c.points : 0), 0);
  const match = pct >= MATCH_THRESHOLD && criteria[0].ok && criteria[1].ok;
  return { pct, criteria, match, skills };
}
