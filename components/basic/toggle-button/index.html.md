# ToggleButton

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/basic/toggle-button/

The `ToggleButton` component is a versatile UI element that allows users to toggle between two states, such as “on” and “off.”

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `ToggleButton` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add ToggleButton
```

The CLI pulls in whatever `ToggleButton` depends on. To refresh an existing copy, update it instead.

## Usage

To use the `ToggleButton` component, you can customize its labels and behavior as shown below:

**index.tsx:**

```tsx
import ToggleButton from '@components/Basic/ToggleButton/ToggleButton';

<ToggleButton>
    <ToggleButton.LabelLeft>Off</ToggleButton.LabelLeft>
    <ToggleButton.LabelRight>On</ToggleButton.LabelRight>
</ToggleButton>
```

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the root element of the component.
`class` | `string` | `""` | Additional CSS classes to apply to the component.
`ref` | `ToggleButtonRef \| undefined` | `undefined` | A reference to the component, providing access to its methods and underlying HTML element.
`disabled` | `boolean` | `false` | Disables the toggle button, preventing user interaction.
`class-checked` | `string` | `""` | Additional CSS classes applied when the toggle button is checked.
`class-disabled` | `string` | `""` | Additional CSS classes applied when the toggle button is disabled.
`checked` | `boolean` | `false` | Specifies the initial checked state of the toggle button.
`onChange` | `(checked: boolean) => void` | `undefined` | Callback function triggered whenever the toggle button is toggled, providing the current checked state.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Extends or overrides the component’s default navigation action handlers. See Implemented Navigation Actions for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, the toggle button’s actions will execute. Can be a CSS selector or HTMLElement.

## Ref API

To interact with the `ToggleButton` programmatically, you can use the `ToggleButtonRef` interface. This interface provides properties and methods to access and manipulate the component’s state.

### Properties

Property | Type | Description
`checked` | `Accessor<boolean>` | Read the current state: `ref.checked()` returns `true/false`.
`element` | `HTMLDivElement` | A reference to the button’s underlying HTML element, useful for accessing DOM properties or applying additional styles.

### Methods

Method | Parameters | Return Value | Description
`setChecked` | `Setter<boolean>` | `void` | Programmatically sets the checked state of the toggle button based on the provided boolean value.

## Slots

### ToggleButton.LabelLeft

This slot enables customization of the left label of the toggle button. You can use it to include additional elements or modify the content of the left label.

#### Properties

Prop Name | Type | Default | Description
`children` | `JSX.Element` | `undefined` | The content to display inside the left label, which can be any valid JSX element.

#### Example

```tsx
import ToggleButton from '@components/Basic/ToggleButton/ToggleButton';

const App = () => {
    return (
        <ToggleButton>
            <ToggleButton.LabelLeft>Off</ToggleButton.LabelLeft>
        </ToggleButton>
    );
};

export default App;
```

### ToggleButton.LabelRight

This slot enables customization of the right label of the toggle button. You can use it to include additional elements or modify the content of the right label.

#### Properties

Prop Name | Type | Default | Description
`children` | `JSX.Element` | `undefined` | The content to display inside the right label, which can be any valid JSX element.

#### Example

```tsx
import ToggleButton from '@components/Basic/ToggleButton/ToggleButton';

const App = () => {
    return (
        <ToggleButton>
            <ToggleButton.LabelRight>On</ToggleButton.LabelRight>
        </ToggleButton>
    );
};

export default App;
```

### ToggleButton.Control

This slot allows you to customize the appearance and behavior of the `ToggleButton` control when it is in its unchecked state. You can use it to apply custom styles, add CSS classes, or include additional elements within the control.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the control element.
`class` | `string` | `""` | Additional CSS classes to style the control element.
`children` | `JSX.Element` | `undefined` | Content to render inside the control, which can be any valid JSX element.

#### Example

```tsx
import ToggleButton from '@components/Basic/ToggleButton/ToggleButton';

const App = () => {
    return (
        <ToggleButton>
            <ToggleButton.LabelLeft>Off</ToggleButton.LabelLeft>
            <ToggleButton.LabelRight>On</ToggleButton.LabelRight>
            <ToggleButton.Control style={{ 'background-color': 'gray' }}>
            </ToggleButton.Control>
        </ToggleButton>
    );
};

export default App;
```

### ToggleButton.Indicator

This slot allows you to customize the indicator displayed when the toggle button is toggled. It can be styled or replaced with custom elements to suit your design needs.

**Note:** The `ToggleButton.Indicator` slot must be used within the `ToggleButton.Control` slot.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the indicator element.
`class` | `string` | `""` | Additional CSS classes to style the indicator element.
`children` | `JSX.Element` | `undefined` | Content to render inside the indicator, which can be any valid JSX element.

#### Example

```tsx
import ToggleButton from '@components/Basic/ToggleButton/ToggleButton';

const App = () => {
    return (
        <ToggleButton>
            <ToggleButton.LabelLeft>Off</ToggleButton.LabelLeft>
            <ToggleButton.LabelRight>On</ToggleButton.LabelRight>
            <ToggleButton.Control style={{ 'background-color': 'gray' }}>
                <ToggleButton.Indicator style={{ background: 'white' }}></ToggleButton.Indicator>
            </ToggleButton.Control>
        </ToggleButton>
    );
};

export default App;
```

### ToggleButton.Handle

This slot allows you to customize the handle of the `ToggleButton` component. You can use it to apply custom styles, add CSS classes, or include additional elements.

**Note:** The `ToggleButton.Handle` slot must be used within the `ToggleButton.Control` slot.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the handle element.
`style-checked` | `JSX.CSSProperties` | `{}` | Inline styles to apply when the toggle button is in the checked state.
`class` | `string` | `""` | Additional CSS classes to style the handle element.
`class-checked` | `string` | `""` | Additional CSS classes to style the handle when the toggle button is checked.
`children` | `JSX.Element` | `undefined` | Content to render inside the handle, which can be any valid JSX element.

**Note:** The `style` and `class` properties are applied when the toggle button is unchecked, while `style-checked` and `class-checked` are applied when it is checked.

#### Example

```tsx
import ToggleButton from '@components/Basic/ToggleButton/ToggleButton';

const App = () => {
    return (
        <ToggleButton>
            <ToggleButton.LabelLeft>Off</ToggleButton.LabelLeft>
            <ToggleButton.LabelRight>On</ToggleButton.LabelRight>
            <ToggleButton.Control style={{ 'background-color': 'gray' }}>
                <ToggleButton.Indicator style={{ background: 'white' }}></ToggleButton.Indicator>
                <ToggleButton.Handle style={{ background: 'red' }} style-checked={{ background: 'black' }}></ToggleButton.Handle>
            </ToggleButton.Control>
        </ToggleButton>
    );
};

export default App;
```

## Implemented Navigation Actions

The `ToggleButton` component implements the following navigation actions by default:

Action Name | Behavior
`select` | Toggles the button on/off

You can extend the `ToggleButton` with additional navigation actions or override the default behavior using the `onAction` prop:

```tsx
import ToggleButton from '@components/Basic/ToggleButton/ToggleButton';

<ToggleButton
    onAction={{
        'back': () => console.log('Going back from toggle button'),
        'select': () => console.log('Custom toggle logic') // Overrides default
    }}
>
    <ToggleButton.LabelLeft>Off</ToggleButton.LabelLeft>
    <ToggleButton.LabelRight>On</ToggleButton.LabelRight>
</ToggleButton>
```

For more information about navigation actions, see the Navigation component documentation.

## Guide

### Retrieve the ToggleButton value

To retrieve the current value assigned of the `ToggleButton`, you can:

- Use a `ref` to access the component instance
- Use the `onChange` prop to respond when the checked state changes
- Combine both to work with the value only when the ToggleButton is toggled on

#### Steps

1. Declare a `ref` variable with type `ToggleButtonRef` and pass it to the `ToggleButton` component.
2. Provide a callback to the `onChange` prop to respond to state changes.
3. Inside the callback, access the component’s value via the `ref` and act based on the current state.

```tsx
import ToggleButton, { ToggleButtonRef } from '@components/Basic/ToggleButton/ToggleButton';

const App = () => {
    let toggleButtonRef!: ToggleButtonRef
    const getValue = (checked: boolean) => {
        if (checked) {
            // Log the value whenever the toggle button is toggled on
            console.log(toggleButtonRef.checked());
        }
    }

    return (
        <>
            <ToggleButton ref={toggleButtonRef} onChange={getValue} />
        </>
    );
};

export default App;
```

### Set the value of the ToggleButton Programmatically

The `ToggleButton` component lets you set the `checked` state through code.

#### Steps

1. Declare a `ref` variable with type `ToggleButtonRef` and pass it to the `ToggleButton` component.
2. Call `ref.setChecked()` from anywhere (e.g., a keyboard event or external button) to set the checked state programmatically.

```tsx
import ToggleButton, { ToggleButtonRef } from '@components/Basic/ToggleButton/ToggleButton';

const App = () => {
    let toggleButtonRef!: ToggleButtonRef
    const handleKeyPress = (e: KeyboardEvent) => {
        if (e.keyCode !== 13) return

        toggleButtonRef.setChecked(true);
    }

    return (
        <>
            <ToggleButton ref={toggleButtonRef} keypress={handleKeyPress}></ToggleButton>
        </>
    );
};

export default App;
```
