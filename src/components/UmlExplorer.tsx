import React, { useRef, useState } from 'react';
import { Download, RotateCcw, ZoomIn, ZoomOut, Info } from 'lucide-react';
import { UML_DIAGRAMS, UmlDiagramId } from '../data/umlDiagrams';

const DIAGRAM_ORDER: UmlDiagramId[] = ['usecase', 'class', 'sequence', 'activity', 'state'];

export const UmlExplorer: React.FC = () => {
  const [activeDiagram, setActiveDiagram] = useState<UmlDiagramId>('class');
  const [selectedElementId, setSelectedElementId] = useState<string | null>('cls-facade');
  const [zoom, setZoom] = useState<number>(1);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const spec = UML_DIAGRAMS[activeDiagram];
  const activeElement =
    (selectedElementId && spec.elements[selectedElementId]) ||
    Object.values(spec.elements)[0];

  const handleTabChange = (id: UmlDiagramId) => {
    setActiveDiagram(id);
    const firstKey = Object.keys(UML_DIAGRAMS[id].elements)[0] ?? null;
    setSelectedElementId(firstKey);
    setZoom(1);
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob(
      ['<?xml version="1.0" encoding="UTF-8"?>\n' + source],
      { type: 'image/svg+xml;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `uml-${activeDiagram}-calculator.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isSelected = (id: string) => activeElement?.id === id;

  const nodeStroke = (id: string, defaultColor = '#1E293B') =>
    isSelected(id) ? '#1D4ED8' : defaultColor;
  const nodeFill = (id: string, defaultFill = '#FFFFFF') =>
    isSelected(id) ? '#EFF6FF' : defaultFill;
  const nodeStrokeWidth = (id: string) => (isSelected(id) ? 2.2 : 1.4);

  return (
    <section id="uml-models" className="py-16 border-t border-[#1C2230] bg-[#0B0D12]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-[#FF6B2C] mb-2">
              02. UML-моделирование (UML 2.5)
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Интерактивный атлас UML-диаграмм модуля
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-400 leading-relaxed">
              Нажмите на любой элемент диаграммы (актор, класс, состояние или линию жизни), чтобы изучить его спецификацию и привязку к коду прототипа. Схемы выполнены на светлом чертёжном листе и готовы к экспорту в SVG для пояснительной записки.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center p-1 bg-[#12161F] rounded-lg border border-[#232B3B]">
              {DIAGRAM_ORDER.map((id) => {
                const active = activeDiagram === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleTabChange(id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#FF5500] text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {UML_DIAGRAMS[id].shortTitle}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Diagram Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 bg-[#12161F] border border-b-0 border-[#232B3B] rounded-t-xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-display font-semibold text-white">{spec.title}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">{spec.standardRef}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center border border-[#252D3E] bg-[#0B0E14] rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                aria-label="Уменьшить масштаб"
                className="p-2 text-slate-400 hover:bg-[#171D29] hover:text-white transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-xs font-mono tabular-nums text-slate-200 border-x border-[#252D3E]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                aria-label="Увеличить масштаб"
                className="p-2 text-slate-400 hover:bg-[#171D29] hover:text-white transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Сбросить масштаб"
                className="p-2 text-slate-400 hover:bg-[#171D29] hover:text-white border-l border-[#252D3E] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#171C27] border border-[#2A3346] rounded-lg hover:border-[#FF5500] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#FF6B2C]" />
              Скачать SVG
            </button>
          </div>
        </div>

        {/* Main UML Split Canvas + Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#232B3B] rounded-b-xl overflow-hidden bg-[#12161F]">
          {/* Interactive SVG Blueprint Sheet */}
          <div className="lg:col-span-8 engineering-grid-light overflow-auto min-h-[480px] max-h-[620px] flex items-center justify-center p-4">
            <div
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 150ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="w-full"
            >
              <svg
                ref={svgRef}
                xmlns="http://www.w3.org/2000/svg"
                viewBox={spec.viewBox}
                className="w-full h-auto select-none"
                role="img"
                aria-label={spec.title}
              >
                <defs>
                  <marker
                    id="uml-arrow-solid"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
                  </marker>
                  <marker
                    id="uml-arrow-open"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="8"
                    markerHeight="8"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#475569" strokeWidth="1.5" />
                  </marker>
                  <marker
                    id="uml-inherit"
                    viewBox="0 0 12 12"
                    refX="11"
                    refY="6"
                    markerWidth="10"
                    markerHeight="10"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1 L 11 6 L 1 11 z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.4" />
                  </marker>
                  <marker
                    id="uml-comp"
                    viewBox="0 0 14 10"
                    refX="1"
                    refY="5"
                    markerWidth="11"
                    markerHeight="8"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 5 L 7 1 L 13 5 L 7 9 z" fill="#1E293B" />
                  </marker>
                </defs>

                {activeDiagram === 'usecase' && (
                  <g fontFamily="IBM Plex Sans, sans-serif">
                    {/* System Boundary */}
                    <rect
                      x="220"
                      y="30"
                      width="530"
                      height="500"
                      rx="6"
                      fill="#F8FAFC"
                      fillOpacity="0.85"
                      stroke="#64748B"
                      strokeWidth="1.5"
                    />
                    <text x="485" y="56" textAnchor="middle" fontSize="13.5" fontWeight="600" fill="#0F172A">
                      Модуль онлайн-калькулятора с интеграцией формул
                    </text>

                    {/* Associations */}
                    <line x1="115" y1="155" x2="290" y2="120" stroke="#475569" strokeWidth="1.3" />
                    <line x1="115" y1="165" x2="290" y2="215" stroke="#475569" strokeWidth="1.3" />
                    <line x1="115" y1="175" x2="290" y2="305" stroke="#475569" strokeWidth="1.3" />
                    <line x1="115" y1="185" x2="290" y2="395" stroke="#475569" strokeWidth="1.3" />
                    <line x1="115" y1="195" x2="290" y2="475" stroke="#475569" strokeWidth="1.3" />

                    {/* Author inheritance to User */}
                    <line
                      x1="85"
                      y1="340"
                      x2="85"
                      y2="232"
                      stroke="#1E293B"
                      strokeWidth="1.4"
                      markerEnd="url(#uml-inherit)"
                    />
                    <line x1="115" y1="385" x2="535" y2="475" stroke="#475569" strokeWidth="1.3" />

                    {/* Storage associations */}
                    <line x1="720" y1="475" x2="860" y2="320" stroke="#475569" strokeWidth="1.3" />
                    <line x1="710" y1="395" x2="860" y2="305" stroke="#475569" strokeWidth="1.3" />

                    {/* Include / Extend arrows */}
                    <line
                      x1="465"
                      y1="120"
                      x2="548"
                      y2="120"
                      stroke="#475569"
                      strokeWidth="1.2"
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    <text x="506" y="112" textAnchor="middle" fontSize="11" fill="#475569">
                      «include»
                    </text>

                    <line
                      x1="548"
                      y1="210"
                      x2="455"
                      y2="136"
                      stroke="#475569"
                      strokeWidth="1.2"
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    <text x="515" y="168" textAnchor="middle" fontSize="11" fill="#475569">
                      «extend»
                    </text>

                    <line
                      x1="470"
                      y1="475"
                      x2="548"
                      y2="475"
                      stroke="#475569"
                      strokeWidth="1.2"
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    <text x="509" y="467" textAnchor="middle" fontSize="11" fill="#475569">
                      «include»
                    </text>

                    {/* Actor: Пользователь */}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedElementId('actor-user')}
                    >
                      <rect x="35" y="105" width="100" height="122" fill="transparent" />
                      <circle cx="85" cy="128" r="14" fill={nodeFill('actor-user')} stroke={nodeStroke('actor-user')} strokeWidth={nodeStrokeWidth('actor-user')} />
                      <line x1="85" y1="142" x2="85" y2="178" stroke={nodeStroke('actor-user')} strokeWidth={nodeStrokeWidth('actor-user')} />
                      <line x1="60" y1="154" x2="110" y2="154" stroke={nodeStroke('actor-user')} strokeWidth={nodeStrokeWidth('actor-user')} />
                      <line x1="85" y1="178" x2="66" y2="205" stroke={nodeStroke('actor-user')} strokeWidth={nodeStrokeWidth('actor-user')} />
                      <line x1="85" y1="178" x2="104" y2="205" stroke={nodeStroke('actor-user')} strokeWidth={nodeStrokeWidth('actor-user')} />
                      <text x="85" y="222" textAnchor="middle" fontSize="12.5" fontWeight="600" fill={nodeStroke('actor-user')}>
                        Пользователь
                      </text>
                    </g>

                    {/* Actor: Инженер-аналитик */}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedElementId('actor-author')}
                    >
                      <rect x="20" y="340" width="130" height="125" fill="transparent" />
                      <circle cx="85" cy="362" r="14" fill={nodeFill('actor-author')} stroke={nodeStroke('actor-author')} strokeWidth={nodeStrokeWidth('actor-author')} />
                      <line x1="85" y1="376" x2="85" y2="412" stroke={nodeStroke('actor-author')} strokeWidth={nodeStrokeWidth('actor-author')} />
                      <line x1="60" y1="388" x2="110" y2="388" stroke={nodeStroke('actor-author')} strokeWidth={nodeStrokeWidth('actor-author')} />
                      <line x1="85" y1="412" x2="66" y2="439" stroke={nodeStroke('actor-author')} strokeWidth={nodeStrokeWidth('actor-author')} />
                      <line x1="85" y1="412" x2="104" y2="439" stroke={nodeStroke('actor-author')} strokeWidth={nodeStrokeWidth('actor-author')} />
                      <text x="85" y="458" textAnchor="middle" fontSize="12" fontWeight="600" fill={nodeStroke('actor-author')}>
                        Инженер-аналитик
                      </text>
                    </g>

                    {/* Actor: Storage */}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedElementId('actor-storage')}
                    >
                      <rect
                        x="815"
                        y="260"
                        width="140"
                        height="70"
                        rx="6"
                        fill={nodeFill('actor-storage')}
                        stroke={nodeStroke('actor-storage')}
                        strokeWidth={nodeStrokeWidth('actor-storage')}
                      />
                      <text x="885" y="284" textAnchor="middle" fontSize="10.5" fill="#64748B">
                        «external system»
                      </text>
                      <text x="885" y="304" textAnchor="middle" fontSize="12.5" fontWeight="600" fill={nodeStroke('actor-storage')}>
                        Реестр формул
                      </text>
                      <text x="885" y="320" textAnchor="middle" fontSize="11" fill="#475569">
                        (Хранилище)
                      </text>
                    </g>

                    {/* Use Case Ovals */}
                    {[
                      { id: 'uc-eval', cx: 375, cy: 120, rx: 105, ry: 28, line1: 'Вычисление', line2: 'выражения' },
                      { id: 'uc-validate', cx: 635, cy: 120, rx: 92, ry: 26, line1: 'Валидация', line2: 'синтаксиса' },
                      { id: 'uc-error', cx: 635, cy: 210, rx: 96, ry: 28, line1: 'Обработка ошибок', line2: 'домена' },
                      { id: 'uc-vars', cx: 375, cy: 215, rx: 105, ry: 28, line1: 'Подстановка', line2: 'переменных' },
                      { id: 'uc-plot', cx: 375, cy: 305, rx: 105, ry: 28, line1: 'Построение', line2: 'графика f(x)' },
                      { id: 'uc-ast', cx: 635, cy: 305, rx: 96, ry: 28, line1: 'Трассировка', line2: 'дерева AST' },
                      { id: 'uc-export', cx: 375, cy: 395, rx: 105, ry: 28, line1: 'Журнал и экспорт', line2: 'расчётов' },
                      { id: 'uc-integrate', cx: 635, cy: 475, rx: 98, ry: 28, line1: 'Создание и вызов', line2: 'своих формул' },
                    ].map((uc) => (
                      <g
                        key={uc.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedElementId(uc.id)}
                      >
                        <ellipse
                          cx={uc.cx}
                          cy={uc.cy}
                          rx={uc.rx}
                          ry={uc.ry}
                          fill={nodeFill(uc.id)}
                          stroke={nodeStroke(uc.id)}
                          strokeWidth={nodeStrokeWidth(uc.id)}
                        />
                        <text x={uc.cx} y={uc.cy - 3} textAnchor="middle" fontSize="12" fontWeight="500" fill="#0F172A">
                          {uc.line1}
                        </text>
                        <text x={uc.cx} y={uc.cy + 12} textAnchor="middle" fontSize="12" fontWeight="500" fill="#0F172A">
                          {uc.line2}
                        </text>
                      </g>
                    ))}
                    <line x1="480" y1="305" x2="539" y2="305" stroke="#475569" strokeWidth="1.1" strokeDasharray="4 4" />
                    {/* Secondary uc-integrate -> uc-validate already drawn as bottom include */}
                    <ellipse
                      cx="375"
                      cy="475"
                      rx="95"
                      ry="26"
                      fill={nodeFill('uc-integrate')}
                      stroke={nodeStroke('uc-integrate')}
                      strokeWidth={nodeStrokeWidth('uc-integrate')}
                      className="cursor-pointer"
                      onClick={() => setSelectedElementId('uc-integrate')}
                    />
                    <text
                      x="375"
                      y="471"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="500"
                      fill="#0F172A"
                      className="pointer-events-none"
                    >
                      Интеграция формул
                    </text>
                    <text
                      x="375"
                      y="486"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="500"
                      fill="#0F172A"
                      className="pointer-events-none"
                    >
                      в выражения
                    </text>
                  </g>
                )}

                {activeDiagram === 'class' && (
                  <g fontFamily="JetBrains Mono, monospace">
                    {/* Relations */}
                    {/* Facade -> Lexer (Composition) */}
                    <polyline
                      points="265,125 360,125 360,72 415,72"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="1.4"
                      markerStart="url(#uml-comp)"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    {/* Facade -> ExpressionParser (Composition) */}
                    <polyline
                      points="265,145 360,145 360,210 415,210"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="1.4"
                      markerStart="url(#uml-comp)"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    {/* Facade -> EvaluationContext (Dependency) */}
                    <polyline
                      points="145,205 145,295"
                      fill="none"
                      stroke="#475569"
                      strokeWidth="1.3"
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    <text x="154" y="255" fontSize="10.5" fill="#475569" fontFamily="IBM Plex Sans, sans-serif">
                      «creates»
                    </text>

                    {/* ExpressionParser -> ASTNode (Dependency) */}
                    <line
                      x1="670"
                      y1="210"
                      x2="735"
                      y2="210"
                      stroke="#475569"
                      strokeWidth="1.3"
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    <text x="702" y="200" textAnchor="middle" fontSize="10" fill="#475569" fontFamily="IBM Plex Sans, sans-serif">
                      builds
                    </text>

                    {/* EvaluationContext -> ASTNode */}
                    <polyline
                      points="290,375 705,375 705,245 735,245"
                      fill="none"
                      stroke="#475569"
                      strokeWidth="1.3"
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-arrow-open)"
                    />
                    <text x="485" y="366" textAnchor="middle" fontSize="10.5" fill="#475569" fontFamily="IBM Plex Sans, sans-serif">
                      interprets(node)
                    </text>

                    {/* EvaluationContext -> FormulaRegistry */}
                    <line
                      x1="150"
                      y1="440"
                      x2="150"
                      y2="482"
                      stroke="#475569"
                      strokeWidth="1.3"
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-arrow-open)"
                    />

                    {/* ASTNode realizations */}
                    <polyline
                      points="845,280 845,355"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="1.4"
                      strokeDasharray="5 4"
                      markerStart="url(#uml-inherit)"
                    />

                    {/* Class: CalculatorFacade */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('cls-facade')}>
                      <rect x="25" y="45" width="240" height="160" rx="4" fill={nodeFill('cls-facade')} stroke={nodeStroke('cls-facade')} strokeWidth={nodeStrokeWidth('cls-facade')} />
                      <rect x="25" y="45" width="240" height="44" rx="4" fill="#F1F5F9" stroke={nodeStroke('cls-facade')} strokeWidth={nodeStrokeWidth('cls-facade')} />
                      <text x="145" y="63" textAnchor="middle" fontSize="10" fill="#64748B">«facade»</text>
                      <text x="145" y="80" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">CalculatorFacade</text>
                      <line x1="25" y1="132" x2="265" y2="132" stroke="#CBD5E1" strokeWidth="1" />
                      <text x="35" y="106" fontSize="10.5" fill="#334155">- lexer: Lexer</text>
                      <text x="35" y="122" fontSize="10.5" fill="#334155">- parser: ExpressionParser</text>
                      <text x="35" y="152" fontSize="10.5" fill="#0F172A">+ analyze(expr, reg): Analysis</text>
                      <text x="35" y="170" fontSize="10.5" fill="#0F172A">+ evaluate(expr, vars): Result</text>
                    </g>

                    {/* Class: Lexer */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('cls-lexer')}>
                      <rect x="415" y="25" width="255" height="110" rx="4" fill={nodeFill('cls-lexer')} stroke={nodeStroke('cls-lexer')} strokeWidth={nodeStrokeWidth('cls-lexer')} />
                      <rect x="415" y="25" width="255" height="36" rx="4" fill="#F1F5F9" stroke={nodeStroke('cls-lexer')} strokeWidth={nodeStrokeWidth('cls-lexer')} />
                      <text x="542" y="48" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">Lexer</text>
                      <line x1="415" y1="86" x2="670" y2="86" stroke="#CBD5E1" strokeWidth="1" />
                      <text x="425" y="76" fontSize="10.5" fill="#334155">- rawInput: string</text>
                      <text x="425" y="106" fontSize="10.5" fill="#0F172A">+ tokenize(input: string): Token[]</text>
                      <text x="425" y="123" fontSize="10" fill="#64748B">- insertImplicitMult()</text>
                    </g>

                    {/* Class: ExpressionParser */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('cls-parser')}>
                      <rect x="415" y="160" width="255" height="150" rx="4" fill={nodeFill('cls-parser')} stroke={nodeStroke('cls-parser')} strokeWidth={nodeStrokeWidth('cls-parser')} />
                      <rect x="415" y="160" width="255" height="36" rx="4" fill="#F1F5F9" stroke={nodeStroke('cls-parser')} strokeWidth={nodeStrokeWidth('cls-parser')} />
                      <text x="542" y="183" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">ExpressionParser</text>
                      <line x1="415" y1="234" x2="670" y2="234" stroke="#CBD5E1" strokeWidth="1" />
                      <text x="425" y="212" fontSize="10.5" fill="#334155">- tokens: Token[]</text>
                      <text x="425" y="227" fontSize="10.5" fill="#334155">- cursor: number</text>
                      <text x="425" y="253" fontSize="10.5" fill="#0F172A">+ parse(tokens, codes): ASTNode</text>
                      <text x="425" y="270" fontSize="10.5" fill="#475569">- parseExpression(): ASTNode</text>
                      <text x="425" y="286" fontSize="10.5" fill="#475569">- parseTerm(): ASTNode</text>
                      <text x="425" y="302" fontSize="10.5" fill="#475569">- parsePrimary(): ASTNode</text>
                    </g>

                    {/* Interface: ASTNode */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('cls-ast')}>
                      <rect x="735" y="155" width="220" height="125" rx="4" fill={nodeFill('cls-ast')} stroke={nodeStroke('cls-ast')} strokeWidth={nodeStrokeWidth('cls-ast')} />
                      <rect x="735" y="155" width="220" height="44" rx="4" fill="#EFF6FF" stroke={nodeStroke('cls-ast')} strokeWidth={nodeStrokeWidth('cls-ast')} />
                      <text x="845" y="172" textAnchor="middle" fontSize="10" fill="#1D4ED8">«interface»</text>
                      <text x="845" y="189" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">ASTNode</text>
                      <line x1="735" y1="236" x2="955" y2="236" stroke="#CBD5E1" strokeWidth="1" />
                      <text x="745" y="216" fontSize="10.5" fill="#334155">+ id: string</text>
                      <text x="745" y="230" fontSize="10.5" fill="#334155">+ kind: NodeKind</text>
                      <text x="745" y="256" fontSize="10.5" fill="#0F172A">+ accept(ctx): number</text>
                    </g>

                    {/* Concrete AST Nodes */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('cls-nodes')}>
                      <rect x="720" y="355" width="240" height="220" rx="4" fill={nodeFill('cls-nodes')} stroke={nodeStroke('cls-nodes')} strokeWidth={nodeStrokeWidth('cls-nodes')} />
                      <rect x="720" y="355" width="240" height="42" rx="4" fill="#F1F5F9" stroke={nodeStroke('cls-nodes')} strokeWidth={nodeStrokeWidth('cls-nodes')} />
                      <text x="840" y="372" textAnchor="middle" fontSize="10" fill="#64748B">«composite nodes»</text>
                      <text x="840" y="389" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">ASTNode Implementations</text>
                      <text x="732" y="418" fontSize="10.5" fontWeight="600" fill="#0F172A">NumberNode</text>
                      <text x="740" y="433" fontSize="10" fill="#475569">+ value: number</text>
                      <text x="732" y="454" fontSize="10.5" fontWeight="600" fill="#0F172A">VariableNode</text>
                      <text x="740" y="469" fontSize="10" fill="#475569">+ name: string</text>
                      <text x="732" y="490" fontSize="10.5" fontWeight="600" fill="#0F172A">BinaryOpNode</text>
                      <text x="740" y="505" fontSize="10" fill="#475569">+ op, left: ASTNode, right</text>
                      <text x="732" y="526" fontSize="10.5" fontWeight="600" fill="#0F172A">UnaryOpNode</text>
                      <text x="740" y="541" fontSize="10" fill="#475569">+ op, operand: ASTNode</text>
                      <text x="732" y="560" fontSize="10.5" fontWeight="600" fill="#0F172A">FunctionCallNode</text>
                    </g>

                    {/* Class: EvaluationContext */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('cls-context')}>
                      <rect x="25" y="295" width="265" height="145" rx="4" fill={nodeFill('cls-context')} stroke={nodeStroke('cls-context')} strokeWidth={nodeStrokeWidth('cls-context')} />
                      <rect x="25" y="295" width="265" height="38" rx="4" fill="#F1F5F9" stroke={nodeStroke('cls-context')} strokeWidth={nodeStrokeWidth('cls-context')} />
                      <text x="157" y="319" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">EvaluationContext</text>
                      <line x1="25" y1="382" x2="290" y2="382" stroke="#CBD5E1" strokeWidth="1" />
                      <text x="35" y="350" fontSize="10.5" fill="#334155">- variables: Record&lt;str,num&gt;</text>
                      <text x="35" y="365" fontSize="10.5" fill="#334155">- angleUnit: 'rad' | 'deg'</text>
                      <text x="35" y="378" fontSize="10.5" fill="#334155">- callStack: string[]</text>
                      <text x="35" y="402" fontSize="10.5" fill="#0F172A">+ evaluateNode(node, trace): num</text>
                      <text x="35" y="420" fontSize="10" fill="#64748B">- resolveCustomFormula(code)</text>
                    </g>

                    {/* Class: FormulaRegistry */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('cls-registry')}>
                      <rect x="25" y="482" width="465" height="105" rx="4" fill={nodeFill('cls-registry')} stroke={nodeStroke('cls-registry')} strokeWidth={nodeStrokeWidth('cls-registry')} />
                      <rect x="25" y="482" width="465" height="36" rx="4" fill="#F1F5F9" stroke={nodeStroke('cls-registry')} strokeWidth={nodeStrokeWidth('cls-registry')} />
                      <text x="257" y="505" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">FormulaRegistry &amp; FormulaDefinition</text>
                      <line x1="25" y1="548" x2="490" y2="548" stroke="#CBD5E1" strokeWidth="1" />
                      <text x="35" y="536" fontSize="10.5" fill="#334155">+ items: FormulaDefinition[] (code, expression, variables[], unit)</text>
                      <text x="35" y="568" fontSize="10.5" fill="#0F172A">+ findByCode(code: string): FormulaDefinition | undefined</text>
                    </g>
                  </g>
                )}

                {activeDiagram === 'sequence' && (
                  <g fontFamily="IBM Plex Sans, sans-serif">
                    {/* Lifelines */}
                    {[
                      { id: 'seq-ui', x: 85, label: ':UIView' },
                      { id: 'seq-facade', x: 255, label: ':CalculatorFacade' },
                      { id: 'seq-lexer', x: 425, label: ':Lexer' },
                      { id: 'seq-parser', x: 590, label: ':ExpressionParser' },
                      { id: 'seq-ctx', x: 755, label: ':EvaluationContext' },
                      { id: 'seq-reg', x: 905, label: ':FormulaRegistry' },
                    ].map((lf) => (
                      <g key={lf.id} className="cursor-pointer" onClick={() => setSelectedElementId(lf.id)}>
                        <rect
                          x={lf.x - 68}
                          y="24"
                          width="136"
                          height="38"
                          rx="4"
                          fill={nodeFill(lf.id)}
                          stroke={nodeStroke(lf.id)}
                          strokeWidth={nodeStrokeWidth(lf.id)}
                        />
                        <text x={lf.x} y="47" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A" fontFamily="JetBrains Mono, monospace">
                          {lf.label}
                        </text>
                        <line x1={lf.x} y1="62" x2={lf.x} y2="545" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="6 5" />
                      </g>
                    ))}

                    {/* Activation Bars */}
                    <rect x="79" y="85" width="12" height="430" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
                    <rect x="249" y="100" width="12" height="400" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1" />
                    <rect x="419" y="125" width="12" height="48" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
                    <rect x="584" y="195" width="12" height="65" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
                    <rect x="749" y="320" width="12" height="140" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1" />
                    <rect x="899" y="365" width="12" height="45" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />

                    {/* Combined Fragment alt */}
                    <rect x="210" y="275" width="730" height="235" fill="none" stroke="#64748B" strokeWidth="1.2" />
                    <polygon points="210,275 262,275 262,292 252,300 210,300" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.2" />
                    <text x="234" y="291" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">alt</text>
                    <text x="275" y="293" fontSize="11" fill="#1D4ED8" fontFamily="JetBrains Mono, monospace">[syntaxValid == true]</text>
                    <line x1="210" y1="472" x2="940" y2="472" stroke="#64748B" strokeWidth="1" strokeDasharray="5 4" />
                    <text x="225" y="489" fontSize="11" fill="#DC2626" fontFamily="JetBrains Mono, monospace">[else: SyntaxError]</text>

                    {/* Loop Fragment */}
                    <rect x="715" y="340" width="215" height="90" fill="none" stroke="#94A3B8" strokeWidth="1" />
                    <polygon points="715,340 760,340 760,354 752,360 715,360" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
                    <text x="736" y="353" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">loop</text>
                    <text x="768" y="353" fontSize="9.5" fill="#475569">[AST nodes]</text>

                    {/* Messages */}
                    <line x1="91" y1="102" x2="248" y2="102" stroke="#1E293B" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="170" y="95" textAnchor="middle" fontSize="10.5" fill="#0F172A">1. evaluate(expr, vars)</text>

                    <line x1="261" y1="130" x2="418" y2="130" stroke="#1E293B" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="340" y="123" textAnchor="middle" fontSize="10.5" fill="#0F172A">2. tokenize(expr)</text>

                    <line x1="418" y1="168" x2="261" y2="168" stroke="#475569" strokeWidth="1.2" strokeDasharray="5 3" markerEnd="url(#uml-arrow-open)" />
                    <text x="340" y="161" textAnchor="middle" fontSize="10" fill="#475569">tokens: Token[]</text>

                    <line x1="261" y1="202" x2="583" y2="202" stroke="#1E293B" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="422" y="195" textAnchor="middle" fontSize="10.5" fill="#0F172A">3. parse(tokens, formulaCodes)</text>

                    <line x1="583" y1="252" x2="261" y2="252" stroke="#475569" strokeWidth="1.2" strokeDasharray="5 3" markerEnd="url(#uml-arrow-open)" />
                    <text x="422" y="245" textAnchor="middle" fontSize="10" fill="#475569">astRoot: ASTNode</text>

                    <line x1="261" y1="326" x2="748" y2="326" stroke="#1E293B" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="505" y="319" textAnchor="middle" fontSize="10.5" fill="#0F172A">4. evaluateNode(astRoot, trace)</text>

                    <line x1="761" y1="375" x2="898" y2="375" stroke="#1E293B" strokeWidth="1.3" markerEnd="url(#uml-arrow-solid)" />
                    <text x="830" y="368" textAnchor="middle" fontSize="10" fill="#0F172A">findByCode()</text>

                    <line x1="898" y1="406" x2="761" y2="406" stroke="#475569" strokeWidth="1.2" strokeDasharray="5 3" markerEnd="url(#uml-arrow-open)" />
                    <text x="830" y="422" textAnchor="middle" fontSize="9.5" fill="#475569">nestedFormula</text>

                    <line x1="748" y1="452" x2="261" y2="452" stroke="#475569" strokeWidth="1.2" strokeDasharray="5 3" markerEnd="url(#uml-arrow-open)" />
                    <text x="505" y="445" textAnchor="middle" fontSize="10" fill="#475569">value + trace[]</text>

                    <line x1="248" y1="464" x2="91" y2="464" stroke="#1D4ED8" strokeWidth="1.3" strokeDasharray="5 3" markerEnd="url(#uml-arrow-open)" />
                    <text x="170" y="457" textAnchor="middle" fontSize="10" fill="#1D4ED8">EvaluationResult(ok=true)</text>

                    <line x1="248" y1="500" x2="91" y2="500" stroke="#DC2626" strokeWidth="1.3" strokeDasharray="5 3" markerEnd="url(#uml-arrow-open)" />
                    <text x="170" y="514" textAnchor="middle" fontSize="10" fill="#DC2626">FormulaEngineError</text>
                  </g>
                )}

                {activeDiagram === 'activity' && (
                  <g fontFamily="IBM Plex Sans, sans-serif">
                    {/* Start Node */}
                    <circle cx="490" cy="36" r="12" fill="#0F172A" />
                    <line x1="490" y1="48" x2="490" y2="75" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />

                    {/* Action 1: Input */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('act-input')}>
                      <rect x="355" y="76" width="270" height="44" rx="14" fill={nodeFill('act-input')} stroke={nodeStroke('act-input')} strokeWidth={nodeStrokeWidth('act-input')} />
                      <text x="490" y="103" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0F172A">
                        Ввод или выбор формулы
                      </text>
                    </g>
                    <line x1="490" y1="120" x2="490" y2="148" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />

                    {/* Action 2: Lex & Parse */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('act-lex')}>
                      <rect x="345" y="149" width="290" height="46" rx="14" fill={nodeFill('act-lex')} stroke={nodeStroke('act-lex')} strokeWidth={nodeStrokeWidth('act-lex')} />
                      <text x="490" y="177" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0F172A">
                        Токенизация и построение AST
                      </text>
                    </g>
                    <line x1="490" y1="195" x2="490" y2="225" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />

                    {/* Decision 1 */}
                    <polygon points="490,226 530,256 490,286 450,256" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
                    <text x="490" y="260" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">AST OK?</text>

                    {/* Error branch right */}
                    <polyline points="530,256 765,256 765,335" fill="none" stroke="#DC2626" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="640" y="248" textAnchor="middle" fontSize="11" fill="#DC2626">[Ошибка синтаксиса]</text>

                    {/* Valid branch down */}
                    <line x1="490" y1="286" x2="490" y2="320" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="425" y="308" fontSize="11" fill="#059669">[Корректно]</text>

                    {/* Action 3: Bind Variables */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('act-bind')}>
                      <rect x="335" y="321" width="310" height="46" rx="14" fill={nodeFill('act-bind')} stroke={nodeStroke('act-bind')} strokeWidth={nodeStrokeWidth('act-bind')} />
                      <text x="490" y="349" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0F172A">
                        Привязка переменных и формул
                      </text>
                    </g>
                    <line x1="490" y1="367" x2="490" y2="398" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />

                    {/* Action 4: Evaluate */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('act-eval')}>
                      <rect x="345" y="399" width="290" height="46" rx="14" fill={nodeFill('act-eval')} stroke={nodeStroke('act-eval')} strokeWidth={nodeStrokeWidth('act-eval')} />
                      <text x="490" y="427" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0F172A">
                        Вычисление узлов AST и проверка ОДЗ
                      </text>
                    </g>

                    {/* Domain error branch */}
                    <line x1="635" y1="422" x2="765" y2="422" stroke="#DC2626" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="698" y="414" textAnchor="middle" fontSize="10.5" fill="#DC2626">[Деление на 0]</text>

                    {/* Error Box */}
                    <rect x="685" y="336" width="225" height="50" rx="10" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.4" />
                    <text x="797" y="365" textAnchor="middle" fontSize="12" fontWeight="600" fill="#991B1B">
                      Вывод кода и позиции ошибки
                    </text>

                    {/* Fork to final output */}
                    <line x1="490" y1="445" x2="490" y2="476" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />

                    {/* Action 5: Output */}
                    <g className="cursor-pointer" onClick={() => setSelectedElementId('act-out')}>
                      <rect x="320" y="477" width="340" height="46" rx="14" fill={nodeFill('act-out')} stroke={nodeStroke('act-out')} strokeWidth={nodeStrokeWidth('act-out')} />
                      <text x="490" y="505" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0F172A">
                        Отображение результата, графика и запись в журнал
                      </text>
                    </g>

                    {/* Final node */}
                    <line x1="660" y1="500" x2="782" y2="500" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <circle cx="800" cy="500" r="14" fill="none" stroke="#0F172A" strokeWidth="2" />
                    <circle cx="800" cy="500" r="8" fill="#0F172A" />
                  </g>
                )}

                {activeDiagram === 'state' && (
                  <g fontFamily="IBM Plex Sans, sans-serif">
                    {/* Initial Pseudo-State */}
                    <circle cx="70" cy="120" r="11" fill="#0F172A" />
                    <line x1="81" y1="120" x2="128" y2="120" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />

                    {/* Transitions */}
                    <line x1="270" y1="120" x2="345" y2="120" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="307" y="110" textAnchor="middle" fontSize="10.5" fill="#475569">input</text>

                    <line x1="510" y1="120" x2="585" y2="120" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="548" y="110" textAnchor="middle" fontSize="10.5" fill="#475569">analyze</text>

                    {/* Parsing -> ParameterBinding */}
                    <line x1="670" y1="158" x2="670" y2="235" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="680" y="200" fontSize="10.5" fill="#475569">[есть переменные]</text>

                    {/* Parsing -> ValidationError */}
                    <polyline points="755,120 845,120 845,355" fill="none" stroke="#DC2626" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="802" y="110" textAnchor="middle" fontSize="10.5" fill="#DC2626">[SyntaxError]</text>

                    {/* ParameterBinding -> Computing */}
                    <line x1="585" y1="272" x2="510" y2="272" stroke="#334155" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="548" y="262" textAnchor="middle" fontSize="10.5" fill="#475569">bindVars</text>

                    {/* Computing -> ResultReady */}
                    <line x1="345" y1="272" x2="270" y2="272" stroke="#059669" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="307" y="262" textAnchor="middle" fontSize="10.5" fill="#059669">[ОДЗ ок]</text>

                    {/* Computing -> ValidationError */}
                    <polyline points="428,310 428,395 758,395" fill="none" stroke="#DC2626" strokeWidth="1.4" markerEnd="url(#uml-arrow-solid)" />
                    <text x="595" y="385" textAnchor="middle" fontSize="10.5" fill="#DC2626">[DomainError / CycleError]</text>

                    {/* ResultReady -> Editing */}
                    <polyline points="198,235 198,195 428,195 428,158" fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#uml-arrow-open)" />
                    <text x="315" y="187" textAnchor="middle" fontSize="10" fill="#475569">onEditExpression</text>

                    {/* States */}
                    {[
                      { id: 'st-idle', x: 130, y: 82, w: 140, h: 76, title: 'Idle', sub: 'Ожидание ввода' },
                      { id: 'st-edit', x: 346, y: 82, w: 164, h: 76, title: 'Editing', sub: 'Ввод формулы' },
                      { id: 'st-parse', x: 586, y: 82, w: 168, h: 76, title: 'Parsing', sub: 'Лексер и AST' },
                      { id: 'st-bind', x: 586, y: 236, w: 168, h: 74, title: 'ParameterBinding', sub: 'Ввод переменных' },
                      { id: 'st-compute', x: 346, y: 236, w: 164, h: 74, title: 'Computing', sub: 'Вычисление AST' },
                      { id: 'st-ready', x: 130, y: 236, w: 140, h: 74, title: 'ResultReady', sub: 'Результат и график' },
                      { id: 'st-error', x: 760, y: 356, w: 175, h: 76, title: 'ValidationError', sub: 'Диагностика ошибки' },
                    ].map((st) => (
                      <g key={st.id} className="cursor-pointer" onClick={() => setSelectedElementId(st.id)}>
                        <rect
                          x={st.x}
                          y={st.y}
                          width={st.w}
                          height={st.h}
                          rx="12"
                          fill={nodeFill(st.id, st.id === 'st-error' ? '#FEF2F2' : '#FFFFFF')}
                          stroke={nodeStroke(st.id, st.id === 'st-error' ? '#DC2626' : '#1E293B')}
                          strokeWidth={nodeStrokeWidth(st.id)}
                        />
                        <line x1={st.x} y1={st.y + 32} x2={st.x + st.w} y2={st.y + 32} stroke="#CBD5E1" strokeWidth="1" />
                        <text x={st.x + st.w / 2} y={st.y + 21} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A" fontFamily="JetBrains Mono, monospace">
                          {st.title}
                        </text>
                        <text x={st.x + st.w / 2} y={st.y + 55} textAnchor="middle" fontSize="11.5" fill="#475569">
                          {st.sub}
                        </text>
                      </g>
                    ))}
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Right Element Inspector Panel */}
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#232B3B] bg-[#12161F] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                <Info className="w-3.5 h-3.5 text-[#FF6B2C]" />
                <span>Инспектор элемента UML</span>
              </div>

              {activeElement && (
                <div>
                  <p className="text-xs font-mono text-[#38BDF8] mb-1">
                    {activeElement.stereotype}
                  </p>
                  <h3 className="font-display text-xl font-bold text-white mb-3">
                    {activeElement.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed mb-5">
                    {activeElement.summary}
                  </p>

                  <div className="border-t border-[#232B3B] pt-4 mb-5">
                    <h4 className="text-xs font-semibold text-slate-200 mb-2.5">
                      Спецификация и обязанности
                    </h4>
                    <ul className="space-y-2">
                      {activeElement.details.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-slate-300 leading-relaxed flex items-start gap-2"
                        >
                          <span className="text-[#FF6B2C] font-mono mt-0.5">—</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeElement.codeMapping && (
                    <div className="border-t border-[#232B3B] pt-4">
                      <h4 className="text-xs font-semibold text-slate-200 mb-1.5">
                        Реализация в прототипе
                      </h4>
                      <code className="block text-xs font-mono bg-[#0B0E14] border border-[#232B3B] rounded-md px-3 py-2 text-slate-200 break-words">
                        {activeElement.codeMapping}
                      </code>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#232B3B] text-xs text-slate-400 leading-relaxed">
              Назначение диаграммы: {spec.purpose}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
