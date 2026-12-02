import { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { UmlExplorer } from './components/UmlExplorer';
import { CalculatorPrototype } from './components/CalculatorPrototype';
import { ArchitectureSection } from './components/ArchitectureSection';
import { PassportModal } from './components/PassportModal';
import { downloadProjectZip } from './utils/projectExport';

export default function App() {
  const [passportOpen, setPassportOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D12] text-[#F1F5F9]">
      {/* Top Bar Contract: 1-line Brand — 4-5 concise links — 1 Primary Action */}
      <header className="sticky top-0 z-40 bg-[#0B0D12]/90 backdrop-blur-md border-b border-[#1C2230] no-print">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            ФормулаUML
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400">
            <a
              href="#overview"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Обзор
            </a>
            <a
              href="#prototype"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Калькулятор
            </a>
            <a
              href="#uml-models"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              UML-модели
            </a>
            <a
              href="#architecture"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Архитектура
            </a>
            <a
              href="#verification"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Тесты
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setPassportOpen(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-[#FF5500] hover:bg-[#FF6A1A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Паспорт работы
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Compact Precision Studio Hero */}
        <section id="overview" className="studio-grid-dark py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-400 mb-3">
                  <span>Курсовая работа</span>
                  <span aria-hidden="true">·</span>
                  <span>Программная инженерия</span>
                  <span aria-hidden="true">·</span>
                  <span>UML 2.5 и AST-вычислитель</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-[1.12] [text-wrap:balance]">
                  UML-модель и прототип модуля онлайн-калькулятора с интеграцией формул
                </h1>

                <p className="mt-4 text-base text-slate-400 leading-relaxed max-w-2xl">
                  Действующий инженерный калькулятор с клавиатурным блоком, параметризацией переменных, композицией пользовательских формул и полным набором из пяти диаграмм UML 2.5.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="#prototype"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#FF5500] hover:bg-[#FF6A1A] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  К калькулятору
                  <ArrowDown className="w-4 h-4" />
                </a>
                <a
                  href="#uml-models"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 bg-[#141821] border border-[#262E3F] hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  UML-диаграммы
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* 3-Column Thesis Brief Strip */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 border border-[#202736] rounded-xl divide-y md:divide-y-0 md:divide-x divide-[#202736] bg-[#10141C]/90">
              <div className="p-5">
                <h2 className="text-xs font-mono text-[#FF6B2C] mb-1.5">
                  Цель проекта
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Спроектировать формальную UML-архитектуру и реализовать рабочий прототип онлайн-калькулятора с поддержкой вложенных формул.
                </p>
              </div>
              <div className="p-5">
                <h2 className="text-xs font-mono text-[#38BDF8] mb-1.5">
                  Вычислительное ядро
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Собственный <code className="font-mono text-xs text-white">Lexer</code> и парсер рекурсивного спуска (<code className="font-mono text-xs text-white">ASTNode</code>) без <code className="font-mono text-xs text-white">eval()</code> с защитой от циклических ссылок.
                </p>
              </div>
              <div className="p-5">
                <h2 className="text-xs font-mono text-emerald-400 mb-1.5">
                  Материалы к защите
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  5 интерактивных UML-схем с экспортом в SVG, визуализатор дерева AST, графопостроитель <code className="font-mono text-xs text-white">f(x)</code> и 10 модульных автотестов.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Primary Focus: Real Tactile Engineering Calculator + Formula Integration */}
        <CalculatorPrototype />

        {/* UML 2.5 Atlas */}
        <UmlExplorer />

        {/* Architecture & Live Unit Tests */}
        <ArchitectureSection />
      </main>

      <footer className="border-t border-[#1C2230] bg-[#090B10] py-8 no-print">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Курсовой проект · Разработка UML-модели и прототипа модуля онлайн-калькулятора с интеграцией формул
          </span>
          <div className="flex items-center gap-5">
            <a href="#prototype" className="hover:text-white transition-colors">
              Калькулятор
            </a>
            <a href="#uml-models" className="hover:text-white transition-colors">
              UML-атлас
            </a>
            <button
              type="button"
              onClick={() => void downloadProjectZip()}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Скачать ZIP
            </button>
            <button
              type="button"
              onClick={() => setPassportOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Паспорт работы
            </button>
          </div>
        </div>
      </footer>

      <PassportModal isOpen={passportOpen} onClose={() => setPassportOpen(false)} />
    </div>
  );
}
