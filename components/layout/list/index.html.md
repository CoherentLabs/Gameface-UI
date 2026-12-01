# List

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/layout/list/

The `List` component displays structured content as a vertical stack of items. It supports unordered and ordered formats, automatic nesting, and configurable bullets. Each item also exposes an inline Icon slot so you can override the bullet/icon for that specific item.

It’s ideal for UI elements like settings menus, objectives, inventories, or any structured group of interactive or static content.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `List` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add List
```

The CLI pulls in whatever `List` depends on. To refresh an existing copy, update it instead.

## Usage

To use `List`, wrap `List.Item` components inside the `List`. You can optionally specify the list type (unordered or ordered) and set the bullet style for the list with the `bullet-type` prop, or override it per item by placing `List.Icon` inside that item.

**index.tsx:**

```tsx
import List from '@components/Layout/List/List';
import starIcon from '@assets/icons/round-star.svg';

const App = () => {
    return (
        <List bullet-type="disc">
            <List.Item>Step one</List.Item>
            <List.Item>
                Step two
                <List bullet-type={starIcon}>
                    <List.Item>Step 2.1</List.Item>
                    <List.Item>Step 2.2</List.Item>
                </List>
            </List.Item>
            <List.Item>
                Special step
                <List.Icon class="custom-icon" />
            </List.Item>
        </List>
    );
};
```

## API

### Props

Prop Name | Type | Default | Description
`ref` | `HTMLDivElement` | `undefined` | Retrieves the component’s DOM element and assigns it to a variable.
`type` | `'ordered' \| 'unordered'` | `'unordered'` | Controls whether the list is ordered (numbered) or unordered (bulleted). Automatically set to `'ordered'` when `bullet-type` is `"number"`.
`bullet-type` | `'disc' \| 'circle' \| 'square' \| 'number' \| 'none' \| string \| ImageMetadata` | `'disc'` (unordered) / `'number'` (ordered) | Sets the bullet style for all items in the list. Can be a predefined style, or an image.
`bullet-class` | `string` | `""` | Additional CSS classes to apply to all bullet elements.
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply to the root element.
`class` | `string` | `""` | Additional CSS classes to apply to the root element.
`children` | `JSX.Element` | `""` | List items to render. It renders only `List.Item` components.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Allows you to add custom navigation action handlers to the component. See the Navigation component documentation for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, this component’s actions will execute. Can be a CSS selector or HTMLElement.

## Slots

### List.Item

Use `List.Item` to define an item in the list. Items can contain any valid JSX content, including nested `List` components.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles for the individual list item.
`class` | `string` | `""` | Additional CSS classes for the item.
`children` | `JSX.Element` | `""` | Content of the list item. Supports nested `List` components and any other valid JSX content.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Allows you to add custom navigation action handlers to the component. See the Navigation component documentation for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, this component’s actions will execute. Can be a CSS selector or HTMLElement.

#### Usage

```tsx
import List from '@components/Layout/List/List';

const App = () => {
    return (
        <List>
            <List.Item>Start the game</List.Item>
            <List.Item>
                <div>Adjust settings</div>
                <List>
                    <List.Item>Graphics</List.Item>
                    <List.Item>Sound</List.Item>
                </List>
            </List.Item>
            <List.Item>Exit</List.Item>
        </List>
    );
};
```

**Caution:** You can only nest a `List` inside a `List.Item`.\
Placing a `List` directly inside another `List` without wrapping it in a `List.Item` is not supported.

**Caution:** If a `List.Item` contains **only** a nested `List` (no other text or content),\
its bullet will still be rendered.\
To remove it, hide the `List.Icon` manually:

```tsx
<List.Item>
   <List.Icon style={{ display: 'none' }} />
    <List>
        <List.Item>Graphics</List.Item>
    </List>
</List.Item>
```

### List.Icon

The `List.Icon` slot lets you override the bullet for **one specific item**.\
It does **not** affect other items in the list.

- **`bullet-type`** and **`bullet-class`** (props on `List`) set the default bullet for **all items**.
- If you add `class` or `style` directly to `List.Icon`, those styles override the defaults for **that item only**.
- If you provide children inside `List.Icon`, they replace the bullet entirely for that item (text, SVG, custom JSX, etc.).

#### Usage

```tsx
import List from '@components/Layout/List/List';
import SwordIcon from '@assets/icons/sword.svg?component-solid';

const App = () => {
    return (
        <List bullet-type="disc">
            <List.Item>
                Default bullet
            </List.Item>

            <List.Item>
                Custom styled bullet
                <List.Icon class="highlighted" style={{ 'background-color': 'red' }} />
            </List.Item>

            <List.Item>
                Fully custom icon
                <List.Icon>
                    <SwordIcon style={{width: '100%', height: '100%'}} />
                </List.Icon>
            </List.Item>
        </List>
    );
};
```

Prop Name | Type | Default | Description
`ref` | `HTMLDivElement` | `undefined` | Retrieves the component’s DOM element and assigns it to a variable.
`class` | `string` | `""` | Additional CSS classes for **this icon only**. Overrides `bullet-class` from `List` for this item.
`style` | `JSX.CSSProperties` | `{}` | Inline styles for **this icon only**. Overrides styles from `List` for this item.
`children` | `JSX.Element` | `""` | Custom content to replace the bullet entirely for this item. If set, `bullet-type` and `bullet-class` are ignored.

## Guide

### Nesting list items

The `List` component supports automatic styling for nested items. When you nest one `List` inside a `List.Item`, indentation adjust accordingly.

```tsx
import List from '@components/Layout/List/List';

const App = () => {
    return (
        <List>
            <List.Item>Main Quest</List.Item>
            <List.Item>
                Side Quests
                <List type="ordered" list-class="bolded-icons">
                    <List.Item>Rescue the merchant</List.Item>
                    <List.Item>Find the lost ring</List.Item>
                </List>
            </List.Item>
        </List>
    );
};
```

### Rendering list items dynamically

To dynamically render list items in the `List` component, you can use an array and map over it:

```tsx
import List from '@components/Layout/List/List';

const items = [
    { id: 1, text: 'Start mission' },
    { id: 2, text: 'Collect 5 herbs' },
    { id: 3, text: 'Return to base' }
];

const App = () => {
    return (
        <List>
            {items.map((item) => (
                <List.Item >
                    {item.text}
                </List.Item>
            ))}
        </List>
    );
};
```

Alternatively, you can use the SolidJS `<For>` component:

```tsx
import List from '@components/Layout/List/List';
import { For } from 'solid-js';

const items = [
    { id: 1, text: 'Start mission' },
    { id: 2, text: 'Collect 5 herbs' },
    { id: 3, text: 'Return to base' }
];

const App = () => {
    return (
        <List>
            <For each={items}>
                {(item) => (
                    <List.Item>
                        {item.text}
                    </List.Item>
                )}
            </For>
        </List>
    );
};
```

### Setting custom image for list bullets

To change all bullets of the `List` with a custom image, import the image and pass it to the `bullet-type` prop:

```tsx
import List from '@components/Layout/List/List';
import QuestArrow from 'assets@/quest-arrow.svg';

const App = () => {
    return (
        <List bullet-type={QuestArrow} bullet-class="custom-bullet-icon">
            <List.Item>Capture 3 fish</List.Item>
            <List.Item>Cook fish</List.Item>
            <List.Item>Eat fish</List.Item>
        </List>
    );
};
```

**Note:** When using a custom image, it will be applied as a `background-image` to every bullet in the list.

To apply additional styles to all bullets at once, use the `bullet-class` prop and define your styles in the view’s `global.scss`. The class has to be global - a `*.module.scss` would hash the name and `bullet-class` would no longer match it:

```scss
.custom-bullet-icon {
    background-color: yellow;
}
```

Additionally, if you wish to change one of the icons in a list item, just provide it as a child in the `List.icon` slot.

```tsx
import List from '@components/Layout/List/List';
import QuestArrow from 'assets@/quest-arrow.svg';
import QuestArrow2 from 'assets@/quest-arrow2.svg?component-svg';
import 'index.css'

const App = () => {
    return (
        <List bullet-type={QuestArrow} bullet-class="custom-bullet-icon">
            <List.Item>Capture 3 fish</List.Item>
            <List.Item>Cook fish</List.Item>
            <List.Item>
                <List.Icon>
                   <QuestArrow2 style={{width: '100%', height: '100%'}} />
                </List.Icon>
            </List.Item>
        </List>
    );
};
```

### Accessing the HTML element

To access the HTML DOM element of the `List` component.

1. Declare a variable to hold the ref but don’t initialize it with a value
2. The declared value should have a type of `HTMLDivElement`.
3. Set the declared variable as the value of the `ref` prop of the `List` component

#### Example

```tsx
import List from '@components/Layout/List/List';

const App = () => {
    let listRef!: HTMLDivElement

    return (
        <List ref={listRef}>
            <List.Item>Main Quest</List.Item>
            <List.Item>Side Quest</List.Item>
        </List>
    );
};
```

**Note:** You can access the element of every `List.Item` component in the same way.

Now you can access the HTML element of `List` with `listRef` and make modifications to it if needed.

### Making list items navigable

To make the `List` component navigable via keyboard or gamepad, you can use the Navigation component. There are two ways to achieve this.

#### Approach 1: The Callback Ref

You can manually register the list items using the registerArea method.

1. Wrap the `List` (or a parent) with the `Navigation` component.
2. Use the `ref` callback to access the `Navigation` API immediately.
3. Register the specific class name of your list items using `registerArea`.

```tsx
import List from '@components/Layout/List/List';
import Navigation, {NavigationRef} from '@components/Utility/Navigation/Navigation';
import { For } from 'solid-js';

const App = () => {
    // 1. Use a callback to register the area immediately when Navigation initializes
    const handleNavRef = (api: NavigationRef) => {
        // Note the dot (.) prefix for the class selector
        api.registerArea('list-items', ['.test'], true);
    };

    return (
        <Navigation ref={handleNavRef} >
            <List >
                <For each={items}>
                    {(item) => (
                        // 2. Add the matching class name to your items
                        <List.Item class='test'>
                            {item.text}
                        </List.Item>
                    )}
                </For>
            </List>
        </Navigation>
    );
}
```

#### Approach 2: The Wrapper Component (Declarative)

Alternatively, you can wrap the `List` in a Navigation.Area component.

In this case, you must provide the `selector` prop to tell the area which inner elements are focusable.

```tsx
import List from '@components/Layout/List/List';
import Navigation from '@components/Utility/Navigation/Navigation';
import For from 'solid-js';

const App = () => {
    return (
        <Navigation >
            <Navigation.Area selector="test" name="list-items" focused >
                <List >
                    <For each={items}>
                        {(item) => (
                            // Add the matching class name to your items
                            <List.Item class='test'>
                                {item.text}
                            </List.Item>
                        )}
                    </For>
                </List>
            </Navigation.Area>
        </Navigation>
    );
}
```

**Selector Required:** When using `Navigation.Area` with a List, you must provide a valid class selector.

If you omit the selector, the `Navigation` component will attempt to focus the direct children (the List wrapper itself), and your individual items will not be navigable.
