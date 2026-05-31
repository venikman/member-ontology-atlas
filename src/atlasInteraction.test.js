import assert from "node:assert/strict";
import test from "node:test";
import { resolveCanvasActivation } from "./atlasInteraction.js";

const labelTarget = {
  clusterIndex: 3,
  groupId: "topic:claims",
  labelId: "label:claims",
  label: "Claims history",
  left: 90,
  right: 190,
  top: 80,
  bottom: 120
};

test("canvas activation treats visible labels as first-class click targets", () => {
  let pointHitCalled = false;
  const activation = resolveCanvasActivation({
    point: { x: 120, y: 100 },
    labelTargets: [labelTarget],
    getPointHit: () => {
      pointHitCalled = true;
      return { record: { id: "MBR-0000042" } };
    }
  });

  assert.equal(activation.type, "cluster-label");
  assert.equal(activation.clusterIndex, 3);
  assert.equal(activation.groupId, "topic:claims");
  assert.equal(activation.labelId, "label:claims");
  assert.equal(activation.label, "Claims history");
  assert.equal(pointHitCalled, false);
});

test("canvas activation lets visible point hits win when high zoom asks for point priority", () => {
  const record = { id: "MBR-0000042" };
  const activation = resolveCanvasActivation({
    point: { x: 120, y: 100 },
    labelTargets: [labelTarget],
    getPointHit: () => ({ record }),
    preferPointHit: true
  });

  assert.equal(activation.type, "select-record");
  assert.equal(activation.record, record);
});

test("canvas activation selects or pins records outside labels", () => {
  const record = { id: "MBR-0000042" };
  const selected = resolveCanvasActivation({
    point: { x: 220, y: 100 },
    labelTargets: [labelTarget],
    getPointHit: () => ({ record, point: { x: 220, y: 100 } })
  });
  const pinned = resolveCanvasActivation({
    point: { x: 220, y: 100 },
    labelTargets: [labelTarget],
    getPointHit: () => ({ record }),
    selectionTool: "pin"
  });

  assert.equal(selected.type, "select-record");
  assert.equal(selected.record, record);
  assert.equal(pinned.type, "pin-record");
  assert.equal(pinned.record, record);
});

test("canvas activation returns empty when no label or point is hit", () => {
  const activation = resolveCanvasActivation({
    point: { x: 220, y: 100 },
    labelTargets: [labelTarget],
    getPointHit: () => null
  });

  assert.deepEqual(activation, { type: "empty" });
});
