import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Delete,
  Download,
  History,
  LineChart,
  Network,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  AngleUnit,
  BUILTIN_FUNCTIONS,
  FormulaDefinition,
  calculatorFacade,
  extractVariablesFromAst,
} from '../engine/formulaEngine';
import { PRESET_FORMULAS } from '../engine/presets';
import { AstVisualizer } from './AstVisualizer';
import { FunctionPlotter } from './FunctionPlotter';

interface HistoryEntry {
  id: string;
  timestamp: string;
  expression: string;
  variables: Record<string, number>;
  result: string;
  durationMs: number;
}

type RightDeckTab = 'integrate' | 'plot' | 'ast' | 'history';

const STORAGE_KEY = 'formula_uml_custom_formulas_v1';

interface KeyButton {
  label: string;
  insert?: string;
  action?: 'clear' | 'backspace' | 'eval' | 'ans' | 'square';
  variant: 'num' | 'op' | 'fn' | 'danger' | 'primary';
}

const KEYPAD_ROWS: KeyButton[][] = [
  [
    { label: 'sin', insert: 'sin(', variant: 'fn' },
    { label: 'cos', insert: 'cos(', variant: 'fn' },
    { label: 'tan', insert: 'tan(', variant: 'fn' },
    { label: 'ln', insert: 'ln(', variant: 'fn' },
    { label: 'log', insert: 'log10(', variant: 'fn' },
  ],
  [
    { label: '√', insert: 'sqrt(', variant: 'fn' },
    { label: 'x²', action: 'square', variant: 'fn' },
    { label: 'xʸ', insert: '^', variant: 'fn' },
    { label: '(', insert: '(', variant: 'fn' },
    { label: ')', insert: ')', variant: 'fn' },
  ],
  [
    { label: 'π', insert: 'pi', variant: 'fn' },
    { label: 'e', insert: 'e', variant: 'fn' },
    { label: 'x', insert: 'x', variant: 'fn' },
    { label: 'a', insert: 'a', variant: 'fn' },
    { label: 'ANS', action: 'ans', variant: 'fn' },
  ],
  [
    { label: '7', insert: '7', variant: 'num' },
    { label: '8', insert: '8', variant: 'num' },
    { label: '9', insert: '9', variant: 'num' },
    { label: '⌫', action: 'backspace', variant: 'op' },
    { label: 'AC', action: 'clear', variant: 'danger' },
  ],
  [
    { label: '4', insert: '4', variant: 'num' },
    { label: '5', insert: '5', variant: 'num' },
    { label: '6', insert: '6', variant: 'num' },
    { label: '×', insert: '*', variant: 'op' },
    { label: '÷', insert: '/', variant: 'op' },
  ],
  [
    { label: '1', insert: '1', variant: 'num' },
    { label: '2', insert: '2', variant: 'num' },
    { label: '3', insert: '3', variant: 'num' },
    { label: '+', insert: '+', variant: 'op' },
    { label: '−', insert: '-', variant: 'op' },
  ],
  [
    { label: '0', insert: '0', variant: 'num' },
    { label: '.', insert: '.', variant: 'num' },
    { label: ',', insert: ', ', variant: 'op' },
    { label: '%', insert: '%', variant: 'op' },
    { label: '=', action: 'eval', variant: 'primary' },
  ],
];

export const CalculatorPrototype: React.FC = () => {
  const [customFormulas, setCustomFormulas] = useState<FormulaDefinition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as FormulaDefinition[]) : [];
    } catch {
      return [];
    }
  });

  const allFormulas = useMemo(
    () => [...PRESET_FORMULAS, ...customFormulas],
    [customFormulas]
  );

  const [activeFormulaId, setActiveFormulaId] = useState<string>('kinetic_energy');
  const [expression, setExpression] = useState<string>('0.5 * m * v^2');
  const [variables, setVariables] = useState<Record<string, number>>({
    m: 12,
    v: 8,
    x: 2,
    a: 3,
  });
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('rad');
  const [lastAns, setLastAns] = useState<string>('384');
  const [rightTab, setRightTab] = useState<RightDeckTab>('integrate');
  const [categoryFilter, setCategoryFilter] = useState<string>('Все');
  const [copied, setCopied] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const [history, setHistory] = useState<HistoryEntry[]>([
    {
      id: 'init-1',
      timestamp: '23:30:12',
      expression: '0.5 * m * v^2',
      variables: { m: 12, v: 8 },
      result: '384',
      durationMs: 0.14,
    },
  ]);

  // Custom formula creator
  const [isCreatingFormula, setIsCreatingFormula] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newExpr, setNewExpr] = useState('');
  const [newUnit, setNewUnit] = useState('ед.');
  const [newDesc, setNewDesc] = useState('');
  const [creatorError, setCreatorError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customFormulas));
    } catch {
      // Ignore storage errors
    }
  }, [customFormulas]);

  const activeFormula = useMemo(
    () => allFormulas.find((f) => f.id === activeFormulaId) ?? null,
    [allFormulas, activeFormulaId]
  );

  const isEmpty = expression.trim() === '';

  const evaluation = useMemo(() => {
    if (isEmpty) {
      return {
        ok: true,
        value: 0,
        formatted: '0',
        tokens: [],
        ast: null,
        trace: [],
        variablesUsed: [],
        error: null,
        durationMs: 0,
      };
    }
    return calculatorFacade.evaluate(expression, variables, {
      angleUnit,
      registry: allFormulas,
    });
  }, [isEmpty, expression, variables, angleUnit, allFormulas]);

  useEffect(() => {
    if (evaluation.variablesUsed.length === 0) return;
    setVariables((prev) => {
      let changed = false;
      const next = { ...prev };
      evaluation.variablesUsed.forEach((vName) => {
        if (next[vName] === undefined || Number.isNaN(next[vName])) {
          const presetMeta = activeFormula?.variables.find((m) => m.name === vName);
          next[vName] = presetMeta?.defaultValue ?? 1;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [evaluation.variablesUsed, activeFormula]);

  const insertAtCursor = (snippet: string) => {
    const el = inputRef.current;
    if (el && document.activeElement === el) {
      const start = el.selectionStart ?? expression.length;
      const end = el.selectionEnd ?? expression.length;
      const updated = expression.slice(0, start) + snippet + expression.slice(end);
      setExpression(updated);
      requestAnimationFrame(() => {
        el.focus();
        const pos = start + snippet.length;
        el.setSelectionRange(pos, pos);
      });
    } else {
      setExpression((prev) => prev + snippet);
    }
  };

  const handleRecordCalculation = () => {
    if (isEmpty || !evaluation.ok || evaluation.value === null) return;
    setLastAns(evaluation.formatted);
    const usedVars: Record<string, number> = {};
    evaluation.variablesUsed.forEach((k) => {
      usedVars[k] = variables[k] ?? 0;
    });
    const now = new Date().toLocaleTimeString('ru-RU', { hour12: false });
    setHistory((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: now,
        expression,
        variables: usedVars,
        result: evaluation.formatted,
        durationMs: evaluation.durationMs,
      },
      ...prev.slice(0, 24),
    ]);
  };

  const handleKeyPress = (btn: KeyButton) => {
    if (btn.action === 'clear') {
      setExpression('');
      setActiveFormulaId('');
      return;
    }
    if (btn.action === 'backspace') {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }
    if (btn.action === 'eval') {
      handleRecordCalculation();
      return;
    }
    if (btn.action === 'ans') {
      insertAtCursor(lastAns);
      return;
    }
    if (btn.action === 'square') {
      insertAtCursor('^2');
      return;
    }
    if (btn.insert) {
      insertAtCursor(btn.insert);
    }
  };

  const handleSelectFormula = (formula: FormulaDefinition) => {
    setActiveFormulaId(formula.id);
    setExpression(formula.expression);
    const nextVars: Record<string, number> = { ...variables };
    formula.variables.forEach((v) => {
      nextVars[v.name] = v.defaultValue;
    });
    setVariables(nextVars);
  };

  const handleIntegrateFormula = (formula: FormulaDefinition) => {
    const callSig = `${formula.code}(${formula.variables
      .map((v) => v.defaultValue)
      .join(', ')})`;
    setExpression((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return callSig;
      if (/[+\-*/^(,]$/.test(trimmed)) return `${trimmed} ${callSig}`;
      return `${trimmed} + ${callSig}`;
    });
  };

  const handleCopyResult = () => {
    if (isEmpty || !evaluation.ok) return;
    navigator.clipboard?.writeText(evaluation.formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleExportCsv = () => {
    const header = 'Время;Выражение;Параметры;Результат;Время_мс\n';
    const rows = history
      .map((h) => {
        const params = Object.entries(h.variables)
          .map(([k, v]) => `${k}=${v}`)
          .join(', ');
        return `${h.timestamp};"${h.expression}";"${params}";${h.result};${h.durationMs}`;
      })
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'calculation-history.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreateCustomFormula = (e: React.FormEvent) => {
    e.preventDefault();
    setCreatorError(null);

    const code = newCode.trim();
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(code)) {
      setCreatorError(
        'Код формулы должен содержать только латинские буквы, цифры и "_" (начинаться с буквы).'
      );
      return;
    }
    if (code in BUILTIN_FUNCTIONS || allFormulas.some((f) => f.code === code)) {
      setCreatorError(
        `Идентификатор "${code}" уже занят встроенной функцией или формулой.`
      );
      return;
    }
    if (!newName.trim()) {
      setCreatorError('Укажите название формулы.');
      return;
    }

    const analysis = calculatorFacade.analyze(newExpr, allFormulas);
    if (!analysis.valid || !analysis.ast) {
      setCreatorError(analysis.error?.message ?? 'Проверьте синтаксис формулы.');
      return;
    }

    const detected = extractVariablesFromAst(analysis.ast);
    const created: FormulaDefinition = {
      id: `custom_${code}_${Date.now()}`,
      code,
      name: newName.trim(),
      category: 'Пользовательские',
      expression: newExpr.trim(),
      resultSymbol: 'Y',
      resultUnit: newUnit.trim() || '—',
      description:
        newDesc.trim() ||
        `Пользовательская формула (${detected.join(', ') || 'без переменных'}).`,
      variables: detected.map((v) => ({
        name: v,
        label: `Переменная ${v}`,
        defaultValue: 2,
        min: -100,
        max: 100,
        step: 0.5,
      })),
      isCustom: true,
    };

    setCustomFormulas((prev) => [...prev, created]);
    handleSelectFormula(created);
    setIsCreatingFormula(false);
    setNewName('');
    setNewCode('');
    setNewExpr('');
    setNewDesc('');
  };

  const categories = [
    'Все',
    'Физика',
    'Математика',
    'Финансы',
    'Инженерия',
    'Пользовательские',
  ];
  const filteredFormulas =
    categoryFilter === 'Все'
      ? allFormulas
      : allFormulas.filter((f) => f.category === categoryFilter);

  const keyStyle = (variant: KeyButton['variant']) => {
    switch (variant) {
      case 'num':
        return 'bg-[#1D2330] hover:bg-[#262E3F] text-white border border-[#2D364A] font-semibold';
      case 'op':
        return 'bg-[#171C27] hover:bg-[#212838] text-[#38BDF8] border border-[#262F42] font-semibold';
      case 'fn':
        return 'bg-[#131720] hover:bg-[#1B212E] text-slate-300 border border-[#212938] text-xs';
      case 'danger':
        return 'bg-[#2A1519] hover:bg-[#3A1B21] text-[#FCA5A5] border border-[#5B252E] font-semibold';
      case 'primary':
        return 'bg-[#FF5500] hover:bg-[#FF6A1A] text-white border border-[#FF7B33] font-bold';
    }
  };

  return (
    <section id="prototype" className="py-16 border-t border-[#1C2230] bg-[#0E1118]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-[#FF6B2C] mb-2">
              01. Прототип модуля онлайн-калькулятора
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Инженерный калькулятор с интеграцией формул
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-400 leading-relaxed">
              Полноценный научный калькулятор с клавиатурным блоком, параметризацией переменных и композицией формул. Нажимайте кнопки на корпусе, вводите формулы вручную или интегрируйте готовые шаблоны из реестра справа.
            </p>
          </div>
        </div>

        {/* Main Dual-Deck Hardware + Analytics Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT DECK (5 cols): Tactile Hardware-Grade Engineering Calculator */}
          <div className="lg:col-span-5 bg-[#141821] border border-[#262E3F] rounded-2xl p-5 shadow-2xl">
            {/* Recessed High-Contrast OLED Display */}
            <div className="bg-[#080A0F] border border-[#222939] rounded-xl p-4 mb-4">
              {/* Top Status Row */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#191F2C]">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="inline-flex items-center bg-[#121620] border border-[#232B3B] rounded p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAngleUnit('rad')}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded transition-colors cursor-pointer ${
                        angleUnit === 'rad'
                          ? 'bg-[#FF5500] text-white font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      RAD
                    </button>
                    <button
                      type="button"
                      onClick={() => setAngleUnit('deg')}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded transition-colors cursor-pointer ${
                        angleUnit === 'deg'
                          ? 'bg-[#FF5500] text-white font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      DEG
                    </button>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums truncate max-w-[120px]">
                    ANS = {lastAns}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono tabular-nums text-slate-500">
                    {evaluation.durationMs} мс
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyResult}
                    disabled={isEmpty || !evaluation.ok}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono text-slate-300 hover:text-white bg-[#131823] border border-[#232B3B] rounded transition-colors cursor-pointer disabled:opacity-40"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        ОК
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Копия
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Active Formula Label */}
              <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-400 h-5">
                <span className="truncate">
                  {activeFormula ? activeFormula.name : 'Свободный ввод'}
                </span>
                {isEmpty ? (
                  <span className="text-[11px] text-slate-500 shrink-0">
                    Ожидание ввода
                  </span>
                ) : evaluation.ok ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px] shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Готово
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-400 text-[11px] shrink-0">
                    <AlertCircle className="w-3 h-3" />
                    Проверка
                  </span>
                )}
              </div>

              {/* Primary Numeric Result — fixed height, single line to prevent layout jump */}
              <div className="mt-1.5 flex items-baseline justify-end gap-2 h-12 overflow-x-auto text-right">
                <span
                  className={`font-mono text-3xl sm:text-4xl font-semibold tabular-nums tracking-tight whitespace-nowrap ${
                    isEmpty
                      ? 'text-slate-600'
                      : evaluation.ok
                      ? 'text-white'
                      : 'text-amber-400'
                  }`}
                >
                  {isEmpty ? '0' : evaluation.ok ? evaluation.formatted : '—'}
                </span>
                {!isEmpty &&
                  evaluation.ok &&
                  activeFormula &&
                  activeFormula.resultUnit !== '—' && (
                    <span className="text-sm font-mono text-[#FF7A33] shrink-0">
                      {activeFormula.resultUnit}
                    </span>
                  )}
              </div>

              {/* Editable Formula Input inside OLED */}
              <div className="mt-3 pt-2.5 border-t border-[#181E2B]">
                <label htmlFor="calc-expression-input" className="sr-only">
                  Строка математического выражения
                </label>
                <input
                  ref={inputRef}
                  id="calc-expression-input"
                  type="text"
                  value={expression}
                  onChange={(e) => setExpression(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleRecordCalculation();
                    }
                  }}
                  placeholder="Введите выражение, например: 2 + 2 * sqrt(16)"
                  spellCheck={false}
                  className="w-full bg-[#0F131C] text-slate-100 placeholder:text-slate-600 font-mono text-sm px-3 py-2 rounded-lg border border-[#232B3B] focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              {/* Fixed-Height Diagnostic Slot — NEVER changes height so keypad never jumps */}
              <div
                title={!isEmpty && evaluation.error ? evaluation.error.message : undefined}
                className={`mt-2.5 h-9 px-2.5 rounded-md border flex items-center gap-2 text-[11px] transition-colors ${
                  !isEmpty && !evaluation.ok && evaluation.error
                    ? 'bg-red-950/40 border-red-900/70 text-red-200'
                    : 'bg-[#0C0F17] border-[#1A202D] text-slate-500'
                }`}
              >
                {isEmpty ? (
                  <span className="truncate">
                    Введите выражение или выберите формулу справа
                  </span>
                ) : !evaluation.ok && evaluation.error ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span className="truncate">
                      <strong className="font-mono mr-1">[{evaluation.error.code}]</strong>
                      {evaluation.error.message}
                    </span>
                  </>
                ) : (
                  <span className="truncate font-mono">
                    Синтаксис корректен · Узлов AST: {evaluation.trace.length}
                  </span>
                )}
              </div>
            </div>

            {/* Tactile 5×7 Scientific Keypad */}
            <div className="grid grid-cols-5 gap-2">
              {KEYPAD_ROWS.flat().map((btn, idx) => (
                <button
                  key={`${btn.label}-${idx}`}
                  type="button"
                  onClick={() => handleKeyPress(btn)}
                  className={`calc-key h-11 rounded-lg font-mono text-sm flex items-center justify-center cursor-pointer select-none ${keyStyle(
                    btn.variant
                  )}`}
                  title={
                    btn.action === 'eval'
                      ? 'Вычислить и сохранить в журнал (Enter)'
                      : btn.action === 'clear'
                      ? 'Очистить выражение'
                      : btn.action === 'backspace'
                      ? 'Удалить последний символ'
                      : undefined
                  }
                >
                  {btn.action === 'backspace' ? (
                    <Delete className="w-4 h-4" />
                  ) : (
                    btn.label
                  )}
                </button>
              ))}
            </div>

            <div className="mt-3.5 flex items-center justify-between text-[11px] text-slate-500">
              <span>Нажмите «=» или Enter для записи в журнал</span>
              <span className="font-mono tabular-nums">
                AST: {evaluation.trace.length} узлов
              </span>
            </div>
          </div>

          {/* RIGHT DECK (7 cols): Formula Integration, Variables, Plotter, AST, History */}
          <div className="lg:col-span-7 bg-[#12161F] border border-[#232B3B] rounded-2xl overflow-hidden">
            {/* Deck Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#0F131B] border-b border-[#232B3B]">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#090B10] border border-[#202736] rounded-lg">
                <button
                  type="button"
                  onClick={() => setRightTab('integrate')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'integrate'
                      ? 'bg-[#1D2433] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF6B2C]" />
                  Параметры и формулы
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('plot')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'plot'
                      ? 'bg-[#1D2433] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <LineChart className="w-3.5 h-3.5 text-[#38BDF8]" />
                  График f(x)
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('ast')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'ast'
                      ? 'bg-[#1D2433] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Network className="w-3.5 h-3.5 text-emerald-400" />
                  Дерево AST
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('history')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'history'
                      ? 'bg-[#1D2433] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <History className="w-3.5 h-3.5 text-slate-400" />
                  Журнал ({history.length})
                </button>
              </div>
            </div>

            <div className="p-5">
              {rightTab === 'integrate' && (
                <div className="space-y-6">
                  {/* Dynamic Variable Sliders */}
                  <div className="bg-[#0B0E14] border border-[#222938] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-semibold text-slate-200">
                        Параметры активного выражения (EvaluationContext)
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        Переменных: {evaluation.variablesUsed.length}
                      </span>
                    </div>

                    {evaluation.variablesUsed.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        В выражении нет свободных переменных. Введите букву (например,{' '}
                        <code className="font-mono text-slate-300">x</code>) или загрузите формулу из каталога ниже.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {evaluation.variablesUsed.map((varName) => {
                          const meta = activeFormula?.variables.find(
                            (v) => v.name === varName
                          );
                          const val = variables[varName] ?? meta?.defaultValue ?? 1;
                          const min = meta?.min ?? -50;
                          const max = meta?.max ?? 50;
                          const step = meta?.step ?? 0.5;

                          return (
                            <div
                              key={varName}
                              className="p-3 bg-[#12161F] border border-[#222938] rounded-lg"
                            >
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <label
                                  htmlFor={`var-input-${varName}`}
                                  className="text-xs font-medium text-slate-200 truncate"
                                >
                                  {meta?.label ?? `Переменная ${varName}`}
                                  {meta?.unit ? (
                                    <span className="text-slate-500 ml-1">({meta.unit})</span>
                                  ) : null}
                                </label>
                                <input
                                  id={`var-input-${varName}`}
                                  type="number"
                                  step="any"
                                  value={val}
                                  onChange={(e) => {
                                    const parsed = parseFloat(e.target.value);
                                    setVariables((prev) => ({
                                      ...prev,
                                      [varName]: Number.isNaN(parsed) ? 0 : parsed,
                                    }));
                                  }}
                                  className="w-24 px-2 py-1 text-xs font-mono tabular-nums text-right text-white bg-[#090B10] border border-[#2B3447] rounded focus:outline-none focus:border-[#FF5500]"
                                />
                              </div>
                              <input
                                type="range"
                                aria-label={`Ползунок для ${varName}`}
                                min={min}
                                max={max}
                                step={step}
                                value={Math.min(max, Math.max(min, val))}
                                onChange={(e) => {
                                  const parsed = parseFloat(e.target.value);
                                  setVariables((prev) => ({ ...prev, [varName]: parsed }));
                                }}
                                className="w-full accent-[#FF5500] cursor-pointer"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Formula Registry & Composition */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#FF6B2C]" />
                        <h3 className="text-sm font-semibold text-white">
                          Реестр и интеграция формул (FormulaRegistry)
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCreatingFormula((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#FF5500] hover:bg-[#FF6A1A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {isCreatingFormula ? 'Скрыть форму' : 'Создать формулу'}
                      </button>
                    </div>

                    {isCreatingFormula && (
                      <form
                        onSubmit={handleCreateCustomFormula}
                        className="mb-4 p-4 bg-[#0B0E14] border border-[#2A3346] rounded-xl space-y-3"
                      >
                        <p className="text-xs font-semibold text-white">
                          Регистрация новой формулы для повторного вызова
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">
                              Название
                            </label>
                            <input
                              type="text"
                              value={newName}
                              onChange={(e) => setNewName(e.target.value)}
                              placeholder="Сила тяжести"
                              className="w-full px-2.5 py-1.5 text-xs text-white bg-[#131823] border border-[#2B3447] rounded focus:outline-none focus:border-[#FF5500]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">
                              Код функции (латиница)
                            </label>
                            <input
                              type="text"
                              value={newCode}
                              onChange={(e) => setNewCode(e.target.value)}
                              placeholder="gravity"
                              className="w-full px-2.5 py-1.5 text-xs font-mono text-white bg-[#131823] border border-[#2B3447] rounded focus:outline-none focus:border-[#FF5500]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">
                              Единица
                            </label>
                            <input
                              type="text"
                              value={newUnit}
                              onChange={(e) => setNewUnit(e.target.value)}
                              placeholder="Н"
                              className="w-full px-2.5 py-1.5 text-xs text-white bg-[#131823] border border-[#2B3447] rounded focus:outline-none focus:border-[#FF5500]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Математическое выражение
                          </label>
                          <input
                            type="text"
                            value={newExpr}
                            onChange={(e) => setNewExpr(e.target.value)}
                            placeholder="m * 9.81"
                            className="w-full px-2.5 py-1.5 text-xs font-mono text-white bg-[#131823] border border-[#2B3447] rounded focus:outline-none focus:border-[#FF5500]"
                          />
                        </div>
                        {creatorError && (
                          <p className="text-xs text-red-400">{creatorError}</p>
                        )}
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setIsCreatingFormula(false)}
                            className="px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                          >
                            Отмена
                          </button>
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#FF5500] hover:bg-[#FF6A1A] rounded cursor-pointer"
                          >
                            Сохранить формулу
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Category Filter */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategoryFilter(cat)}
                          className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            categoryFilter === cat
                              ? 'bg-white text-slate-900 font-semibold'
                              : 'bg-[#0B0E14] text-slate-400 border border-[#222938] hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Formula Cards List */}
                    <div className="divide-y divide-[#1E2433] border border-[#222938] rounded-xl overflow-hidden max-h-[340px] overflow-y-auto">
                      {filteredFormulas.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                          В категории «{categoryFilter}» пока нет формул.
                        </div>
                      ) : (
                        filteredFormulas.map((formula) => {
                          const isActive = activeFormulaId === formula.id;
                          return (
                            <div
                              key={formula.id}
                              className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                                isActive ? 'bg-[#19202E]' : 'bg-[#0D1017] hover:bg-[#141924]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400">
                                  <span>{formula.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono text-[#38BDF8]">
                                    {formula.code}({formula.variables.map((v) => v.name).join(', ')})
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{formula.resultUnit}</span>
                                </div>
                                <div className="text-sm font-semibold text-white mt-0.5">
                                  {formula.name}
                                </div>
                                <div className="text-xs font-mono text-slate-400 mt-1 truncate">
                                  {formula.expression}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleSelectFormula(formula)}
                                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                                    isActive
                                      ? 'bg-[#FF5500] text-white border-[#FF5500]'
                                      : 'bg-[#161B26] text-slate-200 border-[#283144] hover:border-slate-400'
                                  }`}
                                >
                                  {isActive ? 'Загружена' : 'Открыть'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleIntegrateFormula(formula)}
                                  title="Вставить вызов этой формулы в текущее выражение"
                                  className="px-2.5 py-1.5 text-xs font-mono text-[#38BDF8] bg-[#0F1B29] hover:bg-[#15263A] border border-[#1E3A5F] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  + Вызов
                                </button>
                                {formula.isCustom && (
                                  <button
                                    type="button"
                                    aria-label="Удалить формулу"
                                    onClick={() =>
                                      setCustomFormulas((prev) =>
                                        prev.filter((item) => item.id !== formula.id)
                                      )
                                    }
                                    className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}

              {rightTab === 'plot' && (
                <FunctionPlotter
                  expression={expression}
                  variables={variables}
                  detectedVariables={evaluation.variablesUsed}
                  angleUnit={angleUnit}
                  registry={allFormulas}
                />
              )}

              {rightTab === 'ast' && (
                <AstVisualizer
                  tokens={evaluation.tokens}
                  ast={evaluation.ast}
                  trace={evaluation.trace}
                />
              )}

              {rightTab === 'history' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">
                      Журнал выполненных вычислений
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        disabled={history.length === 0}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-200 bg-[#161B26] border border-[#283144] rounded-md hover:border-slate-400 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Экспорт CSV
                      </button>
                      {history.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setHistory([])}
                          className="px-2.5 py-1.5 text-xs text-slate-400 hover:text-red-400 cursor-pointer"
                        >
                          Очистить
                        </button>
                      )}
                    </div>
                  </div>

                  {history.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-[#2A3346] rounded-xl text-xs text-slate-500">
                      Журнал пуст. Нажмите «=» на клавиатуре калькулятора, чтобы зафиксировать расчёт.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#1E2433] border border-[#222938] rounded-xl overflow-hidden max-h-[440px] overflow-y-auto">
                      {history.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setExpression(item.expression);
                            setVariables((prev) => ({ ...prev, ...item.variables }));
                          }}
                          className="w-full text-left p-3.5 bg-[#0D1017] hover:bg-[#151A25] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-mono text-slate-100 truncate">
                              {item.expression}
                            </div>
                            <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-1">
                              {item.timestamp} · {item.durationMs} мс
                            </div>
                          </div>
                          <span className="text-sm font-mono font-semibold tabular-nums text-[#FF7A33] shrink-0">
                            = {item.result}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
