const assert = require('assert');
const expected = require('../shared/attr-forwarding-expected.json');
const events = require('../shared/attr-forwarding-events.json');
const { navigateToPage } = require('../shared/utils');

// Every slot on the page has `class="p-<name>"` and `attr:data-probe="<name>"`.
// Slot attributes must land on the element the slot's class lands on, and on every copy
// when one tag renders several elements (Stepper.Control, Pagination.Item, TextSlider.Pol...).

/** { [probe]: [{ hasClass, tick }] } for every element carrying data-probe. */
async function snapshot() {
    const json = await gf.executeScript(() => {
        const result = {};
        for (const el of document.querySelectorAll('[data-probe]')) {
            const name = el.getAttribute('data-probe');
            if (!result[name]) result[name] = [];
            result[name].push({
                hasClass: (el.getAttribute('class') || '').split(' ').includes(`p-${name}`),
                tick: el.getAttribute('data-tick'),
            });
        }
        return JSON.stringify(result);
    });

    return JSON.parse(json);
}

function assertForwarded(snap, name, count) {
    const elements = snap[name] || [];
    assert.equal(elements.length, count, `"${name}" should put its attributes on ${count} element(s), found ${elements.length}`);

    for (const element of elements) {
        assert.ok(element.hasClass, `"${name}" put its attributes on a different element than its class`);
    }
}

async function assertGroupForwarded(group) {
    await gf.retryIfFails(async () => {
        const snap = await snapshot();
        for (const [name, count] of Object.entries(group)) assertForwarded(snap, name, count);
    }, 5);
}

describe('Attribute forwarding', function () {
    this.beforeAll(async () => {
        await navigateToPage('attr-forwarding');
    });

    for (const [name, count] of Object.entries(expected.onLoad)) {
        it(`${name} forwards attr:* to the element its class lands on`, async () => {
            // Retried: charts draw their marks a few frames after mount, once they know their size.
            await assertGroupForwarded({ [name]: count });
        });
    }

    it('Segment.Indicator forwards attr:* once the selection changes', async () => {
        await gf.click('.segment-b');
        await assertGroupForwarded(expected.afterSegmentChange);
    });

    it('Modal slots forward attr:* when the modal is open', async () => {
        await gf.trigger(events.openModal);
        try {
            await assertGroupForwarded(expected.modalOpen);
        } finally {
            await gf.trigger(events.closeModal);
        }
    });

    it('Tutorial.Overlay forwards attr:* when the tutorial is running', async () => {
        await gf.trigger(events.startTutorial);
        try {
            await assertGroupForwarded(expected.tutorialActive);
        } finally {
            await gf.trigger(events.exitTutorial);
        }
    });

    it('Chart.Tooltip forwards attr:* when a mark is hovered', async () => {
        // Chart marks listen for mouseenter/mouseleave themselves, so the events go straight to a bar.
        await gf.executeScript(() => document.querySelector('[data-probe="bar-fill"]').dispatchEvent(new MouseEvent('mouseenter')));
        try {
            await assertGroupForwarded(expected.chartHovered);
        } finally {
            await gf.executeScript(() => document.querySelector('[data-probe="bar-fill"]').dispatchEvent(new MouseEvent('mouseleave')));
        }
    });

    it('An attr:* added to a Tooltip after mount lands on its wrapper', async () => {
        await gf.trigger(events.addLateAttr);

        await gf.retryIfFails(async () => {
            assert.equal(await gf.getAttribute('.p-late-tooltip', 'data-late'), 'late', 'the tooltip wrapper should have data-late');
        }, 5);
    });

    it('An attr:* added to a Carousel.Pagination after mount lands on its root', async () => {
        await gf.trigger(events.addLateAttr);

        await gf.retryIfFails(async () => {
            assert.equal(await gf.getAttribute('.p-carousel-pagination', 'data-late'), 'late', 'the pagination root should have data-late');
        }, 5);
    });

    it('Components keep their own class when a store is spread onto them', async () => {
        const json = await gf.executeScript(() => {
            const result = {};
            for (const el of document.querySelectorAll('[data-spread]')) {
                result[el.getAttribute('data-spread')] = (el.getAttribute('class') || '').split(' ').filter(Boolean);
            }
            return JSON.stringify(result);
        });
        const classesByName = JSON.parse(json);

        assert.deepEqual(Object.keys(classesByName).sort(), ['button', 'checkbox', 'flex', 'pagination', 'progress-bar', 'xyslider']);
        for (const [name, classes] of Object.entries(classesByName)) {
            assert.ok(classes.includes('user-spread'), `"${name}" should have the class from the store, has "${classes.join(' ')}"`);
            assert.ok(classes.length >= 2, `"${name}" lost its own class, has only "${classes.join(' ')}"`);
        }
    });

    it('Should update forwarded attributes reactively', async () => {
        await gf.trigger(events.tick);

        await gf.retryIfFails(async () => {
            const snap = await snapshot();
            const stale = Object.entries(snap)
                .filter(([, elements]) => elements.some((element) => element.tick !== '1'))
                .map(([name]) => name);

            assert.deepEqual(stale, [], `data-tick should be "1" everywhere, stale: ${stale.join(', ')}`);
        }, 5);
    });
});
