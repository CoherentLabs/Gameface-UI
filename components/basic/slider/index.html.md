# Slider

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/basic/slider/

The `Slider` component allows users to select a numeric value from a specified range by dragging a handle along a track.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `Slider` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add Slider
```

The CLI pulls in whatever `Slider` depends on. To refresh an existing copy, update it instead.

## Usage

To use the `Slider` component, specify the minimum (`min`), maximum (`max`), initial value (`value`), and step size (`step`).

**index.tsx:**

```tsx
import Slider from '@components/Basic/Slider/Slider';

<>
    <Slider min={0} max={100} value={35} step={1} />
</>
```

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the component’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the component
`ref` | `SliderRef \| undefined` | `undefined` | A reference to the component that gives you access to its methods and the underlying HTML element. Useful if you need to set the value of the slider programmatically.
`value` | `number` | `undefined` | The current value of the slider. Use this to control or set the slider’s position. The prop is reactive - updating it externally moves the handle.
`min` | `number` | `undefined` | The minimum value that the slider can select.
`max` | `number` | `undefined` | The maximum value that the slider can select.
`step` | `number` | `undefined` | The amount by which the slider value changes when the handle is moved. Determines the granularity of the slider.
`onChange` | `(value: number) => void` | `undefined` | A function that is called whenever the slider’s value changes. It only fires when the value actually changes, not on every mouse move.
`onChangeEnd` | `(value: number) => void` | `undefined` | A function that is called when the user finishes interacting with the slider (e.g. on mouse release). Useful for committing the final value without reacting to every intermediate change.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Extends or overrides the component’s default navigation action handlers. See Implemented Navigation Actions for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, the slider’s actions will execute. Can be a CSS selector or HTMLElement.

## Ref API

To interact with the `Slider` programmatically, you can use the `SliderRef` interface. This interface provides properties and methods to access and manipulate the component’s state.

### Properties

Property | Type | Description
`element` | `HTMLDivElement` | A reference to the slider’s root HTML element, useful for DOM access or styling.
`value` | `Accessor<number>` | The current value of the slider. Use `value()` to get the latest value.

### Methods

Method | Parameters | Return Value | Description
`changeValue` | `newValue: number` | `void` | Programmatically sets a new value for the slider.
`stepValue` | `direction: 1 \| -1` | `void` | Steps the value up (`1`) or down (`-1`) by the `step` amount.

## Slots

### Slider.Track

Customizes the slider’s track. Use this slot to apply custom classes or styles to the track area of the slider.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the slider track.
`class` | `string` | `""` | Additional CSS classes to style the slider track.

#### Usage

```tsx
import Slider from '@components/Basic/Slider/Slider';

const App = () => {
    return (
        <>
            <Slider min={0} max={100} value={35} step={1}>
               <Slider.Track style={{'background-color': 'red'}}></Slider.Track>
            </Slider>
        </>
    );
};

export default App;
```

### Slider.Fill

Customizes the filled portion of the slider track that visually represents the current value. Use this slot to apply custom styles or classes to the fill area.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the slider fill.
`class` | `string` | `""` | Additional CSS classes to style the slider fill.

#### Usage

```tsx
import Slider from '@components/Basic/Slider/Slider';

const App = () => {
    return (
        <>
            <Slider min={0} max={100} value={35} step={1}>
               <Slider.Fill style={{'background-color': 'red'}}></Slider.Fill>
            </Slider>
        </>
    );
};

export default App;
```

### Slider.Handle

Customizes the draggable handle of the slider. Use this slot to apply custom styles or classes to the slider handle.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the slider handle.
`class` | `string` | `""` | Additional CSS classes to style the slider handle.
`styleActive` | `JSX.CSSProperties` | `{}` | Inline styles applied to the handle while it is active (the slider is focused via keyboard/gamepad navigation). Merged on top of `style`.
`classActive` | `string` | `""` | CSS class applied to the handle while it is active, replacing the default active styling.

#### Usage

```tsx
import Slider from '@components/Basic/Slider/Slider';

const App = () => {
    return (
        <>
            <Slider min={0} max={100} value={35} step={1}>
               <Slider.Handle style={{'background-color': 'red'}} styleActive={{'background-color': 'green'}}></Slider.Handle>
            </Slider>
        </>
    );
};

export default App;
```

### Slider.Thumb

The `Slider.Thumb` slot renders a small rectangular element above the handle that displays the current value of the slider. Use this slot to customize the appearance or content of the value indicator.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the slider thumb (value indicator).
`class` | `string` | `""` | Additional CSS classes to style the slider thumb.

#### Usage

```tsx
import Slider from '@components/Basic/Slider/Slider';

const App = () => {
    return (
        <>
            <Slider min={0} max={100} value={35} step={1}>
               <Slider.Thumb class={styles['Custom-Thumb']} />
            </Slider>
        </>
    );
};

export default App;
```

**Caution:** The thumb of the slider won’t be displayed by default. To enable it provide the `Thumb` slot inside the `Slider` component.

### Slider.Grid

The `Slider.Grid` slot displays a visual indicator of progress along the slider’s range, dividing the track into evenly spaced segments called “pols.” Each pol marks a separation between the minimum and maximum values, helping users see how far the current value has moved.

You can control the number of main pols (with value labels) using the `pols` prop.\
Additionally, by enabling the `pols-without-text` prop, smaller unlabeled pols are rendered between the main pols for finer granularity and enhanced visual feedback.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the grid container.
`class` | `string` | `""` | Additional CSS classes to style the grid container.
`pols` | `number` | `5` | Number of main pols (segments with value labels) to display along the slider track.
`pols-without-text` | `number` | `5` | If prop is present, it renders smaller unlabeled pols between main pols for finer granularity.
`pol-style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to each pol (segment marker).
`pol-class` | `string` | `""` | Additional CSS classes to style each pol (segment marker).
`pol-value-style` | `JSX.CSSProperties` | `{}` | Inline styles for poles displaying the slider’s current value.
`pol-value-class` | `string` | `""` | Additional CSS classes for poles displaying the slider’s current value.

#### Usage

```tsx
import Slider from '@components/Basic/Slider/Slider';

const App = () => {
    return (
        <>
            <Slider min={0} max={100} value={35} step={1}>
               <Slider.Grid pol-style={{'background-color': 'red', 'color': 'green'}} pols={5} pols-without-text={7} />
            </Slider>
        </>
    );
};

export default App;
```

**Caution:** The `Slider.Grid` slot will only be rendered if you include it as a child of the `Slider` component.

## Implemented Navigation Actions

The `Slider` component implements the following navigation actions by default:

Action Name | Behavior
`move-left` | Decreases the slider value by the `step` amount
`move-right` | Increases the slider value by the `step` amount

You can extend the `Slider` with additional navigation actions or override the default behavior using the `onAction` prop:

```tsx
import Slider from '@components/Basic/Slider/Slider';

<Slider
    min={0}
    max={100}
    value={50}
    step={5}
    onAction={{
        'select': () => console.log('Slider confirmed!'),
        'back': () => console.log('Going back')
    }}
/>
```

For more information about navigation actions, see the Navigation component documentation.

## Guide

### Retrieve and use the slider value

- To get the current value of the `Slider` component, use the `onChange` prop.

#### Steps

1. Define a state variable (e.g., using `createSignal`) to store the slider value.
2. Pass a callback to the `onChange` prop that updates this state variable.
3. Use the state variable wherever you need the slider’s value.

```tsx
import Slider from '@components/Basic/Slider/Slider';
import { createSignal} from 'solid-js';

const App = () => {
    const [sliderValue, setSliderValue] = createSignal(50);

    return (
        <>
            <Slider onChange={(value) => setSliderValue(value)} value={50} max={100} min={0} step={1} />
            <div>{sliderValue()}</div>
        </>
    );
};

export default App;
```

### React only to the final value

- The `onChange` prop fires every time the value changes while dragging. If you only care about the final value once the user finishes interacting (e.g. to avoid expensive work on every step), use the `onChangeEnd` prop instead.

`onChangeEnd` is called when the user releases the handle after a drag, and after navigation actions (`move-left` / `move-right`) settle.

```tsx
import Slider from '@components/Basic/Slider/Slider';
import { createSignal} from 'solid-js';

const App = () => {
    const [sliderValue, setSliderValue] = createSignal(50);

    return (
        <>
            <Slider onChangeEnd={(value) => setSliderValue(value)} value={50} max={100} min={0} step={1} />
            <div>{sliderValue()}</div>
        </>
    );
};

export default App;
```

### Set the value of the slider programmatically

The `Slider` component lets you set the `value` through code.

#### Steps

1. Declare a `ref` variable with type `SliderRef` and pass it to the `Slider` component.
2. Call `ref.changeValue()` from anywhere (e.g., a keyboard event or external button) to set the value programmatically.

```tsx
import Slider { SliderRef } from '@components/Basic/Slider/Slider';

const App = () => {
    let sliderRef!: SliderRef;

    const handleKeyPress = (e: KeyboardEvent) => {
        if (e.keyCode !== 13) return

        sliderRef.changeValue(100);
    }

    return (
        <>
            <Slider value={50} max={100} min={0} step={1} />
        </>
    );
};

export default App;
```

### Customizing grid pols

You can customize the grid pols that display values using the `pol-value-style` and `pol-value-class` properties of the `Slider.Grid` slot.

This is particularly useful for adjusting the font size, width, or text wrapping behavior of the pol value elements.

By default, the text wraps to break words based on the width of the pol value element.

In the following example, you can see how to modify the font size, width, and disable the `overflow-wrap` property for the pol value elements.

```tsx
import Slider from '@components/Basic/Slider/Slider';
const App = () => {
    return (
        <Slider min={0} max={100} value={35} step={1}>
            <Slider.Grid pol-value-style={{'font-size': '0.9vmax', width: '1.5vmax', 'overflow-wrap': 'normal'}} pol-value-class="custom-pol-value" />
        </Slider>
    );
};
export default App;
```
