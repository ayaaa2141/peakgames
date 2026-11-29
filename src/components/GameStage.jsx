import { useRef } from 'react';
import { ArrowLeft, Maximize2, RotateCw } from 'lucide-react';

export function GameStage({ game, reloadNonce, onBackHome, onReload }) {
  const stageContainerRef = useRef(null);

  const aspectClass =
    game.iframe.aspectRatio === '16:9'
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
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Restart
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Fullscreen
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">{game.title}</h1>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-xs font-medium text-slate-500">{game.category}</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-xs text-slate-500">{game.players}</span>
            </div>
            <p className="text-sm text-slate-600 mt-1">{game.description}</p>
          </div>
          {game.controls && (
            <p className="text-xs text-slate-500">{game.controls}</p>
          )}
        </div>

        <div ref={stageContainerRef} className="bg-slate-950 p-3 sm:p-5">
          <div className={`w-full ${aspectClass} bg-slate-900 rounded-lg overflow-hidden border border-slate-800`}>
            <iframe
              key={`${game.id}-${reloadNonce}-${game.iframe.src}`}
              src={game.iframe.src}
              title={game.iframe.title || game.title}
              sandbox={game.iframe.sandbox || 'allow-scripts allow-same-origin'}
              allow={game.iframe.allow || 'fullscreen'}
              className="w-full h-full border-0 block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
