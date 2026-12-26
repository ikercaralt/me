export interface ResistorBand {
  name: string;
  code: string;
  digit: number | null;
  mult: number | null;
  tol: string | null;
  shade: string;
}

export const RESISTOR_BANDS: ResistorBand[] = [
  { name: 'Negro', code: 'BK', digit: 0, mult: 1, tol: null, shade: '#0d0d0d' },
  { name: 'Marrón', code: 'BN', digit: 1, mult: 10, tol: '±1%', shade: '#1f1f1f' },
  { name: 'Rojo', code: 'RD', digit: 2, mult: 100, tol: '±2%', shade: '#333333' },
  { name: 'Naranja', code: 'OG', digit: 3, mult: 1000, tol: null, shade: '#474747' },
  { name: 'Amarillo', code: 'YE', digit: 4, mult: 10000, tol: null, shade: '#5c5c5c' },
  { name: 'Verde', code: 'GN', digit: 5, mult: 100000, tol: '±0.5%', shade: '#707070' },
  { name: 'Azul', code: 'BU', digit: 6, mult: 1000000, tol: '±0.25%', shade: '#858585' },
  { name: 'Violeta', code: 'VT', digit: 7, mult: 10000000, tol: '±0.1%', shade: '#9e9e9e' },
  { name: 'Gris', code: 'GY', digit: 8, mult: null, tol: '±0.05%', shade: '#b8b8b8' },
  { name: 'Blanco', code: 'WH', digit: 9, mult: null, tol: null, shade: '#ffffff' },
  { name: 'Dorado', code: 'GD', digit: null, mult: 0.1, tol: '±5%', shade: '#d4d4d4' },
  { name: 'Plateado', code: 'SR', digit: null, mult: 0.01, tol: '±10%', shade: '#8f8f8f' },
];

export type GateId = 'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR' | 'XNOR' | 'NOT';

export interface GateSpec {
  id: GateId;
  expr: string;
  desc: string;
  unary?: boolean;
  eval: (a: number, b: number) => number;
}

export const LOGIC_GATES: GateSpec[] = [
  { id: 'AND', expr: 'Y = A · B', desc: 'Salida 1 solo cuando ambas entradas son 1.', eval: (a, b) => (a & b) },
  { id: 'OR', expr: 'Y = A + B', desc: 'Salida 1 si al menos una entrada es 1.', eval: (a, b) => (a | b) },
  { id: 'NAND', expr: 'Y = ¬(A · B)', desc: 'Puerta universal. Salida 0 solo cuando ambas son 1.', eval: (a, b) => (a & b ? 0 : 1) },
  { id: 'NOR', expr: 'Y = ¬(A + B)', desc: 'Puerta universal. Salida 1 solo cuando ambas son 0.', eval: (a, b) => (a | b ? 0 : 1) },
  { id: 'XOR', expr: 'Y = A ⊕ B', desc: 'Salida 1 cuando las entradas son distintas (sumador).', eval: (a, b) => (a ^ b) },
  { id: 'XNOR', expr: 'Y = ¬(A ⊕ B)', desc: 'Salida 1 cuando las entradas coinciden (comparador).', eval: (a, b) => (a ^ b ? 0 : 1) },
  { id: 'NOT', expr: 'Y = ¬A', desc: 'Invierte el nivel lógico de la entrada A.', unary: true, eval: (a) => (a ? 0 : 1) },
];

export const BOOLEAN_LAWS = [
  { name: 'De Morgan I', formula: '¬(A · B) = ¬A + ¬B' },
  { name: 'De Morgan II', formula: '¬(A + B) = ¬A · ¬B' },
  { name: 'Identidad', formula: 'A + 0 = A   |   A · 1 = A' },
  { name: 'Nulidad', formula: 'A + 1 = 1   |   A · 0 = 0' },
  { name: 'Idempotencia', formula: 'A + A = A   |   A · A = A' },
  { name: 'Complemento', formula: 'A + ¬A = 1  |   A · ¬A = 0' },
  { name: 'Absorción', formula: 'A + (A · B) = A' },
  { name: 'Distributiva', formula: 'A · (B + C) = A·B + A·C' },
];

export interface EmbeddedSnippet {
  id: string;
  board: string;
  title: string;
  summary: string;
  code: string;
  note: string;
}

export const EMBEDDED_SNIPPETS: EmbeddedSnippet[] = [
  {
    id: 'emb-millis',
    board: 'Arduino / ESP32',
    title: 'Temporización no bloqueante con millis()',
    summary: 'Parpadeo o muestreo periódico sin congelar el loop() con delay().',
    code: [
      'const int LED_PIN = 2;',
      'unsigned long lastMs = 0;',
      'const unsigned long INTERVAL_MS = 500;',
      'bool ledOn = false;',
      '',
      'void setup() {',
      '  pinMode(LED_PIN, OUTPUT);',
      '}',
      '',
      'void loop() {',
      '  unsigned long now = millis();',
      '  if (now - lastMs >= INTERVAL_MS) {',
      '    lastMs = now;',
      '    ledOn = !ledOn;',
      '    digitalWrite(LED_PIN, ledOn ? HIGH : LOW);',
      '  }',
      '}',
    ].join('\n'),
    note: 'Usa siempre resta (now - lastMs >= interval) para soportar el desbordamiento de unsigned long a los ~49 días.',
  },
  {
    id: 'emb-debounce',
    board: 'Arduino / ESP32',
    title: 'Pulsador con INPUT_PULLUP y antirrebote',
    summary: 'Evita múltiples lecturas falsas al pulsar un botón mecánico.',
    code: [
      'const int BTN_PIN = 4;',
      'bool lastStable = HIGH;',
      'bool lastRaw = HIGH;',
      'unsigned long changedAt = 0;',
      'const unsigned long DEBOUNCE_MS = 30;',
      '',
      'void setup() {',
      '  pinMode(BTN_PIN, INPUT_PULLUP);',
      '  Serial.begin(115200);',
      '}',
      '',
      'void loop() {',
      '  bool raw = digitalRead(BTN_PIN);',
      '  if (raw != lastRaw) { lastRaw = raw; changedAt = millis(); }',
      '  if ((millis() - changedAt) > DEBOUNCE_MS && raw != lastStable) {',
      '    lastStable = raw;',
      '    if (lastStable == LOW) Serial.println("PULSADO");',
      '  }',
      '}',
    ].join('\n'),
    note: 'Con INPUT_PULLUP el botón se conecta entre el pin y GND: pulsado lee LOW y suelto lee HIGH.',
  },
  {
    id: 'emb-adc',
    board: 'ESP32 / Arduino',
    title: 'Lectura ADC y conversión a voltaje real',
    summary: 'Medir un potenciómetro o divisor resistivo promediando muestras para reducir ruido.',
    code: [
      'const int ADC_PIN = 34;          // ESP32 entrada solo ADC1',
      'const float VREF = 3.3f;         // Arduino UNO: 5.0f',
      'const float ADC_MAX = 4095.0f;   // Arduino UNO: 1023.0f',
      '',
      'float readVoltage(int pin, int samples = 16) {',
      '  long sum = 0;',
      '  for (int i = 0; i < samples; ++i) sum += analogRead(pin);',
      '  float avg = static_cast<float>(sum) / samples;',
      '  return (avg / ADC_MAX) * VREF;',
      '}',
    ].join('\n'),
    note: 'En ESP32 no superes jamás 3.3V en los pines GPIO y evita ADC2 si usas Wi-Fi.',
  },
  {
    id: 'emb-pwm',
    board: 'Arduino UNO',
    title: 'Control PWM de brillo LED o velocidad DC',
    summary: 'Variar el ciclo de trabajo (0–255) con lectura analógica.',
    code: [
      'const int POT_PIN = A0;',
      'const int PWM_PIN = 9; // pin con ~',
      '',
      'void setup() {',
      '  pinMode(PWM_PIN, OUTPUT);',
      '}',
      '',
      'void loop() {',
      '  int raw = analogRead(POT_PIN);',
      '  int duty = map(raw, 0, 1023, 0, 255);',
      '  analogWrite(PWM_PIN, duty);',
      '}',
    ].join('\n'),
    note: 'Para motores DC usa siempre MOSFET/driver (L298N, TB6612) y diodo flyback; nunca alimentes el motor desde el pin GPIO.',
  },
];

export const FORMULAS = [
  { group: 'Circuitos DC', name: 'Ley de Ohm & Potencia', expr: 'V = I · R   |   P = V · I = I² · R = V² / R' },
  { group: 'Circuitos DC', name: 'Divisor de tensión', expr: 'Vout = Vin · R2 / (R1 + R2)' },
  { group: 'Circuitos DC', name: 'Kirchhoff (KCL / KVL)', expr: 'Σ I_entra = Σ I_sale   |   Σ V_malla = 0' },
  { group: 'Circuitos AC', name: 'Reactancia capacitiva', expr: 'Xc = 1 / (2 · π · f · C)' },
  { group: 'Circuitos AC', name: 'Reactancia inductiva', expr: 'Xl = 2 · π · f · L' },
  { group: 'Circuitos AC', name: 'Corte filtro RC (paso bajo)', expr: 'τ = R · C   |   fc = 1 / (2 · π · R · C)' },
  { group: 'Circuitos AC', name: 'Resonancia RLC serie', expr: 'f0 = 1 / (2 · π · √(L · C))' },
  { group: 'Potencia AC', name: 'Triángulo de potencias', expr: 'S = √(P² + Q²)   |   FP = cos(φ) = P / S' },
  { group: 'Laplace', name: 'Escalón / Rampa', expr: 'L{1} = 1/s   |   L{t} = 1/s²' },
  { group: 'Laplace', name: 'Exponencial decreciente', expr: 'L{e^(-a·t)} = 1 / (s + a)' },
  { group: 'Laplace', name: 'Seno / Coseno', expr: 'L{sin(ωt)} = ω/(s²+ω²)   |   L{cos(ωt)} = s/(s²+ω²)' },
];

export const SI_PREFIXES = [
  { sym: 'p', name: 'pico', exp: '10⁻¹²' },
  { sym: 'n', name: 'nano', exp: '10⁻⁹' },
  { sym: 'µ', name: 'micro', exp: '10⁻⁶' },
  { sym: 'm', name: 'mili', exp: '10⁻³' },
  { sym: '—', name: 'unidad', exp: '10⁰' },
  { sym: 'k', name: 'kilo', exp: '10³' },
  { sym: 'M', name: 'mega', exp: '10⁶' },
  { sym: 'G', name: 'giga', exp: '10⁹' },
];
