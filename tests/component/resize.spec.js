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
});
