/** @format */

import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import Sidebar from "../navbar/Sidebar";
import SearchBar from "../navbar/SearchBar";
import { demoNavigation } from "../navbar/navigation";
import { AppBackdrop, appPageStyle, classNames } from "../app/appTheme";
import useDesktopSidebarState from "../../hooks/useDesktopSidebarState";
import useCollectionDensity from "../../hooks/useCollectionDensity";
import useFavorites from "../../hooks/useFavorites";
import { demoEntries } from "../../lib/demoVault";
import { searchVault } from "../../lib/vaultSearch";
import DemoCard from "../content/DemoCard";

const types = {
  "/wallet": "wallet",
  "/notes": "note",
  "/passwords": "password",
};
const sections = demoNavigation.filter(
  ({ href }) => href === "/favorites" || types[href]
);
const collection = (href, favorites) =>
  demoEntries.filter(({ key, type }) => {
    if (href === "/favorites") return favorites.has(key);
    return !types[href] || type === types[href];
  });

const DemoScreen = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/dashboard";
  const section = demoNavigation.find(({ href }) => href === path);
  if (!section && path !== "/dashboard")
    return <Navigate to='/dashboard' replace />;
  return (
    <DemoWorkspace
      key={path}
      path={path}
      title={section?.name || "Maya’s vault"}
    />
  );
};

const DemoWorkspace = ({ path, title }) => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useDesktopSidebarState();
  const [density, setDensity] = useCollectionDensity("passman.sample.density");
  const [query, setQuery] = useState("");
  const input = useRef(null);
  const { favorites, sessionOnly } = useFavorites();
  const dashboard = path === "/dashboard";
  const all = dashboard || path === "/search";
  const compact = density === "compact";
  const searchLabel = all
    ? "Search the vault"
    : "Search " + title.toLowerCase();
  const results = searchVault(collection(path, favorites), query, favorites);
  if (dashboard && !query.trim()) {
    // Promote starred items without duplicating them in the remaining collection.
    results.sort(
      (a, b) =>
        Number(favorites.has(b.key)) - Number(favorites.has(a.key)) ||
        Number(b.type === "wallet") - Number(a.type === "wallet")
    );
  }

  useEffect(() => {
    const openSearch = (event) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        if (all) input.current.focus();
        else navigate("/search");
      }
    };
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, [all, navigate]);

  const clear = () => {
    setQuery("");
    input.current.focus();
  };
  const searchField = (
    <div className='flex min-w-0 items-center gap-2 rounded-3xl bg-slate-100 px-4 py-3 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-400'>
      <SearchIcon
        aria-hidden='true'
        className='h-5 w-5 shrink-0 text-amber-700'
      />
      <input
        aria-label={searchLabel}
        role='searchbox'
        ref={input}
        autoFocus={path === "/search"}
        autoComplete='off'
        spellCheck={false}
        placeholder={all ? "Search logins, notes or cards" : searchLabel}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") clear();
        }}
        className='min-w-0 flex-1 bg-transparent py-1 text-base text-slate-900 placeholder-slate-500 outline-none'
      />
      {query ? (
        <button
          type='button'
          aria-label='Clear search'
          onClick={clear}
          className='rounded-full p-1 text-slate-700 hover:bg-slate-200'>
          <XIcon aria-hidden='true' className='h-5 w-5' />
        </button>
      ) : (
        <kbd className='hidden rounded-lg bg-white px-2 py-1 text-xs text-slate-600 sm:block'>
          Ctrl / ⌘ K
        </kbd>
      )}
    </div>
  );

  return (
    <div
      className='relative flex h-screen overflow-hidden supports-[height:100dvh]:h-[100dvh]'
      style={appPageStyle}>
      <AppBackdrop />
      <div className='relative z-10 flex min-w-0 flex-1 overflow-hidden'>
        <Sidebar navigation={demoNavigation} isCollapsed={collapsed} />
        <div className='flex min-w-0 flex-1 flex-col overflow-hidden'>
          <SearchBar
            navigation={demoNavigation}
            isSidebarCollapsed={collapsed}
            onSidebarToggle={() => setCollapsed((current) => !current)}
            density={density}
            onDensityChange={setDensity}
            searchField={searchField}
          />
          <main className='flex-1 overflow-auto px-4 pb-8 pt-5 sm:px-6 lg:px-8'>
            <div className='mx-auto max-w-7xl'>
              <header className='rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-blue-900 p-5 text-white shadow-lg sm:px-8 sm:py-6'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-200'>
                    PassMan · Local demo
                  </p>
                  {dashboard ? (
                    <Link
                      to='/tour'
                      className='text-sm font-medium text-blue-100 underline underline-offset-4 hover:text-white'>
                      Search tour
                    </Link>
                  ) : (
                    <Link
                      to='/dashboard'
                      className='text-sm font-medium text-blue-100 underline underline-offset-4 hover:text-white'>
                      All items
                    </Link>
                  )}
                </div>
                <h1 className='mt-2 text-3xl font-semibold tracking-tight'>
                  {title}
                </h1>
                <p className='mt-2 text-sm leading-6 text-slate-200'>
                  {path === "/wallet"
                    ? "Fictional cards for display only. Search by name, issuer or last four digits."
                    : path === "/passwords"
                    ? "Fictional logins. Use the eye to reveal a sample password."
                    : path === "/favorites"
                    ? "Star a fictional login, note or card to keep it here."
                    : path === "/notes"
                    ? "Fictional field notes from Maya’s photography studio."
                    : path === "/search"
                    ? "Combine words across fictional items. Try “studio rentals” or “cafe”."
                    : "Explore a fictional photographer’s logins, notes and cards."}{" "}
                  {sessionOnly
                    ? "Storage is unavailable. Stars reset on reload."
                    : "Stars stay in this browser."}
                </p>
                {dashboard && (
                  <div className='mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4'>
                    {sections.map(({ href, icon: Icon, name }) => (
                      <Link
                        key={href}
                        to={href}
                        className='flex min-w-0 flex-wrap items-center gap-2 rounded-2xl bg-white/10 px-3 py-3 text-sm font-medium ring-1 ring-white/10 transition hover:bg-white/20 focus:ring-2 focus:ring-amber-300'>
                        <Icon
                          aria-hidden='true'
                          className='hidden h-5 w-5 text-amber-200 sm:block'
                        />
                        <span>{name}</span>
                        <span className='ml-auto text-amber-200'>
                          {collection(href, favorites).length}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </header>
              <p
                role='status'
                className='my-5 text-sm font-semibold text-slate-600'>
                {results.length} {results.length === 1 ? "item" : "items"}
                {dashboard && !query && favorites.size > 0
                  ? " · Favorites first"
                  : ""}
              </p>
              {!results.length ? (
                <div className='rounded-3xl bg-white px-4 py-10 text-center'>
                  <h2 className='mb-3 text-lg font-semibold text-slate-900'>
                    {query ? "No matching items" : "No favorites yet"}
                  </h2>
                  {query ? (
                    <button
                      type='button'
                      onClick={clear}
                      className='font-medium text-sky-800 underline'>
                      Reset search
                    </button>
                  ) : (
                    <Link
                      to='/dashboard'
                      className='font-medium text-sky-800 underline'>
                      Browse the vault
                    </Link>
                  )}
                </div>
              ) : (
                <div
                  className={classNames(
                    "grid grid-cols-1",
                    compact
                      ? "gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-3 xl:grid-cols-4"
                      : "gap-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
                  )}>
                  {results.map((entry) => (
                    <DemoCard key={entry.key} entry={entry} compact={compact} />
                  ))}
                </div>
              )}
              {dashboard && (
                <footer className='mt-8 text-center text-sm leading-6 text-slate-600'>
                  Want to try editing?{" "}
                  <a
                    href='/shared/dashboard'
                    className='font-semibold text-sky-800 underline underline-offset-4'>
                    Open the shared demo
                  </a>
                  . Changes there are public. Use fictional data only.
                </footer>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default DemoScreen;
