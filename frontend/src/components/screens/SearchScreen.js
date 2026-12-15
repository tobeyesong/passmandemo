/** @format */

import React, { useDeferredValue, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { SearchIcon, StarIcon, XIcon } from "@heroicons/react/outline";
import Sidebar from "../navbar/Sidebar";
import SearchBar from "../navbar/SearchBar";
import { useNotesQuery } from "../../hooks/useNotes";
import { usePasswordsQuery } from "../../hooks/usePasswords";
import useDesktopSidebarState from "../../hooks/useDesktopSidebarState";
import useCollectionDensity from "../../hooks/useCollectionDensity";
import useFavorites from "../../hooks/useFavorites";
import { indexVault, searchVault } from "../../lib/vaultSearch";
import {
  AppBackdrop,
  AppDashedEmptyState,
  AppLoader,
  AppPanel,
  AppSecondaryLink,
  AppSectionHeader,
  appPageStyle,
  classNames,
} from "../app/appTheme";
import PasswordCard from "../content/PasswordCard";
import NoteCard from "../content/NoteCard";

const PAGE_SIZE = 24;

const SearchScreen = ({ favoritesOnly = false }) => {
  const location = useLocation();
  const input = useRef(null);
  const [isSidebarCollapsed, setSidebarCollapsed] = useDesktopSidebarState();
  const [density, setDensity] = useCollectionDensity(
    "passman.searchDensity",
    "compact"
  );
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { favorites, sessionOnly } = useFavorites();
  const passwords = usePasswordsQuery();
  const notes = useNotesQuery();
  const loading = passwords.isLoading || notes.isLoading;
  const error = passwords.error || notes.error;

  const deferredQuery = useDeferredValue(query);
  const entries = useMemo(
    () => indexVault(passwords.data || [], notes.data || []),
    [passwords.data, notes.data]
  );
  const matches = useMemo(
    () => searchVault(entries, deferredQuery, favorites, favoritesOnly),
    [entries, deferredQuery, favorites, favoritesOnly]
  );
  const results =
    type === "all" ? matches : matches.filter((entry) => entry.type === type);
  const passwordCount = matches.filter(
    (entry) => entry.type === "password"
  ).length;
  const filters = [
    ["all", "All", matches.length],
    ["password", "Passwords", passwordCount],
    ["note", "Notes", matches.length - passwordCount],
  ];
  const noStars =
    favoritesOnly && !entries.some(({ key }) => favorites.has(key));
  const empty = noStars || !entries.length;
  const compact = density === "compact";

  const changeQuery = (value) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
  };

  const reset = () => {
    changeQuery("");
    setType("all");
    input.current.focus();
  };

  const label = favoritesOnly ? "Search favorites" : "Search the vault";
  const searchField = (
    <div className='flex items-center gap-3 rounded-[1.5rem] bg-slate-100 px-4 py-3 ring-slate-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-400'>
      <SearchIcon
        className='h-5 w-5 shrink-0 text-amber-700'
        aria-hidden='true'
      />
      <input
        ref={input}
        id='vault-search'
        aria-label={label}
        role='searchbox'
        autoFocus={!favoritesOnly}
        autoComplete='off'
        spellCheck={false}
        placeholder={
          favoritesOnly ? label : "Search sites, usernames, and notes"
        }
        value={query}
        onChange={(event) => changeQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") reset();
        }}
        className='min-w-0 flex-1 border-0 bg-transparent py-1 text-base text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-0'
      />
      {query && (
        <button
          type='button'
          aria-label='Clear search'
          onClick={() => {
            changeQuery("");
            input.current.focus();
          }}
          className='rounded-full p-1 text-slate-600 hover:bg-slate-200'>
          <XIcon className='h-5 w-5' aria-hidden='true' />
        </button>
      )}
    </div>
  );

  return (
    <div
      className='relative flex h-screen overflow-hidden'
      style={appPageStyle}>
      <AppBackdrop />
      <div className='relative z-10 flex flex-1 overflow-hidden'>
        <Sidebar isCollapsed={isSidebarCollapsed} />
        <div className='flex min-w-0 flex-1 flex-col overflow-hidden'>
          <SearchBar
            isSidebarCollapsed={isSidebarCollapsed}
            onSidebarToggle={() => setSidebarCollapsed((current) => !current)}
            density={density}
            onDensityChange={setDensity}
            searchField={searchField}
          />
          <main className='flex-1 overflow-auto px-4 pb-8 pt-6 sm:px-6 lg:px-8'>
            <AppPanel className='px-5 py-6 sm:px-8 sm:py-8'>
              <AppSectionHeader
                eyebrow={favoritesOnly ? "Quick access" : "Vault search"}
                title={favoritesOnly ? "Favorites" : "Find a login or note"}
                description={
                  favoritesOnly
                    ? sessionOnly
                      ? "Storage is unavailable. Your stars will last until this tab reloads."
                      : "Star an item to keep it here. Favorites are saved in this browser."
                    : "Combine words from a site, username, or note. Search runs in your browser and skips password values."
                }
                action={
                  favoritesOnly ? (
                    <AppSecondaryLink to='/search'>
                      Search all items
                    </AppSecondaryLink>
                  ) : (
                    <AppSecondaryLink to='/favorites'>
                      <StarIcon
                        className='h-5 w-5 text-amber-600'
                        aria-hidden='true'
                      />
                      Favorites
                    </AppSecondaryLink>
                  )
                }
              />
              {loading ? (
                <AppLoader label='Loading vault' />
              ) : error ? (
                <div
                  role='alert'
                  className='mt-6 rounded-2xl bg-rose-50 p-5 text-rose-900'>
                  Vault items could not be loaded.
                  <button
                    type='button'
                    className='ml-2 underline'
                    onClick={() => {
                      passwords.refetch();
                      notes.refetch();
                    }}>
                    Retry
                  </button>
                  <AppSecondaryLink to='/tour' className='ml-2'>
                    Try the sample vault
                  </AppSecondaryLink>
                </div>
              ) : (
                <>
                  <div className='mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5'>
                    <div
                      role='group'
                      aria-label='Filter by type'
                      className='flex flex-wrap gap-2'>
                      {filters.map(([value, name, count]) => (
                        <button
                          type='button'
                          key={value}
                          aria-pressed={type === value}
                          onClick={() => {
                            setType(value);
                            setLimit(PAGE_SIZE);
                          }}
                          className={classNames(
                            "inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-amber-400",
                            type === value
                              ? "bg-slate-900 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          )}>
                          {name}
                          <span
                            className={
                              type === value
                                ? "text-amber-200"
                                : "text-slate-500"
                            }>
                            {count}
                          </span>
                        </button>
                      ))}
                    </div>
                    <p
                      role='status'
                      className='text-sm text-slate-600 sm:ml-auto'>
                      {results.length}{" "}
                      {results.length === 1 ? "result" : "results"}
                    </p>
                  </div>

                  {results.length ? (
                    <ul
                      className={classNames(
                        "mt-6 grid min-w-0 grid-cols-1",
                        compact
                          ? "gap-3 xl:grid-cols-2"
                          : "gap-5 lg:grid-cols-2 2xl:grid-cols-3"
                      )}>
                      {results.slice(0, limit).map(({ key, type, item }) => (
                        <li key={key} className='min-w-0'>
                          {type === "password" ? (
                            <PasswordCard
                              password={item}
                              backgroundLocation={location}
                              compact={compact}
                            />
                          ) : (
                            <NoteCard
                              note={item}
                              backgroundLocation={location}
                              compact={compact}
                            />
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className='mt-6 text-center'>
                      <AppDashedEmptyState
                        icon={noStars ? StarIcon : SearchIcon}
                        title={
                          noStars
                            ? "No favorites yet"
                            : empty
                            ? "Your vault is empty"
                            : "No matching items"
                        }
                        description={
                          noStars
                            ? "Use the star on any login or note to add your first favorite."
                            : empty
                            ? "Explore fictional entries and try favorites in the sample vault."
                            : "Try a shorter phrase or switch the item type."
                        }
                      />
                      {empty ? (
                        <AppSecondaryLink
                          to={noStars ? "/search" : "/tour"}
                          className='mt-4'>
                          {noStars
                            ? "Explore the vault"
                            : "Try the sample vault"}
                        </AppSecondaryLink>
                      ) : (
                        <button
                          type='button'
                          className='mt-4 text-sm font-semibold text-sky-700 underline'
                          onClick={reset}>
                          Reset search
                        </button>
                      )}
                    </div>
                  )}
                  {results.length > limit && (
                    <div className='mt-6 text-center'>
                      <button
                        type='button'
                        className='rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white'
                        onClick={() =>
                          setLimit((current) => current + PAGE_SIZE)
                        }>
                        Show {Math.min(PAGE_SIZE, results.length - limit)} more
                      </button>
                    </div>
                  )}
                </>
              )}
            </AppPanel>
          </main>
        </div>
      </div>
    </div>
  );
};

export default SearchScreen;
