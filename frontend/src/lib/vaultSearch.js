/** @format */

const normalize = (value = "") =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Whitelist the fields in the in-memory index. Password values never participate.
export const indexVault = (passwords, notes) => [
  ...passwords.map((item) => ({
    key: `password:${item._id}`,
    type: "password",
    item,
    fields: [item.url, item.username, item.notes].map(normalize),
  })),
  ...notes.map((item) => ({
    key: `note:${item._id}`,
    type: "note",
    item,
    fields: [item.title, item.caption].map(normalize),
  })),
];

const scoreTerm = (fields, term) => {
  if (fields[0] === term) return 8;
  if (fields[0].startsWith(term)) return 5;
  if (fields[0].includes(term)) return 3;
  return fields.some((field) => field.includes(term)) ? 1 : 0;
};

export const searchVault = (entries, query, favorites, favoritesOnly) => {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const matches = [];
  for (const entry of entries) {
    const starred = favorites.has(entry.key);
    if (favoritesOnly && !starred) continue;
    const scores = terms.map((term) => scoreTerm(entry.fields, term));
    if (scores.includes(0)) continue;
    matches.push({
      ...entry,
      score: scores.reduce((sum, score) => sum + score, 0),
    });
  }

  return matches.sort(
    (a, b) => b.score - a.score || a.fields[0].localeCompare(b.fields[0])
  );
};
