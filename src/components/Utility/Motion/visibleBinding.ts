import { motionOfElement } from './registry';

/** The data-binding attribute the editor writes for model-bound visibility with an exit animation. */
export const VISIBLE_BINDING = 'gf-visible';

/**
 * Marks an element whose "not visible" keeps its space: `data-gf-visibility="hidden"` hides it with
 * `visibility: hidden` instead of `display: none` (the editor's Hidden vs Collapsed).
 */
export const VISIBILITY_ATTRIBUTE = 'data-gf-visibility';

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

const keepsSpace = (el: HTMLElement) => el.getAttribute(VISIBILITY_ATTRIBUTE) === 'hidden';

const apply = (el: HTMLElement, visible: boolean) => {
    if (keepsSpace(el)) el.style.visibility = visible ? '' : 'hidden';
    else el.style.display = visible ? '' : 'none';
};

/**
 * `data-bind-gf-visible="{{Model.flag}}"`: like `data-bind-if`, but the element plays its
 * On hide slot before it is hidden and its On show slot after it is shown. It is hidden with
 * `display: none` (Collapsed), or with `visibility: hidden` when it has `data-gf-visibility="hidden"`
 * (Hidden, keeps its space).
 * A flip back while it hides reverses the hide. The slots come from the motion of the screen
 * or component that owns the element; without one it switches `display` at once.
 *
 * The first value an element gets is applied without an animation, as the screen opens.
 */
class VisibleBinding implements BindingHandler {
    update(el: HTMLElement, value: unknown) {
        const visible = !!value;
        const previous = shown.get(el);
        if (previous === visible) return;
        shown.set(el, visible);

        const motion = previous === undefined ? undefined : motionOfElement(el)?.motion;
        if (!motion) {
            apply(el, visible);
            return;
        }
        if (!keepsSpace(el)) {
            if (visible) void motion.show(el);
            else void motion.hide(el);
            return;
        }
        // Hidden keeps the box: the same slots as show / hide, with visibility instead of display.
        if (visible) {
            apply(el, true);
            void motion.slot(el, 'show');
        } else {
            void motion.slot(el, 'hide').then((completed) => {
                if (completed && shown.get(el) === false) apply(el, false);
            });
        }
    }

    deinit(el: HTMLElement) {
        shown.delete(el);
    }
}

let registered = false;

/**
 * Registers the `gf-visible` binding with the engine, once. `createMotion` calls it, so a page
 * that uses Motion has it; call it yourself only if you bind `gf-visible` before any motion exists.
 */
export function registerVisibleBinding() {
    if (registered) return;
    const engine = (window as unknown as { engine?: BindingEngine }).engine;
    if (!engine?.registerBindingAttribute) return;
    registered = true;

    const register = () => engine.registerBindingAttribute!(VISIBLE_BINDING, VisibleBinding);
    if (engine.whenReady) engine.whenReady.then(register);
    else register();
}
