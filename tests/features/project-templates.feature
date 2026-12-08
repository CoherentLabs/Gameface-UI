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
  Scenario: A build holds the views of one template
    When the project is built with TEMPLATE=blank
    Then dist holds hello-world and none of Starter's views

  @manual
  Scenario: The export writes the boilerplate and every template
    When the templates are exported to a new folder
    Then the folder holds boilerplate/src with no views besides views/global.scss and no recipes
    And it holds templates/blank/template.json and templates/starter/template.json, each next to its src folder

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
  Scenario: The test build uses Starter whatever template is set
    Given TEMPLATE is set to blank
    When the test build runs
    Then it builds, with the test fixtures' Starter assets resolved
