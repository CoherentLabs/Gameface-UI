Feature: Project templates

  @manual
  Scenario: The views page lists the views of every template
    Given the dev server runs with the Starter template
    When the views page is opened
    Then it lists Blank's hello-world and Starter's hud, inventory and menu, with Starter marked active

  @manual
  Scenario: Opening a view of another template switches to that template
    Given the dev server runs with the Starter template
    When hello-world is opened from the views page
    Then the dev server switches to Blank and hello-world renders

  @manual
  Scenario: A view in src/views is served next to the active template
    Given a view in src/views
    When the views page is opened
    Then that view is listed and opens

  @manual
  Scenario: A src/views view replaced by the active template is marked
    Given a view in src/views with the same name as a view of the active template
    When the views page is opened
    Then both are listed, the template's view opens, and the src/views one is marked replaced with no link

  @manual
  Scenario: The dev server starts with the template given on the command line
    When the dev server starts with --mode blank
    Then the views page marks Blank active

  @manual
  Scenario: A build holds the views of one template
    When the project is built with --mode blank
    Then dist holds hello-world and none of Starter's views

  @manual
  Scenario: The export writes the boilerplate and every template
    When the templates are exported to a new folder
    Then the folder holds boilerplate/src with no views besides views/global.scss and no recipes
    And it holds templates/blank/template.json and templates/starter/template.json, each next to its src folder

  @manual
  Scenario: A project made from the export builds
    Given the boilerplate with a template's src copied over it
    When the project is built
    Then it builds with that template's views

  @manual
  Scenario: The export writes to dist-editor without --force when it is named
    Given dist-editor holds files
    When the templates are exported with -p dist-editor
    Then the export replaces them without asking for --force

  @manual
  Scenario: The export stops on a folder that is not empty
    Given a folder that holds files
    When the templates are exported there without --force
    Then the export stops with an error and the files are untouched

  @manual
  Scenario: The export empties a folder that is not empty with --force
    Given a folder that holds a file named notes.txt
    When the templates are exported there with --force
    Then notes.txt is gone and the folder holds only boilerplate and templates

  @manual
  Scenario: The export refuses the repo's own folders
    When the templates are exported to src with --force
    Then the export stops with an error and src is untouched

  @manual
  Scenario: The export refuses ignored folders inside the repo
    When the templates are exported to node_modules with --force
    Then the export stops with an error and node_modules is untouched

  @manual
  Scenario: Every template View has a preview the editor can show
    When the previews are rendered with npm run render-editor-previews
    Then templates/<id>/previews holds a PNG of each View in templates/<id>/src/views, as the Player shows it
    And each template.json's image names one of its previews, and the export ships the previews
