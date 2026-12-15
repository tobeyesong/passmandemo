/** @format */

import React, { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "passman.favorites.v1";
const Favorites = createContext(null);

const readFavorites = (storageKey, defaults) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (Array.isArray(saved)) {
      return new Set(
        saved.filter(
          (key) =>
            typeof key === "string" && /^(password|note|wallet):.+/.test(key)
        )
      );
    }
  } catch {
    // Storage may be disabled or contain a damaged preference.
  }
  return new Set(defaults);
};

export const FavoritesProvider = ({
  children,
  memoryOnly = false,
  storageKey = STORAGE_KEY,
  defaults,
}) => {
  const [favorites, setFavorites] = useState(() =>
    memoryOnly ? new Set() : readFavorites(storageKey, defaults)
  );
  const [sessionOnly, setSessionOnly] = useState(false);

  useEffect(() => {
    if (memoryOnly) return;
    const sync = (event) => {
      if (event.key === storageKey || event.key === null) {
        setFavorites(readFavorites(storageKey, defaults));
        setSessionOnly(false);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [memoryOnly, storageKey, defaults]);

  // Persist only a type and ID. Never copy a vault record into web storage.
  const toggle = (key, selected = !favorites.has(key)) => {
    const updated = new Set(favorites);
    if (selected) updated.add(key);
    else if (!updated.delete(key)) return;
    setFavorites(updated);
    if (memoryOnly) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...updated]));
      setSessionOnly(false);
    } catch {
      setSessionOnly(true);
    }
  };

  return (
    <Favorites.Provider value={{ favorites, toggle, sessionOnly }}>
      {children}
    </Favorites.Provider>
  );
};

const useFavorites = () => useContext(Favorites);
export default useFavorites;
