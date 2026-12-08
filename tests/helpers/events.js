export function createMouseEvent(type, x, y, options = {}) {
  const { which = 1, ...eventOptions } = options;
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    button: 0,
    buttons: 1,
    ...eventOptions
  });

  // jsdom 没有实现 MouseEvent.which 和 pageX/pageY，组件依赖这两个属性
  Object.defineProperties(event, {
    which: { value: which },
    pageX: { value: x },
    pageY: { value: y }
  });

  return event;
}

export function mouseDown(target, x, y) {
  target.dispatchEvent(createMouseEvent("mousedown", x, y));
}

export function mouseMove(x, y) {
  document.documentElement.dispatchEvent(createMouseEvent("mousemove", x, y));
}

export function mouseUp(x, y) {
  document.documentElement.dispatchEvent(createMouseEvent("mouseup", x, y));
}

/**
 * 让 handleUp 中的 await 链执行完成
 */
export function flushEvents() {
  return new Promise(resolve => setTimeout(resolve, 0));
}

/**
 * jsdom 没有布局，按组件的逻辑坐标生成 getBoundingClientRect
 */
export function stubRect(vm) {
  vm.$el.getBoundingClientRect = () => {
    const left = Number(vm.left) || 0;
    const top = Number(vm.top) || 0;
    const width = Number(vm.width) || 0;
    const height = Number(vm.height) || 0;

    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top
    };
  };
}
