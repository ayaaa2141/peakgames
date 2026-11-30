import { useCallback, useEffect, useState } from 'react';
import { Play } from 'lucide-react';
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

  const navCategories = Array.from(
    new Set(registry.games.map((g) => g.category).filter(Boolean))
  ).slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900">
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleGoHome('All')}
            className="font-display text-xl font-bold tracking-tight text-neutral-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            PeakG.io
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-500">
            <button
              type="button"
              onClick={() => handleGoHome('All')}
              className={`hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !activeGame && selectedCategory === 'All' ? 'text-neutral-900 font-semibold' : ''
              }`}
            >
              Home
            </button>
            {navCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleGoHome(cat)}
                className={`hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !activeGame && selectedCategory === cat ? 'text-neutral-900 font-semibold' : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={handlePlayRandom}
            disabled={registry.games.length === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Game
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
        {loading ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center text-sm text-neutral-500">
            Loading games...
          </div>
        ) : loadError ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm font-medium text-neutral-700">{loadError}</p>
            <button
              type="button"
              onClick={loadGames}
              className="px-4 py-2 text-xs font-medium text-white bg-neutral-900 rounded-lg cursor-pointer"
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
                <h2 className="font-display text-xl font-bold text-neutral-900">More Games</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {otherGames.map((game) => (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => handleSelectGame(game)}
                      className="group bg-white border border-neutral-200 hover:border-neutral-300 rounded-xl overflow-hidden text-left transition-colors cursor-pointer"
                    >
                      <div className="aspect-video w-full bg-neutral-100 overflow-hidden">
                        <GameCover title={game.title} category={game.category} thumbnail={game.thumbnail} />
                      </div>
                      <div className="p-4">
                        <span className="text-xs text-neutral-500">{game.category}</span>
                        <h3 className="font-display text-base font-bold text-neutral-900 mt-0.5">
                          {game.title}
                        </h3>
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
              <section className="bg-white border border-neutral-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-7">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                      <span>Featured</span>
                      <span className="text-neutral-300" aria-hidden="true">·</span>
                      <span>{featuredGame.category}</span>
                      <span className="text-neutral-300" aria-hidden="true">·</span>
                      <span>{featuredGame.players}</span>
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 text-balance">
                      {featuredGame.title}
                    </h1>
                    <p className="text-base text-neutral-500 leading-relaxed max-w-lg">
                      {featuredGame.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectGame(featuredGame)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Play Now
                    </button>
                    <a
                      href="#catalog"
                      className="px-4 py-2.5 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Browse All Games
                    </a>
                  </div>
                </div>

                <div
                  onClick={() => handleSelectGame(featuredGame)}
                  className="group lg:col-span-6 bg-neutral-100 aspect-video lg:aspect-auto lg:min-h-[340px] overflow-hidden cursor-pointer border-t lg:border-t-0 lg:border-l border-neutral-200"
                >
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

      <footer className="border-t border-neutral-200 bg-white mt-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500">
          <span>PeakG.io</span>
          <span className="tabular-nums">{registry.games.length} games</span>
        </div>
      </footer>
    </div>
  );
}
