import { indexVault, searchVault } from "./vaultSearch";

const index = indexVault(
  [
    {
      _id: "a",
      url: "shop.example",
      username: "alex",
      sitePassword: "never-match",
      notes: "studio",
    },
  ],
  [
    { _id: "a", title: "Studio invoices", caption: "Alex paid in cash" },
    { _id: "b", title: "Studio" },
    { _id: "c", title: "Trip", caption: "Café in Málaga" },
  ]
);
const find = (query) =>
  searchVault(index, query, new Set(), false).map((entry) => entry.key);

test("ranks exact names above prefixes and body text across types", () => {
  expect(find("STUDIO")).toEqual(["note:b", "note:a", "password:a"]);
  expect(find("  ALEX  studio ")).toEqual(["note:a", "password:a"]);
  expect(find("alex trip")).toEqual([]);
});

test("supports accent-insensitive matching and excludes password values", () => {
  expect(find("malaga cafe")).toEqual(["note:c"]);
  expect(find("never-match")).toEqual([]);
  expect(find("   ")).toHaveLength(4);
});

test("favorites distinguish item types and ignore missing records", () => {
  const favorites = new Set(["password:a", "note:missing"]);
  expect(searchVault(index, "shop", favorites, true)).toHaveLength(1);
  expect(searchVault(index, "paid", favorites, true)).toHaveLength(0);
  expect(searchVault(index, "", favorites, true)).toHaveLength(1);
});
