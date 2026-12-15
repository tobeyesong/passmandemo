/** @format */

import React from "react";
import { StarIcon } from "@heroicons/react/outline";
import useFavorites from "../../hooks/useFavorites";
import { appActionButtonStyle, classNames } from "../app/appTheme";

const FavoriteButton = ({ itemKey, label, compact = false }) => {
  const { favorites, toggle } = useFavorites();
  const active = favorites.has(itemKey);

  return (
    <button
      type='button'
      title={active ? "Remove from favorites" : "Add to favorites"}
      aria-label={`Favorite ${label}`}
      aria-pressed={active}
      style={appActionButtonStyle}
      onClick={() => toggle(itemKey)}
      className={classNames(
        "inline-flex shrink-0 items-center justify-center rounded-[1rem] transition hover:bg-amber-50 hover:text-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-300",
        compact ? "h-9 w-9" : "h-10 w-10",
        active ? "bg-amber-50 text-amber-700" : "bg-white text-slate-600"
      )}>
      <StarIcon
        aria-hidden='true'
        className={classNames("h-5 w-5", active && "fill-amber-300")}
      />
    </button>
  );
};

export default FavoriteButton;
