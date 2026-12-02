import logo from "../assets/logo.png";

// Premier écran : chacun choisit son côté de l'appli.
export default function RoleChoice({ onPick }) {
  return (
    <div className="onb">
      <div className="onb__glow" aria-hidden="true" />
      <div className="onb__body">
        <div className="onb__welcome">
          <img src={logo} alt="" className="onb__logo" />
          <h1>Saisonia</h1>
          <p className="lead">L'appli qui relie les jeunes d'Auvergne et les entreprises qui recrutent près de chez eux.</p>
          <div className="role-choice">
            <button type="button" className="role-card glass" onClick={() => onPick("jeune")}>
              <span className="role-card__icon" aria-hidden="true">🎒</span>
              <span><strong>Je cherche un job</strong><small>Stage, alternance, job d'été, saisonnier…</small></span>
            </button>
            <button type="button" className="role-card glass" onClick={() => onPick("entreprise")}>
              <span className="role-card__icon" aria-hidden="true">🏪</span>
              <span><strong>Je recrute</strong><small>Publier une offre et trouver des jeunes motivés</small></span>
            </button>
          </div>
        </div>
      </div>
      <footer className="onb__foot">
        <p className="fine">Prototype : données fictives. Tu pourras passer de l'autre côté à tout moment, depuis le Profil.</p>
      </footer>
    </div>
  );
}
