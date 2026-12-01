# Icon

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/media/icon/

**Replaced by Image:**

`Icon` has been removed from the boilerplate. `Image` offers the same dot-path syntax over the whole `src/assets` folder:

```diff
<Icon.gamepad.xbox.a />
<Image.icons.gamepad.xbox.a />
```

`Icon` keys started at `src/assets/icons`, so an `icons.` segment appears at the front. Two behavioural differences: `Image` renders a `div` with a background rather than an `<img>`, so there is no load-error fallback, but a mistyped path is now a build error instead of a missing image at runtime. See the migration guide.

The `Icon` component provides a structured, auto-generated way to render your UI icons. Unlike standard images, it maps your `src/assets/icons` directory into a nested component tree, allowing you to access icons via dot notation.

## Installation

**Available in Gameface UI projects only:**

`Icon` comes with the boilerplate and cannot be added to an existing project with the CLI. It depends on a generated type file and an icon-generation script that only exist in the full template, so an installed copy would not build.

To use it, start from the boilerplate. The CLI documentation explains this in [components that need a full Gameface project](https://frontend-tools.coherent-labs.com/gameface-cli/getting-started/existing-projects/#components-that-need-a-full-gameface-project).

## Usage

The `Icon` component eliminates the need to manually import image files. Instead, it exposes your folder structure directly as a component object.

It works by scanning your `src/assets/icons` directory and generating a matching TypeScript definition. This means the component structure you use in code exactly mirrors your file system.

- **Directorysrc/assets/icons/**
  - **Directorygamepad**
    - **Directoryxbox**
      - a.png
      - b.png
      - x.png
      - y.png
  - **Directoryui**
    - alert.png
    - check.png
    - close.png

Because the component and types are auto-generated based on these files, you get full IntelliSense/Autocomplete support in your IDE. As you type `Icon.`, your editor will suggest the available folders and images (e.g., suggesting `gamepad` then `xbox` then `a`), preventing typos and invalid paths.

The above folder structure would be accessed like this:

```tsx
import { Icon } from '@components/Media/Icon/Icon';

const App = () => {
    return (
        <div class="controls">
            {/* Access icons directly via dot notation */}
            <Icon.gamepad.xbox.a />
            <Icon.gamepad.xbox.b class="icon-big" />
            <Icon.gamepad.xbox.x class="icon-big" />
            <Icon.gamepad.xbox.y style={{margin: '1vmax'}} />
            <Icon.ui.alert />
            <Icon.ui.check />
            <Icon.ui.close />
        </div>
    );
};

export default App;
```

The `Icon` component renders a standard `<img>` element with the appropriate `src` attribute pointing to the image file.

## Props

Prop Name | Type | Default | Description
`style` | `JSX.CSSProperties` | `{}` | Inline styles to apply directly to the component’s root element.
`class` | `string` | `""` | Additional CSS classes to apply to the component.
`fill` | `boolean` | `false` | Specifies if the component should fill its container by setting the `width` and `height` of the component to be 100%.

## Guide

### Adding New Icons

We have added some predefined icons (in the `src/assets/icons` directory) to get you started, but you can easily add your own custom icons.

To add a new icon to the component:

1. Drop the image file into `src/assets/icons/` (organize into subfolders as needed).
2. If you have an active development server, it should automatically detect the new file and typescript definitions will automatically update. If not, you can update the types manually by running the `npm run gen-icons` command in your terminal.
3. That’s it! The new icon will immediately be available to use within the `Icon` component and auto suggestions will appear in IntelliSense (e.g., `<Icon.newFolder.myIcon />`).

**Note:** It’s possible that you don’t see the new icon in Gameface immediately after adding it. If that happens, clear the cache (by pressing `ctrl + F5` in the Player) or restart the development server.

**File names:** File and folder names are converted to camelCase, so separators and special characters are fine: `ui/hud icons/round-star.png` becomes `<Icon.ui.hudIcons.roundStar />`. `-`, `_`, spaces and other punctuation may appear anywhere in the name and are collapsed away.

Ignoring any leading separators, a name must start with an English letter (a-z) - `2x.png` and `---.png` fail `npm run gen-icons` with an error explaining how to rename them. Non-ASCII characters are stripped, so `über.png` becomes `ber`, and a name made only of them (`日本.png`) fails.

### Handling Missing Icons (Fallback)

If an image in the icons directory that is referenced by the `Icon` components gets suddenly deleted or moved, the `Icon` component will automatically render a fallback placeholder icon instead of crashing your application.

However, if you directly reference a non-existent icon (e.g., `<Icon.nonExistent.icon />`), your application will fail. It’s the same as trying to reference a non-existent component.
