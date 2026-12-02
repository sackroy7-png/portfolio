import { useState } from "react";
import { CONTRACTS, LEVELS, SKILLS, toggle } from "../../data.js";
import { Chip, Icon, OfferCard } from "../../components/ui.jsx";

const EMPTY = {
  title: "",
  contract: "Job d'été",
  dates: "1er juil. → 31 août",
  pay: "11,88 € brut / h",
  hours: "35 h / semaine",
  flexible: false,
  minAge: 16,
  levels: ["Première / Terminale", "Bac +1 / +2"],
  skills: ["Accueil client"],
  missionsText: "",
  season: "Été",
};

// Publier une offre en 3 étapes : le poste, le profil recherché, l'aperçu tel que les jeunes le verront.
export default function PublishOffer({ company, dispatch, back, go, toast }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState(EMPTY);
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const offer = {
    ...d,
    missions: d.missionsText.split("\n").map((m) => m.trim()).filter(Boolean),
    company: company.name,
    city: company.city,
    km: 0,
    isNew: true,
    posted: "aujourd'hui",
  };
  const canNext = step !== 0 || d.title.trim();
  const publish = () => {
    const { missionsText, ...rest } = offer; // eslint-disable-line no-unused-vars
    dispatch({ type: "publishOffer", offer: { ...rest, missions: rest.missions.length ? rest.missions : ["Accueillir et conseiller les clients"] } });
    toast("Offre publiée : visible côté jeunes");
    go({ tab: "offers" }); // referme l'écran de publication et ouvre « Mes offres »
  };

  return (
    <div className="screen screen--pushed">
      <header className="nav-bar glass-strong">
        <button type="button" className="nav-bar__back" onClick={() => (step > 0 ? setStep(step - 1) : back())}><Icon name="back" size={20} /> {step > 0 ? "Retour" : "Annuler"}</button>
        <span className="muted small">Étape {step + 1} sur 3</span>
      </header>

      <div className="detail-body">
        {step === 0 && (
          <>
            <h1 className="detail-title">Le poste</h1>
            <label className="field glass"><span>Intitulé</span><input value={d.title} placeholder="ex. Vendeur·se en magasin" onChange={(e) => set({ title: e.target.value })} /></label>
            <p className="label">Type de contrat</p>
            <div className="chips">{CONTRACTS.map((c) => <Chip key={c.id} small active={d.contract === c.id} onClick={() => set({ contract: c.id })}>{c.icon} {c.id}</Chip>)}</div>
            <label className="field glass"><span>Dates</span><input value={d.dates} onChange={(e) => set({ dates: e.target.value })} /></label>
            <label className="field glass"><span>Rémunération</span><input value={d.pay} onChange={(e) => set({ pay: e.target.value })} /></label>
            <label className="field glass"><span>Horaires</span><input value={d.hours} onChange={(e) => set({ hours: e.target.value })} /></label>
            <label className="field glass"><span>Missions (une par ligne, facultatif)</span><textarea rows="3" value={d.missionsText} onChange={(e) => set({ missionsText: e.target.value })} /></label>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="detail-title">Le profil recherché</h1>
            <p className="lead">Ces critères servent à l'algorithme pour classer les candidats et montrer l'offre aux bons jeunes.</p>
            <div className="field glass field--row">
              <span>Âge minimum</span>
              <div className="stepper">
                <button type="button" onClick={() => set({ minAge: Math.max(14, d.minAge - 1) })} aria-label="Diminuer l'âge minimum">−</button>
                <output aria-live="polite">{d.minAge} ans</output>
                <button type="button" onClick={() => set({ minAge: Math.min(25, d.minAge + 1) })} aria-label="Augmenter l'âge minimum">+</button>
              </div>
            </div>
            <p className="label">Niveaux acceptés</p>
            <div className="chips">{LEVELS.map((l) => <Chip key={l} small active={d.levels.includes(l)} onClick={() => set({ levels: toggle(d.levels, l) })}>{l}</Chip>)}</div>
            <p className="label">Compétences utiles</p>
            <div className="chips">{SKILLS.map((s) => <Chip key={s} small active={d.skills.includes(s)} onClick={() => set({ skills: toggle(d.skills, s) })}>{s}</Chip>)}</div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="detail-title">Aperçu</h1>
            <p className="lead">Voici comment les jeunes verront ton offre.</p>
            <OfferCard offer={offer} onOpen={() => {}} />
            <ul className="list glass">
              <li><span>Âge minimum</span><strong>{d.minAge} ans</strong></li>
              <li><span>Niveaux</span><strong>{d.levels.join(", ") || "Tous"}</strong></li>
              <li><span>Compétences</span><strong>{d.skills.join(", ") || "Aucune"}</strong></li>
            </ul>
          </>
        )}
      </div>

      <div className="stack stack--pad">
        {step < 2 ? (
          <button type="button" className="btn btn--primary btn--block" disabled={!canNext || (step === 1 && d.levels.length === 0)} onClick={() => setStep(step + 1)}>Continuer</button>
        ) : (
          <button type="button" className="btn btn--primary btn--block" onClick={publish}>Publier l'offre</button>
        )}
      </div>
    </div>
  );
}
