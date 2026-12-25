import type { CodexEntry, CompareTopic, QuizQuestion, ResourceLink, RoadmapStep, TrackId } from './types';
import { JS_TS_ENTRIES } from './data/js-ts';
import { CPP_JAVA_ENTRIES } from './data/cpp-java';
import { COMPARE_TOPICS as COMPARE_TOPICS_EXTENDED } from './data/compare';
import { PY_GH_ENTRIES } from './data/py-gh';
import { QUIZ_QUESTIONS, RESOURCES_BY_TRACK, ROADMAP_STEPS } from './data/study';

const guide = (
  id: string,
  track: TrackId,
  title: string,
  summary: string,
  code: string,
  tags: string[],
  pitfalls: string[],
  kind: CodexEntry['kind'] = 'patron',
  level: CodexEntry['level'] = 'base'
): CodexEntry => ({ id, track, title, summary, code, tags, pitfalls, kind, level });

export const BASE_CODEX_ENTRIES: CodexEntry[] = [
  guide('js-event-loop', 'JavaScript', 'Event loop y tareas', 'Comprende la diferencia entre la pila, microtareas y macrotareas.', 'console.log("sync");\nqueueMicrotask(() => console.log("microtask"));\nsetTimeout(() => console.log("macrotask"), 0);', ['event-loop', 'async'], ['Las microtareas se vacían antes de la siguiente macrotarea.', 'Promise.then no bloquea la pila principal.']),
  guide('js-closures', 'JavaScript', 'Closures seguros', 'Una función conserva el entorno léxico donde fue creada.', 'function createCounter() {\n  let count = 0;\n  return () => ++count;\n}', ['closure', 'scope'], ['Las variables compartidas pueden sobrevivir toda la vida del closure.', 'Evita closures innecesarios dentro de bucles.']),
  guide('js-promises', 'JavaScript', 'Composición Promise', 'Usa Promise.all, allSettled y secuencias según la semántica necesaria.', 'const values = await Promise.all(tasks.map(run));', ['promise', 'async'], ['Promise.all falla al primer rechazo.', 'allSettled conserva todos los resultados.']),
  guide('js-map', 'JavaScript', 'Map/Set y cachés', 'Colecciones con claves fuertes y operaciones de pertenencia eficientes.', 'const cache = new Map();\ncache.set(key, value);\nconst value = cache.get(key);', ['map', 'set'], ['Map admite objetos como clave.', 'Set elimina duplicados por identidad SameValueZero.']),
  guide('js-proxy', 'JavaScript', 'Proxy y validación', 'Intercepta operaciones sobre objetos con trampas.', 'const safe = new Proxy(target, {\n  get(obj, key) { return Reflect.get(obj, key); }\n});', ['proxy', 'meta'], ['Un Proxy añade una capa de acceso.', 'No uses Proxy sin necesidad de metaprogramación.'], 'patron', 'avanzado'),
  guide('js-gc', 'JavaScript', 'Diagnóstico de memoria', 'Evita fugas eliminando listeners y referencias persistentes.', 'const abort = new AbortController();\nwindow.addEventListener("scroll", onScroll, { signal: abort.signal });\nabort.abort();', ['memory', 'abort'], ['removeEventListener debe coincidir con la opción capturada.', 'Los AbortSignal simplifican limpieza masiva.'], 'debug', 'avanzado'),

  guide('ts-narrow', 'TypeScript', 'Narrowing exhaustivo', 'Reduce union types con control de flujo y never.', 'type Shape = Circle | Square;\nfunction area(s: Shape): number {\n  if ("radius" in s) return Math.PI * s.radius ** 2;\n  return s.side ** 2;\n}', ['types', 'narrowing'], ['No uses as para saltarte validación.', 'El retorno never detecta casos olvidados.']),
  guide('ts-generics', 'TypeScript', 'Genéricos con restricciones', 'Haz reutilizable una función conservando relaciones de tipos.', 'function first<T>(items: readonly T[]): T | undefined {\n  return items[0];\n}', ['generics'], ['T puede ser readonly o mutable; no lo asumas.', 'Inferencia es mejor que especificar T manualmente.']),
  guide('ts-guard', 'TypeScript', 'Type guard y unknown', 'Valida datos externos antes de acceder a sus propiedades.', 'function isRecord(v: unknown): v is Record<string, unknown> {\n  return typeof v === "object" && v !== null;\n}', ['unknown', 'guard'], ['typeof null sigue siendo object.', 'No uses any para datos externos.']),
  guide('ts-utility', 'TypeScript', 'Utility types útiles', 'Componer tipos con Partial, Pick, Omit y Record.', 'type PublicUser = Readonly<Pick<User, "id" | "name">>;', ['utility-types'], ['Pick + Omit necesitan claves reales.', 'Readonly es superficial por defecto.']),
  guide('ts-discriminated', 'TypeScript', 'Uniones discriminadas', 'Modela estados válidos con un campo literal común.', 'type Result =\n  | { ok: true; data: string }\n  | { ok: false; error: Error };', ['union', 'result'], ['Un discriminante compartido permite exhaustividad.', 'Evita boolean + datos opcionales inconsistentes.'], 'estructura', 'intermedio'),
  guide('ts-variance', 'TypeScript', 'Varianza práctica', 'Entiende cuándo funciones y arrays son compatibles.', 'const fn: (x: unknown) => unknown = (x: string) => x;', ['types', 'variance'], ['ESTypeScript aplica reglas específicas de varianza.', 'strictFunctionTypes cambia compatibilidad.'], 'patron', 'avanzado'),

  guide('cpp-raii', 'C++', 'RAII y recursos', 'La destrucción del objeto libera recursos automáticamente.', '#include <fstream>\nvoid run() {\n  std::ofstream file("data.txt");\n  file << "ok\\n";\n}', ['raii', 'resources'], ['No hagas delete manual si el tipo tiene RAII.', 'Usa std::unique_ptr para propiedad única.']),
  guide('cpp-vector', 'C++', 'Vector y reservas', 'Almacena elementos contiguos y reserva antes de bucles conocidos.', 'std::vector<int> values;\nvalues.reserve(1000);\nvalues.push_back(42);', ['stl', 'vector'], ['reserve cambia capacidad, no tamaño.', 'push_back puede invalidar iteradores tras realloc.']),
  guide('cpp-smart', 'C++', 'Punteros inteligentes', 'Expresa propiedad con unique_ptr y shared_ptr.', 'auto ptr = std::make_unique<Resource>();', ['memory', 'smart-pointers'], ['unique_ptr representa propiedad única.', 'shared_ptr tiene coste y puede crear ciclos.']),
  guide('cpp-move', 'C++', 'Semántica de movimiento', 'Transfiere recursos sin copiar datos costosos.', 'std::string copy = source;\nstd::string moved = std::move(source);', ['move', 'copy'], ['std::move no mueve por sí mismo.', 'Tras mover, el objeto debe quedar válido pero no especificado.']),
  guide('cpp-constexpr', 'C++', 'Cálculo constexpr', 'Mueve cómputos compatibles al proceso de compilación.', 'constexpr int square(int n) { return n * n; }\nconstexpr int x = square(12);', ['constexpr', 'compile'], ['No todo runtime puede ser constexpr.', 'Reduce cómputos repetidos en plantillas.'], 'rendimiento', 'avanzado'),
  guide('cpp-ub', 'C++', 'Comportamiento indefinido', 'Evita desreferencias inválidas, desbordamientos y alias peligrosos.', 'int* p = nullptr;\n// no uses *p\nif (p) { *p = 1; }', ['debug', 'undefined'], ['Sanitizers ayudan pero no garantizan UB inexistente.', 'Revisa lifetime, ownership y bounds.'], 'debug', 'critico'),

  guide('java-record', 'Java', 'Records y datos', 'Representa datos inmutables con sintaxis breve.', 'public record User(long id, String name) {}', ['record', 'data'], ['Los records son finales.', 'Usa clases tradicionales si necesitas herencia.']),
  guide('java-list', 'Java', 'Colecciones y streams', 'Trabaja con List, stream y lambdas de manera clara.', 'List<String> names = users.stream()\n  .map(User::name)\n  .toList();', ['stream', 'collections'], ['toList devuelve lista no modificable.', 'Evita stateful intermediate operations.']),
  guide('java-optional', 'Java', 'Optional sin abusos', 'Expresa ausencia de forma explícita en APIs funcionales.', 'String name = findUser(id).map(User::name).orElse("Guest");', ['optional'], ['No uses Optional como campo ni argumento.', 'orElseEvalúa la alternativa siempre; orElseGet es lazy.']),
  guide('java-exceptions', 'Java', 'Exceptions checked', 'Diseña límites claros entre errores recuperables y fallos.', 'try (var input = Files.newBufferedReader(path)) {\n  return input.readLine();\n}', ['exceptions', 'try-with-resources'], ['El try-with-resources cierra automáticamente.', 'No captures Exception si puedes ser más específico.']),
  guide('java-virtual', 'Java', 'Virtual threads', 'Escala tareas bloqueantes con el modelo de ejecución moderno.', 'try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n  executor.submit(() -> service.call());\n}', ['concurrency', 'virtual-threads'], ['No reemplazan a los pools para todo.', 'Mantén las cerraduras fuera de zonas innecesarias.'], 'patron', 'avanzado'),
  guide('java-memory', 'Java', 'GC y diagnóstico', 'Mide asignaciones y pausas antes de ajustar el heap.', 'java -Xlog:gc -jar app.jar', ['jvm', 'gc'], ['Más heap no siempre reduce pausas.', 'Perfiladores identifican hot paths y fugas.'], 'debug', 'avanzado'),

  guide('py-types', 'Python', 'Type hints', 'Documenta contratos y habilita análisis estático.', 'def total(values: list[float]) -> float:\n    return sum(values)', ['typing'], ['Las anotaciones no hacen validación runtime.', 'Usa typing.Protocol para contratos estructurales.']),
  guide('py-dict', 'Python', 'Diccionarios y get', 'Obtén valores con defaults sin repetir condiciones.', 'name = data.get("name", "Guest")', ['dict'], ['get evita KeyError para claves ausentes.', 'setdefault puede crear una mutación inesperada.']),
  guide('py-comprehensions', 'Python', 'Comprehensions', 'Construye colecciones en expresiones legibles.', 'squares = {n: n*n for n in range(10)}', ['comprehension'], ['Evita comprensiones anidadas difíciles.', 'Usa generator expressions para consumo único.']),
  guide('py-context', 'Python', 'Context managers', 'Gestiona recursos mediante with.', 'with open("data.txt", "encoding="utf-8) as f:\n    text = f.read()', ['context-manager'], ['El archivo se cierra aunque haya excepción.', 'contextmanager permite crear tus propios recursos.']),
  guide('py-dataclass', 'Python', 'Dataclasses', 'Representa entidades con poco código repetitivo.', 'from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass User:\n    id: int\n    name: str', ['dataclass'], ['frozen produce objetos inmutables.', 'No ocultes lógica compleja en __post_init__.'], 'estructura', 'intermedio'),
  guide('py-async', 'Python', 'asyncio', 'Concurrencia cooperativa para E/S sin bloquear el hilo.', 'async def main():\n    data = await fetch_data()\n\nasyncio.run(main())', ['asyncio'], ['No llames operaciones bloqueantes dentro del loop.', 'asyncio.gather combina tareas concurrentes.'], 'patron', 'intermedio'),

  guide('gh-branch', 'GitHub', 'Ramas y PR', 'Aísla cambios y solicita revisión antes de integrar.', 'git switch -c feat/workbench\ngit push -u origin feat/workbench\ngh pr create --fill', ['git', 'pull-request'], ['No trabajes directamente sobre main.', 'Rebase o merge según la política del equipo.']),
  guide('gh-actions', 'GitHub', 'Acciones CI', 'Ejecuta typecheck y build por cada push o PR.', 'jobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci\n      - run: npm run build', ['actions', 'ci'], ['Pinea actions por tag o SHA según la política.', 'npm ci requiere package-lock actualizado.'], 'workflow', 'intermedio'),
  guide('gh-secrets', 'GitHub', 'Secrets y permisos', 'Administra secretos y privilegios mínimos en Actions.', 'permissions:\n  contents: read\n  actions: read', ['actions', 'security'], ['No uses secretos en frontend público.', 'Cada workflow debe declarar permisos mínimos.'], 'workflow', 'critico'),
  guide('gh-codeowners', 'GitHub', 'CODEOWNERS', 'Solicita revisión automática de áreas sensibles.', '* @org/core\n/src/security/** @org/security', ['review', 'ownership'], ['Las reglas se evalúan de arriba hacia abajo.', 'Alinea CODEOWNERS con ramas protegidas.'], 'workflow', 'intermedio'),
  guide('gh-releases', 'GitHub', 'Releases y tags', 'Publica versiones y artefactos con trazabilidad.', 'git tag -a v1.0.0 -m "Release 1.0.0"\ngit push origin v1.0.0', ['release', 'tag'], ['No cambies tags publicados sin necesidad.', 'Usa releases para notas y artefactos.'], 'workflow', 'intermedio'),
  guide('gh-deploy', 'GitHub', 'Deploy seguro', 'Limita ambientes y exige aprobaciones antes de producción.', 'gh api repos/{owner}/{repo}/deployments --method POST', ['deployment', 'environment'], ['Separa entorno staging y production.', 'Protege branches y secrets por entorno.'], 'workflow', 'avanzado'),
];

export const CODEX_ENTRIES: CodexEntry[] = [
  ...BASE_CODEX_ENTRIES,
  ...JS_TS_ENTRIES,
  ...CPP_JAVA_ENTRIES,
  ...PY_GH_ENTRIES,
];

export const COMPARE_TOPICS: CompareTopic[] = COMPARE_TOPICS_EXTENDED;

export const QUIZZES: QuizQuestion[] = QUIZ_QUESTIONS;
export const RESOURCES: ResourceLink[] = Object.values(RESOURCES_BY_TRACK).flat();
export const ROADMAP: RoadmapStep[] = ROADMAP_STEPS;
