import { describe, expect, it } from "vitest";
import {
  computeHeight,
  computeWidth,
  getAngle,
  isFunction,
  resizeWithAnchor,
  restrictToBounds,
  rotatedPoint,
  snapToGrid
} from "../../src/components/vue-drag-resize-rotate/utils/fns";

describe("fns", () => {
  describe("isFunction", () => {
    it("对函数类型返回 true", () => {
      expect(isFunction(function () {})).toBe(true);
      expect(isFunction(() => {})).toBe(true);
      expect(isFunction(async () => {})).toBe(true);
      expect(isFunction(function* () {})).toBe(true);
      expect(isFunction(class {})).toBe(true);
      expect(isFunction(new Proxy(function () {}, {}))).toBe(true);
    });

    it("对非函数类型返回 false", () => {
      expect(isFunction(undefined)).toBe(false);
      expect(isFunction(null)).toBe(false);
      expect(isFunction(true)).toBe(false);
      expect(isFunction(0)).toBe(false);
      expect(isFunction("test")).toBe(false);
      expect(isFunction({})).toBe(false);
      expect(isFunction([])).toBe(false);
      expect(isFunction(new Date())).toBe(false);
      expect(isFunction(Symbol("s"))).toBe(false);
    });
  });

  describe("snapToGrid", () => {
    it("按网格取整", () => {
      expect(snapToGrid([1, 1], 0, 0)).toEqual([0, 0]);
      expect(snapToGrid([5, 5], 1, 1)).toEqual([0, 0]);
      expect(snapToGrid([5, 5], 3, 3)).toEqual([5, 5]);
      expect(snapToGrid([5, 5], 7, 8)).toEqual([5, 10]);
    });

    it("支持负坐标", () => {
      expect(snapToGrid([5, 5], -3, -7)).toEqual([-5, -5]);

      const [x, y] = snapToGrid([5, 5], -2, -2);
      expect(x).toBeCloseTo(0);
      expect(y).toBeCloseTo(0);
    });

    it("支持 scale 缩放参数", () => {
      expect(snapToGrid([10, 20], 24, 44, 2)).toEqual([10, 20]);
      expect(snapToGrid([10, 10], -25, 25, 2)).toEqual([-10, 10]);
    });

    it("支持小数网格", () => {
      expect(snapToGrid([2.5, 2.5], 4, 1)).toEqual([5, 0]);
    });
  });

  describe("computeWidth / computeHeight", () => {
    it("用父级尺寸减去左右/上下偏移", () => {
      expect(computeWidth(100, 10, 20)).toBe(70);
      expect(computeWidth(100, 0, 0)).toBe(100);
      expect(computeHeight(100, 10, 20)).toBe(70);
      expect(computeHeight(100, 0, 0)).toBe(100);
    });

    it("偏移之和超过父级尺寸时返回负数", () => {
      expect(computeWidth(100, 60, 60)).toBe(-20);
      expect(computeHeight(100, 60, 60)).toBe(-20);
    });
  });

  describe("restrictToBounds", () => {
    it("值在范围内时原样返回", () => {
      expect(restrictToBounds(50, 10, 100)).toBe(50);
      expect(restrictToBounds(10, 10, 100)).toBe(10);
      expect(restrictToBounds(100, 10, 100)).toBe(100);
    });

    it("超出范围时夹到边界", () => {
      expect(restrictToBounds(5, 10, 100)).toBe(10);
      expect(restrictToBounds(150, 10, 100)).toBe(100);
    });

    it("min 或 max 为 null 时不限制对应方向", () => {
      expect(restrictToBounds(-999, null, 100)).toBe(-999);
      expect(restrictToBounds(999, 10, null)).toBe(999);
      expect(restrictToBounds(-999, null, null)).toBe(-999);
    });
  });

  describe("rotatedPoint", () => {
    it("不旋转时返回原坐标", () => {
      expect(rotatedPoint(0, 0, 0, 0, 0)).toEqual({ x: 0, y: 0 });
      expect(rotatedPoint(0, 0, 1, 0, 0)).toEqual({ x: 1, y: 0 });
      expect(rotatedPoint(0, 0, 0, 1, 0)).toEqual({ x: 0, y: 1 });
      const point360 = rotatedPoint(0, 0, 3, 4, 360);
      expect(point360.x).toBeCloseTo(3, 6);
      expect(point360.y).toBeCloseTo(4, 6);
    });

    it("旋转 90 度（屏幕坐标系，顺时针）", () => {
      const right = rotatedPoint(0, 0, 1, 0, 90);
      expect(right.x).toBeCloseTo(0, 6);
      expect(right.y).toBeCloseTo(1, 6);

      const down = rotatedPoint(0, 0, 0, 1, 90);
      expect(down.x).toBeCloseTo(-1, 6);
      expect(down.y).toBeCloseTo(0, 6);
    });

    it("旋转 -90 度（屏幕坐标系，逆时针）", () => {
      const right = rotatedPoint(0, 0, 1, 0, -90);
      expect(right.x).toBeCloseTo(0, 6);
      expect(right.y).toBeCloseTo(-1, 6);

      const down = rotatedPoint(0, 0, 0, 1, -90);
      expect(down.x).toBeCloseTo(1, 6);
      expect(down.y).toBeCloseTo(0, 6);
    });

    it("旋转 180 度后坐标取反", () => {
      const point = rotatedPoint(0, 0, 1, 0, 180);
      expect(point.x).toBeCloseTo(-1, 6);
      expect(point.y).toBeCloseTo(0, 6);
    });

    it("绕指定原点旋转", () => {
      const point = rotatedPoint(10, 10, 10, 11, -90);
      expect(point.x).toBeCloseTo(11, 6);
      expect(point.y).toBeCloseTo(10, 6);
    });

    it("45 度旋转保持与原有精度约定一致", () => {
      expect(rotatedPoint(0, 0, 0, 1, -45).x).toBeCloseTo(Math.SQRT1_2, 3);
      expect(rotatedPoint(0, 0, 0, 1, -45).y).toBeCloseTo(Math.SQRT1_2, 3);
    });
  });

  describe("getAngle", () => {
    it("返回 0 到 360 度的角度", () => {
      expect(getAngle(1, 0)).toBe(0);
      expect(getAngle(0, 1)).toBe(90);
      expect(getAngle(-1, 0)).toBe(180);
      expect(getAngle(0, -1)).toBe(270);
      expect(getAngle(1, 1)).toBe(45);
      expect(getAngle(-1, -1)).toBe(225);
      expect(getAngle(1, -1)).toBe(315);
    });

    it("结果四舍五入为整数", () => {
      expect(Number.isInteger(getAngle(1, 0.001))).toBe(true);
      expect(getAngle(-1, 0.001)).toBe(180);
    });
  });

  describe("resizeWithAnchor", () => {
    const rect = { left: 50, top: 40, width: 200, height: 100 };

    it("不旋转时保持锚点位置", () => {
      // 右下角缩放，固定左上角（rotate 使用默认值 0）
      expect(resizeWithAnchor(rect, 250, 150, -1, -1)).toEqual({ left: 50, top: 40 });
      // 左上角缩放，固定右下角
      expect(resizeWithAnchor(rect, 250, 150, 1, 1, 0)).toEqual({ left: 0, top: -10 });
      // 上边中点缩放，固定底边中心
      expect(resizeWithAnchor(rect, 220, 150, 0, 1, 0)).toEqual({ left: 40, top: -10 });
      // 左边中点缩放，固定右边中心
      expect(resizeWithAnchor(rect, 220, 150, 1, 0, 0)).toEqual({ left: 30, top: 15 });
    });

    it("旋转时保持锚点的绝对坐标", () => {
      const rotate = 45;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      // 左上角作为锚点
      const anchorBefore = rotatedPoint(centerX, centerY, rect.left, rect.top, rotate);

      const { left, top } = resizeWithAnchor(rect, 250, 130, -1, -1, rotate);
      const anchorAfter = rotatedPoint(left + 125, top + 65, left, top, rotate);

      expect(anchorAfter.x).toBeCloseTo(anchorBefore.x, 6);
      expect(anchorAfter.y).toBeCloseTo(anchorBefore.y, 6);
    });
  });
});
