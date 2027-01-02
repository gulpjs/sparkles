import assert from "node:assert";
import { afterEach, beforeEach, describe, it } from "node:test";

import sparkles, { exists, SparklesEmitter } from "../index.js";

const storeSymbol = Symbol.for("sparkles:store");
const namespaceSymbol = Symbol.for("sparkles:namespace");

describe("sparkles()", function () {
  let ee = undefined;

  afterEach(function () {
    ee.remove();
    delete globalThis[storeSymbol];
  });

  describe("behavior on global", function () {
    it("will attach the sparkles store namespace to global", function () {
      ee = sparkles();
      assert.ok(globalThis[storeSymbol]);
    });

    it("will attach an event emitter to the sparkles store default namespace", function () {
      ee = sparkles();
      assert.ok(
        globalThis[storeSymbol][namespaceSymbol] instanceof SparklesEmitter,
      );
    });

    it("removes the event emitter from the store when remove is called", function () {
      ee = sparkles();
      ee.on("test", function () {});
      ee.remove();
      assert.strictEqual(globalThis[storeSymbol][namespaceSymbol], undefined);
    });

    it("does not show up when enumerating the global object", function () {
      ee = sparkles();
      assert.strictEqual(Object.keys(globalThis).includes(storeSymbol), false);
    });
  });

  it("should get the default emitter if namespace is not specified", function () {
    ee = sparkles();
    assert.ok(ee instanceof SparklesEmitter);
    assert.strictEqual(sparkles(), ee);
  });

  it("should get an emitter for a specified namespace", function () {
    ee = sparkles("ns1");
    assert.ok(ee instanceof SparklesEmitter);

    assert.notStrictEqual(sparkles(), ee);

    const ns1 = sparkles("ns1");
    assert.strictEqual(ns1, ee);
    ns1.remove();

    const ns2 = sparkles("ns2");
    assert.notStrictEqual(ns2, ee);
    ns2.remove();
  });

  it("should remove and re-create emitter in the store", function () {
    const ee0 = sparkles();
    const ee1 = sparkles("ns1");

    ee0.remove();
    assert.notStrictEqual(sparkles(), ee0);
    assert.strictEqual(sparkles("ns1"), ee1);

    ee1.remove();
    assert.notStrictEqual(sparkles("ns1"), ee1);
  });
});

describe("exists()", function () {
  afterEach(function () {
    delete globalThis[storeSymbol];
  });

  it("checks if a namespace has been defined", function () {
    assert.strictEqual(exists("test"), false);
    const ee = sparkles("test");
    assert.strictEqual(exists("test"), true);
    ee.remove();
    assert.strictEqual(exists("test"), false);
  });
});

describe("namespace", function () {
  beforeEach(function () {
    globalThis[storeSymbol] = {};
  });

  afterEach(function () {
    delete globalThis[storeSymbol];
  });

  it("should use an EE from sparkles namespace if it already exists", async () => {
    const ee = (globalThis[storeSymbol][namespaceSymbol] =
      new SparklesEmitter());
    ee.custom = "ee";

    const { default: sparkles } = await import("../index.js");
    const ee2 = sparkles();

    assert.strictEqual(ee2.custom, "ee");
  });

  it("should allow custom namespaces", async () => {
    const ee = (globalThis[storeSymbol].customNamespace =
      new SparklesEmitter());
    ee.custom = true;

    const { default: sparkles } = await import("../index.js");
    const ee2 = sparkles("customNamespace");

    assert.strictEqual(ee2.custom, true);
  });
});
