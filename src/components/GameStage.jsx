import { useRef } from 'react';
import { ArrowLeft, Maximize2, RotateCw } from 'lucide-react';

export function GameStage({ game, reloadNonce, onBackHome, onReload }) {
  const stageContainerRef = useRef(null);

  const iframeHeight = game.iframe.height ? Number(game.iframe.height) : null;

  const aspectClass = iframeHeight
    ? 'w-full'
    : game.iframe.aspectRatio === '16:9'
      ? 'aspect-video'
      : game.iframe.aspectRatio === '1:1'
        ? 'aspect-square max-w-xl mx-auto'
        : 'aspect-[4/3] max-w-4xl mx-auto';

  const handleFullscreen = () => {
    const target = stageContainerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-neutral-700 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Restart
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Fullscreen
          </button>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-neutral-900">{game.title}</h1>
              <span className="text-neutral-300" aria-hidden="true">·</span>
              <span className="text-xs font-medium text-neutral-500">{game.category}</span>
              <span className="text-neutral-300" aria-hidden="true">·</span>
              <span className="text-xs text-neutral-500">{game.players}</span>
            </div>
            <p className="text-sm text-neutral-500 mt-1">{game.description}</p>
          </div>
          {game.controls && (
            <p className="text-xs text-neutral-400">{game.controls}</p>
          )}
        </div>

        <div ref={stageContainerRef} className="bg-neutral-950 p-3 sm:p-5">
          <div className={`w-full ${aspectClass} bg-black rounded-lg overflow-hidden`}>
            {game.iframe.src ? (
              <iframe
                key={`${game.id}-${reloadNonce}-${game.iframe.src}`}
                id={game.iframe.id || 'gameFrame'}
                name={game.iframe.name}
                className={`${game.iframe.className || 'game-iframe'} w-full border-0 block bg-black opacity-100 ${
                  iframeHeight ? 'h-[600px]' : 'h-full'
                }`}
                src={game.iframe.src}
                title={game.iframe.title || game.title}
                width={game.iframe.width || '100%'}
                height={iframeHeight || undefined}
                scrolling={game.iframe.scrolling}
                allowFullScreen={game.iframe.allowFullScreen !== false}
                allow={game.iframe.allow || 'autoplay; fullscreen'}
                {...(game.iframe.referrerPolicy ? { referrerPolicy: game.iframe.referrerPolicy } : {})}
                {...(game.iframe.sandbox ? { sandbox: game.iframe.sandbox } : {})}
              />
            ) : (
              <div className="w-full h-full min-h-[360px] flex items-center justify-center p-6 text-center text-neutral-300 text-sm">
                No iframe <code className="mx-1 font-mono text-white">src</code> URL is set for {game.title} in{' '}
                <code className="mx-1 font-mono text-white">public/games/games.json</code>.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
