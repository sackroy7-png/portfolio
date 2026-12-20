import data from "../content/digital.json";
import { asset } from "../lib/asset.js";
import Img from "../components/Img.jsx";
import Reveal from "../components/Reveal.jsx";
import SectionHead from "../components/SectionHead.jsx";

// Contenu : src/content/digital.json (ou Pages CMS → « Projets digitaux »).
const items = (data.items ?? []).filter((it) => it?.title);

export default function Digital() {
  if (!items.length) return null;
  return (
    <section id="digital" className="section container" aria-labelledby="digital-title">
      <SectionHead index="04" label="Projets digitaux" title={<span id="digital-title">Mes projets digitaux.</span>}>
        {data.lead && <p>{data.lead}</p>}
      </SectionHead>

      <div className="digital-grid">
        {items.map((it, i) => {
          const body = (
            <>
              <div className="digital-card__media">
                <Img image={it.image} sizes="(min-width: 860px) 45vw, 100vw" />
              </div>
              <div className="project-card__body">
                <p className="mono-label">D.{String(i + 1).padStart(2, "0")} · {it.kicker}</p>
                <h3 className="project-card__title">{it.title}</h3>
                <p className="project-card__summary">{it.summary}</p>
                <div className="project-card__foot">
                  <ul className="mini-tags" aria-label="Catégories">
                    {(it.tags ?? []).map((t) => <li key={t}>{t}</li>)}
                  </ul>
                  {it.url && <span className="link-arrow" aria-hidden="true">{it.cta || "Voir"} →</span>}
                </div>
              </div>
            </>
          );
          return (
            <Reveal key={it.title} className="digital-card" delay={(i % 2) * 80}>
              {it.url ? (
                <a className="project-card__link" href={asset(it.url)} target="_blank" rel="noopener">
                  {body}
                  <span className="sr-only"> (s'ouvre dans un nouvel onglet)</span>
                </a>
              ) : (
                <div className="project-card__link">{body}</div>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
