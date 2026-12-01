# Gameface UI tests

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/docs/concepts/tests/

The GamefaceUI template comes with a complete end-to-end testing setup using the [gameface-e2e](http://frontend-tools.coherent-labs.com/e2e/getting-started) testing framework, purpose-built for testing Gameface-based UIs.

This setup is designed to validate that all components and views behave as expected and to catch regressions during development. It includes coverage for key aspects like user interactions, state handling, and visual consistency.

The existing structure is modular and extensible - allowing you to easily add new tests for any custom components or features you build for your game UI. Shared utilities and a consistent test organization make it straightforward to maintain and scale your test suite over time.

All tests are located under the `/tests` directory, which is organized as follows:

- **Directorytests**
  - gameface-e2e-config.js
  - **Directoryshared**
    - accordion-selectors.json
    - …
  - **Directoryspecs**
    - accordion.spec.js
    - …
  - **Directorysrc**
    - **Directoryviews**
      - global.scss
      - **Directorycomponents-e2e**
        - ComponentsE2e.tsx
        - ComponentsE2e.module.scss
    - **Directorycomponents**
      - **DirectoryAccordion**
        - AccordionTest.tsx
      - …
    - …
  - …

Here is a brief overview of the key directories:

- **`/tests/shared`**: Contains shared selectors and utilities used across multiple tests.
- **`/tests/specs`**: Contains individual test specifications, each typically corresponding to a specific component or feature.
- **`/tests/src`**: Contains the source code for the components and views that are being tested. This includes both the component implementations and their corresponding test files.
- **`/tests/src/views/components-e2e`**: Contains the main entry point for the e2e tests. It is a view like any other, so it is just the `ComponentsE2e.tsx` component and its styles - the HTML document around it is generated.
- **`/tests/gameface-e2e-config.js`**: The configuration file for the gameface-e2e testing framework, which sets up the environment and specifies how tests should be run.

## Running the tests

To run the tests, you’ll first need to have Gameface’s `Player.exe` available on your machine. Once that’s in place, there are two ways to run the tests from the command line:

### Inline the Player.exe path in the command

You can run the tests by directly passing the path to `Player.exe` as an environment variable in the command line. From the root directory of the Gameface UI project, run:

```bash
npx cross-env GAMEFACE_PATH={absolute_or_relative_path_to_Player.exe} npm run test
```

**Note:** The `{absolute_or_relative_path_to_Player.exe}` should be replaced with the actual path to the `Player.exe` file on your system without the curly braces. For example - `GAMEFACE_PATH=C:/Gameface/Player/Player.exe`.

This command sets the `GAMEFACE_PATH` environment variable, which tells the test runner where to find the `Player.exe`. While both absolute and relative paths are accepted, using an absolute path is recommended to prevent issues related to incorrect path resolution. If you use a relative path, it should be relative to the root of the Gameface UI project.

### Using .env file recommended

If you run tests frequently, configuring the path via a `.env` file can be more convenient. Create a `.env` file in the root of the Gameface UI project with the following content:

```bash
GAMEFACE_PATH={absolute_or_relative_path_to_Player.exe}
```

Once this file is in place, you can simply run:

```bash
npm run test
```

**Dependencies:** Make sure you have run `npm i` in the root of the project before running the tests to install all required dependencies.

**Port Conflict:** If a dev server is already running on port `3000`, the Gameface Player may fail to open and run the tests. Close any open dev servers first, manually or with a tool like `npx kill-port 3000`.

## Running single test .spec file

To execute a specific test file, edit the `gameface-e2e-config.js` file and set the tests property to point to your desired `.spec.js` file:

```javascript
module.exports = {
  tests: "tests/specs/my-tests.spec.js",
};
```

This will limit the test run to only the specified file.

## Adding new tests

To add new tests to your Gameface UI project, follow these steps:

1. **Create a new test specification**: Inside the `/tests/specs` directory, create a new file for your test. The file should follow the naming convention of `<component-name>.spec.js` or `<feature-name>.spec.js`.
2. **Write the test**: In the newly created file, write your test using the gameface-e2e framework. You can use existing tests as a reference for structure and syntax.
3. **Add shared utilities**: If your test requires shared selectors or utilities, you can create or update files in the `/tests/shared` directory. This allows you to reuse code across multiple tests.
4. **Update the component source**: If you are testing a new or modified component, ensure that the component’s source code is located in the `/tests/src/components` directory. You can create a new directory for your component if it doesn’t already exist.
5. **Add the component to the test view**: To make your component visible in the test environment, add a new tab or section in `/tests/src/views/components-e2e/ComponentsE2e.tsx`. This ensures your component is properly rendered and testable during development.
6. **Run the tests**: After adding your test, you can run the entire test suite to ensure everything works correctly. Refer to the section below on how to run the tests.

## Developing & Debugging the test view

The test view serves as a live playground for testing and debugging components visually. Its located in `/tests/src/views/components-e2e`.

To launch the test view in development mode, run the following command from the root of your Gameface UI project:

```bash
npm run dev:host
```

This will start a development server and make the test view available at `http://localhost:3000/components-e2e`. To preview and interact with the test view inside `Player.exe`, launch it with the URL as a parameter - `url=http://localhost:3000/components-e2e`.
