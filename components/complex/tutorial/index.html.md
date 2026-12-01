# Tutorial

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/complex/tutorial/

The `Tutorial` component provides a declarative way to build guided walkthroughs directly inside your UI. Each `Tutorial.Step` wraps real elements, highlights them, and displays a tooltip with title and content, creating a structured onboarding or feature tour.

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `Tutorial` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add Tutorial
```

The CLI pulls in whatever `Tutorial` depends on. To refresh an existing copy, update it instead.

## Usage

To use the Tutorial component, wrap your existing UI with it and wrap every element you wish to be part of the tutorial with the `Tutorial.Step` component and provide it with an `order` prop.

**Note:** For detailed usage instructions, examples, and customization options, refer to the Guide section.

**Tip:** Check out [our blog post](https://coherent-labs.com/blog/uitutorials/gamefaceui-menu-tutorial/) to see how we used the `Tutorial` component to build an interactive walkthrough for our Menu UI.

**index.tsx:**

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
import Flex from "@components/Layout/Flex/Flex";

const App = () => {
    let ref!: TutorialRef;
    return (
        <Flex direction="column" gap="2rem" align="start">
            <button
                onclick={() => ref!.tour()}
                style={{ padding: '0.8rem 1.6rem', 'border-radius': '0.4rem', border: '0.1rem solid #0084ff', 'background-color': '#0084ff26', color: '#0084ff' }}
            >
                Start tutorial?
            </button>

            <Tutorial ref={ref} outset={5} >
                <Flex directon="row" gap="1rem" align="center">
                    <Tutorial.Step order={1} title="Welcome" content="This is the main menu.">
                        <button style={{ padding: '0.8rem 1.6rem', 'border-radius': '0.4rem', border: '0.1rem solid #3ecf8e', 'background-color': '#3ecf8e26', color: '#3ecf8e' }}>
                            Play
                        </button>
                    </Tutorial.Step>

                    <Tutorial.Step order={2} title="Settings" content="Change your preferences here." position="bottom">
                        <button style={{ padding: '0.8rem 1.6rem', 'border-radius': '0.4rem', border: '0.1rem solid #f2a541', 'background-color': '#f2a54126', color: '#f2a541' }}>
                            Settings
                        </button>
                    </Tutorial.Step>
                </Flex>
            </Tutorial>
        </Flex>
    );
};
```

## API

### Tutorial Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the radial menu’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the radial menu’s root element.
`ref` | `TutorialRef` \| `undefined` | `undefined` | A reference to the component, providing access to its methods and the underlying HTML element.
`outset` | `number` | `0` | Extra offset (in px) applied between the tooltip/highlight and the target element. Useful when the target has shadows/borders or sits inside tight layouts.
`tooltip` | `TooltipType<T>` | `undefined` | Custom tooltip component to render instead of the default one. Receives the provided tutorial props (title, content, step, controls).
`onChange` | `(step: number) => void` | `undefined` | Fired whenever the active tutorial step changes. The callback receives the **1-based** step index.
`onStart` | `() => void` | `undefined` | Fired whenever the tutorial starts.
`onEnd` | `() => void` | `undefined` | Fired whenever the tutorial ends.
`onAction` | `Record<string, (scope?: string, ...args: any[]) => void>` | `undefined` | Allows you to add custom navigation action handlers to the tutorial. See the Navigation component documentation for details.
`anchor` | `string \| HTMLElement` | `undefined` | Links navigation to another element. When the anchor element is focused, the tutorial’s actions will execute. Can be a CSS selector or HTMLElement.

## Ref API

To interact with the `Tutorial` programmatically, you can use the `TutorialRef` interface. This interface provides access to the component’s root element and exposes methods for controlling its state and selection.

### Properties

Property | Type | Description
`element` | `HTMLDivElement` | Root element of the tutorial wrapper.
`progress` | `Accessor<number>` | Current progress in `%` (0-100). Use it to display custom progress UIs.
`current` | `Accessor<number>` | Current active step (1-based). Returns `0` when the tutorial is not running.
`target` | `Accessor<HTMLElement \| null>` | The DOM element currently being highlighted. Useful if you need any specific information about the position or dimensions of the element

### Methods

Method | Parameters | Return value | Description
`tour` | `(step?: number)` | `void` | Starts the tutorial. If a step is provided, starts from that step instead of the first one.
`exit` | — | `void` | Stops the tutorial and clears the active step.
`next` | — | `void` | Moves to the next step, if any.
`previous` | — | `void` | Moves to the previous step, if any.
`pause` | — | `void` | Pauses the tutorial.
`resume` | `(next?: boolean)` | `void` | Resumes a paused tutorial. If `next` is `true`, it will advance to the next step on resume (useful for interactive steps).
`changeStep` | `(step: number)` | `void` | Jumps directly to the provided step (1-based). Use this when the tutorial should react to external UI events.

## Slots/Components

The `Tutorial` component exposes:

- **Tutorial.Step** - defines one step of the tutorial and marks the wrapped UI as the current target.
- **Custom Tooltip** (via tooltip prop) - lets you fully replace the default tooltip UI.

### Tutorial.Step

Wraps the element you want to highlight and registers it in the tutorial flow.

#### Usage

Simply wrap the target element with `Tutorial.Step` and provide the required `order` prop. Providing `title` and `content` will display them in the tooltip for this step.

```tsx
<Tutorial>
    <Tutorial.Step order={1} title="Tabs" content="Use these to switch sections.">
        <Tabs />
    </Tutorial.Step>

    <Tutorial.Step order={2} title="Side Panel" content="Use it for additional information." position="right" outset={-5}>
        <SidePanel />
    </Tutorial.Step>
</Tutorial>
```

**Caution:** Make sure to provide unique `order` values for each step. The tutorial will follow the ascending order of these values.

**Caution:** If a step is repeated, it may cause unexpected behavior.

#### Props

Prop Name | Type | Default | Description
`order` | `number` | — | Required. Controls the order in which the step is shown.
`title` | `string` \| `undefined` | "" | Tooltip title. If omitted, an empty string is used for the step.
`content` | `string` \| `undefined` | "" | Tooltip content. If omitted, an empty string is used for the step.
`outset` | `number` | 0 | Per-step offset. Overrides the `Tutorial`’s `outset` for this step only.
`position` | `top` \| `left` \| `right` \| `bottom` | `auto` | Tooltip placement relative to the target.

### Custom Tooltip

You can replace the default tooltip by passing a tooltip prop to `Tutorial`. This prop accepts a **custom component** or a **function that returns JSX**, allowing you to fully control the tooltip’s layout, animations, and controls.

#### Provided props

Prop Name | Type | Description
`title` | `string` \| `undefined` | The current step’s title. Falls back to `''` if omitted.
`content` | `string` \| `JSX.Element` \| `undefined` | The tooltip’s main content. Falls back to `''` if omitted.
`step` | `Accessor<number>` | The current **1-based** step index.
`progress` | `Accessor<number>` | Current tutorial progress (0-100). Useful for showing a progress bar.
`Next` | `Component<ComponentProps>` | Prebuilt “Next” button component. When clicked on the final step, it ends the tutorial.
`Prev` | `Component<ComponentProps>` | Prebuilt “Previous” button component. Navigates back one step.

#### Usage

To declare a custom tooltip, you need to follow these steps:

1. Create a component typed as `TooltipType` (you need to import the type)
2. Pass it to the `tooltip` prop of the `Tutorial` component
3. Use the provided props (`title`, `content`, `step`, `progress`, `Next`, `Prev`) to build your layout and behavior.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
import { TooltipType } from "@components/Complex/Tutorial/TutorialTooltip";
import Progress from "@components/Feedback/Progress/Progress";
import Flex from "@components/Layout/Flex/Flex";

const MyTooltip: TooltipType = (props) => {
    return (
        <div>
            <div>{props.title}</div>
            <div>{props.content}</div>
            <Progress.Bar progress={props.progress()} />
            <Flex>
                <props.Prev>Previous</props.Prev>
                <props.Next>Next</props.Next>
            </Flex>
        </div>
    )
}

const App = () => {
    let ref!: TutorialRef;
    return (
        <Tutorial tooltip={MyTooltip}>
            <Tutorial.Step order={1} title="Tabs" content="Switch between sections here.">
                <Tabs />
            </Tutorial.Step>
        </Tutorial>
    );
};

export default App;
```

Optionally, you can extend the `TooltipType` to pass **additional custom props** to your `tooltip` component.

```tsx
interface CustomTooltipProps {
    customLabel: string;
}

const MyTooltip: TooltipType<CustomTooltipProps> = (props) => {
    return (
        <div>
            <div>{props.title}</div>
            <div>{props.content}</div>
            <Progress.Bar progress={props.progress()} />
            <Flex>
                <props.Prev>Previous</props.Prev>
                <props.Next>Next</props.Next>
            </Flex>
            <div>{props.customLabel}</div>
        </div>
    )
}

const App = () => {
    return (
        <Tutorial tooltip={(props) => <MyTooltip {...props} customLabel="Custom label" />}>
            {/* ... */}
        </Tutorial>
    );
};

export default App;
```

**Caution:** When passing additional props, you must provide the tooltip as a callback function that returns your component. This ensures both the built-in tutorial props and your custom ones are passed correctly.

## Guide

**Note:** Working with the Tutorial component requires understanding how to use access the component’s refs. Checkout the following guide to learn more.

### Controlling the tutorial programmatically

You can start, pause, stop, and navigate the tutorial using the `TutorialRef` methods.

#### Starting the tutorial

The tutorial can be started programmatically using the `tour()` method from the `TutorialRef`.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
const App = () => {
    let ref!: TutorialRef;

    return (
        <>
            <button onclick={() => ref!.tour()}>Start tutorial?</button>
            <Tutorial ref={ref} >
                {/* Steps go here */}
            </Tutorial>
        </>
    );
};
```

#### Pausing and resuming the tutorial

You can pause the tutorial at any time using the `pause()` method, and resume it later with the `resume()` method. This behavior is useful for interactive steps where user input is required.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
const App = () => {
    let ref!: TutorialRef;

    const handleUserInteraction = () => {
        if (ref.current() === 0) return; // Tutorial not running

        if (ref.current() === 3) {
            // pause on step 3
            ref.pause();

            // Do something...

            setTimeout(() => {
                // Resume after 2 seconds
                ref.resume();
            }, 2000);
        }
    };

    return (
        <>
            <div onclick={handleUserInteraction}>
                <Tutorial ref={ref} >
                    {/* Steps go here */}
                </Tutorial>
            </div>
        </>
    );
};
```

**Tip:** When resuming, you can pass `true` to the `resume()` method to automatically advance to the next step.

#### Concluding the tutorial

You can end the tutorial manually at any time using the `exit()` method from the `TutorialRef`.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
const App = () => {
    let ref!: TutorialRef;

    const handleUserInteraction = () => {
        if (ref.current() === 0) return; // Tutorial not running

        if (ref.current() === 3 && someCondition) {
            ref.end();
        }
    };

    return (
        <>
            <div onclick={handleUserInteraction}>
                <Tutorial ref={ref} >
                    {/* Steps go here */}
                </Tutorial>
            </div>
        </>
    );
};
```

### Reacting to step changes

You can use the `onChange` prop to react to step changes in the tutorial. This is useful if additional logic is needed between certain steps.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
const App = () => {
    let ref!: TutorialRef;

    const handleStepChange = (step: number) => {
        if (step === 2) {
            console.log("User reached step 2, showing modal...");
            // Show a modal or perform other actions
        }

        if (step === 4) {
            ref.pause();
            console.log("Tutorial paused at step 4 for user interaction.");
        }
    };

    return (
        <>
            <Tutorial onChange={handleStepChange} ref={ref} >
                {/* Steps go here */}
            </Tutorial>
        </>
    );
};
```

### Per step customization

You can customize individual steps of the tutorial by using the `outset` and `position` props on the `Tutorial.Step` component. This allows for fine-tuning the tooltip’s placement and offset for specific steps.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";

const App = () => {
    let ref!: TutorialRef;
    return (
        <>
            <Tutorial ref={ref} outset={5} >
                <Tutorial.Step order={1} outset={10} position='top' title="Welcome" content="This is the main menu." >
                    <button>Play</button>
                </Tutorial.Step>

                <Tutorial.Step order={2} outset={-5} position='right' title="Settings" content="Change your preferences here." >
                    <button>Settings</button>
                </Tutorial.Step>
            </Tutorial>
        </>
    );
};

export default App;
```

**Tip:** The `outset` also accept negative values, allowing you to “shrink” the highlight rectangle around the target element.

### Customizing your tooltip’s behavior (Examples)

You can replace the default tooltip by passing a tooltip prop to `Tutorial`. The component you provide will receive several props to help you build your custom layout and behavior.

#### Manually placing the tooltip for specific steps

Sometimes, you may want to adjust the tooltip’s position for a particular step. You can do this by checking the current step and applying classes or inline styles that offset the tooltip as needed.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
import { TooltipType } from "@components/Complex/Tutorial/TutorialTooltip";
import Flex from "@components/Layout/Flex/Flex";

const MyTooltip: TooltipType = (props) => {
    return (
        <div style={props.step() === 2 ? {position: 'relative', top: '10%'} : {}}>
            <div>{props.title}</div>
            <div>{props.content}</div>
            <Flex>
                <props.Prev>Previous</props.Prev>
                <props.Next>Next</props.Next>
            </Flex>
        </div>
    )
}

const App = () => {
    return (
        <Tutorial tooltip={MyTooltip}>
            { /* Steps go here */ }
        </Tutorial>
    );
};

export default App;
```

**Note:** In this example, the tooltip is positioned relative to its own wrapper, which already defines its base placement on the screen.

#### Changing the next button’s content for the last step

You can customize your tooltip with the custom provided props to change the “Next” button’s content on the final step.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
import { TooltipType } from "@components/Complex/Tutorial/TutorialTooltip";
import Flex from "@components/Layout/Flex/Flex";

const MyTooltip: TooltipType = (props) => {
    return (
        <div>
            <div>{props.title}</div>
            <div>{props.content}</div>
            <Flex>
                <props.Prev>Previous</props.Prev>
                <props.Next>
                    {props.progress() === 100 ? 'Done' : 'Next' }
                </props.Next>
            </Flex>
        </div>
    )
}

const App = () => {
    return (
        <Tutorial tooltip={MyTooltip}>
            { /* Steps go here */ }
        </Tutorial>
    );
};

export default App;
```

#### Applying conditional classes to control button visibility

You can conditionally apply classes and styles to the provided `Next` and `Prev` components to control their visibility based on the current step.

```tsx
import Tutorial, {TutorialRef} from "@components/Complex/Tutorial/Tutorial";
import { TooltipType } from "@components/Complex/Tutorial/TutorialTooltip";
import Flex from "@components/Layout/Flex/Flex";

const MyTooltip: TooltipType = (props) => {
    return (
        <div>
            <div>{props.title}</div>
            <div>{props.content}</div>
            <Flex>
                <props.Prev class={props.step() === 1 ? 'control-hidden' : ''}>Previous</props.Prev>
                <props.Next class={props.step() === 3 ? 'control-hidden' : ''}>Next</props.Next>
            </Flex>
        </div>
    )
}

const App = () => {
    return (
        <Tutorial tooltip={MyTooltip}>
            { /* Steps go here */ }
        </Tutorial>
    );
};

export default App;
```

### Extending the Tutorial With Navigation 2.0.0

Integrating it with the `Navigation` system allows players to progress using gamepad buttons and enables the tutorial to react dynamically to game state changes. We will cover two scenarios for using the `Navigation` system with the `Tutorial` component:

#### 1. Standard Button Navigation

Most tutorials allow the player to move to the next step using the “primary” button. We can map the `Next` and `Prev` buttons so the player doesn’t have to use a mouse to navigate through the tutorial.

We can bind the “Enter” key and the gamepad “A” button to the `Next` action, and the “Backspace” key and the gamepad “B” button to the `Previous` action. Additionally, we can bind the “Escape” key and the gamepad “Y” button to an `Exit` action that ends the tutorial immediately.

```tsx
import Navigation from '@components/Utility/Navigation/Navigation';
import { ActionMap } from '@components/Utility/Navigation/types';
import Tutorial, { TutorialRef } from '@components/Complex/Tutorial/Tutorial';

const App = () => {
    // Declare tutorial ref to gain access to the component's methods
    let tutorialRef!: TutorialRef;

    // Define custom actions for tutorial navigation
    const customActions: ActionMap = {
        'tutorial-next': {
            // Map 'Enter' or Gamepad 'A' to advance
            key: { binds: ['ENTER'], type: ['press'] },
            button: { binds: ['face-button-down'], type: 'press' },
            callback: () => {
                if (tutorialRef.current() === 0) {
                    tutorialRef.tour();
                    return;
                } else if (tutorialRef.progress() === 100) {
                    tutorialRef.exit();
                    return;
                }

                tutorialRef.next()
            }
        },
        'tutorial-prev': {
            key: {binds: ['BACKSPACE'], type: ['press', 'hold']},
            button: {binds: ['face-button-right'], type: 'press'},
            callback: () => tutorialRef.previous()
        },
        'end-tutorial': {
            key: {binds: ['ESC'], type: ['press', 'hold']},
            button: {binds: ['face-button-top'], type: 'press'},
            callback: () => tutorialRef.exit()
        }
    };

    return (
        // Pass actions and attach ref to the Tutorial component
        <Navigation actions={customActions}>
            <Tutorial ref={tutorialRef}>
                {/* Steps */}
            </Tutorial>
        </Navigation>
    );
};
```

**Handling Input Conflicts:** If you have keys or buttons that are used for other actions in your UI, you can use the `pauseAction` method from the `Navigation` component to pause the actions that have key/button conflicts while the tutorial is active, and resume them when it’s not. This way you can ensure that the tutorial navigation doesn’t interfere with other interactions in your UI.

You can see an example of how to pause and resume actions in the Navigation documentation.

**Default Actions:** Alternatively, you can use the default `select` and `back` actions provided by the `Navigation` system, which are already mapped to common keys and buttons. In such case you will need to make sure that the `tutorialRef.element` is focused when the tutorial starts to ensure the actions are triggered correctly.

#### 2. Interactive Steps

Sometimes you don’t want the player to just click “Next”; you want them to perform an action (e.g., “Open the Inventory”). In this case, you can `pause()` the tutorial and use a `Navigation` action to `resume()` it.

```tsx
import Navigation, { NavigationRef } from '@components/Utility/Navigation/Navigation';
import { ActionMap } from '@components/Utility/Navigation/types';
import Tutorial, { TutorialRef } from '@components/Complex/Tutorial/Tutorial';

const InventoryTutorial = () => {
    // Declare refs for both Tutorial and Navigation components
    let tutorialRef!: TutorialRef;
    let navigationRef!: NavigationRef;

    // Provide a signal for showing the inventory step
    const [inventoryOpened, setInventoryOpened] = createSignal(false);

    // Define a method that will add the custom action to open inventory
    const addCustomAction = () => {
        navigationRef.addAction('open-inventory', {
            key: { binds: ['I'], type: ['press'] },
            button: { binds: ['playstation.options'], type: 'press' },
            callback: onTutorialInventoryOpen
        })
    }

    // Define a method that will remove the custom action once it's used
    const removeCustomAction = () => {
        navigationRef.removeAction('open-inventory');
    }

    // When the inventory is opened, resume the tutorial, move to the next step and remove the action.
    const onTutorialInventoryOpen = () => {
        setInventoryOpened(true);
        tutorialRef.resume(true); // resume and move to next step
        removeCustomAction();
    };

    return (
        <Navigation ref={navigationRef} actions={customActions}>
            { /* When reaching the inventory step, add the custom action and pause the tutorial */}
            <Tutorial ref={tutorialRef} onChange={(step) => {
                    if (step === 2) {
                        addCustomAction();
                        setTimeout(() => tutorialRef.pause(), 2000)
                    }
                }}>
                <Tutorial.Step order={1} title="Health" content="Watch your HP bar.">
                    <div class="hp-bar"></div>
                </Tutorial.Step>
                <Tutorial.Step order={2} title="Inventory" content="Press 'I' to open your bags.">
                    <div class="inventory-icon"></div>
                </Tutorial.Step>

                { /* Wrap the inventory with a signal to make it able to be shown/hidden */}
                <Show when={inventoryOpened()}>
                    <Tutorial.Step order={3} title="Items" content="You can use potions here." >
                        <div class="inventory"></div>
                    </Tutorial.Step>
                </Show>
            </Tutorial>
        </Navigation>
    );
};
```

In this example, when the user reaches step 2 of the tutorial, a custom action “open-inventory” is added to the `Navigation` system, allowing the user to open the inventory by pressing “I” or the corresponding gamepad button. The tutorial is paused to wait for the user’s interaction. Once the inventory is opened, the tutorial resumes and advances to the next step, while the custom action is removed to prevent further triggers.
