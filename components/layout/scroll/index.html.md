# Scroll

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/layout/scroll/

The `Scroll` component is a container that automatically detects when its inner content is too big to fit within its set size. When this happens, it displays a scrollbar so that users can scroll through the content. This makes it ideal for displaying dynamic or lengthy information while keeping the layout neat.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `Scroll` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add Scroll
```

The CLI pulls in whatever `Scroll` depends on. To refresh an existing copy, update it instead.

## Usage

Wrap any content you want to make scrollable within the `Scroll` component. You can set a maximum width and height using inline styles or CSS classes. When the content inside the component grows larger than these dimensions, the component will show a scrollbar so users can navigate the hidden parts.

**index.tsx:**

```tsx
import Scroll from '@components/Layout/Scroll/Scroll'
import Block from '@components/Layout/Block/Block';
import TextBlock from '@components/Basic/TextBlock/TextBlock';

<Scroll style={{"max-width": '200px', "max-height": '100px',}}>
    <Scroll.Content>
        <TextBlock>
            I am a very long and dynamic text that can be scrolled - lorem Eaque, perspiciatis ad iusto expedita consectetur rerum tempora non nisi, porro tenetur repudiandae.
            Voluptatem magni dolore consequuntur officia nemo quidem minus. Possimus, quibusdam.
        </TextBlock>
    </Scroll.Content>
</Scroll>
```

In this example, the text is wrapped inside the `Scroll` component, and the maximum dimensions are set to 200px by 200px. If the text is longer than that, a scrollbar appears so the user can scroll through the content.

## API

### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the scroll’s wrapper element.
`class` | `string` | `""` | Additional CSS classes to apply to the scroll’s wrapper element.
`ref` | `ScrollComponentRef \| undefined` | `undefined` | A reference to the component, providing access to its methods and the underlying HTML element.
`onScroll` | `(event: { scrollDirection: 'up' \| 'down' }) => void` | `undefined` | A callback function triggered whenever the scroll position changes.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Allows you to add custom navigation action handlers to the component. See the Navigation component documentation for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, this component’s actions will execute. Can be a CSS selector or HTMLElement.

## Ref API

To interact with the `Scroll` programmatically, you can use the `ScrollComponentRef` interface. This interface provides properties and methods to access and manipulate the component’s state.

### Properties

Property | Type | Description
`element` | `HTMLDivElement` | A reference to the scroll’s root HTML element, useful for DOM access or styling.

### Methods

Method | Parameters | Return Value | Description
`scrollToElement` | `element: string \| HTMLElement` | `void` | Scrolls the container so the target element is aligned at the top of the scrollable area. The element must be part of the content inside the Scroll component.
`scrollIntoView` | `element: string \| HTMLElement` | `void` | Scrolls just enough to ensure the element is fully visible within the scrollable area. The element must be part of the content inside the Scroll component.
`scrollUp` | none | `void` | Scrolls the content upward by a fixed amount.
`scrollDown` | none | `void` | Scrolls the content downward by a fixed amount.
`begin` | none | `void` | Instantly scrolls the content to the very beginning (top).
`end` | none | `void` | Instantly scrolls the content to the very end (bottom).

## Slots

### Scroll.Content **(Required)**

Allows customization of the content within the `Scroll` component. This slot can be used to apply custom styles or include additional elements in the scrollable area.

**Note:** This slot is required and must be used inside the `Scroll` component to define the scrollable content.

#### Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the scrollable content.
`class` | `string` | `""` | Additional CSS classes to style the scrollable content.
`children` | `JSX.Element` | `undefined` | Content to render inside the scrollable area, which can be any valid JSX element.
`ref` | `HTMLDivElement` | `undefined` | A reference to the scroll content wrapper HTML element, useful if you need to do custom calculations with the `scrollTop` or `scrollHeight` properties.

#### Usage

```tsx
import Scroll from '@components/Layout/Scroll/Scroll'
import Block from '@components/Layout/Block/Block';

const App = () => {
    return (
        <Scroll style={{"max-width": '200px', "max-height": '200px',}}>
            <Scroll.Content style={{ "background-color": 'black' }}>
                <Block>
                    I am a very long and dynamic text that can be scrolled - lorem Eaque, perspiciatis ad iusto expedita consectetur rerum tempora non nisi, porro tenetur repudiandae.
                    Voluptatem magni dolore consequuntur officia nemo quidem minus. Possimus, quibusdam.
                </Block>
            </Scroll.Content>
        </Scroll>
    );
};
```

### Scroll.Bar

Allows customization of the scrollbar within the `Scroll` component. This slot can be used to apply custom styles or include additional elements in the scrollbar.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the scrollbar.
`class` | `string` | `""` | Additional CSS classes to style the scrollbar.
`children` | `JSX.Element` | `undefined` | Content to render inside the scrollbar, which can be any valid JSX element.

#### Usage

```tsx
import Scroll from '@components/Layout/Scroll/Scroll'
import Block from '@components/Layout/Block/Block';

const App = () => {
    return (
        <Scroll style={{"max-width": '200px', "max-height": '200px',}}>
            <Scroll.Content style={{ "background-color": 'black' }}>
                <Block>
                    I am a very long and dynamic text that can be scrolled - lorem Eaque, perspiciatis ad iusto expedita consectetur rerum tempora non nisi, porro tenetur repudiandae.
                    Voluptatem magni dolore consequuntur officia nemo quidem minus. Possimus, quibusdam.
                </Block>
            </Scroll.Content>
            <Scroll.Bar style={{ "background-color": 'black' }}>
                <Block style={{ background: 'red' }}>Custom Scroll Bar content</Block>
            </Scroll.Bar>
        </Scroll>
    );
};
```

### Scroll.Handle

This slot allows you to customize the handle of the `Scroll` component. Use it to apply custom styles or include additional elements in the handle.

**Note:** The `Scroll.Handle` slot is only rendered when used inside the `Scroll.Bar` slot.

#### Properties

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the scroll handle.
`class` | `string` | `""` | Additional CSS classes to style the scroll handle.
`children` | `JSX.Element` | `undefined` | Content to render inside the scroll handle, which can be any valid JSX element.

#### Usage

```tsx
import Scroll from '@components/Layout/Scroll/Scroll'
import Block from '@components/Layout/Block/Block';

const App = () => {
    return (
        <Scroll style={{"max-width": '200px', "max-height": '200px',}}>
            <Scroll.Content style={{ "background-color": 'black' }}>
                <Block>
                    I am a very long and dynamic text that can be scrolled - lorem Eaque, perspiciatis ad iusto expedita consectetur rerum tempora non nisi, porro tenetur repudiandae.
                    Voluptatem magni dolore consequuntur officia nemo quidem minus. Possimus, quibusdam.
                </Block>
            </Scroll.Content>
            <Scroll.Bar style={{ "background-color": 'black' }}>
                <Block style={{ background: 'red' }}>Custom Scroll Bar content</Block>
                <Scroll.Handle style={{ "background-color": 'white' }} />
            </Scroll.Bar>
        </Scroll>
    );
};
```

## Implemented Navigation Actions

The `Scroll` component implements the following navigation actions by default:

Action Name | Behavior
`pan` | Scrolls the scrollable container up or down depending on stick position.

You can extend the `Scroll` with additional navigation actions or override the default behavior using the `onAction` prop:

```tsx
import Scroll from '@components/Layout/Scroll/Scroll';

<Scroll
    onAction={{
        'select': () => console.log('Custom select logic'),
        'pan': (_, axis: [number, number]) => console.log(`x: ${axis[0]}, y: ${axis[1]}`), // Overrides default
    }}
>
    <Scroll.Content class={styles['scroll-content']}>
        {/* Scrollable content goes here */}
    </Scroll.Content>
</Scroll>
```

For more information about navigation actions, see the Navigation component documentation.

## Guide

### Scrolling Programmatically

The `Scroll` component lets you control the scrolling behavior through code. For example, you can programmatically scroll the content up or down by calling methods like `scrollUp()` and `scrollDown()`. These methods are accessed via a reference `(ref)` to the `Scroll` component.

The steps to achieve it are as follows:

1. Declare a variable to hold the ref but don’t initialize it with a value.
2. The declared value should have a type of `ScrollComponentRef`, which you need to import.
3. Set the declared variable as the value of the `ref` prop of the `Scroll` component.
4. Call the methods from the `ref`.

#### Example

```tsx
import Scroll, { ScrollComponentRef } from '@components/Layout/Scroll/Scroll'
import Button from '@components/Layout/Button/Button';

const App = () => {
    let scrollRef!: ScrollComponentRef;

    const scrollUp = () => {
        scrollRef.scrollUp();
    }

    const scrollDown = () => {
        scrollRef.scrollDown()
    }

    return (
        <>
            <Scroll style={{"max-width": '200px', "max-height": '200px',}}>
                <Scroll.Content>
                    <TextBlock>
                        I am a very long and dynamic text that can be scrolled - lorem Eaque, perspiciatis ad iusto expedita consectetur rerum tempora non nisi, porro tenetur repudiandae.
                        Voluptatem magni dolore consequuntur officia nemo quidem minus. Possimus, quibusdam.
                    </TextBlock>
                </Scroll.Content>
            </Scroll>

            <Button size='small' click={scrollUp}>Scroll Up</Button>
            <Button size='small' click={scrollDown}>Scroll Down</Button>
        </>
    );
};

export default App;
```

### Scrolling to a Specific Element

The `Scroll` component also provides a method to automatically scroll to a particular element within its content. This is useful if you want to jump directly to a specific section, such as when a user clicks a button.

The steps to achieve it are as follows:

1. Declare a variable to hold the ref but don’t initialize it with a value.
2. The declared value should have a type of `ScrollComponentRef`, which you need to import.
3. Set the declared variable as the value of the `ref` prop of the `Scroll` component.
4. Use the reference to call the `scrollToElement` method. Provide either a CSS selector `(string)` or an `HTMLElement` as the argument. The target element must be part of the content within the `Scroll` component.

#### Example

```tsx
import Scroll, { ScrollComponentRef } from '@components/Layout/Scroll/Scroll'
import Button from '@components/Layout/Button/Button';
import Block from '@components/Layout/Block/Button';

const App = () => {
    let scrollRef!: ScrollComponentRef;

    const scrollToBlock = () => {
        // Here, we pass a string that matches the target element's class name.
        scrollRef.scrollToElement('.scroll-example');
    }

    return (
        <>
            <Scroll style={{ "max-width": '100px', "max-height": '100px' }}>
                <Scroll.Content>
                    <Block>
                        I am a very long and dynamic text that can be scrolled - lorem Eaque, perspiciatis ad iusto expedita consectetur rerum tempora non nisi, porro tenetur repudiandae.
                        <Block class="scroll-example" style={{ border: '1px solid white' }}>Scroll to me</Block>
                        Voluptatem magni dolore consequuntur officia nemo quidem minus. Possimus, quibusdam.
                    </Block>
                </Scroll.Content>
            </Scroll>

            <Button size='small' click={scrollToBlock}>Scroll to Block</Button>
        </>
    );
};

export default App;
```

### Execute Custom Logic When Scrolling Occurs

You can provide an `onScroll` prop to the `Scroll` component to run your own code every time the component is scrolled. The `onScroll` handler receives an object containing useful information about the scroll event. Currently, this object includes:

- `scrollDirection`: ‘up’ or ‘down’ – Indicates the direction in which the user is scrolling.

Follow these steps to set it up:

1. **Create a Scroll Handler** - Write a function that will be called whenever a scroll event occurs.
2. **Import the Handler Type** - Import the `OnScrollHandler` type from the `Scroll` component. This ensures your handler has the correct function signature.
3. **Attach the Handler** - Pass your handler function to the `onScroll` prop of the `Scroll` component.

#### Example

```tsx
import Scroll, { OnScrollHandler } from '@components/Layout/Scroll/Scroll'
import Button from '@components/Layout/Button/Button';
import Block from '@components/Layout/Block/Button';

const App = () => {
    const handleScroll: OnScrollHandler = (scrollData) => {
        // Your logic
        console.log(scrollData.scrollDirection); // Will log the direction everytime scrolling occurs
    }

    return (
        <>
            <Scroll onScroll={handleScroll} style={{"max-width": '200px', "max-height": '200px',}}>
                <Scroll.Content>
                    <Block>
                        I am a very long and dynamic text that can be scrolled - lorem Eaque, perspiciatis ad iusto expedita consectetur rerum tempora non nisi, porro tenetur repudiandae.
                        Voluptatem magni dolore consequuntur officia nemo quidem minus. Possimus, quibusdam.
                    </Block>
                </Scroll.Content>
            </Scroll>
        </>
    );
};

export default App;
```

In this example, every time the user scrolls inside the `Scroll` component, the `handleScroll` function is executed. It receives an object that tells you whether the scroll direction is ‘up’ or ‘down’, allowing you to run additional custom logic as needed.
