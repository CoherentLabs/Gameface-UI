import { motionOfElement } from './registry';

/** The data-binding attribute the editor writes for Collapsed visibility: hidden with `display: none`. */
export const VISIBLE_BINDING = 'gf-visible';

/** The data-binding attribute the editor writes for Hidden visibility: hidden with `visibility: hidden`, keeping its space. */
export const SHOWN_BINDING = 'gf-shown';

interface BindingEngine {
    registerBindingAttribute?: (name: string, handler: new () => BindingHandler) => void;
    whenReady?: PromiseLike<unknown>;
}

interface BindingHandler {
    init?(element: HTMLElement, value: unknown): void;
    update(element: HTMLElement, value: unknown): void;
    deinit?(element: HTMLElement): void;
}

/** Last applied visibility per element; missing until the first update, which applies without animation. */
const shown = new WeakMap<HTMLElement, boolean>();

const apply = (el: HTMLElement, visible: boolean, keepSpace: boolean) => {
    if (keepSpace) el.style.visibility = visible ? '' : 'hidden';
    else el.style.display = visible ? '' : 'none';
};

/**
 * Shows or hides `el` for a new value, with its show / hide slots when it has a motion. The hide
 * ends in the hidden state however it ends (it ran out, or was stopped or taken over), unless
 * the value turned true again: a flip back while it hides reverses the hide instead.
 */
function update(el: HTMLElement, value: unknown, keepSpace: boolean) {
    const visible = !!value;
    const previous = shown.get(el);
    if (previous === visible) return;
    shown.set(el, visible);

    const motion = previous === undefined ? undefined : motionOfElement(el);
    if (!motion) {
        apply(el, visible, keepSpace);
        return;
    }
    const hideIfStillHidden = () => {
        if (shown.get(el) === false) apply(el, false, keepSpace);
    };
    if (!keepSpace) {
        // `show` / `hide` switch `display` themselves; a hide that doesn't complete leaves it to us.
        if (visible) void motion.show(el);
        else void motion.hide(el).then(hideIfStillHidden);
        return;
    }
    // Hidden keeps the box: the same slots as show / hide, with visibility instead of display.
    if (visible) {
        apply(el, true, true);
        void motion.playSlot(el, 'show');
    } else {
        void motion.playSlot(el, 'hide').then(hideIfStillHidden);
    }
}

/**
 * `data-bind-gf-visible="{{Model.flag}}"`: like `data-bind-if`, but the element plays its
 * On hide slot before it is hidden with `display: none` (Collapsed) and its On show slot after
 * it is shown. A flip back while it hides reverses the hide. The slots come from the motion of
 * the screen or component that owns the element; without one it switches at once.
 *
 * The first value an element gets is applied without an animation, as the screen opens.
 */
class VisibleBinding implements BindingHandler {
    update(el: HTMLElement, value: unknown) {
        update(el, value, false);
    }

    deinit(el: HTMLElement) {
        shown.delete(el);
    }
}

/** `data-bind-gf-shown="{{Model.flag}}"`: the same as `gf-visible`, but hides with `visibility: hidden` (Hidden, keeps its space). */
class ShownBinding implements BindingHandler {
    update(el: HTMLElement, value: unknown) {
        update(el, value, true);
    }

    deinit(el: HTMLElement) {
        shown.delete(el);
    }
}

let registered = false;

/**
 * Registers the `gf-visible` and `gf-shown` bindings with the engine, once. `Motion` calls it, so a
 * page that uses Motion has them; call it yourself only if you bind them before any `Motion` exists.
 */
export function registerVisibleBinding() {
    if (registered) return;
    const engine = (window as unknown as { engine?: BindingEngine }).engine;
    if (!engine?.registerBindingAttribute) return;
    registered = true;

    const register = () => {
        engine.registerBindingAttribute!(VISIBLE_BINDING, VisibleBinding);
        engine.registerBindingAttribute!(SHOWN_BINDING, ShownBinding);
    };
    if (engine.whenReady) engine.whenReady.then(register);
    else register();
}
