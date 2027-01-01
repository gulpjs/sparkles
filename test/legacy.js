import assert from "node:assert";
import { afterEach, beforeEach, describe, it } from "node:test";
import { EventEmitter } from "node:events";

import sparkles, { exists } from "../legacy.js";

var storeNamespace = "store@sparkles";
var defaultNamespace = "default";

describe("legacy: sparkles()", function () {
  var ee;

  afterEach(function () {
    ee.remove();
    delete global[storeNamespace];
  });

  describe("behavior on global", function () {
    it("will attach the sparkles store namespace to global", function () {
      ee = sparkles();
      assert.ok(global[storeNamespace]);
    });

    it("will attach an event emitter to the sparkles store default namespace", function () {
      ee = sparkles();
      assert.ok(
        global[storeNamespace][defaultNamespace] instanceof EventEmitter,
      );
    });

    it("removes the event emitter from the store when remove is called", function () {
      ee = sparkles();
      ee.on("test", function () {});
      ee.remove();
      assert.strictEqual(global[storeNamespace][defaultNamespace], undefined);
    });

    it("does not show up when enumerating the global object", function () {
      ee = sparkles();
      assert.strictEqual(Object.keys(global).includes(storeNamespace), false);
    });
  });

  it("should get the default emitter if namespace is not specified", function () {
    ee = sparkles();
    assert.ok(ee instanceof EventEmitter);

    assert.strictEqual(sparkles(), ee);
  });

  it("should get an emitter for a specified namespace", function () {
    ee = sparkles("ns1");
    assert.ok(ee instanceof EventEmitter);

    assert.notStrictEqual(sparkles(), ee);

    var ns1 = sparkles("ns1");
    assert.strictEqual(ns1, ee);
    ns1.remove();

    var ns2 = sparkles("ns2");
    assert.notStrictEqual(ns2, ee);
    ns2.remove();
  });

  it("should remove and re-create emitter in the store", function () {
    var ee0 = sparkles();
    var ee1 = sparkles("ns1");

    ee0.remove();
    assert.notStrictEqual(sparkles(), ee0);
    assert.strictEqual(sparkles("ns1"), ee1);

    ee1.remove();
    assert.notStrictEqual(sparkles("ns1"), ee1);
  });
});

describe("legacy: exists()", function () {
  afterEach(function () {
    delete global[storeNamespace];
  });

  it("checks if a namespace has been defined", function () {
    assert.strictEqual(exists("test"), false);
    var ee = sparkles("test");
    assert.strictEqual(exists("test"), true);
    ee.remove();
    assert.strictEqual(exists("test"), false);
  });
});

describe("legacy: namespace", function () {
  beforeEach(function () {
    global[storeNamespace] = {};
  });

  afterEach(function () {
    delete global[storeNamespace];
  });

  it("should use an EE from sparkles namespace if it already exists", async () => {
    var ee = (global[storeNamespace][defaultNamespace] = new EventEmitter());
    ee.custom = "ee";

    var { default: sparkles } = await import("../legacy.js");
    var ee2 = sparkles();

    assert.strictEqual(ee2.custom, "ee");
  });

  it("should allow custom namespaces", async () => {
    var ee = (global[storeNamespace].customNamespace = new EventEmitter());
    ee.custom = true;

    var { default: sparkles } = await import("../legacy.js");
    var ee2 = sparkles("customNamespace");

    assert.strictEqual(ee2.custom, true);
  });
});
