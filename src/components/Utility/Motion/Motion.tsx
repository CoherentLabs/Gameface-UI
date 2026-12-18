import { children, createEffect, createSignal, JSX, on, onCleanup, onMount, splitProps, untrack } from 'solid-js';
import { createMotion } from 'gameface-motion';
import type { Motion as MotionInstance, MotionOptions } from 'gameface-motion';
import { setMotionElementHook } from '@components/BaseComponent/BaseComponent';
import LayoutBase from '@components/Layout/LayoutBase';
import type { ComponentBaseProps } from '@components/types/ComponentProps';
import { createEntry, currentEntry, dispose, elementsOf, isElement, isShown, MotionContext, registerMotionElement, registerRoot } from './registry';
import { registerVisibleBinding } from './visibleBinding';

export type * from 'gameface-motion';
/** The gameface-motion instance a `Motion` gives through `ref` and `useMotion`. */
export type MotionRef = MotionInstance;
export { motionOfElement, motionTarget } from './registry';
export { registerVisibleBinding } from './visibleBinding';
export { MotionItem } from './MotionItem';
export type { MotionItemProps, MotionItemHooks } from './MotionItem';

export interface MotionProps extends Omit<MotionOptions, 'root'>, ComponentBaseProps {
    /** Gets the motion, to play animations from the screen's own code: `ref={motion}`. */
    ref?: MotionRef | ((motion: MotionRef) => void);
}

/**
 * The root element of a screen or component that has animations. It creates the motion from
 * `data` and `library`, gives it to everything inside it (`useMotion`, `MotionShow`, `MotionItem`,
 * the `gf-visible` binding, and the GFUI elements that register their `attr:data-gf-id`), and
 * destroys it when it unmounts. Components inside that have their own `Motion` get their own
 * motion; the rest of the screen, before or after them, keeps the screen's.
 *
 * It renders a `div` that takes `class`, `style`, `attr:*` and events like `Block`.
 * `data`, `library`, `resolve` and `props` are read once, when it is created.
 *
 * Every method of the motion plays through gameface-motion and returns a `Promise<boolean>`:
 * `true` when the animation ran to its end, `false` when it was interrupted.
 */
export function Motion(props: MotionProps): JSX.Element {
    registerVisibleBinding();
    // GFUI components register their editor ids through this hook (BaseComponent doesn't import Motion).
    setMotionElementHook(registerMotionElement);

    const [options, local, others] = splitProps(props, ['data', 'library', 'resolve', 'props'], ['ref', 'children']);
    let root: HTMLDivElement | undefined;

    // Elements are looked up in the ids registered by the GFUI elements inside (registry.ts), never by querying the DOM.
    const motion = createMotion({
        data: options.data,
        library: options.library,
        props: options.props,
        root: () => root as HTMLElement,
        resolve: options.resolve ?? ((id) => elementsOf(entry, id)),
    });
    const entry = createEntry(motion, currentEntry());
    (local.ref as ((m: MotionRef) => void) | undefined)?.(motion);

    onMount(() => {
        // `attr:data-gf-id` is written to the root by an effect that runs after this one: portal content
        // finds the motion by that id (`data-gf-owner`), so register once it is there.
        queueMicrotask(() => {
            if (root && !entry.disposed) registerRoot(entry, root);
        });
    });

    onCleanup(() => {
        dispose(entry);
        motion.destroy();
    });

    // The root sits inside its own context too: its `data-gf-iid` registers with this motion and the ones around it.
    return (
        <MotionContext.Provider value={entry}>
            <LayoutBase {...others} ref={(el: HTMLDivElement) => (root = el)}>
                {local.children}
            </LayoutBase>
        </MotionContext.Provider>
    );
}

/** The motion of the nearest `Motion` around the component, or `undefined` when there is none. */
export function useMotion(): MotionRef | undefined {
    return currentEntry()?.motion;
}

export interface MotionShowProps {
    /** Mounts the children when true. When it turns false they play On destroy (or On hide) and unmount after it ends. */
    when: boolean | undefined | null;
    /** The motion to play through. Default: the nearest `Motion`'s. */
    motion?: MotionRef;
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
    const entry = currentEntry();
    const motionOf = () => props.motion ?? (entry && !entry.disposed ? entry.motion : undefined);

    const [mounted, setMounted] = createSignal(!!untrack(() => props.when));
    const content = children(() => mounted() && props.children);
    const elements = () => content.toArray().filter(isElement);

    // Bumped on every change of `when`; a leave that finishes after a newer change does nothing.
    let run = 0;
    let leaving = false;

    const enter = (els: HTMLElement[], motion: MotionRef) => {
        for (const el of els) void motion.playSlot(el, 'create');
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
        void Promise.all(visible.map((el) => motion.playSlot(el, 'destroy'))).then(() => {
            if (token === run) unmount();
        });
    }, { defer: true }));

    return <>{content()}</>;
}
