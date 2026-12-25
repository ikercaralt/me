import type { CompareTopic } from '../types';

export const COMPARE_TOPICS: CompareTopic[] = [
  {
    id: 'vars',
    title: 'Variables, constantes y tipos',
    focus: 'Mutabilidad por defecto y cuándo se comprueban los tipos.',
    snippets: {
      JavaScript: 'const limit = 10;\nlet total = 0;\nconst name = "Iker";',
      TypeScript: 'const limit: number = 10;\nlet total = 0;\nconst name: string = "Iker";',
      'C++': 'constexpr int limit = 10;\nint total = 0;\nstd::string name = "Iker";',
      Java: 'final int limit = 10;\nint total = 0;\nvar name = "Iker";',
      Python: 'LIMIT: int = 10  # convención\ntotal: int = 0\nname: str = "Iker"',
    },
  },
  {
    id: 'lists',
    title: 'Listas / arrays y transformación',
    focus: 'Filtrar y mapear colecciones con estilo idiomático.',
    snippets: {
      JavaScript: 'const out = [1, 2, 3, 4]\n  .filter((n) => n % 2 === 0)\n  .map((n) => n * 10);',
      TypeScript: 'const nums: readonly number[] = [1, 2, 3, 4];\nconst out: number[] = nums.filter((n) => n % 2 === 0).map((n) => n * 10);',
      'C++': 'std::vector<int> out;\nfor (int n : {1, 2, 3, 4}) {\n  if (n % 2 == 0) out.push_back(n * 10);\n}',
      Java: 'List<Integer> out = List.of(1, 2, 3, 4).stream()\n  .filter(n -> n % 2 == 0)\n  .map(n -> n * 10)\n  .toList();',
      Python: 'out = [n * 10 for n in [1, 2, 3, 4] if n % 2 == 0]',
    },
  },
  {
    id: 'maps',
    title: 'Diccionarios / Hash Maps',
    focus: 'Acceso en O(1) promedio y conteo seguro de claves.',
    snippets: {
      JavaScript: 'const counts = new Map();\ncounts.set("js", (counts.get("js") ?? 0) + 1);',
      TypeScript: 'const counts = new Map<string, number>();\ncounts.set("ts", (counts.get("ts") ?? 0) + 1);',
      'C++': 'std::unordered_map<std::string, int> counts;\ncounts["cpp"] += 1;',
      Java: 'Map<String, Integer> counts = new HashMap<>();\ncounts.merge("java", 1, Integer::sum);',
      Python: 'counts: dict[str, int] = {}\ncounts["py"] = counts.get("py", 0) + 1',
    },
  },
  {
    id: 'funcs',
    title: 'Funciones y lambdas',
    focus: 'Definición con valor por defecto y funciones cortas.',
    snippets: {
      JavaScript: 'function add(a, b = 1) { return a + b; }\nconst sq = (x) => x * x;',
      TypeScript: 'function add(a: number, b = 1): number { return a + b; }\nconst sq = (x: number): number => x * x;',
      'C++': 'int add(int a, int b = 1) { return a + b; }\nauto sq = [](int x) { return x * x; };',
      Java: 'int add(int a, int b) { return a + b; }\nIntUnaryOperator sq = x -> x * x;',
      Python: 'def add(a: int, b: int = 1) -> int:\n    return a + b\nsq = lambda x: x * x',
    },
  },
  {
    id: 'structs',
    title: 'Modelos de datos (clases / records)',
    focus: 'Estructuras inmutables compactas en cada ecosistema.',
    snippets: {
      JavaScript: 'class User {\n  #id;\n  constructor(id, name) { this.#id = id; this.name = name; }\n  get id() { return this.#id; }\n}',
      TypeScript: 'interface User {\n  readonly id: string;\n  name: string;\n}',
      'C++': 'struct User {\n  std::string id;\n  std::string name;\n};',
      Java: 'public record User(String id, String name) {}',
      Python: '@dataclass(frozen=True)\nclass User:\n    id: str\n    name: str',
    },
  },
  {
    id: 'errors',
    title: 'Manejo de errores',
    focus: 'Capturar fallos sin ocultar la causa real.',
    snippets: {
      JavaScript: 'try {\n  JSON.parse(raw);\n} catch (err) {\n  console.error(err.message);\n}',
      TypeScript: 'try {\n  JSON.parse(raw);\n} catch (err: unknown) {\n  console.error(err instanceof Error ? err.message : String(err));\n}',
      'C++': 'try {\n  int n = std::stoi(raw);\n} catch (const std::exception& e) {\n  std::cerr << e.what() << "\\n";\n}',
      Java: 'try {\n  int n = Integer.parseInt(raw);\n} catch (NumberFormatException e) {\n  System.err.println(e.getMessage());\n}',
      Python: 'try:\n    n = int(raw)\nexcept ValueError as err:\n    print(err)',
    },
  },
  {
    id: 'async',
    title: 'Asincronía / concurrencia',
    focus: 'Ejecutar tareas I/O en paralelo de manera limpia.',
    snippets: {
      JavaScript: 'const [a, b] = await Promise.all([taskA(), taskB()]);',
      TypeScript: 'const [a, b] = await Promise.all([taskA(), taskB()]);',
      'C++': 'auto f = std::async(std::launch::async, taskA);\nauto b = taskB();\nauto a = f.get();',
      Java: 'try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {\n  var f = exec.submit(() -> taskA());\n  var b = taskB();\n  var a = f.get();\n}',
      Python: 'a, b = await asyncio.gather(task_a(), task_b())',
    },
  },
  {
    id: 'files',
    title: 'Lectura de archivos de texto',
    focus: 'Abrir y cerrar archivos sin fugas de descriptores.',
    snippets: {
      JavaScript: 'import fs from "node:fs/promises";\nconst txt = await fs.readFile("a.txt", "utf8");',
      TypeScript: 'import fs from "node:fs/promises";\nconst txt: string = await fs.readFile("a.txt", "utf8");',
      'C++': 'std::ifstream f("a.txt");\nstd::string line;\nwhile (std::getline(f, line)) {}',
      Java: 'String txt = Files.readString(Path.of("a.txt"), StandardCharsets.UTF_8);',
      Python: 'from pathlib import Path\ntxt = Path("a.txt").read_text(encoding="utf-8")',
    },
  },
];
