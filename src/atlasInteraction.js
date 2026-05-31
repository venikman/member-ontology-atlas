import { hitTestLabelTargets } from "./atlasLabels.js";

function activationFromPointHit(pointHit, selectionTool) {
  if (!pointHit?.record) {
    return null;
  }

  if (selectionTool === "pin") {
    return {
      type: "pin-record",
      record: pointHit.record,
      point: pointHit.point ?? null
    };
  }

  return {
    type: "select-record",
    record: pointHit.record,
    point: pointHit.point ?? null
  };
}

export function resolveCanvasActivation({
  point,
  labelTargets = [],
  getPointHit,
  selectionTool = "explore",
  preferPointHit = false
}) {
  if (preferPointHit) {
    const pointActivation = activationFromPointHit(getPointHit?.() ?? null, selectionTool);
    if (pointActivation) {
      return pointActivation;
    }
  }

  const labelHit = hitTestLabelTargets(point, labelTargets);
  if (labelHit) {
    return {
      type: "cluster-label",
      clusterIndex: labelHit.clusterIndex,
      groupId: labelHit.groupId,
      labelId: labelHit.labelId,
      label: labelHit.label
    };
  }

  return activationFromPointHit(preferPointHit ? null : getPointHit?.(), selectionTool) ?? { type: "empty" };
}
