import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addEvent,
  getComputedSize,
  getSize,
  matchesSelectorToParentElements,
  removeEvent
} from "../../src/components/vue-drag-resize-rotate/utils/dom";

describe("dom", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  describe("getSize", () => {
    it("返回取整后的宽高", () => {
      const el = document.createElement("div");
      el.getBoundingClientRect = () => ({ width: 100.9, height: 50.2 });
      expect(getSize(el)).toEqual([100, 50]);
    });

    it("尺寸为 0 时返回 0", () => {
      const el = document.createElement("div");
      el.getBoundingClientRect = () => ({ width: 0, height: 0 });
      expect(getSize(el)).toEqual([0, 0]);
    });
  });

  describe("getComputedSize", () => {
    it("解析计算样式中的宽高", () => {
      const el = document.createElement("div");
      vi.spyOn(window, "getComputedStyle").mockReturnValue({
        getPropertyValue: property => (property === "width" ? "120.5px" : "50.25px")
      });
      expect(getComputedSize(el)).toEqual([120.5, 50.25]);
    });
  });

  describe("matchesSelectorToParentElements", () => {
    it("元素自身匹配选择器时返回 true", () => {
      const parent = document.createElement("div");
      const child = document.createElement("span");
      child.className = "target";
      parent.appendChild(child);

      expect(matchesSelectorToParentElements(child, ".target", parent)).toBe(true);
    });

    it("祖先匹配选择器时返回 true", () => {
      const parent = document.createElement("div");
      parent.className = "target";
      const child = document.createElement("span");
      const grandChild = document.createElement("i");
      parent.appendChild(child);
      child.appendChild(grandChild);

      expect(matchesSelectorToParentElements(grandChild, ".target", parent)).toBe(true);
    });

    it("查找到 baseNode 后停止，不匹配更外层元素", () => {
      const outer = document.createElement("div");
      outer.className = "target";
      const base = document.createElement("div");
      const child = document.createElement("span");
      outer.appendChild(base);
      base.appendChild(child);

      expect(matchesSelectorToParentElements(child, ".target", base)).toBe(false);
    });

    it("遍历到游离节点根节点仍未匹配时返回 false", () => {
      const root = document.createElement("div");
      const child = document.createElement("span");
      root.appendChild(child);

      expect(matchesSelectorToParentElements(child, ".not-exists", null)).toBe(false);
    });

    it("节点不支持 matches 时返回 false", () => {
      expect(matchesSelectorToParentElements({}, ".target", null)).toBe(false);
    });
  });

  describe("addEvent / removeEvent", () => {
    it("可以添加并移除事件监听", () => {
      const el = document.createElement("div");
      const handler = vi.fn();

      addEvent(el, "click", handler);
      el.dispatchEvent(new Event("click"));
      expect(handler).toHaveBeenCalledTimes(1);

      removeEvent(el, "click", handler);
      el.dispatchEvent(new Event("click"));
      expect(handler).toHaveBeenCalledTimes(1);
    });

    it("元素为空时直接返回，不抛异常", () => {
      expect(() => addEvent(null, "click", vi.fn())).not.toThrow();
      expect(() => removeEvent(null, "click", vi.fn())).not.toThrow();
    });

    it("兼容 attachEvent / detachEvent", () => {
      const handlers = {};
      const el = {
        attachEvent: (name, handler) => {
          handlers[name] = handler;
        },
        detachEvent: name => {
          delete handlers[name];
        }
      };
      const handler = vi.fn();

      addEvent(el, "click", handler);
      expect(handlers.onclick).toBe(handler);

      removeEvent(el, "click", handler);
      expect(handlers.onclick).toBeUndefined();
    });

    it("兼容 on 属性赋值方式", () => {
      const el = {};
      const handler = vi.fn();

      addEvent(el, "click", handler);
      expect(el.onclick).toBe(handler);

      removeEvent(el, "click", handler);
      expect(el.onclick).toBeNull();
    });
  });
});
