import { children, createEffect, createSignal, getOwner, JSX, on, onCleanup, onMount, untrack } from 'solid-js';
import { createMotion as createCoreMotion } from 'gameface-motion';
import type { Motion, MotionOptions } from 'gameface-motion';
import { setMotionElementHook } from '@components/BaseComponent/BaseComponent';
import { createEntry, dispose, elementsOf, findMotion, isElement, isShown, motionsUp, pick, registerMotionElement, registerOwner, registerRoot } from './registry';
import { registerVisibleBinding } from './visibleBinding';

export type * from 'gameface-motion';
export { motionOfElement, motionTarget } from './registry';
export { registerVisibleBinding } from './visibleBinding';
export { MotionItem } from './MotionItem';
export type { MotionItemProps, MotionItemHooks } from './MotionItem';

/** A root as Solid hands it over: the element, a GFUI ref object with `element`, or nothing yet. */
type RootRef = HTMLElement | { element?: HTMLElement } | null | undefined;

export interface CreateMotionOptions extends Omit<MotionOptions, 'root'> {
    /**
     * The screen or component root. Pass a getter, because Solid sets refs after the component
     * body runs. A GFUI ref object (`{ element }`) works too.
     */
    root: RootRef | (() => RootRef);
}

const toElement = (ref: RootRef): HTMLElement | undefined =>
    ref && (ref as HTMLElement).nodeType === 1 ? (ref as HTMLElement) : (ref as { element?: HTMLElement } | null)?.element;

/**
 * The motion runtime of one screen or component, bound to its Solid lifetime. Call it once,
 * synchronously, in the component body: it registers the instance for `useMotion`, `MotionShow`,
 * the `gf-visible` binding and element cleanup, and destroys it when the component unmounts.
 *
 * Every method plays through gameface-motion and returns a `Promise<boolean>`: `true` when the
 * animation ran to its end, `false` when it was interrupted.
 */
export function createMotion(options: CreateMotionOptions): Motion {
    registerVisibleBinding();
    // GFUI components register their editor ids through this hook (BaseComponent doesn't import Motion).
    setMotionElementHook(registerMotionElement);

    const owner = getOwner();
    const rootOption = options.root;
    const getRoot = () => toElement(typeof rootOption === 'function' ? rootOption() : rootOption);

    // Elements are looked up in the ids registered by the GFUI elements of this document (registry.ts),
    // never by querying the DOM.
    const motion = createCoreMotion({
        ...options,
        root: getRoot as () => HTMLElement,
        resolve: options.resolve ?? ((id) => elementsOf(entry, id)),
    });

    const entry = createEntry(motion);
    registerOwner(owner, entry);

    onMount(() => {
        const root = getRoot();
        if (root) registerRoot(entry, root);
        else if (import.meta.env.DEV) console.warn('[Motion] createMotion: the root is not set after mount. Pass a getter, e.g. root: () => root.');
    });

    onCleanup(() => {
        dispose(entry);
        motion.destroy();
    });

    return motion;
}

/** The motion of the nearest `createMotion` up the component tree, or `undefined` when there is none. */
export function useMotion(): Motion | undefined {
    return findMotion(getOwner())?.motion;
}

export interface MotionShowProps {
    /** Mounts the children when true. When it turns false they play On destroy (or On hide) and unmount after it ends. */
    when: boolean | undefined | null;
    /** The motion to play through. Default: the nearest `createMotion` up the component tree. */
    motion?: Motion;
    /**
     * Plays On create (or On show) when the children are mounted together with `MotionShow`.
     * Off by default: children's animations don't play when the screen opens, only its intro does.
     */
    appear?: boolean;
    children?: JSX.Element;
}


/**
 * A `<Show>` that animates: when `when` turns true it mounts its children and plays their
 * On create slot (On show when there is none); when it turns false it plays On destroy
 * (On hide when there is none) and unmounts them once that ends, however it ends.
 * Turning true again while they leave reverses the exit from where it is.
 * The slots come from the elements' ids (`data-gf-id` / `attr:data-gf-id`) in the motion data.
 */
export function MotionShow(props: MotionShowProps): JSX.Element {
    // Picked when playing, by where the children are in the DOM: in production builds the nearest motion
    // by owner can belong to a component placed before this one.
    const candidates = motionsUp(getOwner());
    const motionOf = () => props.motion ?? pick(candidates, elements()[0])?.motion;

    const [mounted, setMounted] = createSignal(!!untrack(() => props.when));
    const content = children(() => mounted() && props.children);
    const elements = () => content.toArray().filter(isElement);

    // Bumped on every change of `when`; a leave that finishes after a newer change does nothing.
    let run = 0;
    let leaving = false;

    const enter = (els: HTMLElement[], motion: Motion) => {
        for (const el of els) void motion.slot(el, 'create');
    };

    onMount(() => {
        const motion = motionOf();
        if (props.appear && mounted() && motion) enter(elements(), motion);
    });

    createEffect(on(() => !!props.when, (when) => {
        const token = ++run;

        if (when) {
            if (!mounted()) {
                setMounted(true);
                // GFUI components write `attr:data-gf-id` from an effect, which runs after this one: the slots
                // are looked up by that attribute, so play once the children's effects have run (before paint).
                // The motion is looked up then too, once the children are in the DOM.
                queueMicrotask(() => {
                    const motion = motionOf();
                    if (motion && token === run && mounted()) enter(elements(), motion);
                });
                leaving = false;
                return;
            }
            const motion = motionOf();
            if (leaving && motion) {
                // Still mounted while leaving: create / show reverse the running exit.
                enter(elements(), motion);
            }
            leaving = false;
            return;
        }

        if (!mounted()) return;
        const els = elements();
        const motion = motionOf();
        if (!motion) {
            setMounted(false);
            return;
        }

        // An element that is already hidden (by motion.hide or gf-visible) plays nothing.
        const visible = els.filter(isShown);
        const unmount = () => {
            leaving = false;
            for (const el of els) motion.release(el);
            setMounted(false);
        };
        if (!visible.length) {
            unmount();
            return;
        }
        leaving = true;
        // Unmount once the exit is over, however it ended (it ran out, or was stopped or taken over by
        // another animation). Only a newer `when` (a show while leaving) keeps the children.
        void Promise.all(visible.map((el) => motion.slot(el, 'destroy'))).then(() => {
            if (token === run) unmount();
        });
    }, { defer: true }));

    return <>{content()}</>;
}
