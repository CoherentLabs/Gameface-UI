Feature: Tutorial

  Scenario: A Spotlight slot shown after the tutorial mounts styles the highlight frame
    Given a running tutorial whose Tutorial.Spotlight is behind a condition that is off
    When the condition turns on
    Then the highlight frame has the Spotlight's class

  Scenario: An Overlay slot shown after the tutorial mounts styles the overlay
    Given a running tutorial whose Tutorial.Overlay is behind a condition that is off
    When the condition turns on
    Then the overlay has the Overlay's class

  Scenario: A ref on Tutorial.Spotlight gives the highlight frame
    Given a tutorial with a ref on Tutorial.Spotlight
    When a step is shown
    Then the ref's element is the highlight frame, with the frame's size
