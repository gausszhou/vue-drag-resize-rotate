import { afterEach, describe, expect, it } from "vitest";
import { destroyVdr, mountVdr } from "../helpers/mount";
import { flushEvents, mouseDown, mouseMove, mouseUp, stubRect } from "../helpers/events";
import { rotatedPoint } from "../../src/components/vue-drag-resize-rotate/utils/fns";

describe("缩放", () => {
  let ctx = null;

  const setup = (propsData = {}) => {
    ctx = mountVdr(propsData);
    stubRect(ctx.wrapper.vm);
    return ctx.wrapper;
  };

  afterEach(() => {
    if (ctx) {
      destroyVdr(ctx);
      ctx = null;
    }
  });

  it("拖动右下角手柄放大尺寸，固定左上角", async () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, grid: [1, 1] });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    expect(wrapper.vm.resizing).toBe(true);

    mouseMove(250, 150);

    expect(wrapper.vm.left).toBe(0);
    expect(wrapper.vm.top).toBe(0);
    expect(wrapper.vm.width).toBe(250);
    expect(wrapper.vm.height).toBe(150);
    expect(wrapper.emitted("resizing").at(-1)).toEqual([0, 0, 250, 150]);

    mouseUp(250, 150);
    await flushEvents();

    expect(wrapper.vm.resizing).toBe(false);
    expect(wrapper.emitted("resizestop")[0]).toEqual([0, 0, 250, 150]);

    const refLine = wrapper.emitted("refLineParams")[0][0];
    expect(refLine.vLine).toHaveLength(3);
    expect(refLine.hLine).toHaveLength(3);
  });

  it("拖动左上角手柄放大尺寸，固定右下角", () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, grid: [1, 1] });

    mouseDown(wrapper.find(".handle-tl").element, 0, 0);
    mouseMove(-50, -50);

    expect(wrapper.vm.left).toBe(-50);
    expect(wrapper.vm.top).toBe(-50);
    expect(wrapper.vm.width).toBe(250);
    expect(wrapper.vm.height).toBe(150);
    expect(wrapper.vm.left + wrapper.vm.width).toBe(200);
    expect(wrapper.vm.top + wrapper.vm.height).toBe(100);
  });

  it("maxWidth / maxHeight 限制最大尺寸", () => {
    const wrapper = setup({
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      active: true,
      maxWidth: 220,
      maxHeight: 120
    });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(250, 150);

    expect(wrapper.vm.width).toBe(220);
    expect(wrapper.vm.height).toBe(120);
  });

  it("minWidth / minHeight 限制最小尺寸", () => {
    const wrapper = setup({
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      active: true,
      minWidth: 250,
      minHeight: 150
    });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(150, 80);

    expect(wrapper.vm.width).toBe(250);
    expect(wrapper.vm.height).toBe(150);
  });

  it("lockAspectRatio 保持纵横比", () => {
    const wrapper = setup({
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      active: true,
      lockAspectRatio: true
    });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(250, 150);

    expect(wrapper.vm.width).toBe(250);
    expect(wrapper.vm.height).toBe(125);
    expect(wrapper.vm.width / wrapper.vm.height).toBe(2);
  });

  it("lockAspectRatio 在宽高比超出时以高度为准修正宽度", () => {
    const wrapper = setup({
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      active: true,
      lockAspectRatio: true
    });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(250, 100);

    expect(wrapper.vm.width).toBe(200);
    expect(wrapper.vm.height).toBe(100);
  });

  it("拖动 tr/bl 和四条边中点手柄时固定对边", () => {
    const cases = [
      {
        handle: "tr",
        down: [200, 0],
        move: [220, -20],
        expected: { width: 220, height: 120, right: 220, bottom: 100 }
      },
      {
        handle: "bl",
        down: [0, 100],
        move: [20, 120],
        expected: { width: 180, height: 120, left: 20, top: 0 }
      },
      {
        handle: "tm",
        down: [100, 0],
        move: [100, -20],
        expected: { width: 200, height: 120, left: 0, bottom: 100 }
      },
      {
        handle: "bm",
        down: [100, 100],
        move: [100, 120],
        expected: { width: 200, height: 120, left: 0, top: 0 }
      },
      {
        handle: "ml",
        down: [0, 50],
        move: [-20, 50],
        expected: { width: 220, height: 100, right: 200, top: 0 }
      },
      {
        handle: "mr",
        down: [200, 50],
        move: [220, 50],
        expected: { width: 220, height: 100, left: 0, top: 0 }
      }
    ];

    cases.forEach(({ handle, down, move, expected }) => {
      const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, grid: [1, 1] });

      mouseDown(wrapper.find(`.handle-${handle}`).element, down[0], down[1]);
      mouseMove(move[0], move[1]);

      expect(wrapper.vm.width).toBeCloseTo(expected.width, 6);
      expect(wrapper.vm.height).toBeCloseTo(expected.height, 6);
      if (expected.left !== undefined) expect(wrapper.vm.left).toBeCloseTo(expected.left, 6);
      if (expected.top !== undefined) expect(wrapper.vm.top).toBeCloseTo(expected.top, 6);
      if (expected.right !== undefined) expect(wrapper.vm.left + wrapper.vm.width).toBeCloseTo(expected.right, 6);
      if (expected.bottom !== undefined) expect(wrapper.vm.top + wrapper.vm.height).toBeCloseTo(expected.bottom, 6);

      destroyVdr(ctx);
    });
  });

  it("scaleRatio 缩放鼠标位移", () => {
    const wrapper = setup({
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      active: true,
      scaleRatio: 2
    });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(250, 150);

    expect(wrapper.vm.width).toBe(225);
    expect(wrapper.vm.height).toBe(125);
  });

  it("parent 开启时尺寸不超过父容器", () => {
    const wrapper = setup({ parent: true, x: 0, y: 0, w: 200, h: 100, active: true });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(2000, 2000);

    expect(wrapper.vm.width).toBe(800);
    expect(wrapper.vm.height).toBe(600);
  });

  it("parent + maxWidth/maxHeight 时同时应用父容器和最大尺寸限制", () => {
    const wrapper = setup({
      parent: true,
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      active: true,
      maxWidth: 300,
      maxHeight: 200
    });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(250, 150);

    expect(wrapper.vm.width).toBe(250);
    expect(wrapper.vm.height).toBe(150);
  });

  it("parent 关闭且锁定纵横比、存在最大尺寸时正常缩放", () => {
    const wrapper = setup({
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      active: true,
      lockAspectRatio: true,
      maxWidth: 300,
      maxHeight: 200
    });

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(240, 120);

    expect(wrapper.vm.width).toBe(240);
    expect(wrapper.vm.height).toBe(120);
  });

  it("旋转状态下缩放时对角顶点保持不动", () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, r: 45, active: true });
    const before = rotatedPoint(100, 50, 0, 0, 45);

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(230, 120);

    const centerX = wrapper.vm.left + wrapper.vm.width / 2;
    const centerY = wrapper.vm.top + wrapper.vm.height / 2;
    const after = rotatedPoint(centerX, centerY, wrapper.vm.left, wrapper.vm.top, 45);

    expect(wrapper.vm.width).not.toBe(200);
    expect(after.x).toBeCloseTo(before.x, 5);
    expect(after.y).toBeCloseTo(before.y, 5);
  });

  it("resizable 为 false 时手柄不渲染", () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, resizable: false });
    expect(wrapper.find(".handle-br").exists()).toBe(false);
  });

  it("w/h 为 auto 时首次缩放后切换为像素尺寸", async () => {
    const wrapper = setup({ w: "auto", h: "auto", active: true, grid: [1, 1] });
    // jsdom 无法测量内容尺寸，这里模拟 auto 被内容撑开后的测量值
    await wrapper.setData({ width: 200, height: 100 });
    await wrapper.vm.$nextTick();

    expect(wrapper.element.style.width).toBe("auto");
    expect(wrapper.element.style.height).toBe("auto");

    mouseDown(wrapper.find(".handle-br").element, 200, 100);
    mouseMove(250, 150);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.widthTouched).toBe(true);
    expect(wrapper.vm.heightTouched).toBe(true);
    expect(wrapper.element.style.width).toBe("250px");
    expect(wrapper.element.style.height).toBe("150px");
  });

  it("锁定纵横比时非右下角缩放不会移动固定角", () => {
    const cases = [
      { handle: "tl", down: [0, 0], move: [-50, -50], assert: "br" },
      { handle: "tr", down: [200, 0], move: [220, -20], assert: "bl" },
      { handle: "bl", down: [0, 100], move: [20, 120], assert: "tr" }
    ];

    cases.forEach(({ handle, down, move, assert }) => {
      const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, lockAspectRatio: true, grid: [1, 1] });

      mouseDown(wrapper.find(`.handle-${handle}`).element, down[0], down[1]);
      mouseMove(move[0], move[1]);

      expect(wrapper.vm.width / wrapper.vm.height).toBeCloseTo(2, 6);

      if (assert === "br") {
        expect(wrapper.vm.left + wrapper.vm.width).toBeCloseTo(200, 6);
        expect(wrapper.vm.top + wrapper.vm.height).toBeCloseTo(100, 6);
      }
      if (assert === "bl") {
        expect(wrapper.vm.left).toBeCloseTo(0, 6);
        expect(wrapper.vm.top + wrapper.vm.height).toBeCloseTo(100, 6);
      }
      if (assert === "tr") {
        expect(wrapper.vm.left + wrapper.vm.width).toBeCloseTo(200, 6);
        expect(wrapper.vm.top).toBeCloseTo(0, 6);
      }

      destroyVdr(ctx);
    });
  });

  it("旋转 + 锁定纵横比缩放时固定角不移动", () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, r: 45, active: true, lockAspectRatio: true });
    const beforeBR = rotatedPoint(100, 50, 200, 100, 45);

    mouseDown(wrapper.find(".handle-tl").element, 0, 0);
    mouseMove(-50, -50);

    const centerX = wrapper.vm.left + wrapper.vm.width / 2;
    const centerY = wrapper.vm.top + wrapper.vm.height / 2;
    const afterBR = rotatedPoint(
      centerX,
      centerY,
      wrapper.vm.left + wrapper.vm.width,
      wrapper.vm.top + wrapper.vm.height,
      45
    );

    expect(wrapper.vm.width / wrapper.vm.height).toBeCloseTo(2, 6);
    expect(afterBR.x).toBeCloseTo(beforeBR.x, 5);
    expect(afterBR.y).toBeCloseTo(beforeBR.y, 5);
  });
});
