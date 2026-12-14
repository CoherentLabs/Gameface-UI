import { getOwner, onCleanup } from 'solid-js';
import type { Owner } from 'solid-js';
import type { ElementId, Motion } from 'gameface-motion';

/**
 * Where the motion instances of the live screens and components are found, and which elements
 * each one can play on. Kept free of the gameface-motion runtime (type imports only), so
 * BaseComponent can import it without pulling anime.js into pages that never animate.
 *
 * Elements are found without querying the DOM: GFUI components with `attr:data-gf-id` /
 * `attr:data-gf-iid` register themselves with their motion when they mount and leave when they
 * unmount, so looking up the elements of an id is a map read.
 */

/** One live `createMotion`: a screen or a component instance. */
export interface MotionEntry {
    motion: Motion;
    root?: HTMLElement;
    disposed: boolean;
    /** The mounted elements of each id, in mount order. */
    elements: Map<ElementId, HTMLElement[]>;
}

/**
 * Motions by the Solid owner `createMotion` ran under. In production builds components get no
 * owner of their own, so a screen and the components it places directly can share one owner:
 * each keeps a list, in registration order.
 */
const ownerMotions = new WeakMap<Owner, MotionEntry[]>();
const rootMotions = new WeakMap<Element, MotionEntry>();
const rootsById = new Map<string, Set<MotionEntry>>();
/** The motion each registered element plays through (its `data-gf-id` motion). */
const elementMotions = new WeakMap<Element, MotionEntry>();
let live = 0;

/** True while at least one motion instance exists; lets elements skip registering otherwise. */
export const hasLiveMotion = () => live > 0;

export function createEntry(motion: Motion): MotionEntry {
    return { motion, disposed: false, elements: new Map() };
}

export function registerOwner(owner: Owner | null, entry: MotionEntry) {
    live++;
    if (!owner) return;
    const list = (ownerMotions.get(owner) ?? []).filter((e) => !e.disposed);
    list.push(entry);
    ownerMotions.set(owner, list);
}

/** The live motions up the Solid owner tree, nearest first; under a shared owner the one registered last first. */
function motionsUp(owner: Owner | null, first = false): MotionEntry[] {
    const found: MotionEntry[] = [];
    for (let o = owner; o; o = o.owner) {
        const list = ownerMotions.get(o);
        if (!list) continue;
        for (let i = list.length - 1; i >= 0; i--) {
            const entry = list[i];
            if (entry.disposed || found.indexOf(entry) !== -1) continue;
            found.push(entry);
            if (first) return found;
        }
    }
    return found;
}

/** The nearest motion up the Solid owner tree. */
export function findMotion(owner: Owner | null): MotionEntry | undefined {
    return motionsUp(owner, true)[0];
}

/** The elements of an id in a motion: the default `resolve` of `createMotion`. */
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
 * owner. Its `data-gf-id` belongs to the nearest motion (the document the element is written in).
 * Its `data-gf-iid` (the root of a component instance) also belongs to the motions above it,
 * because the document that places the instance animates it as one element.
 * On cleanup it leaves the motion and is released from it, so a timeline playing on it stops
 * animating it and plays on for the rest. Portal content is covered too: it stays in the owner
 * tree of the component that renders it.
 */
export function registerMotionElement(el: HTMLElement, id: ElementId | null | undefined, iid: ElementId | null | undefined) {
    if (!live || (id == null && iid == null)) return;
    const owner = getOwner();
    const nearest = findMotion(owner);
    if (!nearest) return;
    const forIid = iid != null ? motionsUp(owner) : [];

    if (id != null) add(nearest, String(id), el);
    for (const entry of forIid) add(entry, String(iid), el);
    elementMotions.set(el, nearest);

    onCleanup(() => {
        if (id != null) remove(nearest, String(id), el);
        for (const entry of forIid) remove(entry, String(iid), el);
        if (elementMotions.get(el) === nearest) elementMotions.delete(el);
        if (!nearest.disposed) nearest.motion.release(el);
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
    live--;
    unregisterRoot(entry);
    entry.elements.clear();
}

/**
 * The motion of the screen or component that owns `el`: the motion it registered with, or else
 * the nearest motion root above it, following portal containers (`data-gf-owner`) to the document
 * that owns them. For code outside Solid, such as custom binding handlers.
 */
export function motionOfElement(el: Element | null): MotionEntry | undefined {
    const registered = el ? elementMotions.get(el) : undefined;
    if (registered && !registered.disposed) return registered;

    for (let node = el; node; node = node.parentElement) {
        const entry = rootMotions.get(node);
        if (entry && !entry.disposed) return entry;

        const owner = node.getAttribute('data-gf-owner');
        if (owner) {
            for (const candidate of rootsById.get(owner) ?? []) {
                if (!candidate.disposed) return candidate;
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
