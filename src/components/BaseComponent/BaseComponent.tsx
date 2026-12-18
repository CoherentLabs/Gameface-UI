import { createEffect, onCleanup, Accessor, JSX } from "solid-js";
import { AttrProps, ComponentProps, NavigationActionsConfig } from "@components/types/ComponentProps";
import { useNavigation } from "@components/Utility/Navigation/Navigation";
import eventBus from "@components/Utility/EventBus";
import { waitForFrames } from "@components/utils/waitForFrames";
import { DEFAULT_ACTION_NAMES } from "@components/Utility/Navigation/defaults";
import { DefaultActions } from "@components/Utility/Navigation/types";
import { resetStyleCache, setStyleProperty } from "./gameface-dom";

const baseEventsSet = new Set([
    "abort", "animationend", "blur", "click", "dblclick", "durationchange", "ended", "finish",
    "focus", "focusin", "focusout", "gamepadconnected", "gamepaddisconnected", "keydown",
    "keypress", "keyup", "load", "mousedown", "mouseenter", "mouseleave", "mousemove",
    "mouseout", "mouseover", "mouseup", "popstate", "readystatechange", "resize", "scroll",
    "timeout", "touchend", "touchmove", "touchstart", "transitionend", "volumechange", "wheel",
]);

export type ComponentClasses = string | Accessor<string | undefined>;
export type ComponentStyles = JSX.CSSProperties | Accessor<JSX.CSSProperties | undefined>;

export interface BaseComponentOptions {
    /** The user's props: class, style, attr:* and events are read from here. */
    props: ComponentProps;
    /** The component's own classes, put before the user's `class`. */
    classes?: ComponentClasses;
    /** The component's own styles, overridden by the user's `style`. */
    styles?: ComponentStyles;
}

function handleClasses(el: Element, props: ComponentProps, classes?: ComponentClasses) {
    createEffect(() => {
        const base = typeof classes === "function" ? classes() : classes;
        const ext = props.class;
        const finalClass = base ? (ext ? base + " " + ext : base) : (ext || "");

        if (el.className !== finalClass) el.className = finalClass;
    });
}

type StyleObject = Record<string, string | number | null | undefined>;

// Delegates to gameface-dom.ts's setStyleProperty rather than writing
// el.style directly - props.style is typed to accept NumericCSSProperty
// ({ value, unit }) and TransformStyle, not just plain CSS strings/numbers,
// and only setStyleProperty (with its per-element CSSTOM cache) understands
// those shapes. Writing them through el.style/CSSStyleDeclaration directly
// would stringify them to "[object Object]".
function reconcileStyles(el: HTMLElement, next: any, prev: any) {
    for (const key in prev) {
        if (next[key] == null) setStyleProperty(el, key, null);
    }

    for (const key in next) {
        const value = next[key];
        // NumericCSSProperty/TransformStyle can carry an un-invoked accessor
        // (`value: Accessor<number>`), so the descriptor object can keep the
        // same identity across effect runs even though the accessor's value
        // changed underneath it - an identity check alone would skip calling
        // setStyleProperty and the new value would never reach the DOM.
        // Always reprocess structured values; gameface-dom.ts's own
        // per-property cache already skips the actual native write when the
        // resolved value hasn't changed, so this only costs a comparison.
        const isStructured = value !== null && typeof value === "object";
        if (isStructured || prev[key] !== value) setStyleProperty(el, key, value);
    }
}

function handleStyles(el: HTMLElement, props: ComponentProps, componentStyles?: ComponentStyles) {
    let prevStyles: StyleObject = {};

    createEffect(() => {
        const styles = el.style;
        const extStyles = props.style;

        const compStyles = typeof componentStyles === "function" ? componentStyles() : componentStyles;

        if (!compStyles && !extStyles) {
            if (Object.keys(prevStyles).length > 0) {
                resetStyleCache(el);
                el.removeAttribute("style");
                prevStyles = {};
            }
            return;
        }

        const isCompString = typeof compStyles === "string";
        const isExtString = typeof extStyles === "string";

        if (isCompString || isExtString) {
            const compStr = isCompString ? compStyles : "";
            const extStr = isExtString ? extStyles : "";
            const finalString = [compStr, extStr].filter(part => part && String(part).trim() !== "").join(";");

            if (styles.cssText !== finalString) {
                resetStyleCache(el);
                styles.cssText = finalString;
            }

            prevStyles = {};
            return;
        }

        const nextStyles: StyleObject = {
            ...(compStyles as StyleObject || {}),
            ...(extStyles as StyleObject || {})
        };

        reconcileStyles(el, nextStyles, prevStyles);

        prevStyles = nextStyles;
    });
}

function handleAttrs(el: Element, accessor: Accessor<AttrProps | null | undefined>) {
    let prevKeys: string[] = [];

    createEffect(() => {
        const props = accessor() ?? {};
        const currentKeys: string[] = [];

        for (const key in props) {
            if (!key.startsWith("attr:")) continue;

            const name = key.slice(5);
            const val = (props as any)[key];
            currentKeys.push(name);

            if (val != null) {
                const strVal = String(val);
                if (el.getAttribute(name) !== strVal) {
                    el.setAttribute(name, strVal);
                }
            } else {
                el.removeAttribute(name);
            }
        }

        if (prevKeys.length > 0) {
            for (let i = 0; i < prevKeys.length; i++) {
                const oldName = prevKeys[i];
                if (!(`attr:${oldName}` in props)) {
                    el.removeAttribute(oldName);
                }
            }
        }
        prevKeys = currentKeys;
    });
}

function handleEvents(el: Element, props: ComponentProps) {
    const listeners: Array<[string, EventListener]> = [];

    for (const key in props) {
        if (baseEventsSet.has(key)) {
            const handler = (props as any)[key];
            if (typeof handler === 'function') {
                el.addEventListener(key, handler as EventListener);
                listeners.push([key, handler as EventListener]);
            }
        }
    }

    return () => {
        for (const [eventName, fn] of listeners) {
            el.removeEventListener(eventName, fn);
        }
    };
}

export function navigationActions(el: HTMLElement, accessor: Accessor<NavigationActionsConfig>) {
    const config = accessor();
    if (!config) return;

    const nav = useNavigation();
    if (!nav) return;

    const { anchor, ...actionHandlers } = config;

    el.setAttribute('tabindex', '0');

    let anchorElement: HTMLElement | null = null;
    if (anchor) {
        if (typeof anchor === 'string') {
            waitForFrames(() => anchorElement = document.querySelector(anchor));
        } else if (anchor instanceof HTMLElement) {
            anchorElement = anchor;
        }
    }

    const isFocused = () => {
        const active = document.activeElement;
        return (
            active === el || 
            (anchorElement && active === anchorElement) || 
            el.contains(active)
        );
    };

    const listeners: Array<[string, (args: any) => void]> = [];
    for (const [name, func] of Object.entries(actionHandlers)) {
        const action = nav.getAction(name);
        if (!action) {
            console.warn(`Action "${name}" is not registered in Navigation.`);
            continue;
        }

        if (!action.global && !DEFAULT_ACTION_NAMES.has(name as DefaultActions)) {
            console.warn(`Action "${name}" is not global. To subscribe components to it, please make it global.`);
            continue;
        }

        const handler = (...args: any) => {
            if (isFocused()) (func as Function)(...args);
        };

        eventBus.on(name, handler);
        listeners.push([name, handler]);
    }

    onCleanup(() => {
        for (const [name, handler] of listeners) {
            eventBus.off(name, handler);
        }
    });
}

/** Registers an element under its editor ids with the nearest motion (see `setMotionElementHook`). */
export type MotionElementHook = (el: HTMLElement, id: string | undefined, iid: string | undefined) => void;

let motionElementHook: MotionElementHook | undefined;

/**
 * Set by `Utility/Motion` when the first motion is created, so BaseComponent doesn't import Motion
 * and components don't depend on it. Until then elements are not registered: no motion could use them.
 */
export function setMotionElementHook(hook: MotionElementHook) {
    motionElementHook = hook;
}

/**
 * Lets the nearest motion find the element by its editor id (`attr:data-gf-id` / `attr:data-gf-iid`)
 * without querying the DOM, and releases it from that motion when it unmounts. Does nothing when no
 * motion exists or the element has no id.
 */
function registerWithMotion(el: Element, attrs: AttrProps | null | undefined) {
    if (!motionElementHook || !attrs) return;
    const a = attrs as Record<string, unknown>;
    motionElementHook(el as HTMLElement, a["attr:data-gf-id"] as string | undefined, a["attr:data-gf-iid"] as string | undefined);
}

/** Sets the `attr:*` props of a slot token on the element the slot renders. */
export function forwardAttrs(el: Element, accessor: Accessor<AttrProps | null | undefined>) {
    handleAttrs(el, accessor);
    registerWithMotion(el, accessor());
}

function baseComponent(el: Element, accessor: () => BaseComponentOptions) {
    const { props, classes, styles } = accessor();

    handleClasses(el, props, classes);
    handleStyles(el as HTMLElement, props, styles);
    handleAttrs(el, () => props);

    const cleanupEvents = handleEvents(el, props);
    onCleanup(() => cleanupEvents());
    registerWithMotion(el, props);
}

export default baseComponent;