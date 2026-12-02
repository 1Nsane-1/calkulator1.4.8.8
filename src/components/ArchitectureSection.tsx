import React, { useState } from 'react';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { UnitTestResult, runModuleVerificationSuite } from '../engine/testSuite';

export const ArchitectureSection: React.FC = () => {
  const [testResults, setTestResults] = useState<UnitTestResult[]>(() =>
    runModuleVerificationSuite()
  );
  const [lastRunAt, setLastRunAt] = useState<string>('При инициализации');

  const handleRunTests = () => {
    setTestResults(runModuleVerificationSuite());
    setLastRunAt(new Date().toLocaleTimeString('ru-RU', { hour12: false }));
  };

  const passedCount = testResults.filter((t) => t.passed).length;

  return (
    <section id="architecture" className="py-16 border-t border-[#1C2230] bg-[#0E1118]">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Part 1: Architectural Patterns */}
        <div>
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-mono text-[#FF6B2C] mb-2">
              03. Архитектурные решения и паттерны
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Соответствие UML-модели и программного ядра
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-400 leading-relaxed">
              Вычислительный модуль построен на базе безопасного рекурсивного парсера без использования <code className="font-mono text-sm text-slate-200">eval()</code> и строго повторяет структуру диаграммы классов.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#232B3B] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#232B3B] bg-[#12161F]">
            <div className="p-6">
              <p className="text-xs font-mono text-[#FF6B2C] mb-1.5">Паттерн Facade</p>
              <h3 className="font-display text-lg font-bold text-white mb-2">
                CalculatorFacade
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Изолирует интерфейс калькулятора от этапов лексического анализа и парсинга. Предоставляет единый контракт <code className="font-mono text-xs text-slate-200">evaluate()</code> и <code className="font-mono text-xs text-slate-200">analyze()</code>.
              </p>
              <p className="text-xs text-slate-500">
                Гарантирует диагностируемый ответ при синтаксических и доменных сбоях.
              </p>
            </div>

            <div className="p-6">
              <p className="text-xs font-mono text-[#38BDF8] mb-1.5">Паттерн Interpreter &amp; Composite</p>
              <h3 className="font-display text-lg font-bold text-white mb-2">
                Иерархия ASTNode
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Каждое выражение транслируется в дерево узлов (<code className="font-mono text-xs text-slate-200">BinaryOp</code>, <code className="font-mono text-xs text-slate-200">UnaryOp</code>, <code className="font-mono text-xs text-slate-200">FunctionCall</code>, <code className="font-mono text-xs text-slate-200">Variable</code>, <code className="font-mono text-xs text-slate-200">Number</code>).
              </p>
              <p className="text-xs text-slate-500">
                Позволяет одновременно вычислять, табулировать график и строить дерево AST.
              </p>
            </div>

            <div className="p-6">
              <p className="text-xs font-mono text-emerald-400 mb-1.5">Паттерн Registry</p>
              <h3 className="font-display text-lg font-bold text-white mb-2">
                FormulaRegistry
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Хранит параметризованные формулы с единицами измерения и интегрирует их как вызываемые функции с контролем глубины стека (<code className="font-mono text-xs text-slate-200">callStack</code>).
              </p>
              <p className="text-xs text-slate-500">
                Исключает бесконечную рекурсию при взаимных вызовах формул.
              </p>
            </div>
          </div>
        </div>

        {/* Part 2: Live Unit Test Runner */}
        <div id="verification">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono text-[#FF6B2C] mb-2">
                04. Верификация и тестирование
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Модульные тесты ядра калькулятора
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Набор из {testResults.length} автоматических проверок выполняется в реальном времени на модуле <code className="font-mono text-xs text-slate-200">formulaEngine.ts</code>.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <div className="text-sm font-mono font-semibold tabular-nums text-white">
                  Пройдено: {passedCount} / {testResults.length}
                </div>
                <div className="text-xs text-slate-500">Запуск: {lastRunAt}</div>
              </div>
              <button
                type="button"
                onClick={handleRunTests}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#FF5500] hover:bg-[#FF6A1A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Запустить тесты
              </button>
            </div>
          </div>

          <div className="border border-[#232B3B] rounded-xl overflow-x-auto bg-[#12161F]">
            <table className="w-full text-left text-xs min-w-[760px]">
              <thead className="bg-[#0B0E14] border-b border-[#232B3B] text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold w-20">Код</th>
                  <th className="py-3 px-4 font-semibold">Тест-кейс и категория</th>
                  <th className="py-3 px-4 font-semibold">Входное выражение</th>
                  <th className="py-3 px-4 font-semibold">Ожидание</th>
                  <th className="py-3 px-4 font-semibold">Фактический результат</th>
                  <th className="py-3 px-4 font-semibold text-right">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D2330]">
                {testResults.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[#161B26]">
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-300">
                      {tc.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-white">{tc.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{tc.category}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">{tc.expression}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-400">
                      {tc.expectedErrorCode ? tc.expectedErrorCode : tc.expectedValue}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-200 max-w-[220px] truncate">
                      {tc.actualErrorCode
                        ? `${tc.actualErrorCode}`
                        : tc.actualFormatted}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {tc.passed ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Пройден
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-red-400 font-medium">
                          <XCircle className="w-3.5 h-3.5" />
                          Не пройден
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
