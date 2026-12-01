# Importing assets and components

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/docs/concepts/assets/

The GamefaceUI template provides dedicated folders for storing all asset files and components used in UI creation. It is essential to place your components and assets in these folders because the template project is configured to support alias imports in `.tsx` files using the `@...` syntax.

## Aliases

Folder | Alias
`/src/assets/` | `@assets`
`/src/components/` | `@components`
`/src/custom-components/` | `@custom-components`

## Using Alias Imports

Consider the following folder structure:

- **Directorysrc**
  - **Directoryassets**
    - logo.png
  - **Directorycomponents**
    - **DirectoryBasic**
      - **DirectoryBlock**
        - Block.tsx
    - …
  - **Directorycustom-components**
    - **DirectoryMyComponent**
      - MyComponent.tsx
  - **Directoryviews**
    - **Directoryhud**
      - Hud.tsx
    - …
  - …

To import `logo.png`, `Block.tsx`, and `MyComponent.tsx` in `Hud.tsx`, you can write:

```jsx
import Block from '@components/Block/Block';
import MyComponent from '@custom-components/MyComponent/MyComponent';
import Logo from '@assets/logo.png';

const Hud = () => {
  return (
    <Block>
      <img src={Logo} />
      <MyComponent />
    </Block>
  );
};
```

## Benefits of alias imports

Alias imports enhance code readability and maintainability by replacing lengthy relative paths like `../../../assets/logo.png` with shorter, more intuitive paths such as `@assets/logo.png`. This approach simplifies navigation and minimizes errors during refactoring or file relocation.

Additionally, aliases promote consistency across the project, particularly in large codebases with deeply nested directories. They make it easier to locate and import files without worrying about the complexity of relative path calculations.
