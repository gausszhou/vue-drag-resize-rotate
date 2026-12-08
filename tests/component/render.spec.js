import { afterEach, describe, expect, it } from "vitest";
import { destroyVdr, mountVdr } from "../helpers/mount";

describe("组件渲染", () => {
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
    document.body.innerHTML = "";
  });

  describe("基础结构与样式", () => {
    it("渲染根元素、默认尺寸与类名", async () => {
      const wrapper = setup();
      await wrapper.vm.$nextTick();
      const style = wrapper.element.style;

      expect(wrapper.element.tagName).toBe("DIV");
      expect(style.transform).toBe("translate(0px, 0px) rotate(0deg)");
      expect(style.width).toBe("200px");
      expect(style.height).toBe("200px");
      expect(style.zIndex).toBe("auto");
      expect(wrapper.classes()).toContain("vdr");
      expect(wrapper.classes()).toContain("draggable");
      expect(wrapper.classes()).toContain("resizable");
      expect(wrapper.classes()).not.toContain("rotatable");
    });

    it("x/y/w/h/z/r 反映到内联样式", async () => {
      const wrapper = setup({ x: 10, y: 20, w: 120, h: 80, z: 5, r: 45 });
      await wrapper.vm.$nextTick();
      const style = wrapper.element.style;

      expect(style.transform).toBe("translate(10px, 20px) rotate(45deg)");
      expect(style.width).toBe("120px");
      expect(style.height).toBe("80px");
      expect(style.zIndex).toBe("5");
      expect(wrapper.vm.rotate).toBe(45);
    });

    it("自定义类名生效", () => {
      const wrapper = setup({
        active: true,
        className: "box",
        classNameActive: "is-active",
        classNameDraggable: "can-drag",
        classNameResizable: "can-resize",
        classNameRotatable: "can-rotate",
        classNameDragging: "is-dragging",
        classNameResizing: "is-resizing",
        classNameRotating: "is-rotating",
        rotatable: true
      });

      expect(wrapper.classes()).toContain("box");
      expect(wrapper.classes()).toContain("is-active");
      expect(wrapper.classes()).toContain("can-drag");
      expect(wrapper.classes()).toContain("can-resize");
      expect(wrapper.classes()).toContain("can-rotate");
      expect(wrapper.classes()).not.toContain("is-dragging");
      expect(wrapper.classes()).not.toContain("is-resizing");
      expect(wrapper.classes()).not.toContain("is-rotating");
    });

    it("w/h 为 auto 时先保持 auto，被手动调整后使用像素值", async () => {
      const wrapper = setup({ w: "auto", h: "auto" });

      expect(wrapper.element.style.width).toBe("auto");
      expect(wrapper.element.style.height).toBe("auto");

      await wrapper.setData({ widthTouched: true, heightTouched: true, width: 150, height: 90 });

      expect(wrapper.element.style.width).toBe("150px");
      expect(wrapper.element.style.height).toBe("90px");
    });

    it("formatTransformVal 支持负坐标和小数", () => {
      const wrapper = setup();

      expect(wrapper.vm.formatTransformVal("translate(-10.5px, 20.25px) rotate(-45deg)")).toEqual([-10.5, 20.25, "-45"]);
    });
  });

  describe("控制手柄", () => {
    it("默认渲染 9 个手柄，未开启旋转时旋转手柄隐藏", () => {
      const wrapper = setup({ active: true });

      expect(wrapper.findAll(".handle")).toHaveLength(9);
      expect(wrapper.find(".handle-tl").exists()).toBe(true);
      expect(wrapper.find(".handle-rot").exists()).toBe(true);
      expect(wrapper.find(".handle-rot").element.style.display).toBe("none");
      expect(wrapper.find(".handle-tl").element.style.display).toBe("block");
    });

    it("既不可缩放也不可旋转时不渲染手柄", () => {
      const wrapper = setup({ resizable: false, rotatable: false });
      expect(wrapper.findAll(".handle")).toHaveLength(0);
    });

    it("只开启旋转时仅旋转手柄可用", () => {
      const wrapper = setup({ active: true, resizable: false, rotatable: true });

      expect(wrapper.findAll(".handle")).toHaveLength(9);
      expect(wrapper.find(".handle-rot").element.style.display).toBe("block");
      expect(wrapper.find(".handle-tl").element.style.display).toBe("none");
    });

    it("handles 可以限定渲染的手柄", () => {
      const wrapper = setup({ active: true, handles: ["tl", "rot"] });

      expect(wrapper.findAll(".handle")).toHaveLength(2);
      expect(wrapper.find(".handle-tl").exists()).toBe(true);
      expect(wrapper.find(".handle-rot").exists()).toBe(true);
      expect(wrapper.find(".handle-br").exists()).toBe(false);
    });

    it("未激活时手柄隐藏", () => {
      const wrapper = setup({ active: false });
      expect(wrapper.find(".handle-tl").element.style.display).toBe("none");
    });

    it("手柄尺寸和偏移受 scaleRatio 影响", () => {
      const wrapper = setup({ active: true });
      const normal = wrapper.vm.handleStyle("tl");
      expect(normal.width).toBe("8.00px");
      expect(normal.height).toBe("8.00px");
      expect(normal.top).toBe("-4.00px");
      expect(normal.left).toBe("-4.00px");

      destroyVdr(ctx);
      const scaled = setup({ active: true, scaleRatio: 2 });
      const scaledStyle = scaled.vm.handleStyle("tl");
      expect(scaledStyle.width).toBe("4.00px");
      expect(scaledStyle.height).toBe("4.00px");
      expect(scaledStyle.top).toBe("-2.00px");
      expect(scaledStyle.left).toBe("-2.00px");
    });

    it("handleInfo.switch 为 false 时不输出尺寸样式", () => {
      const wrapper = setup({
        active: true,
        handleInfo: { size: 8, offset: -4, switch: false }
      });

      expect(wrapper.vm.handleStyle("tl")).toEqual({ display: "block" });
    });

    it("手柄光标随旋转角度变化", () => {
      const cases = [
        {
          rotate: 0,
          cursors: {
            tl: "nw-resize",
            tm: "n-resize",
            tr: "ne-resize",
            mr: "e-resize",
            br: "se-resize",
            bm: "s-resize",
            bl: "sw-resize",
            ml: "w-resize"
          }
        },
        {
          rotate: 45,
          cursors: {
            tl: "n-resize",
            tm: "ne-resize",
            tr: "e-resize",
            mr: "se-resize",
            br: "s-resize",
            bm: "sw-resize",
            bl: "w-resize",
            ml: "nw-resize"
          }
        },
        {
          rotate: 90,
          cursors: {
            tl: "ne-resize",
            tm: "e-resize",
            tr: "se-resize",
            mr: "s-resize",
            br: "sw-resize",
            bm: "w-resize",
            bl: "nw-resize",
            ml: "n-resize"
          }
        }
      ];

      cases.forEach(({ rotate, cursors }) => {
        const wrapper = setup({ active: true, r: rotate });
        Object.keys(cursors).forEach(handle => {
          expect(wrapper.vm.handleStyle(handle).cursor).toBe(cursors[handle]);
        });
        destroyVdr(ctx);
      });
    });
  });

  describe("插槽", () => {
    it("渲染默认插槽和手柄具名插槽", () => {
      const wrapper = setup(
        { active: true },
        {
          slots: {
            default: '<span class="content">内容</span>',
            tl: '<i class="tl-slot">tl</i>',
            rot: '<i class="rot-slot">rot</i>'
          }
        }
      );

      expect(wrapper.find(".content").text()).toBe("内容");
      expect(wrapper.find(".handle-tl .tl-slot").exists()).toBe(true);
      expect(wrapper.find(".handle-rot .rot-slot").exists()).toBe(true);
    });
  });
});
