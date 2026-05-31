import assert from "node:assert/strict";
import test from "node:test";
import { hitTestLabelTargets, labelFontSize, makeLabelHitTarget } from "./atlasLabels.js";

test("label hit targets cover the rendered label center and padding", () => {
  const target = makeLabelHitTarget({
    clusterIndex: 8,
    groupId: "topic:network",
    labelId: "label:network",
    label: "Provider network",
    screen: { x: 420, y: 240 },
    cameraZoom: 2,
    textWidth: 138
  });

  assert.equal(target.clusterIndex, 8);
  assert.equal(target.groupId, "topic:network");
  assert.equal(target.labelId, "label:network");
  assert.equal(target.label, "Provider network");
  assert.ok(target.left < 420);
  assert.ok(target.right > 420);
  assert.ok(target.top < 240);
  assert.ok(target.bottom > 240);
  assert.equal(hitTestLabelTargets({ x: 420, y: 240 }, [target]), target);
  assert.equal(hitTestLabelTargets({ x: target.right + 1, y: 240 }, [target]), null);
});

test("label hit testing chooses the topmost drawn label when targets overlap", () => {
  const lower = makeLabelHitTarget({
    clusterIndex: 1,
    label: "Benefit design",
    screen: { x: 100, y: 100 },
    cameraZoom: 1,
    textWidth: 120
  });
  const upper = makeLabelHitTarget({
    clusterIndex: 2,
    label: "Claims history",
    screen: { x: 110, y: 100 },
    cameraZoom: 1,
    textWidth: 120
  });

  assert.equal(hitTestLabelTargets({ x: 105, y: 100 }, [lower, upper]), upper);
});

test("grouping label click resolves to the cluster index used for selection", () => {
  const target = makeLabelHitTarget({
    clusterIndex: 18,
    groupId: "topic:interoperability",
    labelId: "label:interoperability",
    label: "Interoperability",
    screen: { x: 800, y: 702 },
    cameraZoom: 2.75,
    textWidth: 132
  });

  const selectedLabel = hitTestLabelTargets({ x: 800, y: 702 }, [target]);

  assert.equal(selectedLabel?.clusterIndex, 18);
  assert.equal(selectedLabel?.groupId, "topic:interoperability");
  assert.equal(selectedLabel?.labelId, "label:interoperability");
  assert.equal(selectedLabel?.label, "Interoperability");
});

test("grouping label hit targets also resolve from the viewport center", () => {
  const viewportCenter = { x: 512, y: 384 };
  const target = makeLabelHitTarget({
    clusterIndex: 12,
    label: "Respiratory",
    screen: viewportCenter,
    cameraZoom: 4,
    textWidth: 92
  });

  assert.equal(hitTestLabelTargets(viewportCenter, [target])?.clusterIndex, 12);
});

test("label font size scales within the same bounds used by the renderer", () => {
  assert.equal(labelFontSize(-1), 15);
  assert.equal(labelFontSize(100), 24);
  assert.ok(labelFontSize(3) > labelFontSize(1));
});
