import { mergeProps, Show, useContext } from "solid-js";
import { ComponentProps, TokenComponentProps } from "@components/types/ComponentProps";
import { createTokenComponent, useToken } from "@components/utils/tokenComponents";
import baseComponent from "@components/BaseComponent/BaseComponent";
import { TutorialContext } from "./Tutorial";
import styles from './Tutorial.module.scss';

type OverlayProps = Omit<ComponentProps, 'ref' | 'refObject' | 'children'>;

export const Overlay = createTokenComponent<OverlayProps>();

/** Used when the slot isn't added, so the overlay is still rendered. */
const noOverlayToken: OverlayProps = {};

/** Transparent full-screen layer that blocks clicks on the page while a step is active. */
const TutorialOverlay = (props: TokenComponentProps) => {
    const ctx = useContext(TutorialContext)!;
    const OverlayToken = useToken(Overlay, props.parentChildren);

    return (
        <Show when={ctx.target() && (OverlayToken() ?? noOverlayToken)} keyed>
            {(token) => <div use:baseComponent={mergeProps(token, { componentClasses: styles.overlay })}></div>}
        </Show>
    );
};

export default TutorialOverlay;
