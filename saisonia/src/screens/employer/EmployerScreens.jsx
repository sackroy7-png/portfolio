import { CITIES, DOMAINS } from "../../data.js";
import { byScore } from "../../employer.js";
import { ContractTag, EmptyState, Icon } from "../../components/ui.jsx";
import { CandidateRow } from "./Candidates.jsx";

// Accueil entreprise : les chiffres du moment et les meilleurs profils.
export function EmployerHome({ company, offers, candidates, go }) {
  const fresh = candidates.filter((c) => c.status === "envoyee");
  const interviews = candidates.filter((c) => c.status === "entretien");
  const best = candidates.filter((c) => !["acceptee", "refusee"].includes(c.status)).sort(byScore).slice(0, 3);
  return (
    <div className="screen">
      <header className="large-title">
        <div>
          <p className="eyebrow">Espace entreprise · {company.city}</p>
          <h1>{company.name}</h1>
        </div>
      </header>

      <div className="kpis">
        <button type="button" className="kpi glass" onClick={() => go({ tab: "offers" })}><strong>{offers.length}</strong><span>offre{offers.length > 1 ? "s" : ""} en ligne</span></button>
        <button type="button" className="kpi glass" onClick={() => go({ tab: "candidates" })}><strong>{fresh.length}</strong><span>nouvelle{fresh.length > 1 ? "s" : ""} candidature{fresh.length > 1 ? "s" : ""}</span></button>
        <button type="button" className="kpi glass" onClick={() => go({ tab: "candidates" })}><strong>{interviews.length}</strong><span>entretien{interviews.length > 1 ? "s" : ""}</span></button>
      </div>

      <button type="button" className="btn btn--primary btn--block pad-x-btn" onClick={() => go({ screen: "publish" })}><Icon name="plus" size={18} /> Publier une offre</button>

      <section className="section">
        <div className="section__head">
          <h2>Meilleurs profils</h2>
          <button type="button" className="link" onClick={() => go({ tab: "candidates" })}>Tout voir</button>
        </div>
        <p className="section__sub">Triés par l'algorithme selon la compatibilité avec tes offres.</p>
        <div className="stack">
          {best.map((c) => <CandidateRow key={c.key} c={c} onOpen={() => go({ screen: "candidate", key: c.key })} />)}
          {best.length === 0 && <p className="muted">Pas encore de candidature en attente.</p>}
        </div>
      </section>
    </div>
  );
}

// Les offres de l'entreprise, avec leurs candidats.
export function EmployerOffers({ offers, candidates, go }) {
  return (
    <div className="screen">
      <header className="large-title">
        <h1>Mes offres</h1>
        <button type="button" className="icon-btn icon-btn--glass" onClick={() => go({ screen: "publish" })} aria-label="Publier une offre"><Icon name="plus" size={20} /></button>
      </header>
      <div className="stack">
        {offers.map((o) => {
          const mine = candidates.filter((c) => c.offerId === o.id);
          const fresh = mine.filter((c) => c.status === "envoyee").length;
          return (
            <button key={o.id} type="button" className="eoffer glass" onClick={() => go({ tab: "candidates", preset: { offerId: o.id } })}>
              <span className="eoffer__top"><ContractTag contract={o.contract} />{o.isNew && <span className="badge badge--new">Publiée {o.posted}</span>}</span>
              <strong>{o.title}</strong>
              <small>{o.dates} · {o.pay}</small>
              <span className="eoffer__foot">
                <span><Icon name="users" size={16} /> {mine.length} candidat{mine.length > 1 ? "s" : ""}</span>
                {fresh > 0 && <span className="badge badge--ok">{fresh} nouveau{fresh > 1 ? "x" : ""}</span>}
                <Icon name="chevron" size={16} />
              </span>
            </button>
          );
        })}
        {offers.length === 0 && <EmptyState icon="briefcase" title="Aucune offre" text="Publie ta première offre : elle sera visible tout de suite côté jeunes." />}
        <button type="button" className="btn btn--primary btn--block" onClick={() => go({ screen: "publish" })}><Icon name="plus" size={18} /> Publier une offre</button>
      </div>
    </div>
  );
}

// Profil entreprise : infos modifiables et bascule vers le côté jeune.
export function EmployerProfile({ company, dispatch, toast }) {
  const set = (patch) => dispatch({ type: "company", patch });
  return (
    <div className="screen">
      <header className="large-title"><h1>Entreprise</h1></header>
      <section className="profile-card glass">
        <div className="ring" style={{ "--pct": 100 }}><span>{company.name.charAt(0).toUpperCase()}</span></div>
        <div>
          <h2>{company.name}</h2>
          <p className="muted">{company.sector} · {company.city}</p>
          <p className="small">{company.about}</p>
        </div>
      </section>

      <p className="group-title">Informations</p>
      <div className="inset">
        <label className="row"><span>Secteur</span>
          <select value={company.sector} onChange={(e) => set({ sector: e.target.value })}>{DOMAINS.map((d) => <option key={d}>{d}</option>)}</select>
        </label>
        <label className="row"><span>Ville</span>
          <select value={company.city} onChange={(e) => set({ city: e.target.value })}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="row"><span>Présentation</span><input value={company.about} onChange={(e) => set({ about: e.target.value })} /></label>
      </div>

      <p className="group-title">Prototype</p>
      <div className="inset">
        <button type="button" className="row row--accent" onClick={() => dispatch({ type: "setRole", role: "jeune" })}><span>🎒 Passer côté jeune</span><Icon name="chevron" size={16} /></button>
        <button type="button" className="row" onClick={() => dispatch({ type: "replayEmployerOnboarding" })}><span>Revoir l'inscription entreprise</span><Icon name="chevron" size={16} /></button>
        <button type="button" className="row row--danger" onClick={() => { dispatch({ type: "reset" }); toast("Démo réinitialisée"); }}>Réinitialiser la démo</button>
      </div>
      <p className="fine">Saisonia · prototype. Entreprises, offres et candidats sont fictifs.</p>
    </div>
  );
}
