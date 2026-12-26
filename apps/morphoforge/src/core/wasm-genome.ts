export const GENOME_LEN = 16;
export const ARCHIVE_SIDE = 6;
export const ARCHIVE_SLOTS = ARCHIVE_SIDE * ARCHIVE_SIDE;
export type SpeciesId = 'reptador' | 'saltador' | 'nadador' | 'coralina';
export interface SpeciesSpec { id: SpeciesId; name: string; weights: number[]; color: string; }
export const SPECIES: SpeciesSpec[] = [
  { id: 'reptador', name: 'Reptador Peristáltico', color: '#e86a33', weights: [0.75,-0.25,0.45,-0.35,0.62,-0.18,0.88,0.22,0.52,-0.40,0.34,0.70,0.18,-0.28,0.66,0.41] },
  { id: 'saltador', name: 'Saltador Bípedo Blando', color: '#35b59a', weights: [-0.42,0.85,0.18,-0.62,0.35,0.78,-0.24,0.65,-0.55,0.72,0.12,-0.48,0.84,0.31,-0.22,0.58] },
  { id: 'nadador', name: 'Nadador Ondulante', color: '#5d98e8', weights: [0.30,0.15,-0.82,0.64,-0.20,0.92,0.12,-0.54,0.88,-0.15,0.74,0.26,-0.38,0.69,0.24,-0.61] },
  { id: 'coralina', name: 'Colonia Ósea Coralina', color: '#e4b04a', weights: [0.95,0.65,0.55,-0.12,0.80,-0.45,0.22,0.38,0.68,0.52,-0.26,0.44,0.90,-0.55,0.42,0.15] },
];
const WASM_BYTES = new Uint8Array([0,97,115,109,1,0,0,0,1,17,2,96,5,127,127,127,127,125,0,96,4,127,127,127,125,1,127,2,15,1,3,101,110,118,6,109,101,109,111,114,121,2,0,4,3,3,2,0,1,7,22,2,9,99,114,111,115,115,111,118,101,114,0,0,6,109,117,116,97,116,101,0,1,10,202,1,2,80,2,2,127,1,125,67,0,0,128,63,32,4,147,33,7,65,0,33,5,2,64,3,64,32,5,32,3,78,13,1,32,5,65,2,116,33,6,32,2,32,6,106,32,0,32,6,106,42,2,0,32,4,148,32,1,32,6,106,42,2,0,32,7,148,146,56,2,0,32,5,65,1,106,33,5,12,0,11,11,11,119,2,2,127,1,125,65,0,33,4,2,64,3,64,32,4,32,1,78,13,1,32,2,65,141,204,229,0,108,65,223,230,187,227,3,106,33,2,32,0,32,4,65,2,116,106,33,5,32,2,65,255,255,3,113,179,67,0,0,0,71,149,67,0,0,128,63,147,32,3,148,32,5,42,2,0,146,33,6,32,6,67,0,0,128,63,150,33,6,32,6,67,0,0,128,191,151,33,6,32,5,32,6,56,2,0,32,4,65,1,106,33,4,12,0,11,11,32,2,11]);
interface WasmExports { crossover: (a: number, b: number, d: number, len: number, alpha: number) => void; mutate: (d: number, len: number, seed: number, rate: number) => number; }
export interface ArchiveCell { fitness: number; filled: boolean; slot: number; }
export class WasmGenomeKernel {
  readonly memory: WebAssembly.Memory;
  readonly heap: Float32Array;
  readonly activeOff = 0;
  readonly speciesAOff = GENOME_LEN;
  readonly speciesBOff = GENOME_LEN * 2;
  readonly archiveBaseOff = GENOME_LEN * 4;
  readonly isWasmNative: boolean;
  private readonly exports: WasmExports | null;
  private seed = 0x51a7c3;
  readonly meta: ArchiveCell[] = Array.from({ length: ARCHIVE_SLOTS }, (_, slot) => ({ fitness: -1, filled: false, slot }));
  constructor() {
    this.memory = new WebAssembly.Memory({ initial: 4 });
    this.heap = new Float32Array(this.memory.buffer);
    let ex: WasmExports | null = null;
    try {
      if (typeof WebAssembly.validate === 'function' && WebAssembly.validate(WASM_BYTES)) {
        const mod = new WebAssembly.Module(WASM_BYTES);
        const inst = new WebAssembly.Instance(mod, { env: { memory: this.memory } });
        ex = inst.exports as unknown as WasmExports;
      }
    } catch { ex = null; }
    this.exports = ex;
    this.isWasmNative = ex !== null;
    this.loadSpecies(SPECIES[0].id, this.activeOff);
    this.loadSpecies(SPECIES[0].id, this.speciesAOff);
    this.loadSpecies(SPECIES[1].id, this.speciesBOff);
  }
  loadSpecies(id: SpeciesId, floatOffset: number): void {
    const sp = SPECIES.find((s) => s.id === id) ?? SPECIES[0];
    for (let i = 0; i < GENOME_LEN; i++) this.heap[floatOffset + i] = sp.weights[i];
  }
  crossover(aOff: number, bOff: number, dstOff: number, alpha: number): void {
    if (this.exports) { this.exports.crossover(aOff * 4, bOff * 4, dstOff * 4, GENOME_LEN, alpha); return; }
    for (let i = 0; i < GENOME_LEN; i++) this.heap[dstOff + i] = this.heap[aOff + i] * alpha + this.heap[bOff + i] * (1 - alpha);
  }
  mutate(dstOff: number, rate: number): void {
    if (this.exports) { this.seed = this.exports.mutate(dstOff * 4, GENOME_LEN, this.seed, rate) >>> 0; return; }
    for (let i = 0; i < GENOME_LEN; i++) {
      this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
      const d = ((this.seed & 0xffff) / 32768 - 1) * rate;
      this.heap[dstOff + i] = Math.max(-1, Math.min(1, this.heap[dstOff + i] + d));
    }
  }
  getView(floatOffset: number): Float32Array {
    return this.heap.subarray(floatOffset, floatOffset + GENOME_LEN);
  }
  archiveSlotOff(slot: number): number { return this.archiveBaseOff + slot * GENOME_LEN; }
  recordElite(dispNorm: number, complexityNorm: number, fitness: number, srcOff: number): boolean {
    const cx = Math.max(0, Math.min(ARCHIVE_SIDE - 1, Math.floor(dispNorm * ARCHIVE_SIDE)));
    const cy = Math.max(0, Math.min(ARCHIVE_SIDE - 1, Math.floor(complexityNorm * ARCHIVE_SIDE)));
    const slot = cy * ARCHIVE_SIDE + cx;
    const cell = this.meta[slot];
    if (!cell.filled || fitness > cell.fitness) {
      cell.filled = true; cell.fitness = fitness;
      const dst = this.archiveSlotOff(slot);
      for (let i = 0; i < GENOME_LEN; i++) this.heap[dst + i] = this.heap[srcOff + i];
      return true;
    }
    return false;
  }
  loadElite(slot: number): void {
    if (!this.meta[slot]?.filled) return;
    const src = this.archiveSlotOff(slot);
    for (let i = 0; i < GENOME_LEN; i++) this.heap[this.activeOff + i] = this.heap[src + i];
  }
}
