import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { fireEvent, screen } from "@testing-library/dom";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { useNotesQuery, useDeleteNoteMutation } from "../../hooks/useNotes";
import {
  usePasswordsQuery,
  useDeletePasswordMutation,
} from "../../hooks/usePasswords";
import App, { VaultRoutes } from "../../App";
import { wallet } from "../../lib/demoVault";

jest.mock("../../hooks/useNotes");
jest.mock("../../hooks/usePasswords");

let root;
let host;

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  jest.clearAllMocks();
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

const renderView = (page = "/search", shared = true) => {
  act(() => {
    root.render(
      <MemoryRouter
        initialEntries={[page]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <VaultRoutes shared={shared} />
      </MemoryRouter>
    );
  });
};

const click = (name) =>
  act(() => {
    fireEvent.click(screen.getByRole("button", { name }));
  });

const renderSample = (path) => renderView(path, false);

test.each([
  ["/", 17],
  ["/dashboard", 17],
  ["/notes", 6],
  ["/passwords", 8],
  ["/wallet", 3],
  ["/favorites", 3],
  ["/search", 17],
])("first visit to %s shows only local examples", (path, count) => {
  renderSample(path);
  expect(screen.getAllByRole("article")).toHaveLength(count);
  expect(screen.getByText(/Local demo/)).toBeVisible();
  expect(useNotesQuery).not.toHaveBeenCalled();
  expect(usePasswordsQuery).not.toHaveBeenCalled();
  expect(
    host.querySelector("img, a[href*='/edit'], a[href*='/delete']")
  ).toBeNull();
});

test("wallet renders only masked suffixes and searchable, fictional metadata", () => {
  renderSample("/wallet");
  expect(screen.getAllByText("Demo only")).toHaveLength(3);
  for (const card of wallet) {
    expect(Object.keys(card).sort()).toEqual([
      "_id",
      "color",
      "description",
      "issuer",
      "lastFour",
      "title",
    ]);
    expect(card.lastFour).toMatch(/^\d{4}$/);
    expect(screen.getByText("•••• " + card.lastFour)).toBeVisible();
  }
  expect(host.querySelectorAll("input")).toHaveLength(1);
  const field = screen.getByRole("searchbox");
  act(() => {
    fireEvent.change(field, { target: { value: "cloud 0627" } });
  });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("Weekend travel")).toBeVisible();
  click("Compact");
  click("Clear search");
  expect(screen.getAllByRole("article")).toHaveLength(3);
  act(() => {
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  });
  expect(
    screen.getByRole("searchbox", { name: "Search the vault" })
  ).toHaveFocus();
  expect(screen.getAllByRole("article")).toHaveLength(17);
});

test("sample stars follow dashboard, sidebar and reload without touching shared favorites", () => {
  window.localStorage.setItem("passman.favorites.v1", '["note:1"]');
  renderSample("/dashboard");
  act(() => {
    fireEvent.click(host.querySelector('main a[href="/wallet"]'));
  });
  click("Favorite Weekend travel");
  act(() => {
    fireEvent.click(host.querySelector('aside a[href="/favorites"]'));
  });
  expect(screen.getByText("Weekend travel")).toBeVisible();
  expect(screen.getAllByRole("article")).toHaveLength(4);
  const localKey = "passman.sample.favorites.v1";
  expect(JSON.parse(window.localStorage.getItem(localKey))).toEqual([
    "wallet:studio",
    "note:coast",
    "password:studio",
    "wallet:travel",
  ]);
  act(() => {
    root.render(null);
  });
  renderSample("/favorites");
  expect(screen.getByText("Weekend travel")).toBeVisible();
  for (const name of [
    "Weekend travel",
    "Studio expenses",
    "Shoreline shoot",
    "studio.example",
  ])
    click("Favorite " + name);
  act(() => {
    root.render(null);
  });
  renderSample("/favorites");
  expect(screen.getByText("No favorites yet")).toBeVisible();
  expect(window.localStorage.getItem("passman.favorites.v1")).toBe(
    '["note:1"]'
  );
  expect(window.localStorage.getItem(localKey)).toBe("[]");
});

test("only a local favorite change in another tab updates the sample workspace", () => {
  const key = "passman.sample.favorites.v1";
  renderSample("/favorites");
  window.localStorage.setItem(key, '["wallet:travel"]');
  act(() => {
    window.dispatchEvent(
      new StorageEvent("storage", { key: "passman.favorites.v1" })
    );
  });
  expect(screen.getAllByRole("article")).toHaveLength(3);
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key }));
  });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("Weekend travel")).toBeVisible();
});

test("sample password reveal is local and excluded from search", () => {
  renderSample("/passwords");
  expect(screen.queryByText("Demo-Only-Pixel")).toBeNull();
  click("Show demo password for studio.example");
  expect(screen.getByText("Demo-Only-Pixel")).toBeVisible();
  act(() => {
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Demo-Only-Pixel" },
    });
  });
  expect(screen.getByText("No matching items")).toBeVisible();
  click("Reset search");
  expect(screen.queryByText("Demo-Only-Pixel")).toBeNull();
});

test("the mobile navigation opens the same local wallet as the desktop sidebar", () => {
  const observer = window.ResizeObserver;
  const width = window.innerWidth;
  window.innerWidth = 375;
  window.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  try {
    renderSample("/notes");
    click("Open sidebar");
    const dialog = screen.getByRole("dialog");
    const walletLink = dialog.querySelector('a[href="/wallet"]');
    expect(walletLink).toHaveTextContent("Wallet");
    act(() => {
      fireEvent.click(walletLink);
    });
    expect(screen.getByRole("heading", { name: "Wallet" })).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(useNotesQuery).not.toHaveBeenCalled();
  } finally {
    window.ResizeObserver = observer;
    window.innerWidth = width;
  }
});

test("the shared workspace stays under its own router basename", () => {
  window.history.replaceState(null, "", "/shared/dashboard");
  try {
    act(() => {
      root.render(<App />);
    });
    expect(useNotesQuery).toHaveBeenCalled();
    expect(host.querySelector('aside a[href="/shared/notes"]')).toBeTruthy();
    expect(host.querySelector('aside a[href="/shared/wallet"]')).toBeNull();
    expect(screen.getByText("Return to local demo")).toHaveAttribute(
      "href",
      "/dashboard"
    );
  } finally {
    window.history.replaceState(null, "", "/");
  }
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

test("tour demonstrates real ranking, multi-field queries and accent folding", () => {
  renderView("/tour");
  expect(screen.getByRole("status")).toHaveTextContent("4 results");
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((item) => item.textContent)
  ).toEqual([
    "Studio",
    "studio.example",
    "archive.example",
    "Launch checklist",
  ]);
  expect(screen.getByText("Exact title")).toBeVisible();
  expect(screen.getByText("Site prefix")).toBeVisible();
  click("studio maya");
  expect(screen.getByRole("status")).toHaveTextContent("1 result");
  expect(screen.getByText("studio.example")).toBeVisible();
  click("cafe");
  expect(screen.getByText("Café stops")).toBeVisible();
  click("All items");
  expect(screen.getByRole("status")).toHaveTextContent("6 results");
});

test("tour uses only sample data and leaves saved favorites untouched", () => {
  const key = "passman.favorites.v1";
  window.localStorage.setItem(key, '["password:1"]');
  renderView("/tour");
  click("Favorite Studio");
  click("Favorites (1)");
  expect(screen.getByRole("status")).toHaveTextContent("1 result");
  expect(screen.getByText("Studio")).toBeVisible();
  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getAllByRole("link")).toHaveLength(1);
  expect(usePasswordsQuery).not.toHaveBeenCalled();
  expect(useNotesQuery).not.toHaveBeenCalled();
  expect(window.localStorage.getItem(key)).toBe('["password:1"]');

  act(() => {
    fireEvent.click(screen.getByText("Open shared demo"));
  });
  expect(screen.getByText("Favorites (1)")).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Favorite site.example" })
  ).toHaveAttribute("aria-pressed", "true");
  act(() => {
    fireEvent.click(screen.getByText("Try the sample vault"));
  });
  expect(screen.getByText("Favorites (0)")).toBeVisible();
});

test.each([
  ["/note/1/delete", useDeleteNoteMutation],
  ["/password/1/delete", useDeletePasswordMutation],
])("failed deletion on %s stays visible and retryable", (path, useMutation) => {
  const mutate = jest.fn();
  useMutation.mockReturnValue({ mutate, isError: true });
  renderView(path);
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Could not confirm deletion"
  );
  click("Delete");
  expect(mutate).toHaveBeenCalledWith("1", { onSuccess: expect.any(Function) });
  expect(screen.getByRole("dialog")).toBeVisible();
});

test("a failed query offers the independent sample tour", () => {
  useNotesQuery.mockReturnValue({ error: new Error("Unavailable") });
  renderView();
  act(() => {
    fireEvent.click(screen.getByText("Try the sample vault"));
  });
  expect(screen.getByRole("status")).toHaveTextContent("4 results");
});
