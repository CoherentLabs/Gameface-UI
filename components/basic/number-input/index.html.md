# NumberInput

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/basic/number-input/

The NumberInput component is similar to TextInput but is specifically designed for numeric input. It ensures that only valid numbers can be entered and includes optional increment and decrement controls for adjusting the value.

The component ensures numeric safety (preserving formatting, clamping min/max), and exposes utility methods via `ref` for programmatic changes.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `NumberInput` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add NumberInput
```

The CLI pulls in whatever `NumberInput` depends on. To refresh an existing copy, update it instead.

## Usage

To use the `NumberInput` component, simply import it and pass any required props.

**index.tsx:**

```tsx
import NumberInput from '@components/Basic/Input/NumberInput/NumberInput';

<NumberInput />
```

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the component’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the component.
`ref` | `NumberInputRef \| undefined` | `undefined` | A reference to the component that gives you access to its methods and the underlying HTML element. Useful if you need to set the value of the input programmatically.
`value` | `string \| number` | `""` | The value of the input. Updating this prop is reflected in the input (clamped to `min`/`max`), allowing it to be controlled. Also sets the initial value.
`min` | `number` | `undefined` | Minimum value that can be entered or selected.
`max` | `number` | `undefined` | Maximum value that can be entered or selected.
`step` | `number` | `1` | Increment/decrement step for buttons.
`disabled` | `boolean` | `false` | Disables the input if set to true.
`class-disabled` | `string` | `undefined` | Optional class to apply when the input is disabled.
`readonly` | `boolean` | `false` | Specifies if the input is only able to be read. If set to true, the input will not accept values.
`onChange` | `(value: string \| number) => void` | `undefined` | A function that is called every time the input’s value has changed. It can be used to retrieve the up to date value of the input.
`delay` | `number \| boolean` | `undefined` | When set, debounces the `onChange` callback by the given amount in milliseconds — it fires once typing pauses for that duration instead of on every keystroke. If set to `true`, the default delay of `250ms` is used.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Extends or overrides the component’s default navigation action handlers. See Implemented Navigation Actions for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, the input’s actions will execute. Can be a CSS selector or HTMLElement.

## Ref API

To interact with the `NumberInput` programmatically, you can use the `NumberInputRef` interface. This interface provides properties and methods to access and manipulate the component’s state.

### Properties

Property | Type | Description
`element` | `HTMLDivElement` | A reference to the input’s root HTML element, useful for DOM access or styling.
`input` | `HTMLInputElement` | A reference to the internal input element.
`value` | `Accessor<string>` | Returns the current value of the input reactively. Use `value()`to read the latest input.

### Methods

Method | Parameters | Return Value | Description
`changeValue` | `newValue: number` | `void` | Programmatically sets a new value in the input field.
`clear` | None | `void` | Clears the current value of the input.
`increaseValue` | None | `void` | Increases value by the specified step (default is 1).
`decreaseValue` | None | `void` | Decreases value by the specified step (default is 1).

## Slots

### NumberInput.IncreaseControl

Defines a button that increases the input’s value. Can be positioned either before or after the input field.

#### Properties

Prop Name | Type | Default | Description
`position` | `before` \| `after` | `"after"` | Determines whether the button appears before or after the input field.
`style` | `JSX.CSSProperties` | `{}` | Inline styles applied directly to the visibility button container.
`class` | `string` | `""` | Additional CSS classes for styling the button.
`children` | `JSX.Element` | `""` | Custom content to override the default icons.

#### Usage

```tsx
import NumberInput from '@components/Basic/NumberInput/NumberInput';

const App = () => {
    return (
        <NumberInput >
           <NumberInput.IncreaseControl>+</NumberInput.IncreaseControl>
        </NumberInput>
    );
};

export default App;
```

### NumberInput.DecreaseControl

Defines a button that decreases the input’s value. Can be positioned either before or after the input field.

#### Properties

Prop Name | Type | Default | Description
`position` | `before` \| `after` | `"after"` | Determines whether the button appears before or after the input field.
`style` | `JSX.CSSProperties` | `{}` | Inline styles applied directly to the visibility button container.
`class` | `string` | `""` | Additional CSS classes for styling the button.
`children` | `JSX.Element` | `""` | Custom content to override the default icons.

#### Usage

```tsx
import NumberInput from '@components/Basic/NumberInput/NumberInput';

const App = () => {
    return (
        <NumberInput >
           <NumberInput.DecreaseControl position="before">-</NumberInput.DecreaseControl>
        </NumberInput>
    );
};

export default App;
```

### NumberInput.Input

Used to override or extend the internal input element. This gives you full control over the input’s look and behavior.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the input element.
`class` | `string` | `""` | Additional CSS classes to style the input element.

#### Usage

```tsx
import NumberInput from '@components/Basic/NumberInput/NumberInput';

const App = () => {
    return (
        <NumberInput >
            <NumberInput.Input style={{ padding: '2vmax', color: 'white', background: 'black' }} />
        </NumberInput>
    );
};

export default App;
```

### TextInput.Placeholder

Use this to define a placeholder content which will be displayed when the input has no value.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the input element.
`class` | `string` | `""` | Additional CSS classes to style the input element.
`children` | `JSX.Element` | `""` | Content to be rendered inside the placeholder slot. This can be used to add content as the input’s placeholder.

#### Usage

```tsx
import NumberInput from '@components/Basic/NumberInput/NumberInput';

const App = () => {
    return (
        <NumberInput >
            <NumberInput.Placeholder>Enter nickname</NumberInput.Placeholder>
        </NumberInput>
    );
};

export default App;
```

## Implemented Navigation Actions

The `NumberInput` component implements the following navigation actions by default:

Action Name | Behavior
`select` | Focuses the input element, making it ready for typing
`back` | Blurs the input element, exiting typing mode
`move-up`, `move-down` | Increases the value of the input by the `step` prop’s value

You can extend the `NumberInput` with additional navigation actions or override the default behavior using the `onAction` prop:

```tsx
import NumberInput, { NumberInputRef } from '@components/Basic/NumberInput/NumberInput';

const App = () => {
    let inputRef!: NumberInputRef;

    return (
        <NumberInput
            ref={inputRef!}
            onAction={{
                'select': () => console.log('Custom select action'),
                'back': () => console.log('Custom back action'),
            }}
        />
    );
};
```

For more information about navigation actions, see the Navigation component documentation.

## Guide

### Increase or decrease value programmatically

You can programmatically control the `NumberInput` value using its `ref`, making it easy to respond to keyboard events like arrow key presses.

#### Steps

1. Declare a `ref` variable with type `NumberInputRef `and pass it to the `NumberInput` component.
2. Call `ref.increaseValue()` or `ref.decreaseValue()` directly as needed.

```tsx
import NumberInput, { NumberInputRef } from '@components/Basic/NumberInput/NumberInput';

const App = () => {
    let inputRef!: NumberInputRef;

    const handleKeyDown = (e: KeyboardEvent) => {
        if (!inputRef) return;

        if (e.keyCode === 38) {
            inputRef.increaseValue();
        } else if (e.keyCode === 40) {
            inputRef.decreaseValue();
        }
    };

    return (
        <div onKeyDown={handleKeyDown} tabindex={0}>
            <NumberInput ref={inputRef!} max={10} min={0} step={2} />
        </div>
    );
};

export default App;
```

### Other Guides

All other usage patterns — like retrieving and setting values, or clearing the input — are identical to the `TextInput` component and can be seen here

**Caution:** When following those examples, make sure to use `NumberInputRef` instead of `TextInputRef` when working with the ref. This ensures access to the correct methods.
