export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function labelFontSize(cameraZoom) {
  return clamp(15 + cameraZoom * 1.25, 15, 24);
}

export function makeLabelHitTarget({ clusterIndex, groupId, labelId, label, screen, cameraZoom, textWidth }) {
  const fontSize = labelFontSize(cameraZoom);
  const paddingX = Math.max(10, fontSize * 0.42);
  const paddingY = Math.max(7, fontSize * 0.3);
  const halfWidth = textWidth / 2 + paddingX;
  const halfHeight = fontSize / 2 + paddingY;

  return {
    clusterIndex,
    groupId,
    labelId,
    label,
    left: screen.x - halfWidth,
    right: screen.x + halfWidth,
    top: screen.y - halfHeight,
    bottom: screen.y + halfHeight
  };
}

export function hitTestLabelTargets(point, targets) {
  for (let index = targets.length - 1; index >= 0; index -= 1) {
    const target = targets[index];
    if (point.x >= target.left && point.x <= target.right && point.y >= target.top && point.y <= target.bottom) {
      return target;
    }
  }
  return null;
}
