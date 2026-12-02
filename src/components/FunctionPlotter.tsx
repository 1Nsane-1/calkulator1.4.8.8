import React, { useMemo, useState } from 'react';
import {
  AngleUnit,
  FormulaDefinition,
  calculatorFacade,
  formatNumericResult,
} from '../engine/formulaEngine';

interface FunctionPlotterProps {
  expression: string;
  variables: Record<string, number>;
  detectedVariables: string[];
  angleUnit: AngleUnit;
  registry: FormulaDefinition[];
}

export const FunctionPlotter: React.FC<FunctionPlotterProps> = ({
  expression,
  variables,
  detectedVariables,
  angleUnit,
  registry,
}) => {
  const defaultIndep = detectedVariables.includes('x')
    ? 'x'
    : detectedVariables[0] ?? 'x';

  const [independentVar, setIndependentVar] = useState<string>(defaultIndep);
  const [xRange, setXRange] = useState<[number, number]>([-10, 10]);
  const [hoverPoint, setHoverPoint] = useState<{ x: number; y: number } | null>(null);

  const activeAxisVar = detectedVariables.includes(independentVar)
    ? independentVar
    : defaultIndep;

  const plotData = useMemo(() => {
    const [xMin, xMax] = xRange;
    const samples = 240;
    const points: ({ x: number; y: number } | null)[] = [];
    let yMin = Infinity;
    let yMax = -Infinity;

    for (let i = 0; i <= samples; i++) {
      const xVal = xMin + ((xMax - xMin) * i) / samples;
      const evalVars = { ...variables, [activeAxisVar]: xVal };
      const res = calculatorFacade.evaluate(expression, evalVars, {
        angleUnit,
        registry,
      });

      if (res.ok && res.value !== null && Number.isFinite(res.value) && Math.abs(res.value) < 1e5) {
        points.push({ x: xVal, y: res.value });
        if (res.value < yMin) yMin = res.value;
        if (res.value > yMax) yMax = res.value;
      } else {
        points.push(null);
      }
    }

    if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
      yMin = -10;
      yMax = 10;
    } else if (Math.abs(yMax - yMin) < 1e-6) {
      yMin -= 5;
      yMax += 5;
    } else {
      const pad = (yMax - yMin) * 0.14;
      yMin -= pad;
      yMax += pad;
    }

    return { points, xMin, xMax, yMin, yMax };
  }, [expression, variables, activeAxisVar, xRange, angleUnit, registry]);

  const W = 720;
  const H = 340;
  const PAD_L = 58;
  const PAD_R = 24;
  const PAD_T = 22;
  const PAD_B = 38;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;

  const toSvgX = (x: number) =>
    PAD_L + ((x - plotData.xMin) / (plotData.xMax - plotData.xMin)) * innerW;
  const toSvgY = (y: number) =>
    PAD_T + ((plotData.yMax - y) / (plotData.yMax - plotData.yMin)) * innerH;

  const paths = useMemo(() => {
    const segments: string[] = [];
    let current = '';
    let prevY: number | null = null;

    plotData.points.forEach((pt) => {
      if (!pt) {
        if (current) {
          segments.push(current);
          current = '';
        }
        prevY = null;
        return;
      }
      const sx = toSvgX(pt.x);
      const sy = toSvgY(pt.y);
      if (prevY !== null && Math.abs(sy - prevY) > innerH * 0.75) {
        if (current) segments.push(current);
        current = `M ${sx.toFixed(2)} ${sy.toFixed(2)}`;
      } else {
        current += current
          ? ` L ${sx.toFixed(2)} ${sy.toFixed(2)}`
          : `M ${sx.toFixed(2)} ${sy.toFixed(2)}`;
      }
      prevY = sy;
    });
    if (current) segments.push(current);
    return segments;
  }, [plotData, innerH]);

  const zeroX =
    plotData.xMin <= 0 && plotData.xMax >= 0 ? toSvgX(0) : null;
  const zeroY =
    plotData.yMin <= 0 && plotData.yMax >= 0 ? toSvgY(0) : null;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = W / rect.width;
    const mx = (e.clientX - rect.left) * scaleX;
    if (mx < PAD_L || mx > W - PAD_R) {
      setHoverPoint(null);
      return;
    }
    const xVal =
      plotData.xMin + ((mx - PAD_L) / innerW) * (plotData.xMax - plotData.xMin);
    const res = calculatorFacade.evaluate(
      expression,
      { ...variables, [activeAxisVar]: xVal },
      { angleUnit, registry }
    );
    if (res.ok && res.value !== null && Number.isFinite(res.value)) {
      setHoverPoint({ x: xVal, y: res.value });
    } else {
      setHoverPoint(null);
    }
  };

  const xTicks = [0, 0.25, 0.5, 0.75, 1].map(
    (t) => plotData.xMin + t * (plotData.xMax - plotData.xMin)
  );
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(
    (t) => plotData.yMin + t * (plotData.yMax - plotData.yMin)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Независимая ось:</span>
          {detectedVariables.length > 0 ? (
            <div className="inline-flex items-center gap-1 p-1 bg-[#090C11] rounded-md border border-[#222938]">
              {detectedVariables.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setIndependentVar(v)}
                  className={`px-2.5 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                    activeAxisVar === v
                      ? 'bg-[#1D2433] text-[#FF7A33] font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          ) : (
            <span className="font-mono text-slate-500">константа (нет переменных)</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { label: '[-10; 10]', range: [-10, 10] as [number, number] },
            { label: '[0; 10]', range: [0, 10] as [number, number] },
            { label: '[-6.28; 6.28]', range: [-6.28, 6.28] as [number, number] },
            { label: '[0; 50]', range: [0, 50] as [number, number] },
          ].map((preset) => {
            const active =
              xRange[0] === preset.range[0] && xRange[1] === preset.range[1];
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setXRange(preset.range)}
                className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FF5500] text-white border-[#FF5500]'
                    : 'bg-[#090C11] text-slate-400 border-[#222938] hover:text-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative border border-[#222938] rounded-lg bg-[#090C11] overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto cursor-crosshair select-none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverPoint(null)}
        >
          {xTicks.map((xt, idx) => (
            <g key={`xt-${idx}`}>
              <line
                x1={toSvgX(xt)}
                y1={PAD_T}
                x2={toSvgX(xt)}
                y2={H - PAD_B}
                stroke="#181F2C"
                strokeWidth="1"
              />
              <text
                x={toSvgX(xt)}
                y={H - 14}
                textAnchor="middle"
                fontSize="10.5"
                fill="#64748B"
                fontFamily="JetBrains Mono, monospace"
              >
                {Number(xt.toFixed(2))}
              </text>
            </g>
          ))}

          {yTicks.map((yt, idx) => (
            <g key={`yt-${idx}`}>
              <line
                x1={PAD_L}
                y1={toSvgY(yt)}
                x2={W - PAD_R}
                y2={toSvgY(yt)}
                stroke="#181F2C"
                strokeWidth="1"
              />
              <text
                x={PAD_L - 8}
                y={toSvgY(yt) + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fill="#64748B"
                fontFamily="JetBrains Mono, monospace"
              >
                {formatNumericResult(Number(yt.toPrecision(3)))}
              </text>
            </g>
          ))}

          {zeroX !== null && (
            <line
              x1={zeroX}
              y1={PAD_T}
              x2={zeroX}
              y2={H - PAD_B}
              stroke="#334155"
              strokeWidth="1.2"
            />
          )}
          {zeroY !== null && (
            <line
              x1={PAD_L}
              y1={zeroY}
              x2={W - PAD_R}
              y2={zeroY}
              stroke="#334155"
              strokeWidth="1.2"
            />
          )}

          <rect
            x={PAD_L}
            y={PAD_T}
            width={innerW}
            height={innerH}
            fill="none"
            stroke="#242C3D"
            strokeWidth="1"
          />

          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#FF5500"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}

          {hoverPoint &&
            hoverPoint.y >= plotData.yMin &&
            hoverPoint.y <= plotData.yMax && (
              <g>
                <line
                  x1={toSvgX(hoverPoint.x)}
                  y1={PAD_T}
                  x2={toSvgX(hoverPoint.x)}
                  y2={H - PAD_B}
                  stroke="#475569"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <circle
                  cx={toSvgX(hoverPoint.x)}
                  cy={toSvgY(hoverPoint.y)}
                  r="4.5"
                  fill="#FF5500"
                  stroke="#090C11"
                  strokeWidth="2"
                />
              </g>
            )}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0E121A] border-t border-[#222938] text-xs font-mono tabular-nums text-slate-400">
          <span className="truncate">
            f({activeAxisVar}) = {expression}
          </span>
          <span className="text-slate-200">
            {hoverPoint
              ? `${activeAxisVar} = ${hoverPoint.x.toFixed(3)} · f = ${formatNumericResult(hoverPoint.y)}`
              : 'Наведите курсор на график'}
          </span>
        </div>
      </div>
    </div>
  );
};
