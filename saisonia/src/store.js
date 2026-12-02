// État de la démo, partagé par les deux côtés (jeune et entreprise). Gardé dans le navigateur du visiteur.
import { useEffect, useReducer } from "react";
import { toggle } from "./data.js";
import DEMO from "../../src/content/saisonia-entreprise.json";

const KEY = "saisonia-app-v2";
export const DEFAULT_COMPANY = DEMO.company;

export const DEFAULT_PROFILE = {
  firstName: "Alex",
  age: 17,
  level: "Première / Terminale",
  formation: "Terminale STMG",
  skills: ["Vente", "Accueil client", "Anglais"],
  availability: ["Week-ends", "Été"],
  city: "Clermont-Ferrand",
  radius: 40,
  wanted: ["Job d'été", "Job étudiant"],
  cv: "",
};

const DEFAULT_APPS = [
  {
    id: 5,
    status: "entretien",
    history: [["envoyee", "2 oct."], ["vue", "4 oct."], ["entretien", "6 oct."]],
    interview: { when: "Jeudi 5 nov. · 14 h", where: "Le Comptoir Bourbonnais, Moulins" },
    message: "",
  },
  { id: 8, status: "vue", history: [["envoyee", "12 oct."], ["vue", "14 oct."]], message: "" },
  { id: 6, status: "envoyee", history: [["envoyee", "20 oct."]], message: "" },
  { id: 3, status: "acceptee", history: [["envoyee", "3 sept."], ["vue", "5 sept."], ["entretien", "9 sept."], ["acceptee", "12 sept."]], message: "" },
  { id: 10, status: "refusee", history: [["envoyee", "1 sept."], ["vue", "2 sept."], ["refusee", "8 sept."]], message: "" },
];

// Candidatures fictives reçues par l'entreprise de démo.
const DEFAULT_RECEIVED = DEMO.candidates.map((c) => ({
  ...c,
  history: [["envoyee", c.when], ...(c.status !== "envoyee" ? [["vue", c.when]] : []), ...(["entretien", "acceptee", "refusee"].includes(c.status) ? [[c.status, c.when]] : [])],
}));

const initial = {
  role: null, // "jeune" | "entreprise" : le côté affiché
  onboarded: false,
  employerOnboarded: false,
  profile: DEFAULT_PROFILE,
  apps: DEFAULT_APPS,
  saved: [11, 2],
  readNotifs: [],
  company: DEFAULT_COMPANY,
  myOffers: DEMO.offers,
  received: DEFAULT_RECEIVED,
};

// Créneaux proposés par l'entreprise pour un entretien.
export const SLOTS = ["Mardi 10 nov. · 10 h", "Mercredi 11 nov. · 14 h", "Samedi 14 nov. · 9 h 30"];

// Met à jour le statut d'une candidature (vue, entretien, acceptée, refusée) en gardant l'historique.
function withStatus(app, status, interview) {
  if (app.status === status) return app;
  return { ...app, status, history: [...app.history, [status, "Aujourd'hui"]], interview: interview || app.interview };
}
const NEXT = { envoyee: "vue", vue: "entretien", entretien: "acceptee" };

function reducer(state, action) {
  switch (action.type) {
    case "onboard":
      return { ...state, onboarded: true, profile: { ...state.profile, ...action.profile } };
    case "replayOnboarding":
      return { ...state, onboarded: false };
    case "profile":
      return { ...state, profile: { ...state.profile, ...action.patch } };
    case "apply":
      return {
        ...state,
        apps: [{ id: action.id, status: "envoyee", history: [["envoyee", "Aujourd'hui"]], message: action.message }, ...state.apps.filter((a) => a.id !== action.id)],
      };
    case "advance":
      return {
        ...state,
        apps: state.apps.map((a) => {
          const next = NEXT[a.status];
          if (a.id !== action.id || !next) return a;
          return {
            ...a,
            status: next,
            history: [...a.history, [next, "Aujourd'hui"]],
            interview: next === "entretien" ? { when: "Mardi 10 nov. · 10 h", where: "Visio ou sur place" } : a.interview,
          };
        }),
      };
    case "setRole":
      return { ...state, role: action.role };
    case "onboardEmployer":
      return { ...state, employerOnboarded: true, company: { ...state.company, ...action.company } };
    case "company":
      return { ...state, company: { ...state.company, ...action.patch } };
    case "publishOffer": {
      const id = 200 + state.myOffers.length;
      const offer = { ...action.offer, id, company: state.company.name, companyAbout: state.company.about, city: state.company.city, domain: state.company.sector, featured: false, isNew: true, posted: "aujourd'hui" };
      return { ...state, myOffers: [...state.myOffers, offer] };
    }
    case "decide": {
      // Réponse de l'entreprise : sur une candidature fictive (seed) ou sur celle du visiteur côté jeune (self).
      const where = { when: action.slot, where: "Au magasin ou en visio" };
      const interview = action.status === "entretien" ? where : undefined;
      if (action.source === "self") return { ...state, apps: state.apps.map((a) => (a.id === action.id ? withStatus(a, action.status, interview) : a)) };
      return { ...state, received: state.received.map((r) => (r.id === action.id ? withStatus(r, action.status, interview) : r)) };
    }
    case "save":
      return { ...state, saved: toggle(state.saved, action.id) };
    case "readNotif":
      return { ...state, readNotifs: [...new Set([...state.readNotifs, ...action.ids])] };
    case "replayEmployerOnboarding":
      return { ...state, employerOnboarded: false };
    case "reset":
      return initial;
    default:
      return state;
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved ? { ...initial, ...saved } : initial;
  } catch {
    return initial;
  }
}

export function useStore() {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* navigation privée : la démo fonctionne sans sauvegarde */
    }
  }, [state]);
  return [state, dispatch];
}
