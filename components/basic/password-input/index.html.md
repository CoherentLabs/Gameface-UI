# PasswordInput

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/basic/password-input/

The `PasswordInput` component is an input field designed specifically for handling password values.\
It extends the base behavior of TextInput and includes a dedicated slot for a **visibility toggle button**, allowing users to show or hide the password content.

Like `TextInput`, it supports various slots for injecting UI elements before or after the input, and for customizing the input directly.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `PasswordInput` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add PasswordInput
```

The CLI pulls in whatever `PasswordInput` depends on. To refresh an existing copy, update it instead.

## Usage

To use the `PasswordInput` component, simply import it and pass any required props.

**index.tsx:**

```tsx
import PasswordInput from '@components/Basic/Input/PasswordInput/PasswordInput';

<PasswordInput />
```

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the component’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the component.
`ref` | `PasswordInputRef \| undefined` | `undefined` | A reference to the component that gives you access to its methods and the underlying HTML element. Useful if you need to set the value of the input programmatically.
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

To interact with the `PasswordInput` programmatically, you can use the `PasswordInputRef` interface. This interface provides properties and methods to access and manipulate the component’s state.

### Properties

Property | Type | Description
`element` | `HTMLDivElement` | A reference to the input’s root HTML element, useful for DOM access or styling.
`input` | `HTMLInputElement` | A reference to the internal input element.
`value` | `Accessor<string>` | The current value of the input. Use `value()` to get the latest value.
`visible` | `Accessor<boolean>` | Indicates whether the password is currently visible. Use `visible()` to check.

### Methods

Method | Parameters | Return Value | Description
`changeValue` | `newValue: string` | `void` | Programmatically sets a new value in the input field.
`clear` | None | `void` | Clears the current value of the input.
`show` | None | `void` | Programmatically shows the value of the password input.
`hide` | None | `void` | Programmatically hides the value of the password input.

## Slots

### PasswordInput.Before

Allows the injection of content before the input element — useful for icons, labels, or additional UI elements.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the before slot container.
`class` | `string` | `""` | Additional CSS classes to style the before slot container.
`children` | `JSX.Element` | `""` | Content to be rendered inside the before slot. This can be used to add custom elements or styles.

#### Usage

```tsx
import PasswordInput from '@components/Basic/PasswordInput/PasswordInput';
import Icon from @assets/icon.svg?component-solid;

const App = () => {
    return (
        <PasswordInput >
            <PasswordInput.Before>
                <Icon />
            </PasswordInput.Before>
        </PasswordInput>
    );
};

export default App;
```

### PasswordInput.After

Allows the injection of content after the input element — ideal for suffixes, icons, or clear buttons.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the after slot container.
`class` | `string` | `""` | Additional CSS classes to style the after slot container.
`children` | `JSX.Element` | `""` | Content to be rendered inside the after slot. This can be used to add custom elements or styles.

#### Usage

```tsx
import PasswordInput from '@components/Basic/PasswordInput/PasswordInput';
import BinIcon from @assets/icon.svg?component-solid;

const App = () => {
    return (
        <PasswordInput >
            <PasswordInput.After>
                <BinIcon />
            </PasswordInput.After>
        </PasswordInput>
    );
};

export default App;
```

### PasswordInput.Input

Used to override or extend the internal input element. This gives you full control over the input’s look and behavior.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the input element.
`class` | `string` | `""` | Additional CSS classes to style the input element.

#### Usage

```tsx
import PasswordInput from '@components/Basic/PasswordInput/PasswordInput';

const App = () => {
    return (
        <PasswordInput >
            <PasswordInput.Input style={{ padding: '2vmax', color: 'white', background: 'black' }} />
        </PasswordInput>
    );
};

export default App;
```

### PasswordInput.VisibilityButton

The `VisibilityButton` slot allows you to add a toggle button that shows or hides the password. By default, it renders a visibility icon (eye / eye-slash), but you can fully customize it by passing your own content by providing children isnide the slot component.

**Note:** If `VisibilityButton` is used, it overrides the `Before` or `After` slots, depending on the position of the button. You can’t use both at the same time.

#### Properties

Prop Name | Type | Default | Description
`position` | `before` \| `after` | `"after"` | Determines whether the button appears before or after the input field.
`style` | `JSX.CSSProperties` | `{}` | Inline styles applied directly to the visibility button container.
`class` | `string` | `""` | Additional CSS classes for styling the button.
`children` | `JSX.Element` | `""` | Custom content to override the default visibility toggle icons.

#### Usage

```tsx
import PasswordInput from '@components/Basic/PasswordInput/PasswordInput';

const App = () => {
    return (
        <PasswordInput >
            <PasswordInput.VisibilityButton />
        </PasswordInput>
    );
};

export default App;
```

## Implemented Navigation Actions

The `PasswordInput` component implements the following navigation actions by default:

Action Name | Behavior
`select` | Focuses the input element, making it ready for typing
`back` | Blurs the input element, exiting typing mode

You can extend the `PasswordInput` with additional navigation actions or override the default behavior using the `onAction` prop. For example, you can bind the visibility toggle to a custom action like:

```tsx
import PasswordInput, { PasswordInputRef } from '@components/Basic/PasswordInput/PasswordInput';

const App = () => {
    let inputRef!: PasswordInputRef;

    return (
        <PasswordInput
            ref={inputRef!}
            onAction={{
                'right-stick-press': () => {
                    inputRef.visible() ? inputRef.hide() : inputRef.show();
                }
            }}
        />
    );
};
```

For more information about navigation actions, see the Navigation component documentation.

## Guide

### Toggle input visibility programmatically

You can control the visibility of the password field programmatically using the component’s ref. This is useful when you want to trigger visibility toggling from external events like keypresses or buttons.

#### Steps

1. Declare a `ref` variable with type `PasswordInputRef` and pass it to the `PasswordInput` component.
2. Call `ref.show()` or `ref.hide()` to change the visibility.
3. Use `ref.visible()` to check whether the password is currently shown.

```tsx
import PasswordInput  { PasswordInputRef } from '@components/Basic/PasswordInput/PasswordInput';

const App = () => {
    let inputRef: PasswordInputRef;

    const toggleVisiblity = (e: KeyboardEvent) => {
        if (e.keyCode !== 13) return

        inputRef!.visible() ? inputRef!.hide() : inputRef!.show();
    };

    return (
        <>
            <PasswordInput ref={inputRef!} />
            <button keypress={toggleVisiblity}>Toggle visibility</button>
        </>
    );
};

export default App;
```

### Other Guides

All other usage patterns — like retrieving and setting values, or clearing the input — are identical to the `TextInput` component and can be seen here

**Caution:** When following those examples, make sure to use `PasswordInputRef` instead of `TextInputRef` when working with the ref. This ensures access to the additional `show()`, `hide()`, and `visible()` methods.
