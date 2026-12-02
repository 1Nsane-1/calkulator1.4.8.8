export type UmlDiagramId = 'usecase' | 'class' | 'sequence' | 'activity' | 'state';

export interface UmlElementInfo {
  id: string;
  title: string;
  stereotype: string;
  summary: string;
  details: string[];
  codeMapping?: string;
}

export interface UmlDiagramSpec {
  id: UmlDiagramId;
  shortTitle: string;
  title: string;
  standardRef: string;
  purpose: string;
  viewBox: string;
  elements: Record<string, UmlElementInfo>;
}

export const UML_DIAGRAMS: Record<UmlDiagramId, UmlDiagramSpec> = {
  usecase: {
    id: 'usecase',
    shortTitle: 'Use Case',
    title: 'Диаграмма прецедентов (Use Case Diagram)',
    standardRef: 'UML 2.5 · Функциональная модель',
    purpose:
      'Определяет границы модуля онлайн-калькулятора, внешние действующие лица (акторы) и ключевые сценарии взаимодействия с формулами и аналитикой.',
    viewBox: '0 0 980 560',
    elements: {
      'actor-user': {
        id: 'actor-user',
        title: 'Пользователь (Расчётчик)',
        stereotype: '<<actor>> Основной актор',
        summary: 'Конечный пользователь веб-модуля, выполняющий расчёты по выражениям и готовым формулам.',
        details: [
          'Вводит арифметические и научные выражения в строку калькулятора',
          'Выбирает формулу из библиотеки и изменяет значения её переменных',
          'Исследует график функции f(x) и дерево AST',
        ],
        codeMapping: 'CalculatorPrototype.tsx',
      },
      'actor-author': {
        id: 'actor-author',
        title: 'Инженер-аналитик (Автор формул)',
        stereotype: '<<actor>> Обобщённый актор',
        summary: 'Специалист, расширяющий систему новыми параметризованными формулами и композициями.',
        details: [
          'Наследует базовые права Пользователя',
          'Создаёт пользовательские формулы с уникальным кодом и единицами измерения',
          'Интегрирует существующие формулы друг в друга (например, kinetic(m, v))',
        ],
        codeMapping: 'FormulaRegistry / CreateFormulaModal',
      },
      'actor-storage': {
        id: 'actor-storage',
        title: 'Хранилище формул и истории',
        stereotype: '<<actor>> Внешняя система',
        summary: 'Абстракция локального или серверного репозитория для сохранения формул и журнала вычислений.',
        details: [
          'Сохраняет пользовательские определения FormulaDefinition',
          'Возвращает список пресетов при инициализации модуля',
          'Обеспечивает экспорт результатов расчётов в CSV/JSON',
        ],
        codeMapping: 'localStorage + PRESET_FORMULAS',
      },
      'uc-eval': {
        id: 'uc-eval',
        title: 'Вычисление математического выражения',
        stereotype: '<<use case>> Базовый прецедент',
        summary: 'Лексический анализ, построение синтаксического дерева и вычисление числового результата.',
        details: [
          'Поддерживает приоритет операций, скобки, унарный минус и неявное умножение',
          'Обязательно включает прецедент валидации синтаксиса (<<include>>)',
          'При ошибках области определения расширяется обработкой исключений (<<extend>>)',
        ],
        codeMapping: 'CalculatorFacade.evaluate()',
      },
      'uc-vars': {
        id: 'uc-vars',
        title: 'Подстановка параметров и констант',
        stereotype: '<<use case>> Работа с контекстом',
        summary: 'Автоматическое извлечение свободных переменных из AST и привязка их числовых значений.',
        details: [
          'Распознаёт константы pi, e, phi, tau автоматически',
          'Генерирует поля ввода и ползунки для каждой переменной формулы',
        ],
        codeMapping: 'extractVariablesFromAst() + EvaluationContext',
      },
      'uc-integrate': {
        id: 'uc-integrate',
        title: 'Создание и интеграция формул',
        stereotype: '<<use case>> Расширяемость',
        summary: 'Регистрация новой формулы в реестре и её повторное использование как функции в других выражениях.',
        details: [
          'Проверка уникальности программного идентификатора (code)',
          'Защита от циклических ссылок между формулами (CYCLE_ERROR)',
        ],
        codeMapping: 'EvaluationContext (FunctionCallNode)',
      },
      'uc-plot': {
        id: 'uc-plot',
        title: 'Построение графика функции f(x)',
        stereotype: '<<use case>> Визуализация',
        summary: 'Табулирование активного выражения по выбранной независимой переменной и построение кривой.',
        details: [
          'Поддерживает разрывы второго рода (деление на ноль) без падения графика',
          'Интерактивное перекрестие с точными координатами (x, y)',
        ],
        codeMapping: 'FunctionPlotter.tsx',
      },
      'uc-ast': {
        id: 'uc-ast',
        title: 'Трассировка AST и шагов расчёта',
        stereotype: '<<use case>> Отладка и обучение',
        summary: 'Визуализация потока токенов лексера, дерева разбора и пошагового вычисления узлов.',
        details: [
          'Отображает каждый узел BinaryOpNode, UnaryOpNode, FunctionCallNode',
          'Показывает промежуточные значения снизу вверх (post-order)',
        ],
        codeMapping: 'AstVisualizer.tsx',
      },
      'uc-validate': {
        id: 'uc-validate',
        title: 'Валидация синтаксиса и скобок',
        stereotype: '<<use case>> <<include>>',
        summary: 'Обязательная проверка корректности токенов и сбалансированности скобок перед вычислением.',
        details: [
          'Указывает точную позицию ошибочного символа в строке',
          'Предотвращает небезопасное выполнение кода (в отличие от eval())',
        ],
        codeMapping: 'Lexer.tokenize() + ExpressionParser.parse()',
      },
      'uc-error': {
        id: 'uc-error',
        title: 'Обработка ошибок области определения',
        stereotype: '<<use case>> <<extend>>',
        summary: 'Формирование понятного диагностического сообщения при делении на ноль, ln(≤0) или sqrt(<0).',
        details: [
          'Классифицирует ошибки: LEXICAL_ERROR, SYNTAX_ERROR, DOMAIN_ERROR, CYCLE_ERROR',
        ],
        codeMapping: 'FormulaEngineError',
      },
      'uc-export': {
        id: 'uc-export',
        title: 'Ведение журнала и экспорт расчётов',
        stereotype: '<<use case>> Аудит',
        summary: 'Сохранение истории вычислений с возможностью повторной загрузки и выгрузки отчёта.',
        details: [
          'Хранит выражение, значения параметров, итоговый результат и время расчёта',
        ],
        codeMapping: 'CalculationHistory state + CSV export',
      },
    },
  },
  class: {
    id: 'class',
    shortTitle: 'Class',
    title: 'Диаграмма классов (Class Diagram)',
    standardRef: 'UML 2.5 · Структурная модель ООП',
    purpose:
      'Отражает объектно-ориентированную архитектуру модуля: паттерны «Фасад» (CalculatorFacade), «Интерпретатор / Компоновщик» (ASTNode) и «Реестр» (FormulaRegistry).',
    viewBox: '0 0 980 610',
    elements: {
      'cls-facade': {
        id: 'cls-facade',
        title: 'CalculatorFacade',
        stereotype: '<<class>> Паттерн Facade',
        summary: 'Единая точка входа для пользовательского интерфейса, инкапсулирующая этапы анализа и вычисления.',
        details: [
          'Атрибуты: -lexer: Lexer, -parser: ExpressionParser',
          'Методы: +analyze(expr, registry): AnalysisResult, +evaluate(expr, vars, opts): EvaluationResult',
          'Композиционно владеет экземплярами Lexer и ExpressionParser',
        ],
        codeMapping: 'src/engine/formulaEngine.ts → class CalculatorFacade',
      },
      'cls-lexer': {
        id: 'cls-lexer',
        title: 'Lexer',
        stereotype: '<<class>> Лексический анализатор',
        summary: 'Преобразует входную строку математического выражения в упорядоченный поток токенов.',
        details: [
          'Методы: +tokenize(rawInput: string): Token[]',
          'Распознаёт числа (включая экспоненциальную запись), идентификаторы, операторы и скобки',
          'Автоматически вставляет токен неявного умножения (например, 2x → 2 * x)',
        ],
        codeMapping: 'src/engine/formulaEngine.ts → class Lexer',
      },
      'cls-parser': {
        id: 'cls-parser',
        title: 'ExpressionParser',
        stereotype: '<<class>> Синтаксический анализатор',
        summary: 'Реализует метод рекурсивного спуска (Recursive Descent) с учётом приоритета и ассоциативности операций.',
        details: [
          'Атрибуты: -tokens: Token[], -cursor: number, -customFormulaCodes: Set<string>',
          'Методы: +parse(tokens, codes): ASTNode, -parseExpression(), -parseTerm(), -parsePower()',
          'Строит иерархическое дерево ASTNode',
        ],
        codeMapping: 'src/engine/formulaEngine.ts → class ExpressionParser',
      },
      'cls-ast': {
        id: 'cls-ast',
        title: 'ASTNode',
        stereotype: '<<interface>> Паттерн Composite / Interpreter',
        summary: 'Базовый абстрактный узел синтаксического дерева выражения.',
        details: [
          'Атрибуты: +id: string, +kind: NodeKind',
          'Реализуется 5 конкретными узлами: NumberNode, VariableNode, UnaryOpNode, BinaryOpNode, FunctionCallNode',
        ],
        codeMapping: 'src/engine/formulaEngine.ts → type ASTNode',
      },
      'cls-nodes': {
        id: 'cls-nodes',
        title: 'Конкретные узлы AST (BinaryOpNode, FunctionCallNode и др.)',
        stereotype: '<<classes>> Иерархия узлов',
        summary: 'Листовые (Number, Variable) и составные (UnaryOp, BinaryOp, FunctionCall) узлы дерева.',
        details: [
          'BinaryOpNode: operator (+,-,*,/,^,%), left: ASTNode, right: ASTNode',
          'FunctionCallNode: name: string, args: ASTNode[], isCustomFormula: boolean',
          'VariableNode: name: string',
        ],
        codeMapping: 'src/engine/formulaEngine.ts → ASTNode union variants',
      },
      'cls-context': {
        id: 'cls-context',
        title: 'EvaluationContext',
        stereotype: '<<class>> Вычислитель AST',
        summary: 'Выполняет обход AST снизу вверх (post-order), подставляя переменные, константы и вложенные формулы.',
        details: [
          'Атрибуты: -variables: Record<string, number>, -angleUnit: AngleUnit, -callStack: string[]',
          'Методы: +evaluateNode(node: ASTNode, trace: EvaluationTraceStep[]): number',
          'Контролирует область определения функций и защищает от циклической рекурсии формул',
        ],
        codeMapping: 'src/engine/formulaEngine.ts → class EvaluationContext',
      },
      'cls-registry': {
        id: 'cls-registry',
        title: 'FormulaRegistry & FormulaDefinition',
        stereotype: '<<class>> Реестр формул',
        summary: 'Управляет коллекцией встроенных и пользовательских формул с метаданными переменных.',
        details: [
          'FormulaDefinition: id, code, name, category, expression, resultUnit, variables[]',
          'Обеспечивает поиск формулы по программному коду при вызове из другого выражения',
        ],
        codeMapping: 'src/engine/presets.ts + CalculatorPrototype state',
      },
    },
  },
  sequence: {
    id: 'sequence',
    shortTitle: 'Sequence',
    title: 'Диаграмма последовательности (Sequence Diagram)',
    standardRef: 'UML 2.5 · Динамика взаимодействия',
    purpose:
      'Иллюстрирует точный порядок вызова методов во времени при вычислении формулы с подстановкой параметров и обработкой альтернативных веток.',
    viewBox: '0 0 980 580',
    elements: {
      'seq-ui': {
        id: 'seq-ui',
        title: ':UIView (Интерфейс калькулятора)',
        stereotype: '<<lifeline>> Слой представления',
        summary: 'Принимает ввод пользователя, отображает параметры, дерево AST и результат расчёта.',
        details: [
          'Инициирует вызов evaluate(expression, variables, options)',
          'Реагирует на возвращённый объект EvaluationResult',
        ],
      },
      'seq-facade': {
        id: 'seq-facade',
        title: ':CalculatorFacade',
        stereotype: '<<lifeline>> Фасад модуля',
        summary: 'Координирует последовательность: токенизация -> синтаксический разбор -> вычисление.',
        details: [
          'Замеряет время выполнения (durationMs)',
          'Перехватывает FormulaEngineError и возвращает структурированный ответ',
        ],
      },
      'seq-lexer': {
        id: 'seq-lexer',
        title: ':Lexer',
        stereotype: '<<lifeline>> Токенизатор',
        summary: 'Разбирает строку символов и возвращает массив Token[].',
        details: [
          'При наличии недопустимого символа выбрасывает LEXICAL_ERROR',
        ],
      },
      'seq-parser': {
        id: 'seq-parser',
        title: ':ExpressionParser',
        stereotype: '<<lifeline>> Парсер AST',
        summary: 'Преобразует массив токенов в корневой узел ASTNode.',
        details: [
          'Проверяет баланс скобок и соответствие формул из FormulaRegistry',
        ],
      },
      'seq-ctx': {
        id: 'seq-ctx',
        title: ':EvaluationContext',
        stereotype: '<<lifeline>> Контекст выполнения',
        summary: 'Рекурсивно вычисляет узлы дерева AST и формирует журнал трассировки.',
        details: [
          'Внутри цикла loop обходит дочерние узлы',
          'При встрече пользовательской формулы обращается к :FormulaRegistry',
        ],
      },
      'seq-reg': {
        id: 'seq-reg',
        title: ':FormulaRegistry',
        stereotype: '<<lifeline>> Реестр формул',
        summary: 'Предоставляет список кодов и определения вложенных формул.',
        details: [
          'Возвращает FormulaDefinition по коду при интеграции формул',
        ],
      },
    },
  },
  activity: {
    id: 'activity',
    shortTitle: 'Activity',
    title: 'Диаграмма деятельности (Activity Diagram)',
    standardRef: 'UML 2.5 · Алгоритм обработки',
    purpose:
      'Отображает пошаговый поток управления и данных от ввода строки формулы до получения результата, обновления графика и записи в журнал.',
    viewBox: '0 0 980 560',
    elements: {
      'act-input': {
        id: 'act-input',
        title: 'Ввод или выбор формулы',
        stereotype: '<<action>> Начальный шаг',
        summary: 'Пользователь вводит строку выражения либо выбирает готовую формулу из каталога.',
        details: ['Извлечение правой части при наличии знака присваивания "="'],
      },
      'act-lex': {
        id: 'act-lex',
        title: 'Лексический анализ и разбор AST',
        stereotype: '<<action>> Анализ',
        summary: 'Разбиение на токены и построение синтаксического дерева.',
        details: ['При обнаружении синтаксической ошибки ветвление ведёт к диагностическому сообщению'],
      },
      'act-bind': {
        id: 'act-bind',
        title: 'Извлечение переменных и привязка значений',
        stereotype: '<<action>> Контекст',
        summary: 'Поиск свободных идентификаторов в AST и сопоставление им числовых параметров.',
        details: ['Построение полей ввода для переменных, отсутствующих среди констант'],
      },
      'act-eval': {
        id: 'act-eval',
        title: 'Рекурсивное вычисление узлов AST',
        stereotype: '<<action>> Интерпретация',
        summary: 'Постфиксный обход дерева с проверкой области определения и записью трассировки.',
        details: ['Контроль деления на ноль, аргументов логарифмов и корней'],
      },
      'act-out': {
        id: 'act-out',
        title: 'Вывод результата, графика и логирование',
        stereotype: '<<action>> Завершение',
        summary: 'Форматирование числа, обновление SVG-дерева AST и сохранение записи в истории.',
        details: ['Параллельное обновление визуализации графика при наличии переменной x'],
      },
    },
  },
  state: {
    id: 'state',
    shortTitle: 'State Machine',
    title: 'Диаграмма состояний (State Machine Diagram)',
    standardRef: 'UML 2.5 · Жизненный цикл модуля',
    purpose:
      'Описывает конечный автомат состояний модуля калькулятора и переходы между ними под действием событий пользователя и проверок валидатора.',
    viewBox: '0 0 980 520',
    elements: {
      'st-idle': {
        id: 'st-idle',
        title: 'Idle (Ожидание)',
        stereotype: '<<state>> Начальное состояние',
        summary: 'Модуль инициализирован, загружены пресеты FormulaRegistry, строка ввода пуста или ждёт фокуса.',
        details: ['entry / loadPresets()', 'Переход в Editing по событию onInputExpression'],
      },
      'st-edit': {
        id: 'st-edit',
        title: 'Editing (Редактирование)',
        stereotype: '<<state>> Ввод текста',
        summary: 'Пользователь модифицирует текст выражения или вставляет функции с клавиатуры.',
        details: ['do / debounceInput()', 'Переход в Parsing при изменении строки'],
      },
      'st-parse': {
        id: 'st-parse',
        title: 'Parsing (Разбор AST)',
        stereotype: '<<state>> Верификация',
        summary: 'Выполнение Lexer.tokenize() и ExpressionParser.parse().',
        details: [
          '[hasVariables == true] -> ParameterBinding',
          '[valid && noVars] -> Computing',
          '[syntaxError != null] -> ValidationError',
        ],
      },
      'st-bind': {
        id: 'st-bind',
        title: 'ParameterBinding (Настройка переменных)',
        stereotype: '<<state>> Параметризация',
        summary: 'Ожидание или интерактивное изменение числовых значений переменных (ползунки / ввод).',
        details: ['onVariableChange -> Computing'],
      },
      'st-compute': {
        id: 'st-compute',
        title: 'Computing (Вычисление)',
        stereotype: '<<state>> Интерпретация',
        summary: 'Обход AST в EvaluationContext, вычисление вложенных формул и сбор трассировки.',
        details: ['[domainError == null] -> ResultReady', '[domainError != null] -> ValidationError'],
      },
      'st-ready': {
        id: 'st-ready',
        title: 'ResultReady (Результат готов)',
        stereotype: '<<state>> Успешное состояние',
        summary: 'Отображение отформатированного результата, трассировки AST и графика функции.',
        details: ['entry / appendHistory()', 'onEdit -> Editing'],
      },
      'st-error': {
        id: 'st-error',
        title: 'ValidationError (Диагностика ошибки)',
        stereotype: '<<state>> Обработка сбоя',
        summary: 'Показ кода ошибки, позиции в строке и подсказки по исправлению без краха интерфейса.',
        details: ['onEdit -> Editing'],
      },
    },
  },
};
