import { afterEach, describe, expect, it } from "vitest";
import { destroyVdr, mountVdr } from "../helpers/mount";
import { flushEvents, createMouseEvent, mouseDown, mouseMove, mouseUp } from "../helpers/events";

describe("拖拽", () => {
  let ctx = null;

  const setup = (propsData = {}, options = {}) => {
    ctx = mountVdr(propsData, options);
    return ctx.wrapper;
  };

  afterEach(() => {
    if (ctx) {
      destroyVdr(ctx);
      ctx = null;
    }
  });

  it("拖拽更新位置并派发 dragging / dragstop", async () => {
    const wrapper = setup({ x: 10, y: 10, w: 100, h: 100, active: true, grid: [1, 1] });

    mouseDown(wrapper.element, 50, 50);
    expect(wrapper.vm.dragging).toBe(true);

    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).toContain("dragging");

    mouseMove(80, 90);
    await flushEvents();
    expect(wrapper.vm.left).toBe(40);
    expect(wrapper.vm.top).toBe(50);
    expect(wrapper.emitted("dragging")[0]).toEqual([40, 50]);

    mouseUp(80, 90);
    await flushEvents();

    expect(wrapper.vm.dragging).toBe(false);
    expect(wrapper.emitted("dragstop")[0]).toEqual([40, 50]);
  });

  it("按 grid 对齐拖拽位置", () => {
    const wrapper = setup({ x: 10, y: 10, w: 100, h: 100, active: true, grid: [10, 10] });

    mouseDown(wrapper.element, 50, 50);
    mouseMove(84, 84);

    expect(wrapper.vm.left).toBe(40);
    expect(wrapper.vm.top).toBe(40);
  });

  it("axis 限制拖拽方向", () => {
    const xAxis = setup({ x: 10, y: 10, w: 100, h: 100, active: true, axis: "x" });
    mouseDown(xAxis.element, 50, 50);
    mouseMove(80, 90);
    expect(xAxis.vm.left).toBe(40);
    expect(xAxis.vm.top).toBe(10);
    mouseUp(80, 90);

    destroyVdr(ctx);
    const yAxis = setup({ x: 10, y: 10, w: 100, h: 100, active: true, axis: "y" });
    mouseDown(yAxis.element, 50, 50);
    mouseMove(80, 90);
    expect(yAxis.vm.left).toBe(10);
    expect(yAxis.vm.top).toBe(50);
    mouseUp(80, 90);
  });

  it("parent 开启时限制在父容器内", () => {
    const wrapper = setup({ parent: true, x: 0, y: 0, w: 100, h: 100, active: true, grid: [1, 1] });

    mouseDown(wrapper.element, 50, 50);
    mouseMove(1000, 1000);

    expect(wrapper.vm.left).toBe(700);
    expect(wrapper.vm.top).toBe(500);
  });

  it("parent 且开启旋转时按半个宽高放宽边界", () => {
    const wrapper = setup({
      parent: true,
      x: 0,
      y: 0,
      w: 100,
      h: 100,
      active: true,
      rotatable: true,
      grid: [1, 1]
    });

    mouseDown(wrapper.element, 50, 50);
    mouseMove(1000, 1000);

    expect(wrapper.vm.left).toBe(750);
    expect(wrapper.vm.top).toBe(550);
  });

  it("onDrag 返回 false 时取消本次移动", () => {
    const wrapper = setup({
      x: 10,
      y: 10,
      w: 100,
      h: 100,
      active: true,
      onDrag: () => false
    });

    mouseDown(wrapper.element, 50, 50);
    mouseMove(80, 90);

    expect(wrapper.vm.left).toBe(10);
    expect(wrapper.vm.top).toBe(10);
    expect(wrapper.emitted("dragging")).toBeUndefined();
  });

  it("dragHandle 只允许从指定元素开始拖拽", () => {
    const wrapper = setup(
      { x: 10, y: 10, w: 100, h: 100, active: true, dragHandle: ".drag-handle" },
      { slots: { default: '<span class="drag-handle">handle</span><span class="other">other</span>' } }
    );

    mouseDown(wrapper.find(".other").element, 50, 50);
    expect(wrapper.vm.dragging).toBe(false);

    mouseDown(wrapper.find(".drag-handle").element, 50, 50);
    expect(wrapper.vm.dragging).toBe(true);
    mouseMove(80, 90);
    expect(wrapper.vm.left).toBe(40);
  });

  it("dragCancel 禁止从指定元素开始拖拽", () => {
    const wrapper = setup(
      { x: 10, y: 10, w: 100, h: 100, active: true, dragCancel: ".no-drag" },
      { slots: { default: '<span class="no-drag">no drag</span>' } }
    );

    mouseDown(wrapper.find(".no-drag").element, 50, 50);
    expect(wrapper.vm.dragging).toBe(false);

    mouseDown(wrapper.element, 50, 50);
    expect(wrapper.vm.dragging).toBe(true);
  });

  it("draggable 为 false 时不进入拖拽状态", () => {
    const wrapper = setup({ x: 10, y: 10, w: 100, h: 100, active: true, draggable: false });

    mouseDown(wrapper.element, 50, 50);
    expect(wrapper.vm.dragging).toBe(false);
  });

  it("onDragStart 返回 false 时不进入拖拽状态", () => {
    const wrapper = setup({
      x: 10,
      y: 10,
      w: 100,
      h: 100,
      active: true,
      onDragStart: () => false
    });

    mouseDown(wrapper.element, 50, 50);

    expect(wrapper.vm.dragging).toBe(false);
    expect(wrapper.emitted("activated")).toBeUndefined();
  });

  it("非鼠标左键按下时不响应", () => {
    const wrapper = setup({ x: 10, y: 10, w: 100, h: 100, active: false });

    wrapper.element.dispatchEvent(createMouseEvent("mousedown", 50, 50, { which: 0 }));

    expect(wrapper.vm.dragging).toBe(false);
    expect(wrapper.vm.enabled).toBe(false);
  });

  it("按下未激活组件时激活并派发 update:active", () => {
    const wrapper = setup({ x: 10, y: 10, w: 100, h: 100, active: false, draggable: false });

    mouseDown(wrapper.element, 50, 50);

    expect(wrapper.vm.enabled).toBe(true);
    expect(wrapper.emitted("activated")).toHaveLength(1);
    expect(wrapper.emitted("update:active")[0]).toEqual([true]);
  });

  it("点击组件外部时失活并派发 update:active", () => {
    const wrapper = setup({ x: 10, y: 10, w: 100, h: 100, active: true });

    mouseDown(document.body, 0, 0);

    expect(wrapper.vm.enabled).toBe(false);
    expect(wrapper.emitted("deactivated")).toHaveLength(1);
    expect(wrapper.emitted("update:active")[0]).toEqual([false]);
  });

  it("preventDeactivation 阻止点击外部失活", () => {
    const wrapper = setup({
      x: 10,
      y: 10,
      w: 100,
      h: 100,
      active: true,
      preventDeactivation: true
    });

    mouseDown(document.body, 0, 0);

    expect(wrapper.vm.enabled).toBe(true);
    expect(wrapper.emitted("deactivated")).toBeUndefined();
  });
});
