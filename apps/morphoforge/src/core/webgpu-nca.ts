import { NCA_COMPUTE_WGSL, RAYMARCH_SSS_WGSL } from './wgsl-shaders';
interface GpuQueueLike { writeBuffer: (b: unknown, o: number, d: Float32Array | Uint32Array) => void; submit: (c: unknown[]) => void; }
interface GpuDeviceLike {
  queue: GpuQueueLike;
  createBuffer: (d: { size: number; usage: number }) => unknown;
  createShaderModule: (d: { code: string }) => unknown;
  createComputePipeline: (d: unknown) => { getBindGroupLayout: (i: number) => unknown };
  createRenderPipeline: (d: unknown) => { getBindGroupLayout: (i: number) => unknown };
  createBindGroup: (d: unknown) => unknown;
  createCommandEncoder: () => { beginComputePass: () => { setPipeline: (p: unknown) => void; setBindGroup: (i: number, g: unknown) => void; dispatchWorkgroups: (x: number, y: number, z: number) => void; end: () => void }; beginRenderPass: (d: unknown) => { setPipeline: (p: unknown) => void; setBindGroup: (i: number, g: unknown) => void; draw: (v: number) => void; end: () => void }; finish: () => unknown };
  destroy: () => void;
}
interface GpuCtxLike { configure: (d: { device: GpuDeviceLike; format: string; alphaMode: string }) => void; getCurrentTexture: () => { createView: () => unknown }; }
interface GpuNavLike { gpu?: { requestAdapter: () => Promise<{ requestDevice: () => Promise<GpuDeviceLike> } | null>; getPreferredCanvasFormat: () => string } }
export interface WebGpuHandle { stepAndRender: (genome: Float32Array, yaw: number, pitch: number, stress: boolean, cutActive: boolean, cutX: number, time: number) => void; dispose: () => void; }
export async function tryInitWebGpu(canvas: HTMLCanvasElement): Promise<WebGpuHandle | null> {
  const nav = navigator as unknown as GpuNavLike;
  if (!nav.gpu) return null;
  try {
    const adapter = await nav.gpu.requestAdapter(); if (!adapter) return null;
    const device = await adapter.requestDevice();
    const ctx = canvas.getContext('webgpu') as unknown as GpuCtxLike | null;
    if (!ctx) { device.destroy(); return null; }
    const format = nav.gpu.getPreferredCanvasFormat();
    ctx.configure({ device, format, alphaMode: 'opaque' });
    const volBytes = 32 * 32 * 32 * 16 * 4;
    const bufA = device.createBuffer({ size: volBytes, usage: 0x0080 | 0x0008 });
    const bufB = device.createBuffer({ size: volBytes, usage: 0x0080 | 0x0008 });
    const genomeBuf = device.createBuffer({ size: 64, usage: 0x0080 | 0x0008 });
    const paramBuf = device.createBuffer({ size: 16, usage: 0x0040 | 0x0008 });
    const camBuf = device.createBuffer({ size: 16, usage: 0x0040 | 0x0008 });
    const seedVol = new Float32Array(32 * 32 * 32 * 16);
    for (let z = 12; z < 20; z++) for (let y = 12; y < 20; y++) for (let x = 12; x < 20; x++) {
      const b = ((z * 32 + y) * 32 + x) * 16; seedVol[b] = 1.0; seedVol[b + 1] = 0.6; seedVol[b + 2] = 0.5; seedVol[b + 3] = 0.3;
    }
    device.queue.writeBuffer(bufA, 0, seedVol);
    const cPipe = device.createComputePipeline({ layout: 'auto', compute: { module: device.createShaderModule({ code: NCA_COMPUTE_WGSL }), entryPoint: 'main' } });
    const rPipe = device.createRenderPipeline({ layout: 'auto', vertex: { module: device.createShaderModule({ code: RAYMARCH_SSS_WGSL }), entryPoint: 'vs' }, fragment: { module: device.createShaderModule({ code: RAYMARCH_SSS_WGSL }), entryPoint: 'fs', targets: [{ format }] }, primitive: { topology: 'triangle-list' } });
    const cBgAB = device.createBindGroup({ layout: cPipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: bufA } }, { binding: 1, resource: { buffer: bufB } }, { binding: 2, resource: { buffer: genomeBuf } }, { binding: 3, resource: { buffer: paramBuf } }] });
    const cBgBA = device.createBindGroup({ layout: cPipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: bufB } }, { binding: 1, resource: { buffer: bufA } }, { binding: 2, resource: { buffer: genomeBuf } }, { binding: 3, resource: { buffer: paramBuf } }] });
    const rBgA = device.createBindGroup({ layout: rPipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: bufA } }, { binding: 1, resource: { buffer: camBuf } }] });
    const rBgB = device.createBindGroup({ layout: rPipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: bufB } }, { binding: 1, resource: { buffer: camBuf } }] });
    let step = 0;
    return {
      stepAndRender: (genome, yaw, pitch, stress, cutActive, cutX, time) => {
        device.queue.writeBuffer(genomeBuf, 0, genome);
        const pArr = new ArrayBuffer(16); const pv = new DataView(pArr); pv.setUint32(0, step, true); pv.setFloat32(4, cutX, true); pv.setUint32(8, cutActive ? 1 : 0, true);
        device.queue.writeBuffer(paramBuf, 0, new Uint32Array(pArr));
        device.queue.writeBuffer(camBuf, 0, new Float32Array([yaw, pitch, stress ? 1.0 : 0.0, time]));
        const enc = device.createCommandEncoder();
        const cp = enc.beginComputePass(); cp.setPipeline(cPipe); cp.setBindGroup(0, step % 2 === 0 ? cBgAB : cBgBA); cp.dispatchWorkgroups(8, 8, 8); cp.end();
        const rp = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), clearValue: { r: 0.04, g: 0.055, b: 0.08, a: 1 }, loadOp: 'clear', storeOp: 'store' }] });
        rp.setPipeline(rPipe); rp.setBindGroup(0, step % 2 === 0 ? rBgB : rBgA); rp.draw(3); rp.end();
        device.queue.submit([enc.finish()]); step++;
      },
      dispose: () => device.destroy(),
    };
  } catch { return null; }
}
