import { afterEach, describe, expect, it } from "vitest";
import { destroyVdr, mountVdr } from "../helpers/mount";

describe("组件 props 与 watcher", () => {
  let ctx = null;

  const setup = (propsData = {}) => {
    ctx = mountVdr(propsData);
    return ctx.wrapper;
  };

  afterEach(() => {
    if (ctx) {
      destroyVdr(ctx);
      ctx = null;
    }
    document.body.innerHTML = "";
  });

  it("active 切换时同步 enabled 并派发事件", async () => {
    const wrapper = setup({ active: false });

    expect(wrapper.vm.enabled).toBe(false);

    await wrapper.setProps({ active: true });

    expect(wrapper.vm.enabled).toBe(true);
    expect(wrapper.classes()).toContain("active");
    expect(wrapper.emitted("activated")).toHaveLength(1);

    await wrapper.setProps({ active: false });

    expect(wrapper.vm.enabled).toBe(false);
    expect(wrapper.emitted("deactivated")).toHaveLength(1);
  });

  it("z 更新 zIndex，auto 保持", async () => {
    const wrapper = setup({ z: 1 });

    await wrapper.setProps({ z: 7 });
    expect(wrapper.vm.zIndex).toBe(7);

    await wrapper.setProps({ z: "auto" });
    expect(wrapper.vm.zIndex).toBe("auto");
  });

  it("r 更新旋转角度并按 360 取模，负数被忽略", async () => {
    const wrapper = setup({ r: 45 });

    expect(wrapper.vm.rotate).toBe(45);

    await wrapper.setProps({ r: 370 });
    expect(wrapper.vm.rotate).toBe(10);
    expect(wrapper.element.style.transform).toContain("rotate(10deg)");

    await wrapper.setProps({ r: -10 });
    expect(wrapper.vm.rotate).toBe(10);
  });

  it("lockAspectRatio 使用当前宽高比", async () => {
    const wrapper = setup({ w: 200, h: 100 });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.aspectFactor).toBe(2);

    await wrapper.setProps({ lockAspectRatio: true });
    expect(wrapper.vm.aspectFactor).toBe(2);

    await wrapper.setProps({ lockAspectRatio: false });
    expect(wrapper.vm.aspectFactor).toBeUndefined();
  });

  it("outsideAspectRatio 覆盖纵横比", async () => {
    const wrapper = setup({ w: 200, h: 100, outsideAspectRatio: 1.5 });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.aspectFactor).toBe(1.5);

    await wrapper.setProps({ lockAspectRatio: true, outsideAspectRatio: 1.25 });
    expect(wrapper.vm.aspectFactor).toBe(1.25);
  });

  it("min/max 更新内部限制值，非法最小值被忽略", async () => {
    const wrapper = setup({ w: 200, h: 100 });
    await wrapper.vm.$nextTick();

    await wrapper.setProps({ minWidth: 50, minHeight: 40 });
    expect(wrapper.vm.minW).toBe(50);
    expect(wrapper.vm.minH).toBe(40);

    await wrapper.setProps({ minWidth: 300, minHeight: 300 });
    expect(wrapper.vm.minW).toBe(50);
    expect(wrapper.vm.minH).toBe(40);

    await wrapper.setProps({ maxWidth: 500, maxHeight: 400 });
    expect(wrapper.vm.maxW).toBe(500);
    expect(wrapper.vm.maxH).toBe(400);
  });

  it("x/y 外部更新时移动元素", async () => {
    const wrapper = setup({ x: 0, y: 0, grid: [1, 1] });

    await wrapper.setProps({ x: 10 });
    expect(wrapper.vm.left).toBe(10);

    await wrapper.setProps({ y: 20 });
    expect(wrapper.vm.top).toBe(20);
  });

  it("w/h 外部更新时调整尺寸", async () => {
    const wrapper = setup({ parent: true, x: 0, y: 0, w: 200, h: 100, grid: [1, 1] });
    await wrapper.vm.$nextTick();

    await wrapper.setProps({ w: 150 });
    expect(wrapper.vm.width).toBe(150);
    expect(wrapper.vm.height).toBe(100);

    await wrapper.setProps({ h: 120 });
    expect(wrapper.vm.width).toBe(150);
    expect(wrapper.vm.height).toBe(120);
  });

  it("锁定纵横比时通过 w/h 更新尺寸会同步另一边", async () => {
    const wrapper = setup({
      parent: true,
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      lockAspectRatio: true,
      grid: [1, 1]
    });
    await wrapper.vm.$nextTick();

    await wrapper.setProps({ w: 250 });
    expect(wrapper.vm.width).toBe(250);
    expect(wrapper.vm.height).toBe(125);

    await wrapper.setProps({ h: 120 });
    expect(wrapper.vm.height).toBe(120);
    expect(wrapper.vm.width).toBe(240);
  });
});
