#!/usr/bin/env node
import path from 'path';
import { pathToFileURL } from 'url';

let JSDOMClass = null;
async function getJSDOM() {
  if (!JSDOMClass) {
    const mod = await import('jsdom');
    JSDOMClass = mod.JSDOM;
  }
  return JSDOMClass;
}

export async function runDirectToolTest(tool, rootDir = process.cwd()) {
  if (!tool.sourceFile) {
    return {
      status: 'BLOCKED',
      method: 'direct-jsdom',
      casesExecuted: 0,
      error: `Source file missing: tools/${tool.slug}.js`
    };
  }
  if (tool.status === 'pending') {
    return {
      status: 'BLOCKED',
      method: 'direct-jsdom',
      casesExecuted: 0,
      error: 'Tool status is pending in tools_catalog.json'
    };
  }

  const JSDOM = await getJSDOM();
  const dom = new JSDOM('<!doctype html><html><body><div id="tool-root"></div></body></html>', {
    url: `https://toolsmaya.com/?tool=${tool.slug}`
  });

  // Lightweight 2D canvas mock for jsdom so canvas-based tools can be tested directly
  dom.window.HTMLCanvasElement.prototype.getContext = function () {
    return {
      fillRect: () => {}, clearRect: () => {}, strokeRect: () => {},
      fillText: () => {}, strokeText: () => {}, measureText: () => ({ width: 10 }),
      beginPath: () => {}, closePath: () => {}, moveTo: () => {}, lineTo: () => {},
      arc: () => {}, arcTo: () => {}, rect: () => {}, clip: () => {}, fill: () => {}, stroke: () => {},
      save: () => {}, restore: () => {}, scale: () => {}, rotate: () => {}, translate: () => {},
      drawImage: () => {}, createImageData: (w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4) }),
      getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4) }),
      putImageData: () => {}, setTransform: () => {},
      setLineDash: () => {}, getLineDash: () => [],
      quadraticCurveTo: () => {}, bezierCurveTo: () => {}, roundRect: () => {},
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
      createPattern: () => ({})
    };
  };
  dom.window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgo=';
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};

  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevLocation = globalThis.location;
  const prevLocalStorage = globalThis.localStorage;

  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.location = dom.window.location;

  // Mock localStorage & clipboard in jsdom
  const memStore = new Map();
  const mockStorage = {
    getItem: (k) => (memStore.has(String(k)) ? memStore.get(String(k)) : null),
    setItem: (k, v) => memStore.set(String(k), String(v)),
    removeItem: (k) => memStore.delete(String(k)),
    clear: () => memStore.clear()
  };
  Object.defineProperty(dom.window, 'localStorage', { value: mockStorage, configurable: true });
  globalThis.localStorage = mockStorage;
  if (!dom.window.navigator.clipboard) {
    Object.defineProperty(dom.window.navigator, 'clipboard', {
      value: { writeText: async () => {}, readText: async () => '' },
      configurable: true
    });
  }
  if (globalThis.navigator && !globalThis.navigator.clipboard) {
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      value: { writeText: async () => {}, readText: async () => '' },
      configurable: true
    });
  }
  globalThis.alert = () => {};
  globalThis.confirm = () => true;
  globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  globalThis.Image = dom.window.Image;
  globalThis.Node = dom.window.Node;
  globalThis.XMLSerializer = dom.window.XMLSerializer;
  globalThis.history = dom.window.history;
  globalThis.MutationObserver = dom.window.MutationObserver || class { observe() {} disconnect() {} takeRecords() { return []; } };
  const MockAudioContext = class {
    constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
    createOscillator() { return { type: 'sine', frequency: { value: 440, setValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
    createGain() { return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} }; }
    createBuffer() { return { getChannelData: () => new Float32Array(1) }; }
    createBufferSource() { return { buffer: null, connect() {}, start() {}, stop() {} }; }
    resume() { return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
  };
  dom.window.AudioContext = dom.window.AudioContext || MockAudioContext;
  dom.window.webkitAudioContext = dom.window.webkitAudioContext || MockAudioContext;
  globalThis.AudioContext = dom.window.AudioContext;
  dom.window.alert = () => {};
  dom.window.confirm = () => true;
  dom.window.open = () => ({ document: dom.window.document, focus: () => {}, print: () => {}, close: () => {}, addEventListener: () => {}, removeEventListener: () => {} });

  const errors = [];
  const onError = (e) => errors.push(e?.message || String(e));
  dom.window.addEventListener('error', onError);

  try {
    const absPath = path.join(rootDir, tool.sourceFile);
    const mod = await import(`${pathToFileURL(absPath).href}?t=${Date.now()}`);
    const mountFn = mod.mount || mod.default;

    if (typeof mountFn !== 'function') {
      return {
        status: 'FAIL',
        method: 'direct-jsdom',
        casesExecuted: 1,
        error: 'No mount() or default export function found'
      };
    }

    const container = dom.window.document.getElementById('tool-root');
    await mountFn(container, { slug: tool.slug, tool });

    if (!container.innerHTML || container.innerHTML.trim().length < 10) {
      return {
        status: 'FAIL',
        method: 'direct-jsdom',
        casesExecuted: 1,
        error: 'Tool mounted but rendered empty UI'
      };
    }

    // Exercise inputs and buttons safely
    let interactions = 0;
    const inputs = container.querySelectorAll('input:not([type="file"]):not([type="hidden"]), textarea');
    for (const inp of inputs) {
      if (inp.type === 'number') inp.value = '10';
      else if (inp.type === 'email') inp.value = 'test@example.com';
      else if (inp.type === 'url') inp.value = 'https://example.com';
      else if (!inp.value) inp.value = 'test';
      inp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      inp.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      interactions++;
    }

    const buttons = container.querySelectorAll('button');
    for (const btn of buttons) {
      if (btn.disabled) continue;
      btn.click();
      interactions++;
    }

    if (errors.length > 0) {
      return {
        status: 'FAIL',
        method: 'direct-jsdom',
        casesExecuted: 1 + interactions,
        error: `Runtime error(s): ${errors.join('; ')}`
      };
    }

    return {
      status: 'SMOKE PASS',
      method: 'direct-jsdom-smoke-only',
      casesExecuted: 1 + interactions,
      error: null
    };
  } catch (err) {
    return {
      status: 'FAIL',
      method: 'direct-jsdom',
      casesExecuted: 1,
      error: err?.message || String(err)
    };
  } finally {
    dom.window.removeEventListener('error', onError);
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.location = prevLocation;
    globalThis.localStorage = prevLocalStorage;
    dom.window.close();
  }
}
