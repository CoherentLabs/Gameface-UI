import { children, getOwner, JSX, onCleanup, onMount } from 'solid-js';
import type { Motion } from 'gameface-motion';
import { isElement, isShown, motionsUp, pick } from './registry';

/**
 * The show and hide hooks of an item that a container adds and removes: `useSpawnerItem()`
 * and `useToastItem()` both fit. A container without `onShow` (Toast) shows each item once.
 */
export interface MotionItemHooks {
    /** Runs on every show of the item, including each reuse of a pooled element. */
    onShow?: (fn: () => void) => () => void;
    /** Work the container waits for before it removes the item. */
    onHide: (fn: () => Promise<void> | void) => () => void;
}

export interface MotionItemProps {
    /** The item's hooks: `useSpawnerItem()` inside a Spawner template, `useToastItem()` inside a toast body. */
    item: MotionItemHooks | undefined;
    /** The motion to play through. Default: the nearest `createMotion` up the component tree. */
    motion?: Motion;
    children?: JSX.Element;
}

/**
 * Plays On show on its children when their Spawner item or toast is shown, and On hide before
 * the container removes it. The container keeps the item until the hide ends (or its
 * `hideTimeout` passes). The slots come from the children's ids (`data-gf-id` /
 * `attr:data-gf-id`) in the motion data, as with `MotionShow`.
 *
 * Use it instead of `MotionShow` in a Spawner template or a toast body: the container mounts
 * and removes the item, so there is no `when` to drive.
 */
export function MotionItem(props: MotionItemProps): JSX.Element {
    // Picked when playing, by where the children are in the DOM: in production builds the nearest motion
    // by owner can belong to a component placed before this one.
    const candidates = motionsUp(getOwner());
    const motionOf = () => props.motion ?? pick(candidates, elements()[0])?.motion;

    const content = children(() => props.children);
    const elements = () => content.toArray().filter(isElement);

    const show = () => {
        const motion = motionOf();
        if (!motion) return;
        for (const el of elements()) {
            // A reused pooled element still holds the end of its last hide: start from a clean element.
            motion.release(el);
            void motion.slot(el, 'show');
        }
    };

    const hide = async () => {
        const motion = motionOf();
        if (!motion) return;
        // An element hidden by `hide` or `gf-visible` plays nothing.
        await Promise.all(elements().filter(isShown).map((el) => motion.slot(el, 'hide')));
    };

    const item = props.item;
    if (!item) {
        if (import.meta.env.DEV) console.warn('[Motion] MotionItem: no item. Pass item={useSpawnerItem()} or item={useToastItem()}.');
    } else {
        // Spawner runs onShow on the first show too, after the template's effects.
        if (item.onShow) onCleanup(item.onShow(show));
        // GFUI components write `attr:data-gf-id` from an effect: play once the children's effects have run.
        else onMount(() => queueMicrotask(show));
        onCleanup(item.onHide(hide));
    }

    onCleanup(() => {
        const motion = motionOf();
        if (motion) for (const el of elements()) motion.release(el);
    });

    return <>{content()}</>;
}
