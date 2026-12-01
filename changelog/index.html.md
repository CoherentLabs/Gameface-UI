# Changelog

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/changelog/

## 5.2.0 Latest

### 🛠 Navigation Improvements

Navigation now integrates the spatial navigation changes from [coherent-gameface-interaction-manager 3.1.0](https://frontend-tools.coherent-labs.com/interaction-manager/changelog/).

- Feature Navigation.Area: Added the `onEdge` prop, called when navigation hits the edge of the area. Use it to move focus to another area - see Moving between areas.
- Feature Navigation: Added `setEdgeHandler` for setting or removing an area’s edge handler after it has mounted.
- Feature Navigation: `switchArea` accepts `{ direction, fallback }` options for focusing the element closest to where navigation enters the area.
- Change Navigation: `focusFirst`, `focusLast` and `switchArea` now return the focused element, or `null`. When nothing is focused, the navigation `scope` is no longer updated.

  **Note:**

  Requires `coherent-gameface-interaction-manager` 3.1.0 or later. Run `gameface-cli update` to pick up the changes. `Navigation` gets a minor bump, and every component that depends on it gets a patch bump.

## 5.1.2

- Fix Scroll: Clicking and holding on the scroll bar track no longer makes a small handle bounce endlessly around the cursor. The handle now stops under the cursor.
- Fix Scroll: Releasing the mouse outside the scroll bar now stops the click-and-hold scrolling.
- Fix Scroll: The scroll step for track clicks now shrinks back when the content gets shorter, instead of keeping the largest step it ever reached.

## 5.1.1

- Fix Components with navigation actions (`onAction`) no longer leak memory. Their action handlers were never removed from the event bus on unmount, so each unmounted component and its DOM stayed in memory.
- Fix Scroll: The `property-scroll` listener is now removed on unmount.
- Feature EventBus: `once` now returns a function that removes the listener, so a `once` listener that hasn’t fired yet can be cleaned up with `onCleanup(eventBus.once(...))`.

## 5.1.0

- New Added the Style TOM plugin and CSSTOM style runtime: a `style={{...}}` value driven by a signal (e.g. `` `${x()}px` ``) is now automatically rewritten at build time into the shape Gameface’s CSS Typed Object Model understands, so updating it at runtime skips the string parsing a plain `element.style` write would otherwise require on every change. `transform` strings (`translate()`, `scale()`, `rotate()`, `skewX()`, `skewY()`) get the same treatment. No changes needed to existing components - this only affects the small set of properties Gameface documents as CSSTOM-eligible; everything else keeps working exactly as before.
- New Added an optional dev-server report listing the dynamic styles the Style TOM plugin couldn’t rewrite, with the reason and a suggested fix for each.

## 5.0.0

### ⚠️ Breaking Changes

- Breaking Change `Icon` and `BackgroundImage` were removed. Use Image instead. See Migrating from Icon and BackgroundImage.
- Breaking Change Adding an icon is now done via `Image.icons.*` (previously `Icon.*`). Dot paths now start at `src/assets` instead of `src/assets/icons`, so existing paths gain an `icons.` prefix.
- Breaking Change `Image` renders a `div` background, so there is no load-error fallback. The default size is also `3.5rem` square unless you set dimensions.
- Breaking Change MaskImage no longer accepts the undocumented `onAction`, `anchor`, and `refObject` props.

### Texture atlases

- New `Image.folder.name` can now be packed into texture atlases at build time.
- New The plugin groups images by view, builds sheet PNGs, and resolves them automatically at runtime.
- New Atlas behavior is configured in `vite.config.mts` and reported in the build output. See Images and texture atlases.

### Component changes

- Feature Image: Added `options` for `size`, `position`, and `repeat`, plus child support.
- Feature Image: Dot paths are type-checked and autocomplete is generated from `src/assets`.

## 4.2.0

- New Added the Chart component family for HUD data visualisation: Pie, Donut, Bar, Line, Area and Spider. All of them share one data model, palette, animation system and set of slots.
- Feature Added the shared Chart slots - `Chart.Legend`, `Chart.Tooltip`, `Chart.Labels`, `Chart.XAxis`, `Chart.YAxis` and `Chart.Grid`. All are opt-in.
- Feature Charts tween between data sets when given an `animation` prop. Without one, a chart does no per-frame work.
- Feature Hover, tooltip and click are opt-in through the `interactive` prop, using native SVG hit-testing or a single overlay that resolves the hovered point mathematically.

## 4.1.0

- New Added Trackers component for rendering many per-entity UI markers - nameplates, minimap blips, damage numbers - that update position every frame without going through Solid’s reactivity. Each tracked entity gets one DOM node, built once; later updates just move, hide, or show it.
- Feature Added Trackers.Item slot for defining an individual tracked entity inside a `Trackers` container.
- Feature Added `updateTrackers` method for moving, hiding, or showing tracked items directly from JavaScript - pass a single update or a batch of them in one call.
- Feature Trackers.Item: added `scale` and `rotate` props, composed into the same transform `Trackers` already uses for positioning.
- Feature Tracked items can also be moved directly from the engine, by triggering a `trackers:<id>` event - see Move item from the engine.

## 4.0.0

### ⚠️ Breaking Changes

- Breaking Change A view is now just a folder holding a component named after it - `src/views/hud/Hud.tsx`. The `index.html`, `index.tsx` and `index.css` files each view used to carry are gone; the HTML document and the code that renders the component into it are generated in development and in the production build alike. See Creating a View.

  To migrate an existing view, delete its `index.html` and `index.tsx`, and rename `index.css` to `global.scss` (or `global.css`). Make sure the component file is named after its folder - `menu/Menu.tsx`, `chart-playground/ChartPlayground.tsx`; case and separators are ignored, but a folder with no matching component is no longer served or built.

- Breaking Change Global styles shared by every view now live in `src/views/global.scss`, which is applied before each view’s own `global.scss` and before its module styles. The boilerplate uses it for the root font size and to make the body fill the viewport, so those rules no longer need repeating per view. See Styling a View.

### Development server

- New Opening `http://localhost:3000` now lists every view in `src/views` with a link to it, instead of showing nothing. The page renders in the browser and inside `Player.exe`, so you can point the player at the root URL and switch views without restarting it.
- Feature The trailing slash is no longer required when opening a view. `http://localhost:3000/hud` works the same as `http://localhost:3000/hud/`, in development and in `vite preview`.

### Component fixes

- Fix Icon: The `fill` prop had no effect - the class it applies was missing from the component’s stylesheet, so an icon marked `fill` kept rendering at the default size instead of filling its container.
- Fix Icon: The default size no longer squashes icons into a square. `height` is `auto` instead of a fixed `2.5rem`, so a non-square icon keeps its aspect ratio at the default `2.5rem` width.

## 3.3.0

- New Added the `@recipes` path alias, so a recipe can be imported as `@recipes/SegmentedProgressBar/SegmentedProgressBar` instead of a relative path. Browse the available recipes in Community Recipes.

## 3.2.1

- Fix Icon: Icon and folder names are no longer restricted to valid JavaScript identifiers. Separators such as `-`, `_` and spaces are now converted to camelCase, so `hud icons/round-star.svg` becomes `<Icon.hudIcons.roundStar />`. Names that cannot produce a usable key - ones with no letters or digits at all, or ones starting with a digit - now fail the icon generation with a descriptive error instead of emitting invalid TypeScript.

## 3.2.0

- New Components are now versioned individually, independent of the library version. A fix to `Slider` bumps `Slider` and nothing else, so you can pick up an improvement to one component without pulling in unrelated changes across your UI. See Updating components for how to update everything at once, or one component at a time.

## 3.1.0

- Feature Dropdown: Exposed `toggle` method in the `ref` to programmatically open/close the dropdown.
- Feature Dropdown: Added a `multiple` prop that allows selecting several options at once. When enabled, the dropdown stays open while selecting, clicking a selected option deselects it, and `onChange` returns an array of the selected values. The exposed `ref` gains a `selectedValues` accessor and a `deselectOption` method.
- Feature Slider: Added an `onChangeEnd` prop that fires once the user finishes interacting with the slider (e.g. on mouse release), useful for committing the final value.
- New Added TwoHandleSlider component for selecting a numeric range with a lower (start) and an upper (end) handle.
- Feature Added `Track`, `Fill`, `Thumb`, `Handle` and `Grid` slots for the TwoHandleSlider component.
- Feature Slider & TextSlider: The `value` prop is now reactive - updating it externally moves the slider (two-way binding).
- Feature Dropdown: Added a `value` prop that controls and sets the selection. It is reactive - updating it externally changes the selection (two-way binding) - accepts an array in `multiple` mode, and takes precedence over the `selected` prop on `Dropdown.Option`.
- Feature Slider: Exposed a `stepValue` method in the `ref` to step the value up or down by the `step` amount programmatically.
- Feature Dropdown: The dropdown trigger now spans the full width (`100%`) of the dropdown component, making it easier to restyle.
- Feature Slider & TextSlider: `onChange` now only fires when the value actually changes instead of on every mouse move.
- Feature Icon: Improved rendering performance by swapping directly to the fallback image on error instead of rendering a separate fallback component.
- Feature TextInput, PasswordInput & NumberInput: Added a `delay` prop that debounces the `onChange` callback by the given amount in milliseconds.
- Fix NumberInput: The `value` prop is now reactive — updating it is reflected in the input (two-way binding), matching the other input components.
- Fix ToggleButton: Make the `<ToggleButton.Indicator>` scale off the size of the `<ToggleButton.Control>` element instead of the indicator’s size. This ensures that the indicator scales correctly when the button size changes.

## 3.0.1

### 🛠 Navigation Improvements

- Fix Navigation: `callback` in the `ActionCfg` type is now optional. Overriding a default action with only key/button bindings no longer requires passing an empty callback or a redundant `global` flag.
- Feature Navigation: `addAction` now warns at runtime when the provided config has no `callback` and no `global: true`, or no `key`/`button` binding, as such an action would be unreachable or produce no effect.

## 3.0.0

### ⚠️ Breaking Changes

- Breaking Change Removed default `width` and `height` styles from Relative component to avoid unexpected behavior. Now, the `Relative` component will only take up as much space as its content requires unless dimensions are explicitly set through styles or classes.
- Breaking Change Removed the `<div>` wrapper from the Tab component to avoid unexpected layout behavior. Now, the `Tab` component will render its content directly without an additional wrapper element. This change may affect styling and layout, so please review your usage of the `Tab` component and adjust styles accordingly.

### ✨ New View UI

- New Added a new sample `Inventory UI` prototype view at `src/views/inventory`. It can be accessed by navigating to `/inventory` in the development server.
- New Added new assets related to the `Inventory UI` (icons & font).

  **Asset Credits:**

  The “Cinzel” font is provided by Google Fonts under the SIL Open Font License. The UI icons are provided by [game-icons.net](https://game-icons.net) under the CC BY 3.0 license.

### 🛠 Component Enhancements

- Feature Added `center` prop to the Absolute component for easily centering content.
- Feature Added dot-notation access for Column sizes. This allows you to use specific `Column` sizes without needing to import each one separately. For example, you can now write `<Column.Six />` instead of `<Column6 />`.

  **Caution:**

  The previous method of importing individual size components is still supported for backward compatibility. You can continue using `<Column1>`, `<Column2>`, etc., as before.

- Feature Added `fill` prop to the Icon & Image components allowing them to fill the space of their parent containers.
- Fix Icon: Fixed typescript types suggestion for the component’s props.
- Feature Added `width` and `height` props to the Block component for easier size customization when prototyping.
- Feature Added dot-notation access for the Top, Content, and Bottom components within the Layout component. You can now write `<Layout.Top>`, `<Layout.Content>`, and `<Layout.Bottom>` without needing to import them separately.

  **Caution:**

  The previous method of importing these components individually is still supported for backward compatibility. You can continue using `<Top>`, `<Content>`, and `<Bottom>` as before.

## 2.1.0

- Feature Added `Grid.Tile` slot for the Grid. This allows you to use the `GridTile` component without importing it separately. You can now write `<Grid.Tile row={1} col={1}>` instead of `<GridTile row={1} col={1}>`.

  **Caution:**

  The previous method of importing `GridTile` separately is still supported for backward compatibility. You can continue using `<GridTile>` as before if you prefer.

- Feature Added `gap`, `row-gap`, and `column-gap` props to the Flex & Grid components.

  **Caution:**

  These properties are supported in Gameface 2.2 and later versions.

- Feature Added `row-class`, `column-class`, `row-style`, and `column-style` props to the Grid component for customizing the styles of internal row and column wrappers.
- Fix Dropdown: Fixed content inside `Dropdown.Trigger` not being vertically centered.

## 2.0.0

### ⚠️ Breaking Changes

- Breaking Change The `ref` prop on layout components (Absolute, Flex, Block, etc.) that don’t have any other methods or properties now exposes the DOM node directly. You no longer need to access the `.element` property.\
  Affected components: Absolute, Block, Bottom, Column, Content, Flex, Grid, GridTile, Layout, Layout3D, List, Relative, Row, TabLink, Tab, Top, Transform, BackgroundImage, MaskImage.

### ✨ New Features

- New **Navigation** - Introduced a new utility component for handling spatial navigation, gamepad/keyboard interactions and focus management.
- Feature **Added Navigation.Area slot** for grouping navigable components within the Navigation component.
- Feature **Custom Component Action Subscriptions:** Custom components can now subscribe to Navigation actions.

### 🛠 Component Enhancements

#### Navigation Support

The following components have been extended to support onAction and anchor props. They now respond to specific spatial navigation actions when placed inside a Navigation area:

Component | Props | Supported Actions
Button, RoundedButton | onAction anchor | —
Checkbox, Accordion | Props | select
Dropdown | Props | select back
NumberInput | Props | select back move-up/down
PasswordInput, TextInput | Props | select back
Radio, Segment, Stepper, Slider, TextSlider | Props | move-left/right
XYSlider, Scroll | Props | pan
Tooltip | Props | back
TextBlock, InlineTextBlock, Modal | onAction anchor | —
Keybind | Props | select
ColorPicker, RadialMenu, Carousel, Tutorial | onAction anchor | —

#### Component improvements and fixes

- New Toast: Added `dismiss` argument to the body function for programmatically closing a toast.
- New Tutorial: Added `onStart` and `onEnd` props for adding a logic when the tutorial starts or ends.
- New Modal: Forbid any mouse events outside the modal when there is a `Modal.Overlay`.
- Fix Checkbox: Fixed an issue where the `onChange` handler was called on component mount.
- Fix ToggleButton: Fixed `checked` prop not reacting to signal state changes.
- Fix Slider & XYSlider: Fixed drag event not cleaning up if component unmounts during dragging.

### 📖 New Guides

- New List - Provide a guide on how to initialize list items as navigable elements within a Navigation area.
- New GridTile - Provide a guide on how to initialize grid tiles as navigable elements within a Navigation area.
- New Keybinds - Provide an extended overview on gamepad support.
- New ColorPicker - Provide a step by step guide on how to enable navigation support for the component.
- New RadialMenu - Provide a step by step guide on how to enable navigation support for the component.
- New Carousel - Provide a step by step guide on different ways to enable navigation for the component.
- New Tutorial - Provide a step by step guide on different ways to enable navigation for the component.
- New Toast - Provide a guide on how to close a toast programmatically.

## 1.2.0

New Added Icon component.

New Added gamepad button images to the `src/assets/icons/` folder. The icons can be used with the new Icon component.

Feature Added an automatic script that runs with the development server for updating the Icon component’s type whenever new images are added to the `src/assets/icons` directory.

## 1.1.0

New Added Tutorial component.

Feature Added `Tutorial.Step` slot for the Tutorial component.

New Added an optional tutorial to the Menu UI at `src/views/menu`

## 1.0.12

New Added RadialMenu component.

Feature Added `RadialMenu.Item` slot for the RadialMenu component.

Feature Added `RadialMenu.Selector` slot for customizing the colored wedge and active slice of the RadialMenu.

Feature Added `RadialMenu.Content` slot for displaying static elements inside the center of the RadialMenu.

Feature Added `RadialMenu.Indicator` slot for rendering the rotating highlight arc that follows the currently selected item in the RadialMenu.

Feature Added `RadialMenu.Icon` slot for displaying a customizable pointer icon inside the indicator of the RadialMenu.

## 1.0.11

New Added Progress.Bar component.

Feature Added `Progress.Bar.Fill` slot for the Progress.Bar component.

New Added Progress.Circle component.

Feature Added `Progress.Circle.Fill`, `Progress.Circle.Outline`, and `Progress.Circle.Text` slots for the Progress.Circle component.

## 1.0.10

New Added a guide on how to work with the state of a component.

Feature Added an option for the Image, LiveView, BackgroundImage, and MaskImage to fill its container. The option can be enabled through the `fill` prop.

Feature

Top, Content and Bottom: added `basis` prop to set the `flex-basis` as a percentage. Allowing for quick layout customization.

Feature The size of the ColorPicker can now be changed through its `size` prop. Available sizes are: `S`, `M`, `L`, and `XL`.

Fix Dropdown: fixed dropdown trigger displaying the value of an option and not the content related to it.

Fix Dropdown: fixed dropdown options causing overflow when not visible.

Change Dropdown: make dropdown options invert their position when not enough space. Exposed `inverted-class` prop to customize the inverted state.

Fix Dropdown: fixed `onChange` not triggering when the changed option’s value is `""`.

Feature Scroll: Expose the inner html element of the scroll’s content with a `ref`.

## 1.0.9

New Added Keybinds component.

New Added Keybind component.

## 1.0.8

New Added Tooltip component for displaying informative tooltips.

New Added Toast component for displaying popups.

Change **Modal: The component has been moved from `src/components/Basic/Modal` to `src/components/Feedback/Modal` folder!**

## 1.0.7

New Revamped the default Menu UI at `src/views/menu`.

Feature Modal: added `onOpen` and `onClose` props.

Feature Tabs: `onBeforeTabChange` can now return `false` to cancel the switch. The handler now receives **both** the current and next tab.

Feature Segment: added `class-selected` prop for customizing its selected state.

Change Button: adjusted size scale (S/M/L are slightly smaller).

Fix Slider: fixed rounding issues with fractional values.

Fix Layout / Top, Content, Bottom: components now stretch to the container and fill remaining space. (Also applies to Content and Bottom.)

Fix Input components: dimensions are now easily customizable.

Fix Prevented `onChange` from firing on mount for Segment, Dropdown, ToggleButton, and XYSlider.

Fix Scroll: prevented `onScroll` from firing on mount.

## 1.0.6

New Added Carousel component.

Feature Added `Carousel.Items`, `Carousel.Pagination`, `Carousel.Next`, `Carousel.Prev` components for the Carousel component.

Feature Added `Carousel.Item` slot for the Carousel.Items component.

## 1.0.5

New Added List component.

Feature Added `Item` slot for the List component.

Feature Added `Icon` slots for the List.Icon component.

## 1.0.4

New Added Modal component.

Feature Added `Overlay` and `Window` slots for the Modal component.

## 1.0.3

New Added Pagination component.

Feature Added `Control`, and `Item` slots for the Pagination component.

## 1.0.2

New Added TextInput component.

New Added PasswordInput component.

New Added NumberInput component.

Feature Added `Before`, `After`, `Input` and `Placeholder` slots for the TextInput component.

Feature Added `Before`, `After`, `Input` and `VisibilityButton` slots for the PasswordInput component.

Feature Added `IncreaseControl`, `DecreaseControl`, `Input` and `Placeholder` slots for the NumberInput component.

## 1.0.1

New Added ColorPicker component for advanced color selection and manipulation.

New Added Accordion component.

Feature Added `Panel`, `Heading`, `Icon` and `Body` slots for the Accordion component.

## 1.0.0

New Added support for slots in components, allowing for more flexible and reusable component structures.

New Added Checkbox component.

New Added Radio component.

New Added ToggleButton component.

New Added Dropdown component.

New Added Stepper component.

New Added Segment component.

New Added Slider component.

New Added TextSlider component.

New Added XYSlider component.

Feature Added `Indicator` slot for the Segment component.

Feature Added Segment.Button slot for the `Segment` component to create segment options.

Feature Added `Track`, `Fill`, `Thumb`, `Handle` and `Grid` slots for the Slider component.

Feature Added `Track`, `Fill`, `Thumb`, `Handle` and `Grid` slots for the TextSlider component.

Feature Added `Background` and `Handle` slots for the XYSlider component.

Feature Added `Content`, `Bar` and `Handle` slots for the Scroll component.

Feature Added `Label`, `Control` and `Indicator` slots for the Checkbox component for easier customization.

Feature Added Radio.Button slot for the `Radio` component to create radio options.

Feature Added `Radio.ButtonLabel`, `Radio.ButtonControl` and `Radio.ButtonIndicator` for the Radio.Button slot to customize the radio button’s appearance and behavior.

Feature Added `LabelLeft`, `LabelRight`, `Handle`, `Control` and `Indicator` slots for the ToggleButton component for easier customization.

Feature Introduced `Dropdown.Trigger`, `Dropdown.Placeholder`, `Dropdown.Icon`, `Dropdown.Track`, and `Dropdown.Handle` slots for the Dropdown component, enabling enhanced customization of its appearance and behavior.

Feature Added the Dropdown.Options slot to the `Dropdown` component for creating dropdown options.

Feature Introduced `Dropdown.Option` within the Dropdown.Options slot to allow customization of individual dropdown options.

Feature Added the `Stepper.Control` slot to the Stepper component, allowing for greater customization of its design and functionality.

Feature Introduced the Stepper.Items slot to the `Stepper` component for defining stepper items.

Feature Introduced the `Stepper.Item` slot within Stepper.Items to allow the definition and customization of individual stepper items.

Feature Added a custom ESLint plugin to the main Gameface UI repository to alert developers when component slots are misused or do not adhere to the defined specifications.

Feature Added an option to use `attr:` for adding attributes to GamefaceUI components.

Fix Fixed reactivity in `componentStyles`.

Fix Fixed `Transform` component reactivity.

Fix Resolved an issue where clicking on the track did not move the scroll handle properly in the Scroll component.

Fix Resolved an issue where the scroll handle did not resize correctly when the scroll content’s size changed in the Scroll component.

## 0.0.1-beta

New GamefaceUI’s initial release.

New Core components for building intuitive game user interfaces.

New Seamless integration with the SolidJS framework for reactive and efficient UI development.

New Detailed documentation to help you get started quickly.

Feature Support for using SVGs as SolidJS components.

Feature Introduced a Vite plugin to optimize and transform UI source code for Gameface.

Feature Added a Vite plugin to convert `style` properties to `class`, enhancing performance by reducing inline styles and leveraging CSS for better caching and reusability.

Feature Simplified importing of UI assets with a new mechanism.
