Feature: List

  Scenario: A List.Item's class is applied once
    Given a List.Item with class "list-item"
    Then its root has "list-item" exactly once
