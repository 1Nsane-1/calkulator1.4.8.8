import React, { useMemo } from 'react';
import { ASTNode, EvaluationTraceStep, Token, formatNumericResult } from '../engine/formulaEngine';

interface AstVisualizerProps {
  tokens: Token[];
  ast: ASTNode | null;
  trace: EvaluationTraceStep[];
}

interface PositionedNode {
  id: string;
  label: string;
  sublabel: string;
  kind: ASTNode['kind'];
  isCustomFormula?: boolean;
  evaluatedVal?: string;
  x: number;
  y: number;
  children: PositionedNode[];
}

function getChildren(node: ASTNode): ASTNode[] {
  switch (node.kind) {
    case 'Number':
    case 'Variable':
      return [];
    case 'UnaryOp':
      return [node.operand];
    case 'BinaryOp':
      return [node.left, node.right];
    case 'FunctionCall':
      return node.args;
  }
}

function getNodeLabels(node: ASTNode): { label: string; sublabel: string } {
  switch (node.kind) {
    case 'Number':
      return { label: String(node.value), sublabel: 'Number' };
    case 'Variable':
      return { label: node.name, sublabel: 'Variable' };
    case 'UnaryOp':
      return { label: `${node.operator}(·)`, sublabel: 'UnaryOp' };
    case 'BinaryOp':
      return { label: node.operator, sublabel: 'BinaryOp' };
    case 'FunctionCall':
      return {
        label: `${node.name}()`,
        sublabel: node.isCustomFormula ? 'FormulaRef' : 'Function',
      };
  }
}

export const AstVisualizer: React.FC<AstVisualizerProps> = ({ tokens, ast, trace }) => {
  const traceMap = useMemo(() => {
    const m = new Map<string, number>();
    trace.forEach((t) => m.set(t.nodeId, t.value));
    return m;
  }, [trace]);

  const layout = useMemo(() => {
    if (!ast) return null;

    const LEVEL_H = 88;
    const LEAF_W = 108;

    const measureLeaves = (node: ASTNode): number => {
      const ch = getChildren(node);
      if (ch.length === 0) return 1;
      return ch.reduce((acc, c) => acc + measureLeaves(c), 0);
    };

    let maxDepth = 0;

    const place = (node: ASTNode, depth: number, leftX: number): PositionedNode => {
      if (depth > maxDepth) maxDepth = depth;
      const children = getChildren(node);
      const totalLeaves = measureLeaves(node);
      const { label, sublabel } = getNodeLabels(node);
      const val = traceMap.get(node.id);

      let placedChildren: PositionedNode[] = [];
      let x = leftX + (totalLeaves * LEAF_W) / 2;

      if (children.length > 0) {
        let cursorX = leftX;
        placedChildren = children.map((child) => {
          const childLeaves = measureLeaves(child);
          const placed = place(child, depth + 1, cursorX);
          cursorX += childLeaves * LEAF_W;
          return placed;
        });
        const firstX = placedChildren[0].x;
        const lastX = placedChildren[placedChildren.length - 1].x;
        x = (firstX + lastX) / 2;
      }

      return {
        id: node.id,
        label,
        sublabel,
        kind: node.kind,
        isCustomFormula: node.kind === 'FunctionCall' ? node.isCustomFormula : false,
        evaluatedVal: val !== undefined ? formatNumericResult(val) : undefined,
        x,
        y: 44 + depth * LEVEL_H,
        children: placedChildren,
      };
    };

    const totalLeaves = measureLeaves(ast);
    const width = Math.max(520, totalLeaves * LEAF_W + 40);
    const root = place(ast, 0, 20);
    const height = Math.max(230, (maxDepth + 1) * LEVEL_H + 36);

    const nodes: PositionedNode[] = [];
    const edges: { from: PositionedNode; to: PositionedNode }[] = [];

    const collect = (n: PositionedNode) => {
      nodes.push(n);
      n.children.forEach((c) => {
        edges.push({ from: n, to: c });
        collect(c);
      });
    };
    collect(root);

    return { width, height, nodes, edges };
  }, [ast, traceMap]);

  if (!ast || !layout) {
    return (
      <div className="p-8 text-center border border-dashed border-[#2A3346] rounded-xl bg-[#0B0E14] text-sm text-slate-400">
        Введите корректное выражение в калькулятор, чтобы увидеть поток токенов и дерево AST.
      </div>
    );
  }

  const visibleTokens = tokens.filter((t) => t.type !== 'EOF');

  return (
    <div className="space-y-5">
      {/* Lexer Token Stream */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold text-slate-200">
            1. Поток токенов (Lexer.tokenize)
          </h4>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {visibleTokens.length} шт.
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 p-3 bg-[#090C11] border border-[#222938] rounded-lg">
          {visibleTokens.map((tok, i) => (
            <div
              key={`${tok.position}-${i}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#151A25] border border-[#262F42] rounded text-xs font-mono"
            >
              <span className="text-[10px] text-slate-400">{tok.type}</span>
              <span className="font-semibold text-slate-100">{tok.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AST Tree SVG */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold text-slate-200">
            2. Синтаксическое дерево (ExpressionParser.parse)
          </h4>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            Узлов: {layout.nodes.length}
          </span>
        </div>
        <div className="bg-[#090C11] border border-[#222938] rounded-lg overflow-auto max-h-[320px]">
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            className="w-full min-w-[480px] h-auto"
          >
            {layout.edges.map((edge, idx) => (
              <line
                key={idx}
                x1={edge.from.x}
                y1={edge.from.y + 22}
                x2={edge.to.x}
                y2={edge.to.y - 22}
                stroke="#334155"
                strokeWidth="1.5"
              />
            ))}

            {layout.nodes.map((node) => {
              const accentBorder = node.isCustomFormula
                ? '#FF5500'
                : node.kind === 'BinaryOp' || node.kind === 'UnaryOp'
                ? '#38BDF8'
                : node.kind === 'FunctionCall'
                ? '#10B981'
                : '#475569';

              return (
                <g key={node.id}>
                  <rect
                    x={node.x - 44}
                    y={node.y - 22}
                    width="88"
                    height="44"
                    rx="6"
                    fill="#141923"
                    stroke={accentBorder}
                    strokeWidth="1.5"
                  />
                  <text
                    x={node.x}
                    y={node.y - 4}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="#F8FAFC"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 12}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#94A3B8"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    {node.evaluatedVal !== undefined ? `= ${node.evaluatedVal}` : node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Post-order Evaluation Trace */}
      {trace.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-slate-200 mb-2">
            3. Пошаговая трассировка вычисления (снизу вверх)
          </h4>
          <div className="border border-[#222938] rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#090C11] border-b border-[#222938] text-slate-400">
                <tr>
                  <th className="py-2 px-3 font-medium w-14">Шаг</th>
                  <th className="py-2 px-3 font-medium">Подвыражение узла</th>
                  <th className="py-2 px-3 font-medium text-right">Значение</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D2330] bg-[#12161F]">
                {trace.slice(0, 12).map((step, idx) => (
                  <tr key={step.nodeId} className="hover:bg-[#171D29]">
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-200">{step.expression}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right font-semibold text-[#FF7A33]">
                      {formatNumericResult(step.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
