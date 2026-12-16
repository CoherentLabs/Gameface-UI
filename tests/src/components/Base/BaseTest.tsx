import { createMemo, createSignal, For, onCleanup, onMount } from "solid-js";
import { createStore } from "solid-js/store";
import { AttrProps } from "@components/types/ComponentProps";
import Block from "@components/Layout/Block/Block";
import LayoutBase from "@components/Layout/LayoutBase";
import Button from "@components/Basic/Button/Button";
import RoundedButton from "@components/Basic/RoundedButton/RoundedButton";
import Checkbox from "@components/Basic/Checkbox/Checkbox";
import XYSlider from "@components/Basic/XYSlider/XYSlider";
import Pagination from "@components/Basic/Pagination/Pagination";
import Progress from "@components/Feedback/Progress/Progress";
import Flex from "@components/Layout/Flex/Flex";
import Scroll from "@components/Layout/Scroll/Scroll";
import MaskImage from "@components/Media/MaskImage/MaskImage";
import Navigation from "@components/Utility/Navigation/Navigation";
import grenadeImage from '@assets/icons/hud/grenade.png';
import './base.css';
import selectors from "../../../shared/base-selectors.json";

// Spreading a store makes the component's props a proxy; each root must still get its own class and styles.
const spreadStore = (name: string) => createStore<AttrProps & { class: string }>({ 'attr:data-spread': name, class: 'user-spread' })[0];

const BaseTest = () => {
    const [test, setTest] = createSignal('red');
    const [text, setText] = createSignal('');
    const [tabIndex, setTabIndex] = createSignal(-1);
    // A layout component's own class written as a plain expression, not a function, has to follow the signal.
    const [expressionClassOn, setExpressionClassOn] = createSignal(false);

    const buttonSpread = spreadStore('button');
    const checkboxSpread = spreadStore('checkbox');
    const xySliderSpread = spreadStore('xyslider');
    const paginationSpread = spreadStore('pagination');
    const progressBarSpread = spreadStore('progress-bar');
    const flexSpread = spreadStore('flex');
    const roundedButtonSpread = spreadStore('rounded-button');
    const maskImageSpread = spreadStore('mask-image');
    // Scroll's root has no class of its own; what it must keep is its default gamepad `pan` action.
    const [scrollSpread] = createStore<AttrProps>({ 'attr:data-spread-scroll': 'scroll' });

    const scenarios = [
        { label: "Change color", action: () => setTest('blue')},
        { label: "Change tabindex", action: () => setTabIndex(0)},
        { label: "Toggle expression class", action: () => setExpressionClassOn((on) => !on)},
    ];

    const reset = () => {
        setTest('red');
        setText('');
        setExpressionClassOn(false);
    };

    const isReactive = createMemo(() => test() === 'blue');
    const reactiveClass = createMemo(() => isReactive() ? 'reactive' : '');
    const reactiveStyle = createMemo(() => isReactive() ? { 'background-color': 'blue' } : {});

    onMount(() => document.addEventListener('reset', reset))
    onCleanup(() => document.removeEventListener('reset', reset)) 

    return (
        <>
            <div class={selectors.assertionElement}>{text()}</div>

            <For each={scenarios}>
                {(sc, i) => (
                    <button class={`${selectors.scenarioBtn} scenario-${i()}`} onClick={sc.action} >
                        {sc.label}
                    </button>
                )}
            </For>

            <Block 
                click={() => setText('click')}
                dblclick={() => setText('double click')}
                class={selectors.click}>
                Click
            </Block>

            <Block 
                dblclick={() => setText('double click')}
                class={selectors.doubleClick}>
                Double click
            </Block>

            <Block 
                focus={() => setText('focus')}
                blur={() => setText('blur')}
                attr:tabindex={0}
                class={selectors.focus}>
                Focus
            </Block>

            <Block 
                mousedown={() => setText('mouse down')}
                mouseup={() => setText('mouse up')}
                mouseenter={() => setText('mouse enter')}
                class={selectors.mouse}>
                Mouse
            </Block>
            
            <Block 
                attr:tabindex={0}
                keydown={() => setText('key down')}
                keyup={() => setText('key up')}
                keypress={() => setText('key press')}
                class={selectors.key}>
                Key
            </Block>

            <Block 
                attr:tabindex={0}
                keypress={() => setText('key press')}
                class={selectors.keyPress}>
                Key press
            </Block>

            <Block 
                style={reactiveStyle()} 
                class={`${selectors.reactivity} ${reactiveClass()}`}>
                Reactivity
            </Block>

            <Block 
                attr:tabindex={tabIndex()}
                attr:disabled
                class={selectors.attributes}>
                Attributes
            </Block>

            <LayoutBase componentClasses={expressionClassOn() ? 'expression-on' : 'expression-off'} class={selectors.expressionClass}>
                Expression class
            </LayoutBase>

            <Button {...buttonSpread}>spread</Button>
            <Checkbox {...checkboxSpread} />
            <XYSlider {...xySliderSpread} />
            <Pagination {...paginationSpread} pageSize={3} pageIndex={1} />
            <Progress.Bar {...progressBarSpread} progress={50} />
            <Flex {...flexSpread} gap="1vh">spread</Flex>
            <RoundedButton {...roundedButtonSpread}>spread</RoundedButton>
            <MaskImage {...maskImageSpread} src={grenadeImage} />
            <Navigation>
                <Scroll {...scrollSpread} style={{ height: '6vh' }}>
                    <Scroll.Content>
                        <div style={{ height: '30vh' }}>spread scroll</div>
                    </Scroll.Content>
                </Scroll>
            </Navigation>
        </>
    )
}

export default BaseTest;