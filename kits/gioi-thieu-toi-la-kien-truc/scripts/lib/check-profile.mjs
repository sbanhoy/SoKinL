// Validates data/profile.json before anything is built. Errors stop the build; warnings are printed.
// Limits match what each scene can lay out (see references/profile-schema.md).
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROLES = new Set(["host", "speaker", "panel", "on-air"]);

export function checkProfile(p, root) {
  const errors = [], warnings = [];
  const need = (cond, msg) => { if (!cond) errors.push(msg); };
  const warn = (cond, msg) => { if (!cond) warnings.push(msg); };
  const file = (rel, where) => {
    if (!rel) return;
    if (/^(https?:)?\/\//i.test(rel)) errors.push(`${where}: "${rel}" is a URL — download it into assets/profile/ first (renders never fetch)`);
    else if (!existsSync(join(root, rel))) errors.push(`${where}: file not found: ${rel}`);
  };
  const person = p.person || {};
  need(person.name, "person.name is required");
  need(p.open?.word, "open.word is required (the heavy word of the hook, e.g. \"COMPLEX.\")");
  need((p.open?.tagline || []).length >= 1, "open.tagline needs 1–3 parts");
  need((p.philosophy?.slams || []).length >= 1, "philosophy.slams needs 1–2 [big, accent, small] lines");
  warn(person.url, "person.url is empty: the contact card will have no URL");
  file(person.portrait, "person.portrait");
  file(person.avatar, "person.avatar");
  file(person.logo, "person.logo");
  const count = (list, min, max, where) => {
    const n = (list || []).length;
    if (n && n < min) warnings.push(`${where}: ${n} item(s), the scene needs at least ${min} (it will be skipped)`);
    if (n > max) warnings.push(`${where}: ${n} items, only the first ${max} are shown`);
  };
  count(p.journey?.stations, 2, 5, "journey.stations");
  count(p.stats?.items, 1, 4, "stats.items");
  count(p.events?.items, 1, 9, "events.items");
  count(p.ecosystem?.nodes, 3, 10, "ecosystem.nodes");
  for (const [i, s] of (p.stats?.items || []).entries()) need(Number.isFinite(Number(s.value)), `stats.items[${i}].value must be a number`);
  file(p.stats?.logoWall, "stats.logoWall");
  for (const [i, e] of (p.events?.items || []).entries()) {
    need(e.name, `events.items[${i}].name is required`);
    file(e.photo, `events.items[${i}].photo`);
    if (!ROLES.has(e.role)) warnings.push(`events.items[${i}].role "${e.role}" is not one of ${[...ROLES].join(", ")} (shown as SPEAKER)`);
    if (e.roleSource !== "quoted") warnings.push(`events.items[${i}] (${e.name}): role is ${e.roleSource || "unsourced"} — confirm it at the review gate`);
  }
  for (const [i, ph] of (p.wall?.photos || []).entries()) file(ph, `wall.photos[${i}]`);
  file(p.wall?.hero, "wall.hero");
  if (p.accent && !/^#[0-9a-f]{6}$/i.test(p.accent)) errors.push(`accent "${p.accent}" must be #rrggbb`);
  // unknown characters in text fields the fonts cannot draw are caught later by the QA crop sheet
  return { errors, warnings };
}

/** wall.photos may name a folder pattern ("assets/profile/events/*.jpg"): expand it in place to the files, sorted. */
export function expandWallPhotos(profile, root) {
  if (!profile.wall?.photos) return profile;
  profile.wall.photos = profile.wall.photos.flatMap((p) => {
    if (!p.includes("*")) return [p];
    const dir = p.slice(0, p.lastIndexOf("/"));
    const literal = (s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`^${p.slice(p.lastIndexOf("/") + 1).split("*").map(literal).join(".*")}$`, "i");
    return existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`) : [];
  });
  return profile;
}
