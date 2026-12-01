# TextSlider

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/basic/text-slider/

The `TextSlider` component enables users to select a string value from a predefined set of options by dragging a handle along a track.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `TextSlider` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add TextSlider
```

The CLI pulls in whatever `TextSlider` depends on. To refresh an existing copy, update it instead.

## Usage

To use the `TextSlider` component, specify the selectable options using the `values` prop.

**index.tsx:**

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';

<TextSlider values={['Easy', 'Medium', 'Hard']} />
```

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the component’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the component.
`ref` | `TextSliderRef \| undefined` | `undefined` | A reference to the component, providing access to its methods and the underlying HTML element. Useful for programmatically setting the slider’s value.
`value` | `string` | `undefined` | The current value of the slider. Use this to control or set the slider’s position. The prop is reactive - updating it externally moves the handle.
`values` | `string[]` | `undefined` | An array of options that can be selected by dragging the slider’s handle.
`onChange` | `(value: string) => void` | `undefined` | A callback function triggered whenever the slider’s value changes. It provides the updated value of the slider.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Extends or overrides the component’s default navigation action handlers. See Implemented Navigation Actions for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, the slider’s actions will execute. Can be a CSS selector or HTMLElement.

## Ref API

To interact with the `TextSlider` programmatically, you can use the `TextSliderRef` interface. This interface provides properties and methods to access and manipulate the component’s state.

### Properties

Property | Type | Description
`element` | `HTMLDivElement` | A reference to the text slider’s root HTML element, useful for DOM access or styling.
`value` | `Accessor<string>` | The current value of the slider. Use `value()` to get the latest value.
`values` | `Accessor<string[]>` | The available options for the text slider.

### Methods

Method | Parameters | Return Value | Description
`changeValue` | `newValue: string` | `void` | Programmatically sets a new value for the text slider.
`stepValue` | `direction: 1 \| -1` | `string` | Steps to the next (`1`) or previous (`-1`) value in the values array.

## Slots

### TextSlider.Track

This slot allows customization of the slider’s track. Use it to apply custom styles or classes to the track area.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles for the slider track.
`class` | `string` | `""` | Additional CSS classes for the slider track.

#### Usage

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';

const App = () => {
    return (
        <TextSlider value="Medium" values={['Easy', 'Medium', 'Hard']} >
            <TextSlider.Track style={{ 'background-color': 'red' }} />
        </TextSlider>
    );
};

export default App;
```

### TextSlider.Fill

This slot customizes the filled portion of the slider track, which visually represents the current value. Use it to apply custom styles or classes to the fill area.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles for the slider fill.
`class` | `string` | `""` | Additional CSS classes for the slider fill.

#### Usage

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';

const App = () => {
    return (
        <TextSlider value="Medium" values={['Easy', 'Medium', 'Hard']} >
            <TextSlider.Fill style={{ 'background-color': 'red' }} />
        </TextSlider>
    );
};

export default App;
```

### TextSlider.Handle

This slot customizes the draggable handle of the slider. Use it to apply custom styles or classes to the handle.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles for the slider handle.
`class` | `string` | `""` | Additional CSS classes for the slider handle.
`styleActive` | `JSX.CSSProperties` | `{}` | Inline styles applied to the handle while it is active (the slider is focused via keyboard/gamepad navigation). Merged on top of `style`.
`classActive` | `string` | `""` | CSS class applied to the handle while it is active, replacing the default active styling.

#### Usage

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';

const App = () => {
    return (
        <TextSlider value="Medium" values={['Easy', 'Medium', 'Hard']} >
            <TextSlider.Handle style={{ 'background-color': 'red' }} styleActive={{ 'background-color': 'green' }} />
        </TextSlider>
    );
};

export default App;
```

### TextSlider.Thumb

The `TextSlider.Thumb` slot displays a small rectangular element positioned above the slider’s handle, showing the current value of the slider. You can use this slot to customize the appearance or content of the value indicator.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply to the slider thumb.
`class` | `string` | `""` | Additional CSS classes for styling the slider thumb.

#### Usage

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';

const App = () => {
    return (
        <TextSlider value="Medium" values={['Easy', 'Medium', 'Hard']} >
            <TextSlider.Thumb class={styles['Custom-Thumb']} />
        </TextSlider>
    );
};

export default App;
```

**Caution:** The slider thumb is not displayed by default. To enable it, include the `Thumb` slot within the `TextSlider` component.

### TextSlider.Pol

The `TextSlider.Pol` slot allows you to customize the appearance of the poles that represent the slider’s selectable values in a grid layout. You can style both the poles and the text displayed on them.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles for the poles. Use this to customize their appearance.
`class` | `string` | `""` | Additional CSS classes for the poles.
`text-style` | `JSX.CSSProperties` | `{}` | Inline styles for the text displayed on the poles.
`text-class` | `string` | `""` | Additional CSS classes for the text displayed on the poles.

#### Usage

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';

const App = () => {
    return (
        <TextSlider value="Medium" values={['Easy', 'Medium', 'Hard']} >
            <TextSlider.Pol style={{ 'background-color': 'red' }} text-style={{ color: 'green' }} />
        </TextSlider>
    );
};

export default App;
```

## Implemented Navigation Actions

The `TextSlider` component implements the following navigation actions by default:

Action Name | Behavior
`move-left` | Moves to the previous value in the values array
`move-right` | Moves to the next value in the values array

You can extend the `TextSlider` with additional navigation actions or override the default behavior using the `onAction` prop:

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';

<TextSlider
    values={['Easy', 'Medium', 'Hard']}
    value="Medium"
    onAction={{
        'select': () => console.log('Value selected!'),
        'back': () => console.log('Going back')
    }}
/>
```

For more information about navigation actions, see the Navigation component documentation.

## Guide

### Retrieve and use the text slider value

- To get the current value of the `TextSlider` component, use the `onChange` prop.

#### Steps

1. Define a state variable (e.g., using `createSignal`) to store the slider value.
2. Pass a callback to the `onChange` prop that updates this state variable.
3. Use the state variable wherever you need the slider’s value.

```tsx
import TextSlider from '@components/Basic/TextSlider/TextSlider';
import { createSignal} from 'solid-js';

const App = () => {
    const [sliderValue, setSliderValue] = createSignal('Medium');

    return (
        <>
            <TextSlider onChange={(value) => setSliderValue(value)} values={['Easy', 'Medium', 'Hard']} />
            <div>{sliderValue()}</div>
        </>
    );
};

export default App;
```

### Set the value of the text slider programmatically

The `TextSlider` component lets you set the `value` through code.

#### Steps

1. Declare a `ref` variable with type `TextSliderRef` and pass it to the `TextSlider` component.
2. Call `ref.changeValue()` from anywhere (e.g., a keyboard event or external button) to set the value programmatically.

```tsx
import TextSlider { TextSliderRef } from '@components/Basic/TextSlider/TextSlider';

const App = () => {
    let textSliderRef!: SliderRef;

    const handleKeyPress = (e: KeyboardEvent) => {
        if (e.keyCode !== 13) return

        textSliderRef.changeValue('Easy');
    }

    return (
        <TextSlider value="Medium" values={['Easy', 'Medium', 'Hard']} />
    );
};

export default App;
```
