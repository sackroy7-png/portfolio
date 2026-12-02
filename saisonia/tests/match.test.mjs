import { test } from "node:test";
import assert from "node:assert/strict";
import { compat } from "../src/match.js";

const offer = { minAge: 16, levels: ["Première / Terminale"], contract: "Job d'été", km: 10, skills: ["Vente", "Sport"] };
const profile = { age: 17, level: "Première / Terminale", wanted: ["Job d'été"], radius: 40, skills: ["Vente", "Sport"] };

test("profil parfait : 100 %", () => {
  const r = compat(offer, profile);
  assert.equal(r.pct, 100);
  assert.equal(r.match, true);
  assert.equal(r.criteria.length, 5);
});

test("trop jeune : 80 % et pas proposé", () => {
  const r = compat(offer, { ...profile, age: 15 });
  assert.equal(r.pct, 80);
  assert.equal(r.match, false);
});

test("offre sans compétence demandée : critère validé", () => {
  const r = compat({ ...offer, skills: [] }, profile);
  assert.equal(r.pct, 100);
  assert.equal(r.criteria.find((c) => c.key === "skills").ok, true);
});

test("une compétence sur deux : 90 %", () => {
  const r = compat(offer, { ...profile, skills: ["Vente"] });
  assert.equal(r.pct, 90);
  assert.deepEqual(r.skills, ["Vente"]);
});

test("contrat non recherché : 80 %, reste proposé", () => {
  const r = compat(offer, { ...profile, wanted: ["Stage"] });
  assert.equal(r.pct, 80);
  assert.equal(r.match, true);
});

test("trop loin et contrat non voulu : 60 %, encore proposé", () => {
  const r = compat({ ...offer, km: 90 }, { ...profile, wanted: ["Stage"] });
  assert.equal(r.pct, 60);
  assert.equal(r.match, true);
});

test("en dessous de 60 % : pas proposé", () => {
  const r = compat({ ...offer, km: 90 }, { ...profile, wanted: ["Stage"], skills: [] });
  assert.equal(r.pct, 40);
  assert.equal(r.match, false);
});
