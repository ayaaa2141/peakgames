import { Play, Search } from 'lucide-react';
import { GameCover } from './GameCoverFallback.jsx';

export function GameCatalog({
  games,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onSelectGame,
}) {
  const categories = ['All', ...Array.from(new Set(games.map((g) => g.category).filter(Boolean)))];

  const filtered = games.filter((g) => {
    const matchesCat = selectedCategory === 'All' || g.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <section id="catalog" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-neutral-900 tracking-tight">All Games</h2>
          <p className="text-sm text-neutral-500 mt-0.5 tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'game' : 'games'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-neutral-100 border border-neutral-200/80 rounded-lg overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search games..."
              aria-label="Search games"
              className="pl-9 pr-3 py-1.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400 w-52 transition-colors"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-neutral-500">No games match your search.</p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('All');
              onSearchChange('');
            }}
            className="px-4 py-2 text-xs font-medium text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((game) => (
            <article
              key={game.id}
              onClick={() => onSelectGame(game)}
              className="group bg-white rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="aspect-video w-full bg-neutral-100 overflow-hidden">
                <GameCover title={game.title} category={game.category} thumbnail={game.thumbnail} />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <span>{game.category}</span>
                    <span className="text-neutral-300" aria-hidden="true">·</span>
                    <span>{game.players}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-neutral-900 mt-1.5">
                    {game.title}
                  </h3>
                  <p className="text-sm text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                    {game.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-neutral-400 truncate">
                    {game.controls || 'Browser play'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectGame(game);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md bg-neutral-900 text-white hover:bg-neutral-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Play
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
