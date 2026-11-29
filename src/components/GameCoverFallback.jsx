import { useState } from 'react';

export function GameCover({ title, category, thumbnail }) {
  const [failed, setFailed] = useState(false);

  if (thumbnail && !failed) {
    return (
      <img
        src={thumbnail}
        alt={`${title} cover`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
      />
    );
  }

  return (
    <div className="w-full h-full bg-slate-900 text-slate-100 flex flex-col justify-between p-5 relative overflow-hidden">
      <svg
        className="absolute right-0 bottom-0 w-36 h-36 text-slate-800/80 pointer-events-none"
        viewBox="0 0 120 120"
        aria-hidden="true"
      >
        <rect x="16" y="16" width="36" height="36" rx="6" fill="currentColor" />
        <rect x="64" y="16" width="36" height="36" rx="18" fill="currentColor" />
        <rect x="16" y="64" width="84" height="36" rx="6" fill="currentColor" />
      </svg>
      <span className="text-xs font-medium text-slate-400 relative z-10">{category}</span>
      <span className="font-display text-xl font-bold tracking-tight text-white relative z-10 line-clamp-2">
        {title}
      </span>
    </div>
  );
}
