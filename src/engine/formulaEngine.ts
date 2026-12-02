export type TokenType =
  | 'NUMBER'
  | 'IDENT'
  | 'OPERATOR'
  | 'LPAREN'
  | 'RPAREN'
  | 'COMMA'
  | 'EOF';

export interface Token {
  type: TokenType;
  value: string;
  position: number;
}

export type ASTNode =
  | { id: string; kind: 'Number'; value: number }
  | { id: string; kind: 'Variable'; name: string }
  | { id: string; kind: 'UnaryOp'; operator: '+' | '-'; operand: ASTNode }
  | {
      id: string;
      kind: 'BinaryOp';
      operator: '+' | '-' | '*' | '/' | '^' | '%';
      left: ASTNode;
      right: ASTNode;
    }
  | { id: string; kind: 'FunctionCall'; name: string; args: ASTNode[]; isCustomFormula?: boolean };

export interface FormulaVariableMeta {
  name: string;
  label: string;
  defaultValue: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export interface FormulaDefinition {
  id: string;
  code: string;
  name: string;
  category: 'Физика' | 'Математика' | 'Финансы' | 'Инженерия' | 'Пользовательские';
  expression: string;
  resultSymbol: string;
  resultUnit: string;
  description: string;
  variables: FormulaVariableMeta[];
  isCustom?: boolean;
}

export interface FormulaEngineError {
  code: 'LEXICAL_ERROR' | 'SYNTAX_ERROR' | 'DOMAIN_ERROR' | 'REFERENCE_ERROR' | 'CYCLE_ERROR';
  message: string;
  position?: number;
}

export interface EvaluationTraceStep {
  nodeId: string;
  expression: string;
  value: number;
}

export interface AnalysisResult {
  valid: boolean;
  tokens: Token[];
  ast: ASTNode | null;
  variables: string[];
  error: FormulaEngineError | null;
}

export interface EvaluationResult {
  ok: boolean;
  value: number | null;
  formatted: string;
  tokens: Token[];
  ast: ASTNode | null;
  trace: EvaluationTraceStep[];
  variablesUsed: string[];
  error: FormulaEngineError | null;
  durationMs: number;
}

export type AngleUnit = 'rad' | 'deg';

export const BUILTIN_CONSTANTS: Record<string, { value: number; description: string }> = {
  pi: { value: Math.PI, description: 'Число Пи (3.14159265...)' },
  e: { value: Math.E, description: 'Число Эйлера (2.71828182...)' },
  phi: { value: (1 + Math.sqrt(5)) / 2, description: 'Золотое сечение (1.61803398...)' },
  tau: { value: Math.PI * 2, description: 'Тау = 2π (6.28318530...)' },
};

interface BuiltinFunctionSpec {
  minArgs: number;
  maxArgs: number;
  signature: string;
  description: string;
  fn: (args: number[], angleUnit: AngleUnit) => number;
}

const toRad = (val: number, unit: AngleUnit) => (unit === 'deg' ? (val * Math.PI) / 180 : val);
const fromRad = (val: number, unit: AngleUnit) => (unit === 'deg' ? (val * 180) / Math.PI : val);

export const BUILTIN_FUNCTIONS: Record<string, BuiltinFunctionSpec> = {
  sin: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'sin(x)',
    description: 'Синус угла',
    fn: ([x], u) => Math.sin(toRad(x, u)),
  },
  cos: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'cos(x)',
    description: 'Косинус угла',
    fn: ([x], u) => Math.cos(toRad(x, u)),
  },
  tan: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'tan(x)',
    description: 'Тангенс угла',
    fn: ([x], u) => {
      const rad = toRad(x, u);
      const c = Math.cos(rad);
      if (Math.abs(c) < 1e-12) {
        throw createEngineError('DOMAIN_ERROR', 'Тангенс не определён при cos(x) = 0');
      }
      return Math.tan(rad);
    },
  },
  asin: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'asin(x)',
    description: 'Арксинус, x ∈ [-1, 1]',
    fn: ([x], u) => {
      if (x < -1 || x > 1) {
        throw createEngineError('DOMAIN_ERROR', 'Аргумент asin(x) должен лежать в [-1, 1]');
      }
      return fromRad(Math.asin(x), u);
    },
  },
  acos: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'acos(x)',
    description: 'Арккосинус, x ∈ [-1, 1]',
    fn: ([x], u) => {
      if (x < -1 || x > 1) {
        throw createEngineError('DOMAIN_ERROR', 'Аргумент acos(x) должен лежать в [-1, 1]');
      }
      return fromRad(Math.acos(x), u);
    },
  },
  atan: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'atan(x)',
    description: 'Арктангенс',
    fn: ([x], u) => fromRad(Math.atan(x), u),
  },
  sqrt: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'sqrt(x)',
    description: 'Квадратный корень, x ≥ 0',
    fn: ([x]) => {
      if (x < 0) {
        throw createEngineError('DOMAIN_ERROR', 'Извлечение квадратного корня из отрицательного числа');
      }
      return Math.sqrt(x);
    },
  },
  cbrt: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'cbrt(x)',
    description: 'Кубический корень',
    fn: ([x]) => Math.cbrt(x),
  },
  abs: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'abs(x)',
    description: 'Модуль числа',
    fn: ([x]) => Math.abs(x),
  },
  ln: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'ln(x)',
    description: 'Натуральный логарифм, x > 0',
    fn: ([x]) => {
      if (x <= 0) {
        throw createEngineError('DOMAIN_ERROR', 'Логарифм ln(x) определён только для x > 0');
      }
      return Math.log(x);
    },
  },
  log10: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'log10(x)',
    description: 'Десятичный логарифм, x > 0',
    fn: ([x]) => {
      if (x <= 0) {
        throw createEngineError('DOMAIN_ERROR', 'Логарифм log10(x) определён только для x > 0');
      }
      return Math.log10(x);
    },
  },
  log2: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'log2(x)',
    description: 'Двоичный логарифм, x > 0',
    fn: ([x]) => {
      if (x <= 0) {
        throw createEngineError('DOMAIN_ERROR', 'Логарифм log2(x) определён только для x > 0');
      }
      return Math.log2(x);
    },
  },
  exp: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'exp(x)',
    description: 'Экспонента e^x',
    fn: ([x]) => Math.exp(x),
  },
  pow: {
    minArgs: 2,
    maxArgs: 2,
    signature: 'pow(a, b)',
    description: 'Возведение a в степень b',
    fn: ([a, b]) => {
      const res = Math.pow(a, b);
      if (!Number.isFinite(res)) {
        throw createEngineError('DOMAIN_ERROR', 'Недопустимая операция возведения в степень');
      }
      return res;
    },
  },
  min: {
    minArgs: 2,
    maxArgs: 16,
    signature: 'min(a, b, ...)',
    description: 'Минимум из аргументов',
    fn: (args) => Math.min(...args),
  },
  max: {
    minArgs: 2,
    maxArgs: 16,
    signature: 'max(a, b, ...)',
    description: 'Максимум из аргументов',
    fn: (args) => Math.max(...args),
  },
  round: {
    minArgs: 1,
    maxArgs: 2,
    signature: 'round(x, [n])',
    description: 'Округление до n знаков',
    fn: ([x, n = 0]) => {
      const factor = Math.pow(10, Math.round(n));
      return Math.round(x * factor) / factor;
    },
  },
  floor: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'floor(x)',
    description: 'Округление вниз',
    fn: ([x]) => Math.floor(x),
  },
  ceil: {
    minArgs: 1,
    maxArgs: 1,
    signature: 'ceil(x)',
    description: 'Округление вверх',
    fn: ([x]) => Math.ceil(x),
  },
};

function createEngineError(
  code: FormulaEngineError['code'],
  message: string,
  position?: number
): FormulaEngineError & Error {
  const err = new Error(message) as FormulaEngineError & Error;
  err.code = code;
  err.position = position;
  return err;
}

function isEngineError(err: unknown): err is FormulaEngineError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    'message' in err
  );
}

/**
 * Класс Lexer — лексический анализатор математических выражений.
 * Соответствует классу Lexer на UML-диаграмме классов.
 */
export class Lexer {
  tokenize(rawInput: string): Token[] {
    // Поддержка вида "P = (U^2) / R": берём правую часть после "=" если есть одно присваивание
    let input = rawInput.trim();
    const eqIndex = input.indexOf('=');
    let offset = 0;
    if (eqIndex !== -1) {
      const afterEq = input.slice(eqIndex + 1);
      if (afterEq.includes('=')) {
        throw createEngineError('SYNTAX_ERROR', 'Допустим только один знак равенства "="', eqIndex);
      }
      offset = eqIndex + 1;
      input = afterEq;
    }

    const rawTokens: Token[] = [];
    let i = 0;

    while (i < input.length) {
      const ch = input[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < input.length && /[0-9]/.test(input[i + 1]))) {
        const start = i;
        let hasDot = ch === '.';
        i++;
        while (i < input.length) {
          const c = input[i];
          if (/[0-9]/.test(c)) {
            i++;
          } else if (c === '.' && !hasDot) {
            hasDot = true;
            i++;
          } else if ((c === 'e' || c === 'E') && i + 1 < input.length) {
            const next = input[i + 1];
            if (/[0-9]/.test(next) || ((next === '+' || next === '-') && i + 2 < input.length && /[0-9]/.test(input[i + 2]))) {
              i += next === '+' || next === '-' ? 2 : 1;
              while (i < input.length && /[0-9]/.test(input[i])) {
                i++;
              }
            } else {
              break;
            }
          } else {
            break;
          }
        }
        rawTokens.push({
          type: 'NUMBER',
          value: input.slice(start, i),
          position: offset + start,
        });
        continue;
      }

      if (/[a-zA-Z_]/.test(ch)) {
        const start = i;
        i++;
        while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
          i++;
        }
        rawTokens.push({
          type: 'IDENT',
          value: input.slice(start, i),
          position: offset + start,
        });
        continue;
      }

      if ('+-*/^%'.includes(ch)) {
        rawTokens.push({
          type: 'OPERATOR',
          value: ch,
          position: offset + i,
        });
        i++;
        continue;
      }

      if (ch === '(') {
        rawTokens.push({ type: 'LPAREN', value: '(', position: offset + i });
        i++;
        continue;
      }

      if (ch === ')') {
        rawTokens.push({ type: 'RPAREN', value: ')', position: offset + i });
        i++;
        continue;
      }

      if (ch === ',' || ch === ';') {
        rawTokens.push({ type: 'COMMA', value: ',', position: offset + i });
        i++;
        continue;
      }

      throw createEngineError(
        'LEXICAL_ERROR',
        `Недопустимый символ "${ch}" на позиции ${offset + i + 1}`,
        offset + i
      );
    }

    // Вставка неявного умножения: 2x -> 2*x, 2(x+1) -> 2*(x+1), (a)(b) -> (a)*(b), x(y) если x не функция
    const tokens: Token[] = [];
    for (let idx = 0; idx < rawTokens.length; idx++) {
      const curr = rawTokens[idx];
      const prev = tokens[tokens.length - 1];
      if (prev) {
        const prevEndsValue = prev.type === 'NUMBER' || prev.type === 'RPAREN' || prev.type === 'IDENT';
        const currStartsValue = curr.type === 'NUMBER' || curr.type === 'LPAREN' || curr.type === 'IDENT';

        const isFunctionCallParen = prev.type === 'IDENT' && curr.type === 'LPAREN';
        if (prevEndsValue && currStartsValue && !isFunctionCallParen) {
          tokens.push({ type: 'OPERATOR', value: '*', position: curr.position });
        }
      }
      tokens.push(curr);
    }

    tokens.push({ type: 'EOF', value: '', position: offset + input.length });
    return tokens;
  }
}

/**
 * Класс ExpressionParser — синтаксический анализатор (Recursive Descent),
 * строящий абстрактное синтаксическое дерево (AST).
 */
export class ExpressionParser {
  private tokens: Token[] = [];
  private cursor = 0;
  private nodeSeq = 0;
  private customFormulaCodes: Set<string> = new Set();

  parse(tokens: Token[], customFormulaCodes: string[] = []): ASTNode {
    this.tokens = tokens;
    this.cursor = 0;
    this.nodeSeq = 0;
    this.customFormulaCodes = new Set(customFormulaCodes);

    if (this.peek().type === 'EOF') {
      throw createEngineError('SYNTAX_ERROR', 'Введите математическое выражение', 0);
    }

    const root = this.parseExpression();
    if (this.peek().type !== 'EOF') {
      const unexpected = this.peek();
      throw createEngineError(
        'SYNTAX_ERROR',
        `Неожиданный токен "${unexpected.value}" на позиции ${unexpected.position + 1}`,
        unexpected.position
      );
    }
    return root;
  }

  private nextId(): string {
    this.nodeSeq += 1;
    return `n_${this.nodeSeq}`;
  }

  private peek(): Token {
    return this.tokens[this.cursor] ?? { type: 'EOF', value: '', position: 0 };
  }

  private consume(): Token {
    const tok = this.peek();
    this.cursor += 1;
    return tok;
  }

  private parseExpression(): ASTNode {
    let left = this.parseTerm();
    while (this.peek().type === 'OPERATOR' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value as '+' | '-';
      const right = this.parseTerm();
      left = { id: this.nextId(), kind: 'BinaryOp', operator: op, left, right };
    }
    return left;
  }

  private parseTerm(): ASTNode {
    let left = this.parsePower();
    while (
      this.peek().type === 'OPERATOR' &&
      (this.peek().value === '*' || this.peek().value === '/' || this.peek().value === '%')
    ) {
      const op = this.consume().value as '*' | '/' | '%';
      const right = this.parsePower();
      left = { id: this.nextId(), kind: 'BinaryOp', operator: op, left, right };
    }
    return left;
  }

  // Правоассоциативное возведение в степень (2^3^2 = 512)
  private parsePower(): ASTNode {
    const base = this.parseUnary();
    if (this.peek().type === 'OPERATOR' && this.peek().value === '^') {
      this.consume();
      const exponent = this.parsePower();
      return { id: this.nextId(), kind: 'BinaryOp', operator: '^', left: base, right: exponent };
    }
    return base;
  }

  private parseUnary(): ASTNode {
    if (this.peek().type === 'OPERATOR' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value as '+' | '-';
      const operand = this.parseUnary();
      return { id: this.nextId(), kind: 'UnaryOp', operator: op, operand };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): ASTNode {
    const tok = this.peek();

    if (tok.type === 'NUMBER') {
      this.consume();
      const num = Number(tok.value);
      if (Number.isNaN(num)) {
        throw createEngineError('SYNTAX_ERROR', `Некорректное число "${tok.value}"`, tok.position);
      }
      return { id: this.nextId(), kind: 'Number', value: num };
    }

    if (tok.type === 'IDENT') {
      this.consume();
      if (this.peek().type === 'LPAREN') {
        this.consume(); // '('
        const args: ASTNode[] = [];
        if (this.peek().type !== 'RPAREN') {
          args.push(this.parseExpression());
          while (this.peek().type === 'COMMA') {
            this.consume();
            args.push(this.parseExpression());
          }
        }
        if (this.peek().type !== 'RPAREN') {
          throw createEngineError(
            'SYNTAX_ERROR',
            `Ожидалась закрывающая скобка ")" для функции ${tok.value}`,
            this.peek().position
          );
        }
        this.consume(); // ')'
        const isCustomFormula = this.customFormulaCodes.has(tok.value);
        return {
          id: this.nextId(),
          kind: 'FunctionCall',
          name: tok.value,
          args,
          isCustomFormula,
        };
      }
      return { id: this.nextId(), kind: 'Variable', name: tok.value };
    }

    if (tok.type === 'LPAREN') {
      const openPos = tok.position;
      this.consume();
      if (this.peek().type === 'RPAREN') {
        throw createEngineError('SYNTAX_ERROR', 'Пустые скобки "()" недопустимы', openPos);
      }
      const expr = this.parseExpression();
      if (this.peek().type !== 'RPAREN') {
        throw createEngineError(
          'SYNTAX_ERROR',
          `Несбалансированная открывающая скобка "(" на позиции ${openPos + 1}`,
          openPos
        );
      }
      this.consume();
      return expr;
    }

    throw createEngineError(
      'SYNTAX_ERROR',
      tok.type === 'EOF'
        ? 'Неожиданный конец выражения: ожидался операнд'
        : `Ожидалось число, переменная или "(", получено "${tok.value}"`,
      tok.position
    );
  }
}

export function extractVariablesFromAst(node: ASTNode | null): string[] {
  if (!node) return [];
  const found = new Set<string>();

  const walk = (n: ASTNode) => {
    switch (n.kind) {
      case 'Number':
        return;
      case 'Variable':
        if (!(n.name in BUILTIN_CONSTANTS)) {
          found.add(n.name);
        }
        return;
      case 'UnaryOp':
        walk(n.operand);
        return;
      case 'BinaryOp':
        walk(n.left);
        walk(n.right);
        return;
      case 'FunctionCall':
        n.args.forEach(walk);
        return;
    }
  };

  walk(node);
  return Array.from(found);
}

export function formatAstNodeLabel(node: ASTNode): string {
  switch (node.kind) {
    case 'Number':
      return String(node.value);
    case 'Variable':
      return node.name;
    case 'UnaryOp':
      return `${node.operator}${formatAstNodeLabel(node.operand)}`;
    case 'BinaryOp':
      return `${formatAstNodeLabel(node.left)} ${node.operator} ${formatAstNodeLabel(node.right)}`;
    case 'FunctionCall':
      return `${node.name}(${node.args.map(formatAstNodeLabel).join(', ')})`;
  }
}

/**
 * Класс EvaluationContext — контекст вычисления, управляющий переменными,
 * константами, встроенными функциями и интеграцией пользовательских формул.
 */
export class EvaluationContext {
  constructor(
    private variables: Record<string, number>,
    private angleUnit: AngleUnit = 'rad',
    private registry: FormulaDefinition[] = [],
    private callStack: string[] = []
  ) {}

  evaluateNode(node: ASTNode, trace: EvaluationTraceStep[]): number {
    let result: number;

    switch (node.kind) {
      case 'Number':
        result = node.value;
        break;

      case 'Variable': {
        if (Object.prototype.hasOwnProperty.call(this.variables, node.name)) {
          const val = this.variables[node.name];
          if (!Number.isFinite(val)) {
            throw createEngineError('DOMAIN_ERROR', `Переменная "${node.name}" имеет некорректное значение`);
          }
          result = val;
        } else if (Object.prototype.hasOwnProperty.call(BUILTIN_CONSTANTS, node.name)) {
          result = BUILTIN_CONSTANTS[node.name].value;
        } else {
          throw createEngineError('REFERENCE_ERROR', `Не задано значение переменной "${node.name}"`);
        }
        break;
      }

      case 'UnaryOp': {
        const operandVal = this.evaluateNode(node.operand, trace);
        result = node.operator === '-' ? -operandVal : operandVal;
        break;
      }

      case 'BinaryOp': {
        const left = this.evaluateNode(node.left, trace);
        const right = this.evaluateNode(node.right, trace);
        switch (node.operator) {
          case '+':
            result = left + right;
            break;
          case '-':
            result = left - right;
            break;
          case '*':
            result = left * right;
            break;
          case '/':
            if (Math.abs(right) === 0) {
              throw createEngineError('DOMAIN_ERROR', 'Деление на ноль недопустимо');
            }
            result = left / right;
            break;
          case '%':
            if (Math.abs(right) === 0) {
              throw createEngineError('DOMAIN_ERROR', 'Остаток от деления на ноль не определён');
            }
            result = left % right;
            break;
          case '^':
            result = Math.pow(left, right);
            if (!Number.isFinite(result)) {
              throw createEngineError('DOMAIN_ERROR', 'Переполнение или комплексный результат при возведении в степень');
            }
            break;
        }
        break;
      }

      case 'FunctionCall': {
        const argValues = node.args.map((a) => this.evaluateNode(a, trace));
        const builtin = BUILTIN_FUNCTIONS[node.name];

        if (builtin) {
          if (argValues.length < builtin.minArgs || argValues.length > builtin.maxArgs) {
            throw createEngineError(
              'SYNTAX_ERROR',
              `Функция ${node.name} ожидает аргументов: ${
                builtin.minArgs === builtin.maxArgs
                  ? builtin.minArgs
                  : `от ${builtin.minArgs} до ${builtin.maxArgs}`
              }, передано: ${argValues.length}`
            );
          }
          result = builtin.fn(argValues, this.angleUnit);
        } else {
          // Интеграция пользовательской / библиотечной формулы как функции!
          const formula = this.registry.find((f) => f.code === node.name);
          if (!formula) {
            throw createEngineError('REFERENCE_ERROR', `Неизвестная функция или формула "${node.name}"`);
          }
          if (this.callStack.includes(formula.code)) {
            throw createEngineError(
              'CYCLE_ERROR',
              `Обнаружена циклическая зависимость формул: ${[...this.callStack, formula.code].join(' -> ')}`
            );
          }
          const expectedVars = formula.variables.map((v) => v.name);
          if (argValues.length !== expectedVars.length) {
            throw createEngineError(
              'SYNTAX_ERROR',
              `Формула ${formula.code}(${expectedVars.join(', ')}) требует ${expectedVars.length} арг., передано: ${argValues.length}`
            );
          }
          const nestedVars: Record<string, number> = {};
          expectedVars.forEach((varName, idx) => {
            nestedVars[varName] = argValues[idx];
          });
          const nestedFacade = new CalculatorFacade();
          const nestedEval = nestedFacade.evaluate(formula.expression, nestedVars, {
            angleUnit: this.angleUnit,
            registry: this.registry,
            callStack: [...this.callStack, formula.code],
          });
          if (!nestedEval.ok || nestedEval.value === null) {
            throw createEngineError(
              nestedEval.error?.code ?? 'DOMAIN_ERROR',
              `Ошибка внутри интегрированной формулы ${formula.code}: ${nestedEval.error?.message ?? 'неизвестная ошибка'}`
            );
          }
          result = nestedEval.value;
        }
        break;
      }
    }

    if (!Number.isFinite(result)) {
      throw createEngineError('DOMAIN_ERROR', 'Результат вычисления выходит за пределы чисел с плавающей точкой');
    }

    trace.push({
      nodeId: node.id,
      expression: formatAstNodeLabel(node),
      value: result,
    });

    return result;
  }
}

export function formatNumericResult(val: number): string {
  if (Math.abs(val) < 1e-12) return '0';
  if (Math.abs(val) >= 1e9 || (Math.abs(val) > 0 && Math.abs(val) < 1e-6)) {
    return val.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(val.toPrecision(12));
  return String(rounded);
}

/**
 * Класс CalculatorFacade — единый фасад модуля вычислений.
 * Объединяет Lexer, ExpressionParser и EvaluationContext.
 */
export class CalculatorFacade {
  private lexer = new Lexer();
  private parser = new ExpressionParser();

  analyze(expression: string, registry: FormulaDefinition[] = []): AnalysisResult {
    try {
      const tokens = this.lexer.tokenize(expression);
      const ast = this.parser.parse(
        tokens,
        registry.map((f) => f.code)
      );
      const variables = extractVariablesFromAst(ast);
      return { valid: true, tokens, ast, variables, error: null };
    } catch (err) {
      const e = isEngineError(err)
        ? { code: err.code, message: err.message, position: err.position }
        : { code: 'SYNTAX_ERROR' as const, message: 'Неизвестная ошибка разбора выражения' };
      return { valid: false, tokens: [], ast: null, variables: [], error: e };
    }
  }

  evaluate(
    expression: string,
    variables: Record<string, number> = {},
    options?: { angleUnit?: AngleUnit; registry?: FormulaDefinition[]; callStack?: string[] }
  ): EvaluationResult {
    const start = performance.now();
    const registry = options?.registry ?? [];
    const angleUnit = options?.angleUnit ?? 'rad';
    const callStack = options?.callStack ?? [];

    let tokens: Token[] = [];
    let ast: ASTNode | null = null;

    try {
      tokens = this.lexer.tokenize(expression);
      ast = this.parser.parse(
        tokens,
        registry.map((f) => f.code)
      );
      const variablesUsed = extractVariablesFromAst(ast);
      const ctx = new EvaluationContext(variables, angleUnit, registry, callStack);
      const trace: EvaluationTraceStep[] = [];
      const value = ctx.evaluateNode(ast, trace);
      return {
        ok: true,
        value,
        formatted: formatNumericResult(value),
        tokens,
        ast,
        trace,
        variablesUsed,
        error: null,
        durationMs: Math.max(0.01, Number((performance.now() - start).toFixed(2))),
      };
    } catch (err) {
      const e = isEngineError(err)
        ? { code: err.code, message: err.message, position: err.position }
        : { code: 'DOMAIN_ERROR' as const, message: 'Ошибка вычисления выражения' };
      return {
        ok: false,
        value: null,
        formatted: 'Ошибка',
        tokens,
        ast,
        trace: [],
        variablesUsed: extractVariablesFromAst(ast),
        error: e,
        durationMs: Math.max(0.01, Number((performance.now() - start).toFixed(2))),
      };
    }
  }
}

export const calculatorFacade = new CalculatorFacade();
