import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { fireEvent, screen } from "@testing-library/dom";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { FavoritesProvider } from "../../hooks/useFavorites";
import { useNotesQuery } from "../../hooks/useNotes";
import { usePasswordsQuery } from "../../hooks/usePasswords";
import SearchScreen from "./SearchScreen";

jest.mock("../../hooks/useNotes");
jest.mock("../../hooks/usePasswords");

let root;
let host;

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  window.localStorage.clear();
  usePasswordsQuery.mockReturnValue({
    data: [
      {
        _id: "1",
        url: "site.example",
        username: "alex",
        sitePassword: "fixture-only",
      },
    ],
  });
  useNotesQuery.mockReturnValue({
    data: [{ _id: "1", title: "Shopping list", caption: "Coffee" }],
  });
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  jest.restoreAllMocks();
  delete global.IS_REACT_ACT_ENVIRONMENT;
});

const renderView = (page = "/search") => {
  act(() => {
    root.render(
      <MemoryRouter
        initialEntries={[page]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <FavoritesProvider>
          <Routes>
            <Route path='/search' element={<SearchScreen key='all' />} />
            <Route
              path='/favorites'
              element={<SearchScreen key='stars' favoritesOnly />}
            />
          </Routes>
        </FavoritesProvider>
      </MemoryRouter>
    );
  });
};

const click = (name) =>
  act(() => {
    fireEvent.click(screen.getByRole("button", { name }));
  });

test("stores only typed IDs and shows the same favorites across routes and densities", () => {
  renderView();
  click("Favorite Shopping list");
  expect(window.localStorage.getItem("passman.favorites.v1")).toBe(
    '["note:1"]'
  );
  click("Comfortable");
  expect(
    screen.getByRole("button", { name: "Favorite Shopping list" })
  ).toHaveAttribute("aria-pressed", "true");
  act(() => {
    fireEvent.click(
      screen.getByRole("main").querySelector('a[href="/favorites"]')
    );
  });
  expect(screen.getByText("Coffee")).toBeVisible();
  expect(screen.queryByText("site.example")).toBeNull();
  click("Favorite Shopping list");
  expect(screen.getByText("No favorites yet")).toBeVisible();
});

test("combines item filters and query and provides a clear recovery action", () => {
  renderView();
  const field = screen.getByRole("searchbox");
  act(() => {
    fireEvent.change(field, { target: { value: "shop coffee" } });
  });
  click("Passwords 0");
  expect(screen.getByText("No matching items")).toBeVisible();
  click("Reset search");
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
  expect(screen.getByRole("status")).toHaveTextContent("2 results");
});

test("syncs ID-only storage changes across tabs and handles malformed preferences", () => {
  window.localStorage.setItem("passman.favorites.v1", "invalid");
  renderView("/favorites");
  expect(screen.getByText("No favorites yet")).toBeVisible();
  act(() => {
    window.localStorage.setItem("passman.favorites.v1", '["password:1"]');
    window.dispatchEvent(
      new StorageEvent("storage", { key: "passman.favorites.v1" })
    );
  });
  expect(screen.getByText("site.example")).toBeVisible();
  expect(screen.queryByText("Coffee")).toBeNull();
});

test("keeps stars in memory if storage is unavailable", () => {
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  renderView();
  click("Favorite site.example");
  act(() => {
    fireEvent.click(
      screen.getByRole("main").querySelector('a[href="/favorites"]')
    );
  });
  expect(screen.getByText("site.example")).toBeVisible();
  expect(screen.getByText(/Storage is unavailable/)).toBeVisible();
});

test("loads the next page of results on demand", () => {
  useNotesQuery.mockReturnValue({
    data: Array.from({ length: 26 }, (_, i) => ({
      _id: String(i),
      title: "Note " + i,
    })),
  });
  renderView();
  expect(screen.getAllByRole("article")).toHaveLength(24);
  click("Show 3 more");
  expect(screen.getAllByRole("article")).toHaveLength(27);
});
