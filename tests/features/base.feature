Feature: Base component

  Scenario: Components keep their own class when a store is spread onto them
    Given components whose props come from a spread store
    Then each component's root has its own class as well as the class from the store

  Scenario: Components keep their own styles when a store is spread onto them
    Given an XYSlider, a Flex with a gap and a MaskImage whose props come from a spread store
    Then each component's root has its own inline styles as well as its class

  Scenario: Scroll keeps its gamepad scrolling when a store is spread onto it
    Given a Scroll inside a Navigation whose props come from a spread store
    When the Scroll is focused and the right stick is pushed down
    Then the Scroll content scrolls down

  Scenario: A layout component's own class follows a plain expression
    Given a layout component whose componentClasses is a plain expression on a signal
    When the signal changes
    Then the root's class changes with it
