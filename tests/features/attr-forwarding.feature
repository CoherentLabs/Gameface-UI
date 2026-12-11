Feature: Attribute forwarding

  Scenario: An attr:* added to a Tooltip after mount lands on its wrapper
    Given a Tooltip whose attributes come from a store
    When an attr:* is added to the store after mount
    Then the tooltip wrapper has the attribute

  Scenario: An attr:* added to a Carousel.Pagination after mount lands on its root
    Given a Carousel.Pagination whose attributes come from a store
    When an attr:* is added to the store after mount
    Then the pagination root has the attribute

  Scenario: Components keep their own class when a store is spread onto them
    Given components whose props come from a spread store
    Then each component's root has its own class as well as the class from the store

  Scenario: Scroll keeps its gamepad scrolling when a store is spread onto it
    Given a Scroll inside a Navigation whose props come from a spread store
    When the Scroll is focused and the right stick is pushed down
    Then the Scroll content scrolls down

  Scenario: Components keep their own styles when a store is spread onto them
    Given an XYSlider, a Flex with a gap and a MaskImage whose props come from a spread store
    Then each component's root has its own inline styles as well as its class

  Scenario: A layout component's own class follows a plain expression
    Given a layout component whose componentClasses is a plain expression on a signal
    When the signal changes
    Then the root's class changes with it

  Scenario: A List.Item's class is applied once
    Given a List.Item with class "p-list-item"
    Then its root has "p-list-item" exactly once
