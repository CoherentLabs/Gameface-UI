import { Accessor, createContext, createEffect, createMemo, createSignal, JSX, onMount, Setter } from "solid-js";
import { resolveTokens } from "@solid-primitives/jsx-tokenizer";
import { ComponentProps } from "@components/types/ComponentProps";
import Step from "./Step";
import styles from './Tutorial.module.scss';
import { Portal } from "solid-js/web";
import TutorialTooltip, { ToolTipData, TooltipType } from "./TutorialTooltip";
import TutorialSpotlight, { Spotlight } from "./TutorialSpotlight";
import TutorialOverlay, { Overlay } from "./TutorialOverlay";
import { clamp } from "@components/utils/clamp";
import getScrollableParent from "@components/utils/getScrollableParent";
import { waitForFrames } from "@components/utils/waitForFrames";
import baseComponent, { navigationActions } from "@components/BaseComponent/BaseComponent";

export type HighlightRect = Omit<DOMRect, 'bottom' | 'right' | 'x' | 'y' | 'toJSON'>;

interface TutorialProps<T extends Record<string, any> = {}> extends ComponentProps {
    outset?: number
    tooltip?: TooltipType<T>,
    onChange?: (step: number) => void,
    onStart?: () => void,
    onEnd?: () => void,
}

interface TutorialContextType {
    current: Accessor<number>,
    setTarget: Setter<HTMLElement | null>
    setCount: Setter<number>,
    nextStep: () => void,
    previousStep: () => void,
    exit: () => void,
    setTooltipData: Setter<ToolTipData>,
    initialRender: Accessor<boolean>,
    setInitialRender: Setter<boolean>,
    setOutset: Setter<number | null>,
    progress: Accessor<number>,
    target: Accessor<HTMLElement | null>,
    highlightStyles: Accessor<JSX.CSSProperties>,
}
export const TutorialContext = createContext<TutorialContextType>();

export interface TutorialRef {
    element: HTMLDivElement;
    progress: Accessor<number>,
    current: Accessor<number>,
    target: Accessor<HTMLElement | null>,
    tour: (step?: number) => void,
    exit: () => void,
    next: () => void,
    previous: () => void,
    pause: () => void,
    resume: (next?: boolean) => void,
    changeStep: (step: number) => void,
}

function Tutorial<T extends Record<string, any> = {}>(props: TutorialProps<T>): JSX.Element {
    let element: HTMLDivElement | undefined;
    const initialOutset = props.outset ?? 0
    const [currentStep, setCurrentStep] = createSignal<number>(0);
    const [outset, setOutset] = createSignal<number | null>(initialOutset)
    const [pausedAt, setPausedAt] = createSignal<number | null>(null);
    const [initialRender, setInitialRender] = createSignal(true);
    const [targetElement, setTargetElement] = createSignal<HTMLElement | null>(null);
    const [highlightRect, setHighlightRect] = createSignal<HighlightRect | null>(null);
    const [tutorialStyles, setTutorialStyles] = createSignal<JSX.CSSProperties>({});
    const [tooltipData, setTooltipData] = createSignal<ToolTipData>({});
    const [count, setCount] = createSignal(0);

    // Starts the tour from the specified step (defaults to step 1)
    const tour = (from?: number) => {
        if (currentStep() !== 0) {
            return console.warn("Trying to start a new tour while another one is already in progress.");
        }
        setCurrentStep(changeStep(from || 1))
        props.onStart?.();
    };

    // Cancels the tour and resets to initial state
    const exit = () => {
        setCurrentStep(0);
        setTargetElement(null);
        setPausedAt(null);
        props.onEnd?.();
    }

    const pause = () => {
        const current = currentStep();
        if (current === 0) {
            return console.warn("First start the tutorial in order to pause it.");
        }

        setCurrentStep(0);
        setTargetElement(null);
        setPausedAt(current);
    }

    const resume = (next: boolean = false) => {
        const resumeStep = pausedAt();
        if (!resumeStep) {
            return console.warn("No paused tutorial to resume.");
        }

        if (resumeStep >= count()) {
            console.warn("Paused step is beyond the last step. Resetting.");
            setPausedAt(null);
            return;
        }

        setPausedAt(null);
        setCurrentStep(changeStep(next ? resumeStep + 1 : resumeStep))
    }

    // Clamps provided step to valid range (1 to total step count)
    const constraintStep = (step: number) => clamp(step, 1, count());

    // Sets the current step after constraining it to valid range
    const changeStep = (step: number) => setCurrentStep(constraintStep(step));

    // Advances to the next step in the tour
    const nextStep = () => {
        setCurrentStep(prev => constraintStep(prev + 1));
    }

    // Returns to the previous step in the tour
    const previousStep = () => {
        setCurrentStep(prev => constraintStep(prev - 1));
    }

    // Current progress as a percentage (0-100)
    const progress = createMemo(() => {
        const steps = count();
        if (steps <= 0) return 0;
        return Number((currentStep() / steps * 100).toFixed(2))
    })

    createEffect(() => {
        const target = targetElement();
        if (!target) return;

        const elementHasLoaded = target.offsetHeight && target.offsetWidth;
        waitForFrames(() => {
            const rect = target.getBoundingClientRect();
            let finalTop = rect.top;
            let finalHeight = rect.height;

            let scrollableParent = getScrollableParent(target);
            if (scrollableParent) {
                const parentRect = scrollableParent.getBoundingClientRect();
                let newScrollTop = scrollableParent.scrollTop;
                let dispatchScroll = true;

                if (rect.height > parentRect.height) {
                    finalHeight = parentRect.height;
                    dispatchScroll = false
                } else if (rect.bottom > parentRect.height) {
                    // Scroll to bottom of the target
                    newScrollTop = scrollableParent.scrollHeight - target.offsetTop;
                    const scrollDelta = newScrollTop - scrollableParent.scrollTop;
                    finalTop = rect.top - scrollDelta;
                } else if (scrollableParent.scrollTop > rect.bottom) {
                    // Scroll up so target is visible again
                    newScrollTop = rect.top;
                    finalTop = parentRect.top + rect.top;
                }
                scrollableParent.scrollTop = newScrollTop;
                if (dispatchScroll) scrollableParent.dispatchEvent(new CustomEvent('property-scroll'));
            }

            const rectOutset = outset() ?? initialOutset;

            setHighlightRect({
                top: finalTop - rectOutset,
                left: rect.left - rectOutset,
                width: rect.width + rectOutset * 2,
                height: finalHeight + rectOutset * 2,
            })

            setTutorialStyles(() => {
                const { left, top, width, height } = highlightRect()!;
                return {
                    left: `${left}px`,
                    top: `${top}px`,
                    width: `${width}px`,
                    height: `${height}px`
                }
            });

            props.onChange?.(currentStep())
        }, !elementHasLoaded ? 3 : 0)
    })

    onMount(() => {
        if (!props.ref || !element) return;

        (props.ref as (ref: TutorialRef) => void)({
            element,
            progress,
            current: currentStep,
            target: targetElement,
            tour,
            exit,
            pause,
            resume,
            next: nextStep,
            previous: previousStep,
            changeStep: changeStep
        });
    });

    const ctxObject: TutorialContextType = {
        current: currentStep,
        setTarget: setTargetElement,
        setCount,
        nextStep,
        previousStep,
        setTooltipData,
        initialRender,
        setInitialRender,
        setOutset,
        exit,
        progress,
        target: targetElement,
        highlightStyles: tutorialStyles,
    }

    // Tutorial wraps the app, so it renders its children as well as reading the slot tokens from them.
    // Resolve once and share the list, because every read of props.children rebuilds the app.
    // Declared here and not at module level to prevent potential HMR errors during dev.
    const tokenizers = [Spotlight, Overlay] as const;
    let resolved: Accessor<JSX.Element[]> = () => [];

    const resolveChildren = () => {
        resolved = resolveTokens(tokenizers, () => props.children, { includeJSXElements: true });
        return <>{resolved()}</>;
    };

    return (
        <TutorialContext.Provider value={ctxObject}>
            {resolveChildren()}
            <Portal>
                <div
                    ref={element}
                    use:baseComponent={{ props }}
                    use:navigationActions={{
                        anchor: props.anchor,
                        ...props.onAction,
                    }}>
                    {/* Wrapped, not resolved(): the slots must see slots added or removed after mount. */}
                    <TutorialSpotlight parentChildren={<>{resolved()}</>} />
                    <TutorialOverlay parentChildren={<>{resolved()}</>} />
                    <div class={styles['tooltip-reference']} style={tutorialStyles()}>
                        <TutorialTooltip
                            userTooltip={props.tooltip}
                            tooltipData={tooltipData}
                            progress={progress} />
                    </div>
                </div>
            </Portal>
        </TutorialContext.Provider>
    );
};

export default Object.assign(Tutorial, { Step, Spotlight, Overlay });