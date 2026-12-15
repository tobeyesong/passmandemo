/** @format */
import React, { useState } from "react";
import {
  DocumentTextIcon,
  EyeIcon,
  EyeOffIcon,
} from "@heroicons/react/outline";
import FavoriteButton from "./FavoriteButton";
import { appCardStyle, classNames } from "../app/appTheme";

const CardFace = ({ item, compact }) => (
  <div
    className={classNames(
      "relative isolate flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br text-white shadow-md ring-1 ring-black/10",
      item.color,
      compact ? "gap-3 p-4" : "min-h-[10.5rem] gap-5 p-5"
    )}>
    <svg
      aria-hidden='true'
      viewBox='0 0 360 200'
      preserveAspectRatio='none'
      className='absolute inset-0 -z-10 h-full w-full'
      fill='none'
      stroke='white'
      strokeOpacity='.27'>
      {Array.from({ length: 22 }, (_, i) => (
        <path
          key={i}
          d='M-10 210 C80 206 147 120 205 150 S292 49 390 30'
          transform={`translate(${i * 3} ${i * 4 - 72})`}
        />
      ))}
    </svg>
    <div className='flex flex-wrap items-center justify-between gap-2'>
      <span className='font-semibold tracking-tight'>{item.issuer}</span>
      <span className='rounded-full bg-black/30 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest'>
        Demo only
      </span>
    </div>
    {!compact && (
      <svg aria-hidden='true' className='h-7 w-9' viewBox='0 0 36 28'>
        <rect width='36' height='28' rx='6' fill='#ffe3ab' />
        <path
          d='M0 9H11L16 4V0M0 19H11L16 24V28M36 9H25L20 4V0M36 19H25L20 24V28M11 9V19M25 9V19'
          stroke='#9b7027'
          fill='none'
        />
      </svg>
    )}
    <p
      aria-label={"Card ending in " + item.lastFour}
      className='font-mono text-xl font-medium tracking-[0.14em]'>
      •••• {item.lastFour}
    </p>
  </div>
);

const DemoPassword = ({ item }) => {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOffIcon : EyeIcon;
  return (
    <div className='mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-100 py-1 pl-3 pr-1'>
      <code className='min-w-0 break-all text-sm text-slate-800'>
        {shown ? item.sample : "••••••••"}
      </code>
      <button
        type='button'
        className='rounded-xl p-2 text-slate-600 hover:bg-white focus:ring-2 focus:ring-amber-400'
        aria-label={
          (shown ? "Hide" : "Show") + " demo password for " + item.url
        }
        onClick={() => setShown(!shown)}>
        <Icon className='h-5 w-5' aria-hidden='true' />
      </button>
    </div>
  );
};

const DemoCard = ({ entry, compact }) => {
  const { item, type, key } = entry;
  const label = item.title || item.url;
  return (
    <article
      style={appCardStyle}
      className={classNames(
        "min-w-0 rounded-3xl bg-white ring-1 ring-slate-200/80",
        compact ? "p-3" : "p-5"
      )}>
      {type === "wallet" && <CardFace item={item} compact={compact} />}
      <div
        className={classNames(
          "flex items-center gap-3",
          type === "wallet" && "mt-3"
        )}>
        {type === "password" && (
          <span
            aria-hidden='true'
            className='grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-sky-100 text-sm font-bold uppercase text-sky-800'>
            {item.url.slice(0, 2)}
          </span>
        )}
        {type === "note" && (
          <span className='grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-800'>
            <DocumentTextIcon aria-hidden='true' className='h-5 w-5' />
          </span>
        )}
        <div className='min-w-0 flex-1 break-words'>
          <p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500'>
            {type}
          </p>
          <h2 className='font-semibold text-slate-900'>{label}</h2>
        </div>
        <FavoriteButton itemKey={key} label={label} compact={compact} />
      </div>
      {type === "password" && (
        <>
          <p className='mt-4 break-words text-sm font-medium text-slate-800'>
            {item.username}
          </p>
          <DemoPassword item={item} />
        </>
      )}
      <p
        className={classNames(
          "text-sm text-slate-600",
          compact ? "mt-2 leading-5" : "mt-3 leading-6"
        )}>
        {item.caption || item.notes || item.description}
      </p>
    </article>
  );
};

export default DemoCard;
