import { createMemo, mergeProps, Show, useContext } from "solid-js";
import { ComponentProps, TokenComponentProps } from "@components/types/ComponentProps";
import { createTokenComponent, useToken } from "@components/utils/tokenComponents";
import baseComponent from "@components/BaseComponent/BaseComponent";
import { TutorialContext } from "./Tutorial";
import styles from './Tutorial.module.scss';

// Spotlight passes the highlight frame to `ref`, so it declares one; createTokenComponent blocks `ref` on slots that don't.
interface SpotlightProps extends Omit<ComponentProps, 'ref' | 'refObject' | 'children'> {
    ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
}

export const Spotlight = createTokenComponent<SpotlightProps>();

/** Used when the slot isn't added, so the frame is still rendered. */
const noSpotlightToken: SpotlightProps = {};

/** The highlight frame around the current step's target. The dimming is its box-shadow. */
const TutorialSpotlight = (props: TokenComponentProps) => {
    const ctx = useContext(TutorialContext)!;
    const SpotlightToken = useToken(Spotlight, props.parentChildren);

    const classes = createMemo(() => {
        const classes = [styles.spotlight];
        if (ctx.target()) classes.push(styles['spotlight-visible']);

        return classes.join(" ");
    });

    return (
        <Show when={SpotlightToken() ?? noSpotlightToken} keyed>
            {(token) => (
                <div
                    ref={(el) => {
                        if (typeof token.ref === 'function') token.ref(el);
                    }}
                    use:baseComponent={mergeProps(token, { componentClasses: classes, componentStyles: ctx.highlightStyles })}>
                </div>
            )}
        </Show>
    );
};

export default TutorialSpotlight;
