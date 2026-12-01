# RoundedButton

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/basic/rounded-button/

The `RoundedButton` component is used to create rounded button elements in the UI with the help of the `Button` component.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `RoundedButton` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add RoundedButton
```

The CLI pulls in whatever `RoundedButton` depends on. To refresh an existing copy, update it instead.

## Usage

The `RoundedButton` component accepts the same properties as the `Button` component so it can be configured in the same way. The main difference is that the `RoundedButton` component will render a button with rounded corners.

**index.tsx:**

```tsx
import RoundedButton from '@components/Basic/RoundedButton/RoundedButton';

<>
    <RoundedButton disabled size='large'>Large button</RoundedButton>
    <RoundedButton size='middle'>Button with middle size</RoundedButton>
    <RoundedButton size='small'>Small size button</RoundedButton>
    <RoundedButton textFit={false} size='small'>Small size button with no fitting the text</RoundedButton>
</>
```

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the component’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the component
`ref` | `HTMLButtonElement \| undefined` | `undefined` | Retrieves the component’s DOM element and assigns it to a variable. The HTML element can be accessed directly by the ref object.
`disabled` | `boolean` | `false` | Specify if the button is disabled
`size` | `'large' \| 'middle' \| 'small'` | `''` | Specify the size of the button. If an empty string is passed, the button won’t have any size. In that case, please specify the size through the `class` or `style` properties.
`textFit` | `boolean` | `true` | Specify if the text inside the button should be fitted. By default, this option is **enabled**.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Allows you to add custom navigation action handlers to the button. See the Navigation component documentation for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, the button’s actions will execute. Can be a CSS selector or HTMLElement.

## Guide

### Custom corners radius

If you need to apply a custom radius to the corners of the rounded button, you can do so by using the `style` property or applying a CSS `class` to the button.

```tsx
import Button from '@components/Basic/RoundedButton/RoundedButton';

const App = () => {
    return (
        <RoundedButton style={{ borderRadius: '10px' }}>Button</RoundedButton>
    );
};

export default App;
```
