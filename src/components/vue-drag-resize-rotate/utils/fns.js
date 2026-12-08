// 函数类型
export function isFunction(func) {
  return typeof func === "function" || Object.prototype.toString.call(func) === "[object Function]";
}

// 对齐栅格
export function snapToGrid(grid, pendingX, pendingY, scale = 1) {
  const x = Math.round(pendingX / scale / grid[0]) * grid[0];
  const y = Math.round(pendingY / scale / grid[1]) * grid[1];
  return [x, y];
}

export function computeWidth(parentWidth, left, right) {
  return parentWidth - left - right;
}

export function computeHeight(parentHeight, top, bottom) {
  return parentHeight - top - bottom;
}

// 边界限制
export function restrictToBounds(value, min, max) {
  if (min !== null && value < min) {
    return min;
  }
  if (max !== null && max < value) {
    return max;
  }
  return value;
}

// 返回相对于参考点旋转后的坐标
export function rotatedPoint(originX, originY, offsetX, offsetY, rotate) {
  const rad = (Math.PI / 180) * rotate;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  let x = offsetX - originX;
  let y = offsetY - originY;
  return {
    x: x * cos - y * sin + originX,
    y: x * sin + y * cos + originY
  };
}

// 根据相对坐标返回角度，正方形为顺时针
export function getAngle(x, y) {
  let theta = Math.atan2(y, x); // 正切转弧度
  theta = Math.round((180 / Math.PI) * theta); // 弧度转角度
  if (theta < 0) theta = 360 + theta; // 控制角度在0~360度
  return theta; // 返回角度
}

/**
 * 计算缩放后保持锚点位置不变的 left/top。
 * anchorX / anchorY 取值 -1、0、1，表示锚点相对中心的方向。
 */
export function resizeWithAnchor(rect, newWidth, newHeight, anchorX, anchorY, rotate = 0) {
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const anchor = rotatedPoint(
    centerX,
    centerY,
    centerX + (anchorX * rect.width) / 2,
    centerY + (anchorY * rect.height) / 2,
    rotate
  );
  const offset = rotatedPoint(0, 0, (anchorX * newWidth) / 2, (anchorY * newHeight) / 2, rotate);
  return {
    left: anchor.x - offset.x - newWidth / 2,
    top: anchor.y - offset.y - newHeight / 2
  };
}
