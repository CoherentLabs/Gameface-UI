Feature: Attribute forwarding

  Scenario: An attr:* added to a Tooltip after mount lands on its wrapper
    Given a Tooltip whose attributes come from a store
    When an attr:* is added to the store after mount
    Then the tooltip wrapper has the attribute
