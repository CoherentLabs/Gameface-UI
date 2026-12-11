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
        // The CSS module class each component puts on its root, built as `_<name>_<hash>_<n>`.
        const ownClassByName = {
            'button': 'button',
            'checkbox': 'checkbox',
            'flex': 'flex',
            'mask-image': 'mask-image',
            'pagination': 'pagination',
            'progress-bar': 'bar',
            'rounded-button': 'rounded-button',
            'xyslider': 'XYSlider',
        };

        assert.deepEqual(Object.keys(classesByName).sort(), Object.keys(ownClassByName));
        for (const [name, classes] of Object.entries(classesByName)) {
            const ownClass = ownClassByName[name];
            assert.ok(classes.includes('user-spread'), `"${name}" should have the class from the store, has "${classes.join(' ')}"`);
            assert.ok(classes.some((c) => c.startsWith(`_${ownClass}_`)), `"${name}" lost its own "${ownClass}" class, has "${classes.join(' ')}"`);
        }
    });

    it('Scroll keeps its gamepad scrolling when a store is spread onto it', async () => {
        await gf.connectGamepad('spread-scroll');
        const gamepad = gf.getGamepad('spread-scroll');
        // The element that scrolls is inside Scroll's markup; whichever it is, its scrollTop moves.
        const scrollTop = () => gf.executeScript(() => {
            const elements = document.querySelectorAll('[data-spread-scroll] *');
            return Math.max(0, ...Array.from(elements, (el) => el.scrollTop));
        });

        await gf.executeScript(() => document.querySelector('[data-spread-scroll]').focus());
        await gamepad.moveRightStick(0, 1);
        try {
            await gf.retryIfFails(async () => {
                assert.ok(await scrollTop() > 0, `the Scroll should scroll down with the right stick, scrollTop is ${await scrollTop()}`);
            }, 5);
        } finally {
            await gamepad.resetSticks();
        }
    });

    it('Components keep their own styles when a store is spread onto them', async () => {
        // The inline style each component sets on its root by itself.
        const ownStyleByName = {
            'xyslider': 'cursor',
            'flex': 'gap',
            'mask-image': 'mask-image',
        };
        const json = await gf.executeScript(() => {
            const result = {};
            for (const el of document.querySelectorAll('[data-spread]')) {
                result[el.getAttribute('data-spread')] = {
                    cursor: el.style.getPropertyValue('cursor'),
                    gap: el.style.getPropertyValue('gap'),
                    'mask-image': el.style.getPropertyValue('mask-image'),
                };
            }
            return JSON.stringify(result);
        });
        const stylesByName = JSON.parse(json);

        for (const [name, property] of Object.entries(ownStyleByName)) {
            assert.ok(stylesByName[name], `"${name}" is missing from the page`);
            assert.notEqual(stylesByName[name][property], '', `"${name}" lost its own inline "${property}"`);
        }
    });

    it("A layout component's own class follows a plain expression", async () => {
        const classes = () => gf.executeScript(() => document.querySelector('[data-expression-class]').getAttribute('class') || '');

        const initial = await classes();
        assert.ok(initial.split(' ').includes('expression-off'), `the root should start with "expression-off", has "${initial}"`);
        await gf.trigger(events.toggleExpressionClass);
        try {
            await gf.retryIfFails(async () => {
                const current = (await classes()).split(' ');
                assert.ok(current.includes('expression-on') && !current.includes('expression-off'), `the root should switch to "expression-on", has "${current.join(' ')}"`);
            }, 5);
        } finally {
            await gf.trigger(events.toggleExpressionClass);
        }
    });

    it("A List.Item's class is applied once", async () => {
        const classes = await gf.executeScript(() => document.querySelector('[data-probe="list-item"]').getAttribute('class') || '');
        const count = classes.split(' ').filter((c) => c === 'p-list-item').length;

        assert.equal(count, 1, `"p-list-item" should be on the List.Item once, has "${classes}"`);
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
