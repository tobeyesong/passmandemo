/** @format */

import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  DocumentTextIcon,
  FingerPrintIcon,
  LockClosedIcon,
  SearchIcon,
  StarIcon,
  XIcon,
} from "@heroicons/react/outline";
import useFavorites, { FavoritesProvider } from "../../hooks/useFavorites";
import { indexVault, matchReasons, searchVault } from "../../lib/vaultSearch";
import {
  AppBackdrop,
  AppPanel,
  appPageStyle,
  classNames,
} from "../app/appTheme";
import FavoriteButton from "../content/FavoriteButton";

const samples = indexVault(
  [
    { _id: "design", url: "studio.example", username: "maya.design" },
    { _id: "files", url: "archive.example", username: "studio.photos" },
    { _id: "travel", url: "travel.example", username: "maya.trips" },
  ],
  [
    {
      _id: "room",
      title: "Studio",
      caption: "Recording booth booked for Thursday.",
    },
    {
      _id: "launch",
      title: "Launch checklist",
      caption: "Send the studio photos to the design team.",
    },
    {
      _id: "trip",
      title: "Café stops",
      caption: "Try the orange cake in Málaga.",
    },
  ]
);

const SampleVault = ({ shared }) => {
  const [query, setQuery] = useState("studio");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { favorites } = useFavorites();
  const input = useRef(null);
  const results = searchVault(samples, query, favorites, favoritesOnly);

  useEffect(() => {
    const focusSearch = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current.select();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const show = (term, starred = false) => {
    setFavoritesOnly(starred);
    setQuery(term);
  };

  return (
    <div className='relative min-h-screen overflow-hidden' style={appPageStyle}>
      <AppBackdrop />
      <main className='relative mx-auto max-w-4xl px-4 pb-12 pt-6 sm:px-8 sm:pt-10'>
        <header className='mb-6 flex items-center justify-between gap-3'>
          <div className='flex items-center gap-2 font-semibold text-slate-900'>
            <LockClosedIcon
              aria-hidden='true'
              className='h-8 w-8 rounded-xl bg-slate-900 p-1.5 text-amber-300'
            />
            PassMan
          </div>
          <Link
            to='/dashboard'
            className='inline-flex items-center gap-2 text-sm font-semibold text-sky-800 hover:underline'>
            {shared ? "Open shared demo" : "Explore full demo"}{" "}
            <ArrowRightIcon aria-hidden='true' className='h-4 w-4' />
          </Link>
        </header>

        <AppPanel>
          <div className='bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-5 text-white sm:p-8'>
            <p className='text-xs font-semibold uppercase tracking-[0.22em] text-amber-200'>
              Sample vault
            </p>
            <h1 className='mt-3 text-3xl font-semibold tracking-tight sm:text-4xl'>
              Find a login or note
            </h1>
            <p className='mt-3 max-w-xl text-sm leading-6 text-blue-100'>
              Try a search, then star a result. These fictional items stay
              separate from the shared demo. Your stars reset when you leave.
            </p>
            <div className='mt-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-900 focus-within:ring-4 focus-within:ring-amber-300'>
              <SearchIcon
                aria-hidden='true'
                className='h-5 w-5 text-blue-800'
              />
              <input
                ref={input}
                role='searchbox'
                aria-label='Search sample vault'
                aria-keyshortcuts='Control+k Meta+k'
                value={query}
                autoComplete='off'
                spellCheck={false}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") show("");
                }}
                placeholder={
                  favoritesOnly ? "Search favorites" : "Search sample items"
                }
                className='min-w-0 flex-1 py-1 outline-none'
              />
              {query && (
                <button
                  type='button'
                  aria-label='Clear search'
                  className='rounded-full p-1 hover:bg-slate-100'
                  onClick={() => {
                    setQuery("");
                    input.current.focus();
                  }}>
                  <XIcon aria-hidden='true' className='h-5 w-5' />
                </button>
              )}
            </div>
            <div className='mt-4 flex flex-wrap items-center gap-2 text-sm'>
              <span className='mr-1 text-blue-100'>Try</span>
              {["studio", "studio maya", "cafe"].map((term) => (
                <button
                  key={term}
                  type='button'
                  onClick={() => show(term)}
                  className='rounded-full bg-white/10 px-3 py-1.5 font-medium ring-1 ring-white/20 hover:bg-white/20'>
                  {term}
                </button>
              ))}
            </div>
          </div>
          <div className='p-5 sm:p-8'>
            <div className='flex flex-wrap items-center gap-2 text-sm'>
              <button
                type='button'
                onClick={() => show("")}
                aria-pressed={!favoritesOnly}
                className={classNames(
                  "rounded-full px-3 py-2 font-semibold",
                  favoritesOnly
                    ? "bg-slate-100 text-slate-700"
                    : "bg-slate-900 text-white"
                )}>
                All items
              </button>
              <button
                type='button'
                onClick={() => show("", true)}
                aria-pressed={favoritesOnly}
                className={classNames(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold",
                  favoritesOnly
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700"
                )}>
                <StarIcon
                  aria-hidden='true'
                  className='h-4 w-4 fill-amber-300 text-amber-600'
                />
                Favorites ({favorites.size})
              </button>
              <span role='status' className='text-slate-600 sm:ml-auto'>
                {results.length} {results.length === 1 ? "result" : "results"}
              </span>
            </div>
            <ul className='mt-4 divide-y divide-slate-200'>
              {results.map((entry) => {
                const login = entry.type === "password";
                const Icon = login ? FingerPrintIcon : DocumentTextIcon;
                const name = login ? entry.item.url : entry.item.title;
                const reason = matchReasons(entry, query);
                return (
                  <li key={entry.key} className='flex items-center gap-3 py-4'>
                    <Icon
                      aria-hidden='true'
                      className={classNames(
                        "h-11 w-11 shrink-0 rounded-2xl p-2.5",
                        login
                          ? "bg-amber-100 text-amber-800"
                          : "bg-sky-100 text-sky-800"
                      )}
                    />
                    <div className='min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4'>
                      <div className='break-words'>
                        <h2 className='font-semibold text-slate-900'>{name}</h2>
                        <p className='text-sm leading-6 text-slate-600'>
                          {login ? entry.item.username : entry.item.caption}
                        </p>
                      </div>
                      {reason && (
                        <span className='shrink-0 text-xs font-medium text-blue-800'>
                          {reason}
                        </span>
                      )}
                    </div>
                    <FavoriteButton itemKey={entry.key} label={name} />
                  </li>
                );
              })}
            </ul>
            {!results.length && (
              <div className='py-6 text-center text-slate-700'>
                <p>
                  {favoritesOnly && !favorites.size
                    ? "Star a login or note to see it here."
                    : "No items match this search."}
                </p>
                <button
                  type='button'
                  onClick={() => show("")}
                  className='mt-3 font-semibold text-sky-800 underline'>
                  Show all items
                </button>
              </div>
            )}
            <p className='border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600'>
              Search ranks exact titles and sites first, followed by prefixes
              and partial matches. It also checks usernames and note text,
              skipping password values.
            </p>
          </div>
        </AppPanel>
      </main>
    </div>
  );
};

const TourScreen = ({ shared }) => (
  <FavoritesProvider memoryOnly>
    <SampleVault shared={shared} />
  </FavoritesProvider>
);

export default TourScreen;
