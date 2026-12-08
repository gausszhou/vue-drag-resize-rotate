import { afterEach, describe, expect, it } from "vitest";
import { destroyVdr, mountSibling, mountVdr } from "../helpers/mount";
import { flushEvents, mouseDown, mouseMove, mouseUp } from "../helpers/events";

describe("吸附与冲突检测", () => {
  let ctx = null;
  let sibling = null;

  const setup = (propsData = {}) => {
    ctx = mountVdr(propsData);
    return ctx.wrapper;
  };

  afterEach(() => {
    if (sibling) {
      sibling.destroy();
      sibling = null;
    }
    if (ctx) {
      destroyVdr(ctx);
      ctx = null;
    }
  });

  describe("snap 元素吸附", () => {
    it("靠近同级元素边缘时吸附并派发参考线", async () => {
      const wrapper = setup({
        x: 300,
        y: 100,
        w: 100,
        h: 100,
        active: true,
        snap: true,
        snapTolerance: 5,
        grid: [1, 1]
      });
      sibling = await mountSibling({ x: 100, y: 300, w: 100, h: 100, snap: true }, { width: 100, height: 100 });

      mouseDown(wrapper.element, 50, 50);
      mouseMove(-55, 50);
      await flushEvents();

      // 左边距离同级元素右边 5px，在容差内，吸附到 x=200
      expect(wrapper.vm.left).toBe(200);
      expect(wrapper.vm.top).toBe(100);

      const refLine = wrapper.emitted("refLineParams")[0][0];
      expect(refLine.vLine).toHaveLength(3);
      expect(refLine.hLine).toHaveLength(3);
      expect(refLine.vLine.some(line => line.display)).toBe(true);
    });

    it("超出吸附容差时不吸附", async () => {
      const wrapper = setup({
        x: 300,
        y: 100,
        w: 100,
        h: 100,
        active: true,
        snap: true,
        snapTolerance: 5,
        grid: [1, 1]
      });
      sibling = await mountSibling({ x: 100, y: 300, w: 100, h: 100, snap: true }, { width: 100, height: 100 });

      mouseDown(wrapper.element, 50, 50);
      mouseMove(-40, 50);
      await flushEvents();

      expect(wrapper.vm.left).toBe(210);
    });

    it("snapBorder 将元素吸附到父容器边界", async () => {
      const wrapper = setup({
        x: 3,
        y: 100,
        w: 100,
        h: 100,
        active: true,
        snap: true,
        snapBorder: true,
        snapTolerance: 5,
        grid: [1, 1]
      });
      sibling = await mountSibling({ x: 1000, y: 1000, w: 100, h: 100, snap: true }, { width: 100, height: 100 });

      mouseDown(wrapper.element, 50, 50);
      mouseMove(50, 50);
      await flushEvents();

      expect(wrapper.vm.left).toBe(0);
      expect(wrapper.vm.top).toBe(100);
    });

    it("snapBorder 吸附右边界和下边界", async () => {
      const wrapper = setup({
        parent: true,
        x: 697,
        y: 497,
        w: 100,
        h: 100,
        active: true,
        snap: true,
        snapBorder: true,
        snapTolerance: 5,
        grid: [1, 1]
      });
      sibling = await mountSibling({ x: 0, y: 0, w: 10, h: 10, snap: true }, { width: 10, height: 10 });

      mouseDown(wrapper.element, 50, 50);
      mouseMove(50, 50);
      await flushEvents();

      expect(wrapper.vm.left).toBe(700);
      expect(wrapper.vm.top).toBe(500);
    });

    it("分别按上下左右和中心线吸附", async () => {
      const cases = [
        {
          props: { x: 120, y: 200, w: 100, h: 100 },
          sibling: { width: 100, height: 100 },
          target: { left: 120, top: 205 },
          expected: { left: 120, top: 200 }
        },
        {
          props: { x: 120, y: 200, w: 100, h: 100 },
          sibling: { width: 100, height: 100 },
          target: { left: 120, top: 395 },
          expected: { left: 120, top: 400 }
        },
        {
          props: { x: 120, y: 395, w: 100, h: 100 },
          sibling: { width: 100, height: 200 },
          target: { left: 120, top: 395 },
          expected: { left: 120, top: 400 }
        },
        {
          props: { x: 300, y: 120, w: 100, h: 100 },
          sibling: { width: 100, height: 100 },
          target: { left: 5, top: 120 },
          expected: { left: 0, top: 120 }
        },
        {
          props: { x: 300, y: 120, w: 100, h: 100 },
          sibling: { width: 100, height: 100 },
          target: { left: 95, top: 120 },
          expected: { left: 100, top: 120 }
        },
        {
          props: { x: 300, y: 120, w: 50, h: 100 },
          sibling: { width: 100, height: 100 },
          target: { left: 120, top: 120 },
          expected: { left: 125, top: 120 }
        },
        {
          props: { x: 120, y: 0, w: 100, h: 50 },
          sibling: { width: 100, height: 100 },
          target: { left: 120, top: 320 },
          expected: { left: 120, top: 325 }
        }
      ];

      for (const item of cases) {
        const wrapper = setup({
          ...item.props,
          active: true,
          snap: true,
          snapTolerance: 5,
          grid: [1, 1]
        });
        sibling = await mountSibling({ x: 100, y: 300, w: 100, h: 100, snap: true }, item.sibling);

        const mouseX = 50 - item.props.x + item.target.left;
        const mouseY = 50 - item.props.y + item.target.top;

        mouseDown(wrapper.element, 50, 50);
        mouseMove(mouseX, mouseY);
        await flushEvents();

        expect([wrapper.vm.left, wrapper.vm.top]).toEqual([item.expected.left, item.expected.top]);

        sibling.destroy();
        sibling = null;
        destroyVdr(ctx);
        ctx = null;
      }
    });

    it("多个激活元素时按组计算吸附范围", async () => {
      const wrapper = setup({
        x: 300,
        y: 100,
        w: 100,
        h: 100,
        active: true,
        snap: true,
        snapTolerance: 5,
        grid: [1, 1]
      });
      sibling = await mountSibling(
        { x: 100, y: 300, w: 100, h: 100, active: true, snap: true },
        { width: 100, height: 100 }
      );

      Object.defineProperties(wrapper.element, {
        offsetWidth: { value: 100, configurable: true },
        offsetHeight: { value: 100, configurable: true },
        offsetLeft: { value: 300, configurable: true },
        offsetTop: { value: 100, configurable: true }
      });
      Object.defineProperties(sibling.element, {
        offsetLeft: { value: 100, configurable: true },
        offsetTop: { value: 300, configurable: true }
      });

      mouseDown(wrapper.element, 50, 50);
      mouseMove(150, 50);
      await flushEvents();

      expect(wrapper.emitted("refLineParams")).toBeTruthy();
      expect(Number.isFinite(wrapper.vm.left)).toBe(true);
      expect(Number.isFinite(wrapper.vm.top)).toBe(true);
    });
  });

  describe("conflictCheck 冲突检测", () => {
    it("与同级元素重叠时回退到拖拽前的位置", async () => {
      const wrapper = setup({
        x: 0,
        y: 0,
        w: 200,
        h: 200,
        active: true,
        isConflictCheck: true,
        grid: [1, 1]
      });
      sibling = await mountSibling(
        { x: 100, y: 100, w: 200, h: 200, isConflictCheck: true },
        { width: 200, height: 200 }
      );

      mouseDown(wrapper.element, 50, 50);
      mouseMove(170, 170);
      await flushEvents();

      expect(wrapper.vm.left).toBe(120);

      mouseUp(170, 170);
      await flushEvents();

      expect(wrapper.vm.left).toBe(0);
      expect(wrapper.vm.top).toBe(0);
      expect(wrapper.emitted("dragstop")[0]).toEqual([0, 0]);
    });

    it("未发生重叠时保留拖拽结果", async () => {
      const wrapper = setup({
        x: 0,
        y: 0,
        w: 200,
        h: 200,
        active: true,
        isConflictCheck: true,
        grid: [1, 1]
      });
      sibling = await mountSibling(
        { x: 100, y: 100, w: 200, h: 200, isConflictCheck: true },
        { width: 200, height: 200 }
      );

      mouseDown(wrapper.element, 50, 50);
      mouseMove(450, 50);
      await flushEvents();

      mouseUp(450, 50);
      await flushEvents();

      expect(wrapper.vm.left).toBe(400);
      expect(wrapper.vm.top).toBe(0);
    });

    it("未开启冲突检测的同级元素会被忽略", async () => {
      const wrapper = setup({
        x: 0,
        y: 0,
        w: 200,
        h: 200,
        active: true,
        isConflictCheck: true,
        grid: [1, 1]
      });
      sibling = await mountSibling(
        { x: 100, y: 100, w: 200, h: 200, isConflictCheck: false },
        { width: 200, height: 200 }
      );

      mouseDown(wrapper.element, 50, 50);
      mouseMove(170, 170);
      await flushEvents();

      mouseUp(170, 170);
      await flushEvents();

      expect(wrapper.vm.left).toBe(120);
      expect(wrapper.vm.top).toBe(120);
    });
  });
});
