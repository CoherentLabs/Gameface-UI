# LiveView

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/media/live-view/

The `LiveView` component enables embedding dynamic textures rendered by the engine into the UI.

**Note:** For more details on live views, refer to our documentations:

- [Native](https://docs.coherent-labs.com/cpp-gameface/integration/optional_features/liveviews_native/)
- [Unreal](https://docs.coherent-labs.com/unreal-gameface/advanced-features/texturesinui/liveviews/)
- [Unity](https://docs.coherent-labs.com/unity-gameface/integration/optional_features/live_views_unity/)

## Installation

Every component ships with the boilerplate. If you are working in your own project, add `LiveView` with the [Gameface CLI](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/):

```bash
npx gameface-cli add LiveView
```

The CLI pulls in whatever `LiveView` depends on. To refresh an existing copy, update it instead.

## Usage

To render a live view in your UI, use the `LiveView` component as shown below:

```jsx
import LiveView from '@components/Media/LiveView/LiveView';

const App = () => {
    return (
        <LiveView src={'TextureRenderTarget2D\'/Game/LiveViews/LiveViewRT.LiveViewRT\''} style={{ width: '150px', height: '150px' }} />
    );
};

export default App;
```

### Styling the Component

You can style the `LiveView` component using either the `class` or `style` attribute.

For inline styles, pass an object with the desired properties. For example, you can set the `width` and `height` of the image as shown here.

However, for better performance, it is recommended to use the `class` attribute. To do this, create a CSS file with the desired styles and apply them to the `LiveView` component:

**MyLiveView.module.css:**

```css
.my-live-view {
    width: 150px;
    height: 150px;
}
```

```jsx
import LiveView from '@components/Media/LiveView/LiveView';
import styles from './MyLiveView.module.css';

const App = () => {
    return (
        <LiveView src={'TextureRenderTarget2D\'/Game/LiveViews/LiveViewRT.LiveViewRT\''} class={styles['my-live-view']} />
    );
};

export default App;
```

### Fill the container

To make the `LiveView` component fill its container, set the `fill` property to `true`. This will apply styles to ensure the image occupies the entire space of its parent element. This prop is useful when you want the image to just adapt to the size of its container.

```tsx
import LiveView from '@components/Media/LiveView/LiveView';
import MyImage from '@assets/my-image.png';

const App = () => {
    return (
        <div style={{ width: "10vmax", height: "10vmax" }}>
            <LiveView fill src={'TextureRenderTarget2D\'/Game/LiveViews/LiveViewRT.LiveViewRT\''} />
        </div>
    );
};

export default App;
```
