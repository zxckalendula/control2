import React from 'react';
import { X, BookOpen, CheckCircle2, AlertTriangle } from 'lucide-react';

interface NotebookGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const NotebookGuideModal: React.FC<NotebookGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-700" />
            <h2 id="guide-modal-title" className="text-lg font-semibold text-slate-900">
              Как правильно оформлять контрольную в тетради
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть памятку по оформлению"
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-5 text-sm text-slate-700 leading-relaxed">
          <section className="flex flex-col gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              1. Шапка каждой задачи (Дано / Найти / Решение)
            </h3>
            <p>
              Преподаватели снижают баллы, если сразу писать вычисления без условия. Начните
              страницу так:
            </p>
            <pre className="notebook-sheet border border-slate-200 rounded-lg p-3.5 font-mono text-xs sm:text-sm text-slate-900 whitespace-pre-wrap">
{`Контрольная работа № 2
Вариант № ___

Задание № 1.
Дано: ΔABC, A(0; 0), B(3; 4), C(4; 2).
Найти: 1) |AB|; 2) ур-я AB, BC и k_AB, k_BC; 3) ∠B;
       4) ур-е медианы AE; 5) ур-е и |CD|;
       6) ур-е прямой через C || AB; 7) чертёж.

Решение:`}
            </pre>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              2. Точка и вектор — не путайте скобки и «равно»!
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
                <p className="font-semibold text-emerald-900 inline-flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Правильно
                </p>
                <p className="font-mono text-xs text-slate-800">
                  Точка: A(3; -4) — без «=»<br />
                  Вектор: AB = (3; 4) — со стрелкой сверху и «=»<br />
                  Угол: ∠B ≈ 63,4° или arccos(2/√5)
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                <p className="font-semibold text-amber-900 inline-flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Частые ошибки
                </p>
                <p className="font-mono text-xs text-slate-800">
                  НЕ писать: A = (3; -4)<br />
                  НЕ путать: AB = A - B (надо B - A!)<br />
                  НЕ писать два «=» в уравнении: 2x - y = 0 = y
                </p>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              3. Ловушка с нулём в знаменателе (2D vs 3D)
            </h3>
            <ul className="list-disc pl-5 flex flex-col gap-1.5">
              <li>
                <strong>На плоскости (Задание № 1):</strong> если <code className="font-mono">x₁ = x₂</code> или <code className="font-mono">y₁ = y₂</code>,
                не пишите дробь со знаменателем 0! Сразу пишите:
                «Так как y_B = y_C = 5, уравнение прямой BC имеет вид y = 5, k_BC = 0».
                Если x_A = x_B = 2: «Уравнение прямой: x = 2, угловой коэффициент k не существует».
              </li>
              <li>
                <strong>В пространстве (Задание № 2):</strong> в каноническом уравнении прямой{' '}
                <code className="font-mono">(x - 1)/0 = (y - 2)/3 = (z + 1)/2</code> ноль в знаменателе
                писать <strong>можно и нужно</strong> — это общепринятая запись, которая означает{' '}
                <code className="font-mono">x = 1</code>.
              </li>
            </ul>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              4. Что писать в «Ответ» в конце задачи
            </h3>
            <p>
              В конце обязательно выпишите короткий блок <code className="font-mono font-semibold">Ответ:</code>{' '}
              с номерами всех пунктов (1, 2, 3...). Точные значения (корни типа <code className="font-mono">5√2</code> и
              дроби типа <code className="font-mono">12/5</code>) оставляйте в точном виде, а углы можно записать как{' '}
              <code className="font-mono">arccos(...) ≈ 53,1°</code>.
            </p>
          </section>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            Понятно, вернуться к задачам
          </button>
        </div>
      </div>
    </div>
  );
};
