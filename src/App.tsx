import { useEffect, useState } from 'react';
import { Triangle2DView } from './components/Triangle2DView';
import { Pyramid3DView } from './components/Pyramid3DView';
import { ComplexView } from './components/ComplexView';
import { NotebookGuideModal } from './components/NotebookGuideModal';

type SectionTab = 'triangle2d' | 'pyramid3d' | 'complex';

const STORAGE_KEY_MASTERED = 'kr2_mastered_steps_v1';
const STORAGE_KEY_DRILLS = 'kr2_solved_drills_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<SectionTab>('triangle2d');
  const [guideOpen, setGuideOpen] = useState(false);

  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MASTERED);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [solvedDrills, setSolvedDrills] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_DRILLS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MASTERED, JSON.stringify(masteredIds));
    } catch {
      // ignore storage quota errors
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DRILLS, JSON.stringify(solvedDrills));
    } catch {
      // ignore
    }
  }, [solvedDrills]);

  const handleToggleMastered = (id: string) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDrillSolved = (id: string) => {
    setSolvedDrills((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones */}
      <header className="bg-white border-b border-slate-200 md:sticky md:top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('triangle2d');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Контрольная № 2
          </a>

          <nav
            aria-label="Темы контрольной"
            className="flex items-center gap-4 sm:gap-6 text-sm font-medium order-3 sm:order-2 w-full sm:w-auto justify-between sm:justify-start border-t border-slate-100 pt-2 sm:border-0 sm:pt-0"
          >
            <button
              type="button"
              onClick={() => setActiveTab('triangle2d')}
              className={`pb-0.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'triangle2d'
                  ? 'border-sky-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Плоскость 2D
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pyramid3d')}
              className={`pb-0.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'pyramid3d'
                  ? 'border-sky-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Пирамида 3D
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('complex')}
              className={`pb-0.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'complex'
                  ? 'border-sky-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Комплексные
            </button>
          </nav>

          <div className="shrink-0 order-2 sm:order-3">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Памятка в тетрадь
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Clean unboxed workspace summary */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Тренажёр по аналитической геометрии с нуля
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Все задания с ваших фото разобраны по шагам «на пальцах» с точными числами и готовыми записями для тетради.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
            <span>Разобрано пунктов: {masteredIds.length} из 17</span>
            <span aria-hidden="true">·</span>
            <span>Решено тренировок: {solvedDrills.length}</span>
          </div>
        </div>

        {activeTab === 'triangle2d' && (
          <Triangle2DView
            masteredIds={masteredIds}
            onToggleMastered={handleToggleMastered}
            onDrillSolved={handleDrillSolved}
          />
        )}
        {activeTab === 'pyramid3d' && (
          <Pyramid3DView
            masteredIds={masteredIds}
            onToggleMastered={handleToggleMastered}
            onDrillSolved={handleDrillSolved}
          />
        )}
        {activeTab === 'complex' && (
          <ComplexView onDrillSolved={handleDrillSolved} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Подготовка к контрольной работе № 2 · Все расчёты выполняются точно по шагам</span>
          <button
            type="button"
            onClick={() => {
              setMasteredIds([]);
              setSolvedDrills([]);
            }}
            className="text-slate-600 hover:text-slate-900 underline cursor-pointer"
          >
            Сбросить прогресс
          </button>
        </div>
      </footer>

      <NotebookGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
