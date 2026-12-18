Feature: Motion

  Scenario: useMotion finds the screen's motion from a child component
    Given a screen with a Motion root and a child that calls useMotion
    Then the child gets the screen's motion
    And useMotion outside any screen gets nothing

  Scenario: MotionShow mounts its child and plays create when it turns on
    Given a MotionShow that is off, around a GFUI component with attr:data-gf-id
    When it turns on
    Then the child is mounted at once and its create slot plays
    And the child is animating midway through the slot

  Scenario: MotionShow unmounts its child only after the exit animation
    Given a MotionShow that is on
    When it turns off
    Then the child is still mounted while its destroy slot plays
    And it is unmounted and released when the slot ends

  Scenario: Turning MotionShow on while it leaves reverses the exit
    Given a MotionShow that is on
    When it turns off and back on before the exit ends
    Then the same child stays mounted and create plays to reverse the exit

  Scenario: MotionShow unmounts its child even when its exit is interrupted
    Given a MotionShow that is on
    When it turns off and its exit is stopped before the end
    Then the child is unmounted right after the stop

  Scenario: Children mounted with the screen don't animate unless appear is set
    Given a MotionShow that is on when the screen mounts
    Then nothing plays
    And with appear, create plays

  Scenario: An already hidden child unmounts at once
    Given a MotionShow whose child has display none
    When it turns off
    Then the child is unmounted without playing anything

  Scenario: Elements with an editor id are released when Solid removes them
    Given a screen with a tagged and an untagged GFUI element inside a Show
    When the Show turns off
    Then only the tagged element is released from the motion

  Scenario: Elements are found by id while mounted, portal content included
    Given a GFUI element with an id rendered through a Portal inside a Show
    When a custom trigger plays on that id
    Then it finds the element
    When the Show turns off and the trigger plays again
    Then it finds nothing

  Scenario: A component instance's root is found by the screen that places it
    Given a component with its own motion whose root has attr:data-gf-iid
    When the screen plays a custom trigger on that instance id
    Then it finds the instance root

  Scenario: A screen element placed after a component with its own motion belongs to the screen
    Given a component with its own Motion root, followed by an element with attr:data-gf-id, a child that calls useMotion and a MotionShow in the screen
    When the screen and the component play a custom trigger on that id
    Then the screen finds the element and the component does not
    And useMotion gets the screen's motion
    And the MotionShow plays through the screen's motion

  Scenario: Native elements register through the motionTarget ref
    Given a native element with data-gf-id and ref={motionTarget}
    When a custom trigger plays on that id
    Then it finds the element

  Scenario: A Spawner item plays show, hides before removal and shows again when reused
    Given a Spawner with a pool of 1 whose template wraps an element in MotionItem with useSpawnerItem()
    When an item is spawned
    Then the element plays its show slot
    When the item is removed
    Then the item stays while the element plays its hide slot
    And its pooled element goes idle when the slot ends
    When another item is spawned
    Then the same element is reused and plays its show slot again

  Scenario: A toast plays show when created and hides before removal
    Given a toast whose body wraps an element in MotionItem with useToastItem()
    When the toast is created
    Then the element plays its show slot
    When the toast is dismissed
    Then the toast stays while the element plays its hide slot
    And it is removed when the slot ends

  Scenario: gf-visible hides only after the hide slot ends
    Given an element bound with data-bind-gf-visible to a model field that is true
    When the field turns false
    Then the element stays displayed while its hide slot plays
    And it gets display none when the slot ends
    When the field turns true
    Then the element is displayed again

  Scenario: gf-shown keeps the space
    Given an element bound with data-bind-gf-shown to a model field that is true
    When the field turns false
    Then the element stays visible while its hide slot plays
    And it gets visibility hidden, never display none, when the slot ends
    When the field turns true
    Then the element is visible again

  Scenario: gf-visible still hides when its hide is interrupted
    Given an element bound with data-bind-gf-visible to a model field that is true
    When the field turns false and the hide is stopped before it ends
    Then the element gets display none

  Scenario: gf-visible on a component instance plays the placing screen's slots
    Given a component with its own Motion placed in a screen, its root bound with data-bind-gf-visible
    And the screen's motion data has a hide slot for the instance id
    When the field turns false
    Then the screen's hide plays on the instance root

  Scenario: Portal content finds its screen's motion through data-gf-owner
    Given a screen Motion with attr:data-gf-id and a native element portaled into a container whose data-gf-owner is that id
    When the element's motion is looked up
    Then it is the screen's motion

  Scenario: gf-visible reverses the hide when the field turns true again
    Given an element bound with data-bind-gf-visible to a model field that is true
    When the field turns false and back to true before the hide ends
    Then the hide reverses and the element is never hidden

  Scenario: gf-visible works on a GFUI component through attr:
    Given a Block with attr:data-bind-gf-visible bound to a model field that is true
    When the field turns false
    Then the Block plays its hide slot and gets display none when it ends

  Scenario: gf-visible without a Motion switches at once
    Given an element outside any Motion bound with data-bind-gf-visible to a model field that is true
    When the field turns false
    Then it gets display none at once
