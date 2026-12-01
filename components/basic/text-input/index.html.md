# TextInput

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/basic/text-input/

The `TextInput` component provides a highly customizable input field for handling text data. It supports various slots for injecting UI elements before or after the input, as well as customizing the input and placeholder behavior directly.

The component automatically manages user input and provides utility methods to programmatically update or clear the value. This makes it suitable for use in both simple and complex form UIs.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `TextInput` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add TextInput
```

The CLI pulls in whatever `TextInput` depends on. To refresh an existing copy, update it instead.

## Usage

To use the `TextInput` component, simply import it and pass any required props.

**index.tsx:**

```tsx
import TextInput from '@components/Basic/Input/TextInput/TextInput';

<TextInput />
```

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the component’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the component.
`ref` | `TextInputRef \| undefined` | `undefined` | A reference to the component that gives you access to its methods and the underlying HTML element. Useful if you need to set the value of the input programmatically.
`value` | `string` | `""` | The value of the input. Updating this prop is reflected in the input, allowing it to be controlled. Also sets the initial value.
`disabled` | `boolean` | `false` | Disables the input if set to true.
`readonly` | `boolean` | `false` | Specifies if the input is only able to be read. If set to true, the input will not accept values.
`max-symbols` | `number` | `undefined` | Maximum number of symbols the input can accept.
`class-disabled` | `string` | `undefined` | Optional class to apply when the input is disabled.
`onChange` | `(value: string) => void` | `undefined` | A function that is called every time the input’s value has changed. It can be used to retrieve the up to date value of the input.
`delay` | `number \| boolean` | `undefined` | When set, debounces the `onChange` callback by the given amount in milliseconds — it fires once typing pauses for that duration instead of on every keystroke. If set to `true`, the default delay of `250ms` is used.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Extends or overrides the component’s default navigation action handlers. See Implemented Navigation Actions for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, the input’s actions will execute. Can be a CSS selector or HTMLElement.

## Ref API

To interact with the `TextInput` programmatically, you can use the `TextInputRef` interface. This interface provides properties and methods to access and manipulate the component’s state.

### Properties

Property | Type | Description
`element` | `HTMLDivElement` | A reference to the input’s root HTML element, useful for DOM access or styling.
`input` | `HTMLInputElement` | A reference to the internal input element.
`value` | `Accessor<string>` | The current value of the input. Use `value()` to get the latest value.

### Methods

Method | Parameters | Return Value | Description
`changeValue` | `newValue: string` | `void` | Programmatically sets a new value in the input field.
`clear` | None | `void` | Clears the current value of the input.

## Slots

### TextInput.Before

Allows the injection of content before the input element — useful for icons, labels, or additional UI elements.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the before slot container.
`class` | `string` | `""` | Additional CSS classes to style the before slot container.
`children` | `JSX.Element` | `""` | Content to be rendered inside the before slot. This can be used to add custom elements or styles.

#### Usage

```tsx
import TextInput from '@components/Basic/TextInput/TextInput';
import MagnifierIcon from @assets/icon.svg?component-solid;

const App = () => {
    return (
        <TextInput >
            <TextInput.Before>
                <MagnifierIcon />
            </TextInput.Before>
        </TextInput>
    );
};

export default App;
```

### TextInput.After

Allows the injection of content after the input element — ideal for suffixes, icons, or clear buttons.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the after slot container.
`class` | `string` | `""` | Additional CSS classes to style the after slot container.
`children` | `JSX.Element` | `""` | Content to be rendered inside the after slot. This can be used to add custom elements or styles.

#### Usage

```tsx
import TextInput from '@components/Basic/TextInput/TextInput';
import BinIcon from @assets/icon.svg?component-solid;

const App = () => {
    return (
        <TextInput >
            <TextInput.After>
                <BinIcon />
            </TextInput.After>
        </TextInput>
    );
};

export default App;
```

### TextInput.Input

Used to override or extend the internal input element. This gives you full control over the input’s look and behavior.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the input element.
`class` | `string` | `""` | Additional CSS classes to style the input element.

#### Usage

```tsx
import TextInput from '@components/Basic/TextInput/TextInput';

const App = () => {
    return (
        <TextInput >
            <TextInput.Input style={{ padding: '2vmax', color: 'white', background: 'black' }} />
        </TextInput>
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
import TextInput from '@components/Basic/TextInput/TextInput';

const App = () => {
    return (
        <TextInput >
            <TextInput.Placeholder>Enter nickname</TextInput.Placeholder>
        </TextInput>
    );
};

export default App;
```

## Implemented Navigation Actions

The `TextInput` component implements the following navigation actions by default:

Action Name | Behavior
`select` | Focuses the input element, making it ready for typing
`back` | Blurs the input element, exiting typing mode

You can extend the `TextInput` with additional navigation actions or override the default behavior using the `onAction` prop:

```tsx
import TextInput from '@components/Basic/TextInput/TextInput';

<TextInput
    onAction={{
        'select': () => console.log('Custom select action!'),
        'move-up': () => console.log('Move up pressed')
    }}
/>
```

For more information about navigation actions, see the Navigation component documentation.

## Guide

### Retrieve the input value

- To get the current value of the `TextInput` component, use the `onChange` prop.
- You can store the value in a state variable for use elsewhere.

#### Steps

1. Define a state variable (e.g., using `createSignal`) to store the input value.
2. Pass a callback to the `onChange` prop that updates this state variable.
3. Use the state variable wherever you need the input’s value.

```tsx
import TextInput from '@components/Basic/TextInput/TextInput';
import { createSignal } from 'solid-js';

const App = () => {
    const [inputValue, setInputValue] = createSignal("");

    return (
        <>
            <TextInput onChange={(value) => setInputValue(value)} />
            <div>{inputValue()}</div>
        </>
    );
};

export default App;
```

### Retrieve the input value with ref

Alternatively, you can access the input’s value directly via a `ref`, avoiding the need to manage a state variable.

#### Steps

1. Declare a `ref` variable with type `TextInputRef` and pass it to the `TextInput` component.
2. Use `ref.value()` whenever you need the input’s current value.

```tsx
import TextInput from '@components/Basic/TextInput/TextInput';
import { TextInputRef } from '@components/Basic/Input/shared/types';
import { createSignal } from 'solid-js';

const App = () => {
    let inputRef: TextInputRef;

    const logValue = () => {
        console.log(inputRef!.value())
    }

    return (
        <>
            <TextInput ref={inputRef!} />
            <button onclick={logValue}>Log Value</button>
        </>
    );
};

export default App;
```

### Set the value of the input programmatically

The `TextInput` component allows you to set the value programmatically through its `ref`.

#### Steps

1. Declare a `ref` variable with type `TextInputRef` and pass it to the `TextInput` component.
2. Call `ref.changeValue()` from anywhere (e.g., a keyboard event or external button) to set the value programmatically.
3. Optionally, you can clear the value of the input by calling `ref.clear()`.

```tsx
import TextInput from '@components/Basic/TextInput/TextInput';
import { TextInputRef } from '@components/Basic/Input/shared/types';
import { createSignal } from 'solid-js';

const App = () => {
    let inputRef!: TextInputRef;

    const fillInput = (value: string) => {
        sliderRef.changeValue(value);
    }

    const clearInput = () => {
        sliderRef.clear();
    }

    return (
        <>
            <TextInput ref={inputRef!} />
            <button onclick={() => fillInput('Test')}>Fill input</button>
            <button onclick={clearInput}>Clear input</button>
        </>
    );
};

export default App;
```
