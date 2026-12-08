import { afterEach, describe, expect, it } from "vitest";
import { destroyVdr, mountVdr } from "../helpers/mount";
import { flushEvents, mouseDown, mouseMove, mouseUp, stubRect } from "../helpers/events";

describe("旋转", () => {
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

  it("拖动旋转手柄时派发 rotating 事件并更新角度", async () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, rotatable: true });

    mouseDown(wrapper.find(".handle-rot").element, 100, -20);
    expect(wrapper.vm.rotating).toBe(true);

    mouseMove(200, 50);
    await flushEvents();

    expect(wrapper.vm.rotate).toBe(90);
    expect(wrapper.emitted("rotating").at(-1)).toEqual([90]);

    await wrapper.vm.$nextTick();
    expect(wrapper.element.style.transform).toContain("rotate(90deg)");
  });

  it("根据鼠标相对中心点的位置计算角度", () => {
    const cases = [
      { x: 200, y: 50, angle: 90 },
      { x: 100, y: 150, angle: 180 },
      { x: 0, y: 50, angle: 270 },
      { x: 100, y: -50, angle: 0 },
      { x: 150, y: 100, angle: 135 }
    ];

    cases.forEach(({ x, y, angle }) => {
      const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, rotatable: true });

      mouseDown(wrapper.find(".handle-rot").element, 100, -20);
      mouseMove(x, y);

      expect(wrapper.vm.rotate).toBe(angle);
      mouseUp(x, y);

      destroyVdr(ctx);
    });
  });

  it("松开旋转手柄时派发 rotatestop 并结束旋转", async () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, active: true, rotatable: true });

    mouseDown(wrapper.find(".handle-rot").element, 100, -20);
    mouseMove(100, 150);
    mouseUp(100, 150);
    await flushEvents();

    expect(wrapper.vm.rotating).toBe(false);
    expect(wrapper.emitted("rotatestop")[0]).toEqual([180]);
  });

  it("r 为初始角度时旋转中心仍然正确", () => {
    const wrapper = setup({ x: 0, y: 0, w: 200, h: 100, r: 45, active: true, rotatable: true });

    mouseDown(wrapper.find(".handle-rot").element, 100, -20);
    mouseMove(150, 100);

    expect(wrapper.vm.rotate).toBe(135);
  });
});
