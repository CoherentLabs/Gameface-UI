import { createContext, onCleanup, useContext } from 'solid-js';
import type { ElementId, Motion as MotionRef } from 'gameface-motion';

/**
 * Which motion each part of the page plays through, and which elements each motion can play on.
 *
 * Every `Motion` provides its motion through `MotionContext`, so anything rendered inside it
 * (portal content included) finds it with `useContext`, and nothing rendered after it does.
 *
 * Elements are found without querying the DOM: GFUI components with `attr:data-gf-id` /
 * `attr:data-gf-iid` register themselves with their motion when they mount (through the
 * BaseComponent hook that `Motion` sets) and leave when they unmount, so looking up the
 * elements of an id is a map read.
 */

/** One live `Motion`: a screen or a component instance. */
export interface MotionEntry {
    motion: MotionRef;
    /** The `Motion` this one is rendered in, if any. */
    parent?: MotionEntry;
    root?: HTMLElement;
    disposed: boolean;
    /** The mounted elements of each id, in mount order. */
    elements: Map<ElementId, HTMLElement[]>;
}

export const MotionContext = createContext<MotionEntry | undefined>();

const rootMotions = new WeakMap<Element, MotionEntry>();
const rootsById = new Map<string, Set<MotionEntry>>();
/** The motion each registered element plays through (its `data-gf-id` motion). */
const elementMotions = new WeakMap<Element, MotionEntry>();

export function createEntry(motion: MotionRef, parent: MotionEntry | undefined): MotionEntry {
    return { motion, parent, disposed: false, elements: new Map() };
}

/** The motion of the nearest `Motion` around the current component. */
export function currentEntry(): MotionEntry | undefined {
    const entry = useContext(MotionContext);
    return entry && !entry.disposed ? entry : undefined;
}

/** The elements of an id in a motion: the default `resolve` of `Motion`. */
export function elementsOf(entry: MotionEntry, id: ElementId): HTMLElement[] {
    const list = entry.elements.get(id);
    return list ? list.slice() : [];
}

function add(entry: MotionEntry, id: ElementId, el: HTMLElement) {
    const list = entry.elements.get(id);
    if (!list) entry.elements.set(id, [el]);
    else if (list.indexOf(el) === -1) list.push(el);
}

function remove(entry: MotionEntry, id: ElementId, el: HTMLElement) {
    const list = entry.elements.get(id);
    if (!list) return;
    const i = list.indexOf(el);
    if (i !== -1) list.splice(i, 1);
    if (!list.length) entry.elements.delete(id);
}

/**
 * Registers an element with the motion that plays on it, for the lifetime of the current Solid
 * owner. Its `data-gf-id` belongs to the nearest `Motion` (the document the element is
 * written in). Its `data-gf-iid` (the root of a component instance) also belongs to the
 * `Motion`s around that one, because the document that places the instance animates it as
 * one element. On cleanup it leaves the motions and is released from them, so a timeline playing
 * on it stops animating it and plays on for the rest.
 */
export function registerMotionElement(el: HTMLElement, id: ElementId | null | undefined, iid: ElementId | null | undefined) {
    if (id == null && iid == null) return;
    const nearest = currentEntry();
    if (!nearest) return;

    const withIid: MotionEntry[] = [];
    if (iid != null) for (let e: MotionEntry | undefined = nearest; e; e = e.parent) withIid.push(e);

    if (id != null) add(nearest, String(id), el);
    for (const entry of withIid) add(entry, String(iid), el);
    elementMotions.set(el, nearest);

    onCleanup(() => {
        if (id != null) remove(nearest, String(id), el);
        for (const entry of withIid) remove(entry, String(iid), el);
        if (elementMotions.get(el) === nearest) elementMotions.delete(el);
        // A motion that never animated the element ignores the release.
        if (!nearest.disposed) nearest.motion.release(el);
        for (const entry of withIid) if (entry !== nearest && !entry.disposed) entry.motion.release(el);
    });
}

/**
 * Registers a native element by its `data-gf-id` / `data-gf-iid` attributes. Pass it as the ref:
 * `<div ref={motionTarget} data-gf-id="badge" />`. GFUI components register on their own.
 */
export function motionTarget(el: HTMLElement) {
    registerMotionElement(el, el.getAttribute('data-gf-id'), el.getAttribute('data-gf-iid'));
}

export function registerRoot(entry: MotionEntry, root: HTMLElement) {
    unregisterRoot(entry);
    entry.root = root;
    rootMotions.set(root, entry);
    const id = rootId(root);
    if (!id) return;
    let set = rootsById.get(id);
    if (!set) rootsById.set(id, (set = new Set()));
    set.add(entry);
}

export function unregisterRoot(entry: MotionEntry) {
    const root = entry.root;
    if (!root) return;
    if (rootMotions.get(root) === entry) rootMotions.delete(root);
    const id = rootId(root);
    const set = id ? rootsById.get(id) : undefined;
    set?.delete(entry);
    if (id && set && set.size === 0) rootsById.delete(id);
}

export function dispose(entry: MotionEntry) {
    if (entry.disposed) return;
    entry.disposed = true;
    unregisterRoot(entry);
    entry.elements.clear();
}

/**
 * The motion of the screen or component that owns `el`: the motion it registered with, or else
 * the nearest `Motion` above it, following portal containers (`data-gf-owner`) to the
 * document that owns them. A component instance's root (`data-gf-iid`) belongs to the document
 * that places it, so it gets the `Motion` around the component's own. For code outside Solid,
 * such as custom binding handlers.
 */
export function motionOfElement(el: Element | null): MotionRef | undefined {
    const registered = el ? elementMotions.get(el) : undefined;
    const isInstanceRoot = !!registered && registered.root === el && !!el?.hasAttribute('data-gf-iid');
    const owner = isInstanceRoot ? registered.parent : registered;
    if (owner && !owner.disposed) return owner.motion;

    for (let node = el; node; node = node.parentElement) {
        const entry = rootMotions.get(node);
        if (entry && !entry.disposed) return entry.motion;

        const owner = node.getAttribute('data-gf-owner');
        if (owner) {
            for (const candidate of rootsById.get(owner) ?? []) {
                if (!candidate.disposed) return candidate.motion;
            }
        }
    }
}

function rootId(root: Element) {
    return root.getAttribute('data-gf-id') ?? root.getAttribute('data-gf-iid') ?? undefined;
}

export const isElement = (node: unknown): node is HTMLElement => !!node && (node as Node).nodeType === 1;

/** An element that a hide or destroy slot can still be seen playing on (not hidden by `hide` or `gf-visible`). */
export const isShown = (el: HTMLElement) => el.style.display !== 'none' && el.style.visibility !== 'hidden';
