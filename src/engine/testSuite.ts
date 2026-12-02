import { calculatorFacade } from './formulaEngine';
import { PRESET_FORMULAS } from './presets';

export interface UnitTestCase {
  id: string;
  name: string;
  category: 'Лексер и парсер' | 'Приоритет операций' | 'Функции и переменные' | 'Интеграция формул' | 'Обработка ошибок';
  expression: string;
  variables?: Record<string, number>;
  expectedValue?: number;
  expectedErrorCode?: string;
  tolerance?: number;
}

export interface UnitTestResult extends UnitTestCase {
  passed: boolean;
  actualFormatted: string;
  actualErrorCode?: string;
  durationMs: number;
}

export const MODULE_TEST_CASES: UnitTestCase[] = [
  {
    id: 'T-01',
    name: 'Приоритет умножения и сложения',
    category: 'Приоритет операций',
    expression: '2 + 3 * 4^2 - 10 / 2',
    expectedValue: 45,
  },
  {
    id: 'T-02',
    name: 'Правоассоциативность степени (^)',
    category: 'Приоритет операций',
    expression: '2 ^ 3 ^ 2',
    expectedValue: 512,
  },
  {
    id: 'T-03',
    name: 'Унарный минус и вложенные скобки',
    category: 'Лексер и парсер',
    expression: '-(3 + 2) * (-4 + 1)',
    expectedValue: 15,
  },
  {
    id: 'T-04',
    name: 'Неявное умножение коэффициента на переменную',
    category: 'Лексер и парсер',
    expression: '3x + 2(x + 1)',
    variables: { x: 4 },
    expectedValue: 22,
  },
  {
    id: 'T-05',
    name: 'Тригонометрия и математические константы',
    category: 'Функции и переменные',
    expression: 'sin(pi / 2) + cos(0) + ln(e^2)',
    expectedValue: 4,
    tolerance: 1e-9,
  },
  {
    id: 'T-06',
    name: 'Интеграция библиотечной формулы kinetic(m, v)',
    category: 'Интеграция формул',
    expression: 'kinetic(10, 4) + 20',
    expectedValue: 100,
  },
  {
    id: 'T-07',
    name: 'Композиция двух формул (ohm_power + compound)',
    category: 'Интеграция формул',
    expression: 'ohm_power(10, 2) + round(compound(100, 0.1, 1, 2))',
    expectedValue: 171,
  },
  {
    id: 'T-08',
    name: 'Перехват деления на ноль (DomainError)',
    category: 'Обработка ошибок',
    expression: '100 / (5 - 5)',
    expectedErrorCode: 'DOMAIN_ERROR',
  },
  {
    id: 'T-09',
    name: 'Обнаружение несбалансированной скобки (SyntaxError)',
    category: 'Обработка ошибок',
    expression: 'sqrt((9 + 16)',
    expectedErrorCode: 'SYNTAX_ERROR',
  },
  {
    id: 'T-10',
    name: 'Ошибка области определения ln(-5)',
    category: 'Обработка ошибок',
    expression: 'ln(-5) + 1',
    expectedErrorCode: 'DOMAIN_ERROR',
  },
];

export function runModuleVerificationSuite(): UnitTestResult[] {
  return MODULE_TEST_CASES.map((tc) => {
    const res = calculatorFacade.evaluate(tc.expression, tc.variables ?? {}, {
      registry: PRESET_FORMULAS,
    });

    let passed = false;
    if (tc.expectedErrorCode) {
      passed = !res.ok && res.error?.code === tc.expectedErrorCode;
    } else if (tc.expectedValue !== undefined && res.ok && res.value !== null) {
      const tol = tc.tolerance ?? 1e-9;
      passed = Math.abs(res.value - tc.expectedValue) <= tol;
    }

    return {
      ...tc,
      passed,
      actualFormatted: res.ok ? res.formatted : res.error?.message ?? 'Ошибка',
      actualErrorCode: res.error?.code,
      durationMs: res.durationMs,
    };
  });
}
