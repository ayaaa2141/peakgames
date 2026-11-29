import { useCallback, useEffect, useState } from 'react';
import { GameCatalog } from './components/GameCatalog.jsx';
import { GameCover } from './components/GameCoverFallback.jsx';
import { GameStage } from './components/GameStage.jsx';

function toRelativePath(value) {
  if (!value || typeof value !== 'string') return value;
  if (value.startsWith('/') && !value.startsWith('//')) {
    return `.${value}`;
  }
  return value;
}

export default function App() {
  const [registry, setRegistry] = useState({ version: 1, games: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [activeGameId, setActiveGameId] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const loadGames = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await fetch('./games/games.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to fetch games.json (${res.status})`);
      const data = await res.json();
      const rawGames = Array.isArray(data.games) ? data.games : [];
      const games = rawGames.map((g) => ({
        ...g,
        thumbnail: toRelativePath(g.thumbnail),
        iframe: g.iframe
          ? { ...g.iframe, src: toRelativePath(g.iframe.src) }
          : g.iframe,
      }));
      setRegistry({ version: data.version || 1, games });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load games');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  const activeGame = activeGameId
    ? registry.games.find((g) => g.id === activeGameId) ?? null
    : null;

  const featuredGame = registry.games[0] ?? null;

  const handleSelectGame = (game) => {
    setActiveGameId(game.id);
    setReloadNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = (category = 'All') => {
    setActiveGameId(null);
    setSelectedCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayRandom = () => {
    if (registry.games.length === 0) return;
    const pool = activeGame && registry.games.length > 1
      ? registry.games.filter((g) => g.id !== activeGame.id)
      : registry.games;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) handleSelectGame(pick);
  };

  const otherGames = activeGame
    ? registry.games.filter((g) => g.id !== activeGame.id)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleGoHome('All')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Playbox
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleGoHome('All')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !activeGame && selectedCategory === 'All' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleGoHome('Arcade')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !activeGame && selectedCategory === 'Arcade' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Arcade
            </button>
            <button
              type="button"
              onClick={() => handleGoHome('Puzzle')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !activeGame && selectedCategory === 'Puzzle' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Puzzle
            </button>
            <button
              type="button"
              onClick={() => handleGoHome('Strategy')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !activeGame && selectedCategory === 'Strategy' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Strategy
            </button>
          </nav>

          <button
            type="button"
            onClick={handlePlayRandom}
            disabled={registry.games.length === 0}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Surprise Me
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
            Loading games...
          </div>
        ) : loadError ? (
          <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm font-medium text-red-700">{loadError}</p>
            <button
              type="button"
              onClick={loadGames}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : activeGame ? (
          <>
            <GameStage
              game={activeGame}
              reloadNonce={reloadNonce}
              onBackHome={() => handleGoHome(selectedCategory)}
              onReload={() => setReloadNonce((n) => n + 1)}
            />

            {otherGames.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-bold text-slate-900">More Games</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {otherGames.map((game) => (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => handleSelectGame(game)}
                      className="group bg-white border border-slate-200 hover:border-slate-300 rounded-xl overflow-hidden text-left transition-colors cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                        <GameCover title={game.title} category={game.category} thumbnail={game.thumbnail} />
                      </div>
                      <div className="p-3.5">
                        <span className="text-xs text-slate-500">{game.category}</span>
                        <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">{game.title}</h3>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <>
            {featuredGame && (
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span>Featured Game</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredGame.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredGame.players}</span>
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                      {featuredGame.title}
                    </h1>
                    <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                      {featuredGame.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectGame(featuredGame)}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Play Now
                    </button>
                    <a
                      href="#catalog"
                      className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Browse All Games
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6 bg-slate-900 aspect-[4/3] lg:aspect-auto lg:min-h-[340px] overflow-hidden">
                  <GameCover
                    title={featuredGame.title}
                    category={featuredGame.category}
                    thumbnail={featuredGame.thumbnail}
                  />
                </div>
              </section>
            )}

            <GameCatalog
              games={registry.games}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              onCategoryChange={setSelectedCategory}
              onSearchChange={setSearchQuery}
              onSelectGame={handleSelectGame}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Playbox · Classic Browser Games</span>
          <span className="tabular-nums">{registry.games.length} games ready to play</span>
        </div>
      </footer>
    </div>
  );
}
