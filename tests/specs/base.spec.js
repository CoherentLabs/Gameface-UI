const assert = require('assert');
const selectors = require('../shared/base-selectors.json');
const { navigateToPage } = require('../shared/utils');

describe('Base', function () {
    this.beforeAll(async () => {
        await navigateToPage('.base-link');
    })

    this.afterEach(async () => {
        await gf.trigger('reset');
    })

    it('Should change state on click', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        await gf.click(`.${selectors.click}`)

        assert.equal(await assertEl.text(), 'click', 'Element\'s text should change');
    })

    it('Should change state on double click', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.doubleClick}`)
        await el.doubleClick();

        assert.equal(await assertEl.text(), 'double click', 'Element\'s text should change');
    })

    it('Should change state on focus', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.focus}`)
        await el.focus();

        assert.equal(await assertEl.text(), 'focus', 'Element\'s text should change');
    })

    it('Should change state on blur', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.focus}`)
        await el.focus();
        await gf.click('body');

        assert.equal(await assertEl.text(), 'blur', 'Element\'s text should change');
    })

    it('Should change state on mouse down', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.mouse}`)
        await el.mousePress();

        assert.equal(await assertEl.text(), 'mouse down', 'Element\'s text should change');
    })

    it('Should change state on mouse up', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.mouse}`)
        await el.mouseRelease();

        assert.equal(await assertEl.text(), 'mouse up', 'Element\'s text should change');
    })

    it('Should change state on mouse enter', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.mouse}`)
        await el.hover();

        assert.equal(await assertEl.text(), 'mouse enter', 'Element\'s text should change');
    })

    it('Should change state on key down', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.key}`)
        await el.keyDown('a');

        assert.equal(await assertEl.text(), 'key down', 'Element\'s text should change');
    })

    it('Should change state on key up', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.key}`)
        await el.keyUp('a');

        assert.equal(await assertEl.text(), 'key up', 'Element\'s text should change');
    })

    it('Should change state on key press', async () => {
        const assertEl = await gf.get(`.${selectors.assertionElement}`)
        const el = await gf.get(`.${selectors.keyPress}`)
        await el.keyPress('a');

        assert.equal(await assertEl.text(), 'key press', 'Element\'s text should change');
    })

    it('Should apply and change attribute reactively', async () => {
        const el = await gf.get(`.${selectors.attributes}`);

        const hasAttribute = await el.hasAttribute('tabindex');
        assert.ok(hasAttribute, 'Element should have "tabindex" attribute initially');

        const attribute = await el.getAttribute('tabindex');
        assert.equal(attribute, -1, 'Initial value should be -1');

        await gf.click('.scenario-1');
        const newAttribute = await el.getAttribute('tabindex');
        assert.equal(newAttribute, 0, 'Element\'s attribute should change');
    })

    it('Should change attribute via code', async () => {
        const el = await gf.get(`.${selectors.attributes}`);
        await el.setAttribute('data-test', 'true');

        const styles = await el.styles();
        assert.equal(styles['background-color'], 'rgba(0, 0, 255, 1)', 'styles should update after attribute has changed');
    })

    it(`should update styles & classes reactively`, async () => {
        const el = await gf.get(`.${selectors.reactivity}`);
        await gf.click('.scenario-0');

        const styles = await el.styles();
        const classes = await el.classes();

        assert.equal(styles['background-color'], 'rgba(0, 0, 255, 1)', 'styles update');
        assert.ok(classes.includes('reactive'), 'class "reactive" applied');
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

    it("A layout component's own class follows a plain expression", async () => {
        const el = await gf.get(`.${selectors.expressionClass}`);

        const initial = await el.classes();
        assert.ok(initial.includes('expression-off'), `the root should start with "expression-off", has "${initial.join(' ')}"`);
        await gf.click('.scenario-2');

        await gf.retryIfFails(async () => {
            const current = await el.classes();
            assert.ok(current.includes('expression-on') && !current.includes('expression-off'), `the root should switch to "expression-on", has "${current.join(' ')}"`);
        }, 5);
    });
});