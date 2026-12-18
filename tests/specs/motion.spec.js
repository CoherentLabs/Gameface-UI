const assert = require('assert');
const { navigateToPage } = require('../shared/utils');

/** Runs a scenario from MotionTest's `scenarios` and returns its result (it writes it to <body>). */
async function runScenario(name) {
    await gf.trigger('motion-scenario', { name });
    for (let i = 0; i < 100; i++) {
        const raw = await gf.executeScript(() => document.body.getAttribute('data-scenario'));
        if (raw) {
            const result = JSON.parse(raw);
            if (result.error) throw new Error(`Scenario "${name}" failed: ${result.error}`);
            return result;
        }
        await gf.sleep(100);
    }
    throw new Error(`Scenario "${name}" did not finish`);
}

describe('Motion', function () {
    this.beforeAll(async () => {
        await navigateToPage('.motion-link');
    });

    this.afterEach(async () => {
        await gf.trigger('reset');
    });

    it("useMotion finds the screen's motion from a child component", async () => {
        const result = await runScenario('use-motion');
        assert.strictEqual(result.sameInstance, true, 'the child should get the screen motion');
        assert.strictEqual(result.outside, true, 'useMotion outside a screen should return undefined');
    });

    it('MotionShow mounts its child and plays create when it turns on', async () => {
        const result = await runScenario('show-enter');
        assert.strictEqual(result.before, false);
        assert.strictEqual(result.after, true, 'the child should mount at once');
        assert.deepStrictEqual(result.calls, ['card:create']);
        const opacity = Number(result.midwayOpacity);
        assert.ok(result.midwayOpacity !== '' && opacity > 0 && opacity < 1, `the show animation should be playing midway (opacity ${result.midwayOpacity})`);
    });

    it('MotionShow unmounts its child even when its exit is interrupted', async () => {
        const result = await runScenario('show-leave-stopped');
        assert.strictEqual(result.midway, true, 'the child should stay mounted while it hides');
        assert.strictEqual(result.afterStop, false, 'the child should be unmounted after the stop');
    });

    it('MotionShow unmounts its child only after the exit animation', async () => {
        const result = await runScenario('show-leave');
        assert.strictEqual(result.midway, true, 'the child should stay mounted while it hides');
        assert.strictEqual(result.end, false, 'the child should be unmounted after the hide');
        assert.deepStrictEqual(result.calls, ['card:destroy']);
        assert.ok(result.released.includes('card'), 'the child should be released');
    });

    it('Turning MotionShow on while it leaves reverses the exit', async () => {
        const result = await runScenario('show-reverse');
        assert.strictEqual(result.end, true, 'the child should stay mounted');
        assert.strictEqual(result.sameElement, true, 'the child should not be remounted');
        assert.deepStrictEqual(result.calls, ['card:destroy', 'card:create']);
    });

    it("Children mounted with the screen don't animate unless appear is set", async () => {
        const result = await runScenario('show-initial');
        assert.deepStrictEqual(result.plain, []);
        assert.deepStrictEqual(result.appear, ['card:create']);
    });

    it('An already hidden child unmounts at once', async () => {
        const result = await runScenario('show-hidden');
        assert.strictEqual(result.end, false, 'the child should be unmounted synchronously');
        assert.deepStrictEqual(result.calls, []);
    });

    it('Elements with an editor id are released when Solid removes them', async () => {
        const result = await runScenario('release-cleanup');
        assert.deepStrictEqual(result.released, ['tagged']);
    });

    it('Elements are found by id while mounted, portal content included', async () => {
        const result = await runScenario('resolve-registry');
        assert.strictEqual(result.mounted, true, 'the mounted element should be found');
        assert.strictEqual(result.unmounted, false, 'the unmounted element should not be found');
    });

    it("A component instance's root is found by the screen that places it", async () => {
        const result = await runScenario('instance-iid');
        assert.strictEqual(result.found, true);
    });

    it('A screen element placed after a component with its own motion belongs to the screen', async () => {
        const result = await runScenario('nested-after');
        assert.strictEqual(result.screenFinds, true, 'the screen should find the element');
        assert.strictEqual(result.cardFinds, false, 'the component should not find the element');
        assert.strictEqual(result.useMotionIsScreen, true, 'useMotion after the component should get the screen motion');
        assert.deepStrictEqual(result.screenCalls, ['card:create'], 'the MotionShow should play through the screen');
        assert.deepStrictEqual(result.cardCalls, []);
    });

    it('Native elements register through the motionTarget ref', async () => {
        const result = await runScenario('motion-target');
        assert.strictEqual(result.found, true);
    });

    it('A Spawner item plays show, hides before removal and shows again when reused', async () => {
        const result = await runScenario('spawner-item');
        const between = (v) => v !== null && v !== '' && Number(v) > 0 && Number(v) < 1;
        assert.ok(between(result.showing), `show should be playing (opacity ${result.showing})`);
        assert.strictEqual(Number(result.shown), 1);
        assert.strictEqual(result.leaving.state, 'leaving', 'the item should wait for its hide');
        assert.ok(between(result.leaving.opacity), `hide should be playing (opacity ${result.leaving.opacity})`);
        assert.strictEqual(result.removed, 'idle', 'the pooled element should go idle after the hide');
        assert.strictEqual(result.reused.same, true, 'the pooled element should be reused');
        assert.ok(between(result.reused.opacity), `show should play again on reuse (opacity ${result.reused.opacity})`);
        assert.strictEqual(Number(result.reshown), 1);
        assert.deepStrictEqual(result.calls, ['card:show', 'card:hide', 'card:show']);
    });

    it('A toast plays show when created and hides before removal', async () => {
        const result = await runScenario('toast-item');
        const between = (v) => v !== null && v !== '' && Number(v) > 0 && Number(v) < 1;
        assert.ok(between(result.showing), `show should be playing (opacity ${result.showing})`);
        assert.strictEqual(result.leaving.present, true, 'the toast should wait for its hide');
        assert.ok(between(result.leaving.opacity), `hide should be playing (opacity ${result.leaving.opacity})`);
        assert.strictEqual(result.removed, true);
        assert.deepStrictEqual(result.calls, ['toast-card:show', 'toast-card:hide']);
    });

    it('gf-visible hides only after the hide slot ends', async function () {
        const result = await runScenario('visible-binding');
        if (result.skipped) this.skip();
        assert.strictEqual(result.initial.display, '', 'visible at first');
        assert.strictEqual(result.hiding.display, '', 'still displayed while the hide plays');
        assert.strictEqual(result.hidden.display, 'none', 'hidden after the hide ends');
        assert.strictEqual(result.shown.display, '', 'displayed again when the field turns true');
    });

    it('gf-shown keeps the space', async function () {
        const result = await runScenario('visible-binding');
        if (result.skipped) this.skip();
        assert.strictEqual(result.hiding.keeperVisibility, '', 'still visible while the hide plays');
        assert.strictEqual(result.hidden.keeperVisibility, 'hidden', 'visibility: hidden after the hide ends');
        assert.strictEqual(result.hidden.keeperDisplay, '', 'never display: none');
        assert.strictEqual(result.shown.keeperVisibility, '', 'visible again when the field turns true');
    });

    const between = (v) => v !== null && v !== '' && Number(v) > 0 && Number(v) < 1;

    it('gf-visible still hides when its hide is interrupted', async function () {
        const result = await runScenario('visible-interrupted');
        if (result.skipped) this.skip();
        assert.strictEqual(result.hiding.display, '', 'still displayed while the hide plays');
        assert.ok(between(result.hiding.opacity), `the hide should be playing (opacity ${result.hiding.opacity})`);
        assert.strictEqual(result.display, 'none', 'gf-visible should end with display none');
        assert.strictEqual(result.visibility, 'hidden', 'gf-shown should end with visibility hidden');
    });

    it("gf-visible on a component instance plays the placing screen's slots", async function () {
        const result = await runScenario('visible-instance');
        if (result.skipped) this.skip();
        assert.ok(between(result.midway.opacity), `the screen's fade-out should be playing (opacity ${result.midway.opacity})`);
        assert.ok(!/translate[^)]*[1-9]/.test(result.midway.transform), `the component's own hide should not play (transform ${result.midway.transform})`);
        assert.strictEqual(result.display, 'none');
    });

    it("Portal content finds its screen's motion through data-gf-owner", async () => {
        const result = await runScenario('portal-owner');
        assert.strictEqual(result.rootHasId, true, 'the root should have its id');
        assert.strictEqual(result.found, true, "the portaled element should get the screen's motion");
    });

    it('gf-visible reverses the hide when the field turns true again', async function () {
        const result = await runScenario('visible-reverse');
        if (result.skipped) this.skip();
        assert.ok(result.samples > 0, 'display should have been sampled');
        assert.ok(result.atFlip > 0 && result.atFlip < 1, `the hide should be midway when the field turns true (opacity ${result.atFlip})`);
        assert.strictEqual(result.everHidden, false, 'the element should never get display none');
        assert.ok(result.end > result.atFlip, `the hide should reverse (opacity ${result.atFlip} -> ${result.end})`);
    });

    it('gf-visible works on a GFUI component through attr:', async function () {
        const result = await runScenario('visible-gfui');
        if (result.skipped) this.skip();
        assert.strictEqual(result.hiding.display, '', 'still displayed while the hide plays');
        assert.ok(between(result.hiding.opacity), `the hide slot should be playing (opacity ${result.hiding.opacity})`);
        assert.strictEqual(result.display, 'none');
    });

    it('gf-visible without a Motion switches at once', async function () {
        const result = await runScenario('visible-no-motion');
        if (result.skipped) this.skip();
        assert.strictEqual(result.before, '', 'displayed at first');
        assert.strictEqual(result.after, 'none', 'display none at once');
    });
});
