import { createSignal, onCleanup, onMount, ParentComponent, Show } from 'solid-js';
import { Portal, render } from 'solid-js/web';
import Block from '@components/Layout/Block/Block';
import Spawner, { useSpawnerItem } from '@components/Utility/Spawner/Spawner';
import type { SpawnerRef } from '@components/Utility/Spawner/Spawner';
import useToast, { useToastItem } from '@components/Feedback/Toast/toast';
import { Motion, MotionItem, motionTarget, MotionShow, useMotion } from '@components/Utility/Motion/Motion';
import type { MotionRef } from '@components/Utility/Motion/Motion';

// Keep in sync with tests/specs/motion.spec.js
const DURATION = 300;

const library = {
    schemaVersion: 1,
    animations: {
        'fade-in': { duration: DURATION, tracks: { opacity: [{ at: 0, to: 0 }, { at: DURATION, to: 1 }] } },
        'fade-out': { duration: DURATION, tracks: { opacity: [{ at: 0, from: 'current' }, { at: DURATION, to: 0 }] } },
        'nudge': { duration: DURATION, tracks: { x: [{ at: 0, to: '0px' }, { at: DURATION, to: '10px' }] } },
    },
};

const data = {
    schemaVersion: 1,
    elements: {
        card: { show: ['fade-in'], hide: ['fade-out'] },
        popup: { custom: { ping: ['nudge'] } },
        inst: { custom: { ping: ['nudge'] } },
        shield: { show: ['fade-in'], hide: ['fade-out'] },
        'toast-card': { show: ['fade-in'], hide: ['fade-out'] },
    },
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const frames = (n: number) =>
    new Promise<void>((resolve) => {
        const tick = () => (n-- <= 0 ? resolve() : requestAnimationFrame(tick));
        tick();
    });

/** Records the slot and release calls the bindings make, by element id. */
function spy(motion: MotionRef) {
    const calls: string[] = [];
    const released: string[] = [];
    const slot = motion.slot;
    const release = motion.release;
    motion.slot = (el, name) => {
        calls.push(`${el.getAttribute('data-gf-id')}:${name}`);
        return slot(el, name);
    };
    motion.release = (el) => {
        released.push(el.getAttribute('data-gf-id') ?? '(no id)');
        release(el);
    };
    return { calls, released };
}

/** A screen root with its motion; hands the motion and the spy to the test through `onReady`. */
const Screen: ParentComponent<{ onReady: (motion: MotionRef, log: ReturnType<typeof spy>) => void }> = (props) => (
    <Motion data={data} library={library} attr:data-gf-id="screen" ref={(m: MotionRef) => props.onReady(m, spy(m))}>
        {props.children}
    </Motion>
);

const isIn = (host: HTMLElement, id: string) => !!host.querySelector(`[data-gf-id="${id}"]`);
const opacityOf = (el: Element | null | undefined) => (el as HTMLElement | null)?.style.opacity ?? null;

/**
 * Each scenario mounts into `host`, runs to the end and returns its result, which the page writes
 * to `data-scenario` on <body> for the spec to read.
 */
const scenarios: Record<string, (host: HTMLElement) => Promise<object>> = {
    /** useMotion finds the screen's motion from a child component, and nothing outside it */
    'use-motion': async (host) => {
        let screenMotion: MotionRef | undefined;
        let childMotion: MotionRef | undefined;
        const Child = () => {
            childMotion = useMotion();
            return null;
        };
        const dispose = render(() => <Screen onReady={(m) => (screenMotion = m)}><Child /></Screen>, host);
        let outside: MotionRef | undefined;
        const disposeOutside = render(() => {
            outside = useMotion();
            return null;
        }, host);
        const result = { sameInstance: !!childMotion && childMotion === screenMotion, outside: outside === undefined };
        dispose();
        disposeOutside();
        return result;
    },

    /** when turns true: the child mounts and plays create (show when there is no create slot) */
    'show-enter': async (host) => {
        let log!: ReturnType<typeof spy>;
        const [when, setWhen] = createSignal(false);
        const dispose = render(() => (
            <Screen onReady={(_, l) => (log = l)}>
                {/* A GFUI component: its data-gf-id is written by an effect, after MotionShow mounts it */}
                <MotionShow when={when()}><Block attr:data-gf-id="card">Card</Block></MotionShow>
            </Screen>
        ), host);
        const before = isIn(host, 'card');
        setWhen(true);
        const after = isIn(host, 'card');
        await wait(DURATION / 3);
        const opacity = host.querySelector<HTMLElement>('[data-gf-id="card"]')!.style.opacity;
        await wait(DURATION + 200);
        const result = { before, after, calls: log.calls, midwayOpacity: opacity };
        dispose();
        return result;
    },

    /** when turns false: the child stays mounted while it hides, then unmounts and is released */
    'show-leave': async (host) => {
        let log!: ReturnType<typeof spy>;
        const [when, setWhen] = createSignal(true);
        const dispose = render(() => (
            <Screen onReady={(_, l) => (log = l)}>
                <MotionShow when={when()}><div data-gf-id="card">Card</div></MotionShow>
            </Screen>
        ), host);
        setWhen(false);
        await wait(DURATION / 3);
        const midway = isIn(host, 'card');
        await wait(DURATION + 200);
        const result = { midway, end: isIn(host, 'card'), calls: log.calls, released: log.released };
        dispose();
        return result;
    },

    /** An exit stopped by something else still unmounts the child */
    'show-leave-stopped': async (host) => {
        let motion!: MotionRef;
        const [when, setWhen] = createSignal(true);
        const dispose = render(() => (
            <Screen onReady={(m) => (motion = m)}>
                <MotionShow when={when()}><div data-gf-id="card">Card</div></MotionShow>
            </Screen>
        ), host);
        setWhen(false);
        await wait(DURATION / 3);
        const midway = isIn(host, 'card');
        motion.stop(host.querySelector('[data-gf-id="card"]') as HTMLElement);
        await frames(2);
        const result = { midway, afterStop: isIn(host, 'card') };
        dispose();
        return result;
    },

    /** Turned back on while leaving: the same element stays and its hide is reversed */
    'show-reverse': async (host) => {
        let log!: ReturnType<typeof spy>;
        const [when, setWhen] = createSignal(true);
        const dispose = render(() => (
            <Screen onReady={(_, l) => (log = l)}>
                <MotionShow when={when()}><div data-gf-id="card">Card</div></MotionShow>
            </Screen>
        ), host);
        const first = host.querySelector('[data-gf-id="card"]');
        setWhen(false);
        await wait(DURATION / 3);
        setWhen(true);
        await wait(DURATION + 200);
        const result = {
            end: isIn(host, 'card'),
            sameElement: host.querySelector('[data-gf-id="card"]') === first,
            calls: log.calls,
        };
        dispose();
        return result;
    },

    /** Mounted together with the screen: nothing plays, unless appear is set */
    'show-initial': async (host) => {
        let plain!: ReturnType<typeof spy>;
        let appear!: ReturnType<typeof spy>;
        const disposePlain = render(() => (
            <Screen onReady={(_, l) => (plain = l)}>
                <MotionShow when={true}><div data-gf-id="card">Card</div></MotionShow>
            </Screen>
        ), host);
        const disposeAppear = render(() => (
            <Screen onReady={(_, l) => (appear = l)}>
                <MotionShow when={true} appear><div data-gf-id="card">Card</div></MotionShow>
            </Screen>
        ), host);
        await frames(1);
        const result = { plain: plain.calls, appear: appear.calls };
        disposePlain();
        disposeAppear();
        return result;
    },

    /** An already hidden child unmounts at once and plays nothing */
    'show-hidden': async (host) => {
        let log!: ReturnType<typeof spy>;
        const [when, setWhen] = createSignal(true);
        const dispose = render(() => (
            <Screen onReady={(_, l) => (log = l)}>
                <MotionShow when={when()}>
                    {/* Hidden the way motion.hide and gf-visible hide it */}
                    <div data-gf-id="card" ref={(el) => (el.style.display = 'none')}>Card</div>
                </MotionShow>
            </Screen>
        ), host);
        setWhen(false);
        const result = { end: isIn(host, 'card'), calls: log.calls };
        dispose();
        return result;
    },

    /** A GFUI element with an editor id that Solid removes is released from the motion */
    'release-cleanup': async (host) => {
        let log!: ReturnType<typeof spy>;
        const [on, setOn] = createSignal(true);
        const dispose = render(() => (
            <Screen onReady={(_, l) => (log = l)}>
                <Show when={on()}>
                    <Block attr:data-gf-id="tagged">Tagged</Block>
                    <Block>Untagged</Block>
                </Show>
            </Screen>
        ), host);
        setOn(false);
        const result = { released: [...log.released] };
        dispose();
        return result;
    },

    /** Elements are found by id from the registry: mounted ones only, portal content included */
    'resolve-registry': async (host) => {
        let motion!: MotionRef;
        const [on, setOn] = createSignal(true);
        const dispose = render(() => (
            <Screen onReady={(m) => (motion = m)}>
                <Show when={on()}>
                    <Portal mount={host}><Block attr:data-gf-id="popup">Popup</Block></Portal>
                </Show>
            </Screen>
        ), host);
        const mounted = await motion.trigger('ping', 'popup');
        setOn(false);
        const unmounted = await motion.trigger('ping', 'popup');
        dispose();
        return { mounted, unmounted };
    },

    /** A component instance's root (data-gf-iid) is found by the screen that places it, even when the component has its own motion */
    'instance-iid': async (host) => {
        let screen!: MotionRef;
        const Card = () => <Motion data={{ schemaVersion: 1 }} library={library} attr:data-gf-iid="inst">Instance</Motion>;
        const dispose = render(() => <Screen onReady={(m) => (screen = m)}><Card /></Screen>, host);
        const found = await screen.trigger('ping', 'inst');
        dispose();
        return { found };
    },

    /** In production builds a component and the screen placing it share a Solid owner: what follows the component is still the screen's */
    'nested-after': async (host) => {
        let screen!: MotionRef;
        let screenLog!: ReturnType<typeof spy>;
        let card!: MotionRef;
        let cardLog!: ReturnType<typeof spy>;
        let afterMotion: MotionRef | undefined;
        const Card = () => (
            <Motion data={data} library={library} attr:data-gf-id="card-inner" ref={(m: MotionRef) => { card = m; cardLog = spy(m); }}>
                Card
            </Motion>
        );
        const After = () => {
            afterMotion = useMotion();
            return null;
        };
        const [on, setOn] = createSignal(false);
        const dispose = render(() => (
            <Screen onReady={(m, l) => { screen = m; screenLog = l; }}>
                <Card />
                <Block attr:data-gf-id="popup">After</Block>
                <After />
                <MotionShow when={on()}><div data-gf-id="card">Shown</div></MotionShow>
            </Screen>
        ), host);
        const screenFinds = await screen.trigger('ping', 'popup');
        const cardFinds = await card.trigger('ping', 'popup');
        setOn(true);
        await frames(2);
        const result = { screenFinds, cardFinds, useMotionIsScreen: afterMotion === screen, screenCalls: screenLog.calls, cardCalls: cardLog.calls };
        dispose();
        return result;
    },

    /** Native elements register through the motionTarget ref */
    'motion-target': async (host) => {
        let motion!: MotionRef;
        const dispose = render(() => (
            <Screen onReady={(m) => (motion = m)}>
                <div ref={motionTarget} data-gf-id="popup">Native</div>
            </Screen>
        ), host);
        const found = await motion.trigger('ping', 'popup');
        dispose();
        return { found };
    },

    /** A Spawner item plays show when spawned, hide before it is removed, and show again when its pooled element is reused */
    'spawner-item': async (host) => {
        let log!: ReturnType<typeof spy>;
        let spawner!: SpawnerRef;
        const dispose = render(() => (
            <Screen onReady={(_, l) => (log = l)}>
                <Spawner ref={(r) => (spawner = r)} pool={1}>
                    {() => (
                        <MotionItem item={useSpawnerItem()}>
                            <Block attr:data-gf-id="card">Item</Block>
                        </MotionItem>
                    )}
                </Spawner>
            </Screen>
        ), host);
        const wrapper = () => host.querySelector<HTMLElement>('[data-spawner-state]');
        const card = () => host.querySelector('[data-gf-id="card"]');

        const key = spawner.spawn({});
        const first = card();
        await wait(DURATION / 3);
        const showing = opacityOf(card());
        await wait(DURATION + 200);
        const shown = opacityOf(card());

        spawner.remove(key);
        await wait(DURATION / 3);
        const leaving = { state: wrapper()?.dataset.spawnerState, opacity: opacityOf(card()) };
        await wait(DURATION + 200);
        const removed = wrapper()?.dataset.spawnerState;

        spawner.spawn({});
        await wait(DURATION / 3);
        const reused = { same: card() === first, opacity: opacityOf(card()) };
        await wait(DURATION + 200);
        const reshown = opacityOf(card());

        const result = { calls: log.calls, showing, shown, leaving, removed, reused, reshown };
        dispose();
        return result;
    },

    /** A toast plays show when it is created and hide before it is removed */
    'toast-item': async (host) => {
        let log!: ReturnType<typeof spy>;
        const [Toaster, createToast] = useToast();
        const dispose = render(() => (
            <Screen onReady={(_, l) => (log = l)}>
                <Toaster />
            </Screen>
        ), host);
        const card = () => document.querySelector('[data-gf-id="toast-card"]');

        const toast = createToast({
            position: 'top-left',
            body: () => (
                <MotionItem item={useToastItem()}>
                    <Block attr:data-gf-id="toast-card">Toast</Block>
                </MotionItem>
            ),
        });
        await wait(DURATION / 3);
        const showing = opacityOf(card());
        await wait(DURATION + 200);

        toast.dismiss();
        await wait(DURATION / 3);
        const leaving = { present: !!card(), opacity: opacityOf(card()) };
        await wait(DURATION + 200);
        const removed = !card();

        const result = { calls: log.calls, showing, leaving, removed };
        dispose();
        return result;
    },

    /** data-bind-gf-visible: hides after the hide slot ends, shows at once and plays show */
    'visible-binding': async (host) => {
        const engine = (window as any).engine;
        if (!engine?.createJSModel) return { skipped: true };

        const model = { visible: true };
        const w = window as any;
        if (w.MotionTestModel) Object.assign(w.MotionTestModel, model);
        else engine.createJSModel('MotionTestModel', model);

        const dispose = render(() => (
            <Screen onReady={() => {}}>
                <div data-gf-id="shield" data-bind-gf-visible="{{MotionTestModel.visible}}">Shield</div>
                <div data-gf-id="shield" data-gf-visibility="hidden" data-bind-gf-visible="{{MotionTestModel.visible}}">Keeps space</div>
            </Screen>
        ), host);
        await frames(2);
        const sync = (visible: boolean) => {
            w.MotionTestModel.visible = visible;
            engine.updateWholeModel(w.MotionTestModel);
            engine.synchronizeModels();
        };
        sync(true);
        await frames(2);
        const [shield, keeper] = Array.from(host.querySelectorAll<HTMLElement>('[data-gf-id="shield"]'));
        const read = () => ({ display: shield.style.display, keeperDisplay: keeper.style.display, keeperVisibility: keeper.style.visibility });
        const initial = read();

        sync(false);
        await wait(DURATION / 3);
        const hiding = read();
        await wait(DURATION + 200);
        const hidden = read();

        sync(true);
        await frames(2);
        const shown = read();

        dispose();
        return { initial, hiding, hidden, shown };
    },
};

const MotionTest = () => {
    let scenarioHost!: HTMLDivElement;

    const onScenario = async (event: Event) => {
        const { name } = (event as CustomEvent<{ name: string }>).detail;
        document.body.removeAttribute('data-scenario');
        const host = document.createElement('div');
        scenarioHost.appendChild(host);
        let result: object;
        try {
            result = await scenarios[name](host);
        } catch (error) {
            result = { error: String(error) };
        }
        host.remove();
        document.body.setAttribute('data-scenario', JSON.stringify({ name, ...result }));
    };
    const reset = () => document.body.removeAttribute('data-scenario');

    onMount(() => {
        document.addEventListener('motion-scenario', onScenario);
        document.addEventListener('reset', reset);
    });
    onCleanup(() => {
        document.removeEventListener('motion-scenario', onScenario);
        document.removeEventListener('reset', reset);
    });

    return <div ref={scenarioHost} />;
};

export default MotionTest;
