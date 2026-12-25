export const DEFAULT_JSON = JSON.stringify(
  [
    { id: 1, name: 'Panel Central', category: 'Sistemas', active: true, score: 98 },
    { id: 2, name: 'Sistema Tipográfico', category: 'Diseño', active: true, score: 95 },
    { id: 3, name: 'Bóveda de Ingeniería', category: 'Editorial', active: true, score: 99 },
    { id: 4, name: 'Dev Workbench', category: 'Datos', active: true, score: 97 },
  ],
  null,
  2
);

export const REGEX_PRESETS = [
  { name: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', note: 'Validación básica; en backend siempre confirma enviando correo.' },
  { name: 'URL HTTPS', pattern: 'https?:\\/\\/[^\\s]+', note: 'Para seguridad valida también el protocolo con new URL().' },
  { name: 'Hex Color', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', note: 'Admite #fff y #f2f2f2.' },
  { name: 'Fecha ISO', pattern: '\\b\\d{4}-\\d{2}-\\d{2}\\b', note: 'Formato YYYY-MM-DD; valida mes/día reales en JS.' },
  { name: 'Slug URL', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', note: 'Minúsculas, números y guiones simples.' },
  { name: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', note: 'Comprueba aparte que cada octeto esté entre 0 y 255.' },
  { name: 'Password fuerte', pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$', note: 'Mínimo 8 caracteres, mayúscula, minúscula y número.' },
  { name: 'Etiqueta HTML', pattern: '<([a-zA-Z][a-zA-Z0-9]*)\\b[^>]*>', note: 'No uses regex para parsear HTML complejo; usa DOMParser.' },
];

export const HTTP_CODES = [
  { code: '200', title: 'OK', desc: 'Respuesta correcta con datos.' },
  { code: '201', title: 'Created', desc: 'Recurso creado correctamente tras POST.' },
  { code: '204', title: 'No Content', desc: 'Éxito sin cuerpo de respuesta (p. ej. DELETE).' },
  { code: '301', title: 'Moved Permanently', desc: 'Redirección definitiva de URL.' },
  { code: '304', title: 'Not Modified', desc: 'El navegador puede reutilizar la caché.' },
  { code: '400', title: 'Bad Request', desc: 'Sintaxis o parámetros inválidos enviados por el cliente.' },
  { code: '401', title: 'Unauthorized', desc: 'Falta autenticación o token inválido.' },
  { code: '403', title: 'Forbidden', desc: 'Autenticado, pero sin permisos suficientes.' },
  { code: '404', title: 'Not Found', desc: 'El recurso o ruta no existe.' },
  { code: '409', title: 'Conflict', desc: 'Conflicto de estado (p. ej. email duplicado).' },
  { code: '422', title: 'Unprocessable Entity', desc: 'Datos bien formados pero fallan validación.' },
  { code: '429', title: 'Too Many Requests', desc: 'Límite de peticiones excedido (rate limit).' },
  { code: '500', title: 'Internal Server Error', desc: 'Fallo no controlado en el servidor.' },
  { code: '502', title: 'Bad Gateway', desc: 'El proxy recibió respuesta inválida de otro servicio.' },
  { code: '503', title: 'Service Unavailable', desc: 'Servicio caído o en mantenimiento temporal.' },
];

export const TS_UTILITIES = [
  { name: 'Partial<T>', desc: 'Convierte todas las propiedades en opcionales.', code: 'type UserPatch = Partial<User>;' },
  { name: 'Required<T>', desc: 'Hace obligatorias todas las propiedades.', code: 'type StrictConfig = Required<Config>;' },
  { name: 'Pick<T, K>', desc: 'Extrae solo un subconjunto de claves.', code: 'type CardData = Pick<WebMeta, "id" | "title">;' },
  { name: 'Omit<T, K>', desc: 'Excluye claves concretas de un tipo.', code: 'type CreateUser = Omit<User, "id" | "createdAt">;' },
  { name: 'Record<K, V>', desc: 'Diccionario tipado de claves K y valores V.', code: 'const LABELS: Record<Status, string> = { ok: "OK", err: "Error" };' },
  { name: 'Readonly<T>', desc: 'Impide reasignar propiedades en compilación.', code: 'type FrozenMeta = Readonly<WebMeta>;' },
  { name: 'ReturnType<Fn>', desc: 'Obtiene el tipo de retorno de una función.', code: 'type State = ReturnType<typeof createInitialState>;' },
];
