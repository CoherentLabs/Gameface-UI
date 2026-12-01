import { ParentComponent } from 'solid-js';
import { ComponentProps } from '../types/ComponentProps';
import baseComponent, { ComponentClasses, ComponentStyles, navigationActions } from '@components/BaseComponent/BaseComponent';

export interface LayoutBaseProps extends ComponentProps {
    /** The layout component's own classes, put before the user's `class`. Read once: pass a function to keep it reactive. */
    componentClasses?: ComponentClasses
    /** The layout component's own styles, overridden by the user's `style`. Read once: pass a function to keep it reactive. */
    componentStyles?: ComponentStyles
}

const LayoutBase: ParentComponent<LayoutBaseProps> = (props) => {
    const navConfig = () => {
        if (!props.onAction && !props.anchor) return undefined;
        return {
            anchor: props.anchor,
            ...props.onAction
        };
    };

    return (
        <div
            ref={(el) => {
                if (!props.ref) return;

                if (props.refObject) {
                    (props.ref as (arg: any) => void)({
                        ...props.refObject,
                        element: el,
                    });
                } else {
                    (props.ref as (arg: any) => void)(el);
                }
            }}
            use:baseComponent={{ props, classes: props.componentClasses, styles: props.componentStyles }}
            use:navigationActions={navConfig()}
        >
            {props.children}
        </div>
    );
};

export default LayoutBase;