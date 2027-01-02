import { EventEmitter } from "events";

const sparklesNamespace = "store@sparkles";
const defaultNamespace = "default";

export class SparklesEmitter extends EventEmitter {
  #store;
  #namespace;

  constructor(store, namespace) {
    super();
    this.setMaxListeners(0);

    this.#store = store;
    this.#namespace = namespace;
  }

  remove() {
    this.removeAllListeners();
    delete this.#store[this.#namespace];
  }
}

function getStore() {
  let store = globalThis[sparklesNamespace];

  if (!store) {
    Object.defineProperty(globalThis, sparklesNamespace, {
      value: {},
      enumerable: false,
      configurable: true,
    });
    store = globalThis[sparklesNamespace];
  }

  return store;
}

export default function getEmitter(namespace) {
  const store = getStore();

  namespace = namespace || defaultNamespace;

  let ee = store[namespace];

  if (!ee) {
    ee = store[namespace] = new SparklesEmitter(store, namespace);
  }

  return ee;
}

export function exists(namespace) {
  const store = getStore();

  return !!store[namespace];
}
