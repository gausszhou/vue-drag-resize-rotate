import { mount } from "@vue/test-utils";
import VueDragResizeRotate from "../../src/components/vue-drag-resize-rotate/index.vue";

/**
 * 以 document.body 作为父容器挂载组件。
 * jsdom 没有真实布局，通过给 body 设置内联宽高来模拟父容器尺寸。
 */
export function mountVdr(propsData = {}, options = {}) {
  const { parentWidth = 800, parentHeight = 600, ...mountOptions } = options;

  document.body.style.width = `${parentWidth}px`;
  document.body.style.height = `${parentHeight}px`;

  const wrapper = mount(VueDragResizeRotate, {
    propsData,
    attachTo: document.body,
    ...mountOptions
  });

  return { wrapper, parent: document.body };
}

export function destroyVdr({ wrapper }) {
  wrapper.destroy();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
}

/**
 * 挂载一个同级元素，用于吸附 / 冲突检测测试。
 * jsdom 没有布局，offsetWidth / offsetHeight 需要手动定义。
 */
export async function mountSibling(propsData = {}, { width = 200, height = 200 } = {}) {
  const wrapper = mount(VueDragResizeRotate, {
    propsData,
    attachTo: document.body
  });

  await wrapper.vm.$nextTick();
  Object.defineProperty(wrapper.element, "offsetWidth", { value: width, configurable: true });
  Object.defineProperty(wrapper.element, "offsetHeight", { value: height, configurable: true });

  return wrapper;
}
