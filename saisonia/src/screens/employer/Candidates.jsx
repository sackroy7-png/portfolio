import { useEffect, useState } from "react";
import { STATUS, kmLabel } from "../../data.js";
import { SLOTS } from "../../store.js";
import { byScore } from "../../employer.js";
import { Avatar, Chip, EmptyState, Icon, ScoreBadge, ScoreBlock, Segmented, Sheet, StatusPill } from "../../components/ui.jsx";

const DONE = ["acceptee", "refusee"];
const GROUPS = {
  new: (c) => ["envoyee", "vue"].includes(c.status),
  interview: (c) => c.status === "entretien",
  done: (c) => DONE.includes(c.status),
};

// Une ligne de la liste : qui, pour quelle offre, quel score.
export function CandidateRow({ c, onOpen }) {
  return (
    <button type="button" className="cand glass" onClick={onOpen}>
      <Avatar name={c.profile.firstName} size={46} tone={c.isYou ? "#316fdf" : "#1d2433"} />
      <span className="cand__main">
        <strong>{c.profile.firstName}, {c.profile.age} ans {c.isYou && <span className="badge badge--new">Toi</span>}</strong>
        <small>{c.profile.level} · {c.profile.city} ({kmLabel(c.km)})</small>
        <small className="cand__offer">{c.offer.title}</small>
      </span>
      <span className="cand__side">
        <ScoreBadge pct={c.fit.pct} />
        <StatusPill status={c.status} />
      </span>
    </button>
  );
}

// Tous les candidats, classés par l'algorithme (le meilleur score en premier).
export function Candidates({ candidates, offers, go, preset }) {
  const [group, setGroup] = useState("new");
  const [offerId, setOfferId] = useState(preset?.offerId ?? null);
  useEffect(() => { if (preset?.offerId !== undefined) setOfferId(preset.offerId); }, [preset]);
  const scoped = candidates.filter((c) => offerId === null || c.offerId === offerId);
  const list = scoped.filter(GROUPS[group]).sort(byScore);

  return (
    <div className="screen">
      <header className="large-title"><h1>Candidats</h1></header>
      <p className="section__sub pad-x">Classés par compatibilité avec ton offre : le meilleur profil en premier.</p>
      <div className="chips chips--scroll pad-x">
        <Chip small active={offerId === null} onClick={() => setOfferId(null)}>Toutes les offres</Chip>
        {offers.map((o) => <Chip key={o.id} small active={offerId === o.id} onClick={() => setOfferId(o.id)}>{o.title}</Chip>)}
      </div>
      <Segmented
        label="Filtrer les candidats"
        value={group}
        onChange={setGroup}
        options={[
          { id: "new", label: "Nouvelles", count: scoped.filter(GROUPS.new).length },
          { id: "interview", label: "Entretiens", count: scoped.filter(GROUPS.interview).length },
          { id: "done", label: "Terminées", count: scoped.filter(GROUPS.done).length },
        ]}
      />
      <div className="stack">
        {list.map((c) => <CandidateRow key={c.key} c={c} onOpen={() => go({ screen: "candidate", key: c.key })} />)}
        {list.length === 0 && <EmptyState icon="users" title="Personne ici pour l'instant" text="Les candidatures arrivent dès que des jeunes postulent à tes offres." />}
      </div>
    </div>
  );
}

// Fiche d'un candidat : son profil, le détail du score, et les réponses possibles.
export function CandidateDetail({ c, dispatch, back, toast }) {
  const [picking, setPicking] = useState(false);
  const decide = (status, slot) => dispatch({ type: "decide", source: c.source, id: c.id, status, slot });

  // Ouvrir la fiche = la candidature est « vue » (le jeune le voit dans son suivi).
  useEffect(() => {
    if (c.status === "envoyee") decide("vue");
  }, [c.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = !DONE.includes(c.status);
  const p = c.profile;
  return (
    <div className="screen screen--pushed">
      <header className="nav-bar glass-strong">
        <button type="button" className="nav-bar__back" onClick={back}><Icon name="back" size={20} /> Candidats</button>
      </header>

      <div className="app-detail__head">
        <Avatar name={p.firstName} size={64} tone={c.isYou ? "#316fdf" : "#1d2433"} />
        <h1 className="detail-title">{p.firstName}, {p.age} ans</h1>
        <p className="muted">{p.formation || p.level} · {p.city} ({kmLabel(c.km)})</p>
        <p className="small">Pour : <strong>{c.offer.title}</strong></p>
        <StatusPill status={c.status} />
      </div>

      {c.isYou && (
        <section className="banner banner--info"><Icon name="info" size={20} /> C'est ta candidature côté jeune : ta réponse arrivera dans ses notifications.</section>
      )}

      <div className="detail-body">
        <ScoreBlock result={c.fit} title="Compatibilité avec l'offre" />

        {c.status === "entretien" && c.interview && (
          <section className="interview glass">
            <p className="label">Entretien proposé</p>
            <p className="interview__when"><Icon name="calendar" size={18} /> {c.interview.when}</p>
            <p className="muted"><Icon name="pin" size={16} /> {c.interview.where}</p>
          </section>
        )}

        <section className="detail-section">
          <h2>Compétences</h2>
          <div className="chips">
            {p.skills.map((s) => <span key={s} className={`chip chip--static ${c.offer.skills.includes(s) ? "is-match" : ""}`}>{c.offer.skills.includes(s) && "✓ "}{s}</span>)}
            {p.skills.length === 0 && <span className="muted">Aucune renseignée</span>}
          </div>
        </section>
        <section className="detail-section">
          <h2>Disponibilités</h2>
          <p>{p.availability.join(", ") || "—"}</p>
        </section>
        {c.message && (
          <section className="detail-section">
            <h2>Son message</h2>
            <p className="quote glass">« {c.message} »</p>
          </section>
        )}
        <section className="detail-section">
          <h2>Suivi</h2>
          <ol className="timeline">
            {c.history.map(([status, date]) => <li key={status}><strong>{STATUS[status].label}</strong><span>{date}</span></li>)}
          </ol>
        </section>
      </div>

      {open && (
        <div className="stack stack--pad">
          {c.status !== "entretien" && <button type="button" className="btn btn--primary btn--block" onClick={() => setPicking(true)}><Icon name="calendar" size={18} /> Proposer un entretien</button>}
          <button type="button" className="btn btn--glass btn--block" onClick={() => { decide("acceptee"); toast(`${p.firstName} est retenu·e`); }}>Retenir ce candidat</button>
          <button type="button" className="btn btn--ghost btn--block" onClick={() => { decide("refusee"); toast("Réponse envoyée"); }}>Ne pas retenir</button>
        </div>
      )}

      {picking && (
        <Sheet title="Proposer un entretien" onClose={() => setPicking(false)}>
          <p className="muted">{p.firstName} recevra une notification et pourra l'ajouter à son calendrier.</p>
          <div className="choices">
            {SLOTS.map((slot) => (
              <button key={slot} type="button" className="choice glass" onClick={() => { decide("entretien", slot); setPicking(false); toast("Entretien proposé"); }}>
                {slot}
                <span className="choice__mark"><Icon name="chevron" size={16} /></span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
