import { useState } from "react";
import { CITIES, CONTRACTS, DOMAINS, toggle } from "../../data.js";
import { Icon } from "../../components/ui.jsx";

// Inscription de l'entreprise : 3 étapes, préremplies avec l'entreprise de démo.
export default function EmployerOnboarding({ company, onDone, onBack }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(company);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const last = 2;
  const canNext = step !== 0 || draft.name.trim();

  return (
    <div className="onb">
      <div className="onb__glow" aria-hidden="true" />
      <header className="onb__top">
        <button type="button" className="icon-btn icon-btn--glass" onClick={() => (step > 0 ? setStep(step - 1) : onBack())} aria-label={step > 0 ? "Étape précédente" : "Retour au choix"}>
          <Icon name="back" size={20} />
        </button>
        <ol className="onb__dots" aria-label={`Étape ${step + 1} sur ${last + 1}`}>
          {[0, 1, 2].map((i) => <li key={i} className={i <= step ? "is-on" : ""} />)}
        </ol>
        <span />
      </header>

      <div className="onb__body" key={step}>
        {step === 0 && (
          <div>
            <p className="eyebrow">Espace entreprise</p>
            <h1>Ton entreprise</h1>
            <p className="lead">Ces informations apparaissent sur tes offres, côté jeunes.</p>
            <label className="field glass">
              <span>Nom de l'entreprise</span>
              <input value={draft.name} onChange={(e) => set({ name: e.target.value })} autoComplete="organization" />
            </label>
            <label className="field glass">
              <span>Secteur</span>
              <select value={draft.sector} onChange={(e) => set({ sector: e.target.value })}>
                {DOMAINS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <label className="field glass">
              <span>En une phrase</span>
              <input value={draft.about} onChange={(e) => set({ about: e.target.value })} />
            </label>
          </div>
        )}

        {step === 1 && (
          <div>
            <h1>Où ?</h1>
            <p className="lead">L'algorithme calcule la distance entre ton entreprise et chaque jeune.</p>
            <div className="choices choices--2" role="radiogroup" aria-label="Ville">
              {Object.keys(CITIES).map((c) => (
                <button key={c} type="button" role="radio" aria-checked={draft.city === c} className="choice glass" onClick={() => set({ city: c })}>
                  {c}
                  <span className="choice__mark"><Icon name="check" size={16} /></span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1>Tu recrutes pour…</h1>
            <p className="lead">Plusieurs choix possibles.</p>
            <div className="grid-cards">
              {CONTRACTS.map((c) => (
                <button key={c.id} type="button" className="card-choice glass" aria-pressed={draft.contracts.includes(c.id)} onClick={() => set({ contracts: toggle(draft.contracts, c.id) })}>
                  <span className="card-choice__icon" aria-hidden="true">{c.icon}</span>
                  <strong>{c.id}</strong>
                  <small>{c.hint}</small>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="onb__foot">
        <button type="button" className="btn btn--primary btn--block" disabled={!canNext} onClick={() => (step < last ? setStep(step + 1) : onDone(draft))}>
          {step < last ? "Continuer" : "Voir mes candidats"}
        </button>
        {step === 0 && <p className="fine">Prototype : entreprise de démo préremplie, données fictives.</p>}
      </footer>
    </div>
  );
}
