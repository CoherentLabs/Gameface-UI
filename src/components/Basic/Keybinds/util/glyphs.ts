import Image from '@components/Media/Image/Image';
import { Component, JSX } from "solid-js";

/**
 * Maps standard Gamepad API button indices to Gameface-ui Icon components.
 * [Reference](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API#button_layout)
 */
export const GLYPHS = {
    // Face Buttons
    '0': Image.glyphs.xbox.a,
    '1': Image.glyphs.xbox.b,
    '2': Image.glyphs.xbox.x,
    '3': Image.glyphs.xbox.y,

    // Shoulder Buttons (Bumpers)
    '4': Image.glyphs.xbox.lb,
    '5': Image.glyphs.xbox.rb,

    // Triggers
    '6': Image.glyphs.xbox.lt,
    '7': Image.glyphs.xbox.rt,

    // Navigation / Center Buttons
    '8': Image.glyphs.xbox.view,  // Often used as 'Back' or 'Select'
    '9': Image.glyphs.xbox.menu,  // Often used as 'Start'
    
    // Stick Presses (L3 / R3)
    '10': Image.glyphs.xbox.leftStickPress,
    '11': Image.glyphs.xbox.rightStickPress,

    // D-Pad
    '12': Image.glyphs.xbox.dpadUp,
    '13': Image.glyphs.xbox.dpadDown,
    '14': Image.glyphs.xbox.dpadLeft,
    '15': Image.glyphs.xbox.dpadRight,

    // Additional Button (Xbox Guide/Share)
    '16': Image.glyphs.xbox.share,

    'right.joystick': Image.glyphs.xbox.rightStick,
    'left.joystick': Image.glyphs.xbox.leftStick,
    'left.joystick.down': Image.glyphs.xbox.leftStick,
    'left.joystick.up': Image.glyphs.xbox.leftStick,
    'left.joystick.left': Image.glyphs.xbox.leftStick,
    'left.joystick.right': Image.glyphs.xbox.leftStick,
    'right.joystick.down': Image.glyphs.xbox.rightStick,
    'right.joystick.up': Image.glyphs.xbox.rightStick,
    'right.joystick.left': Image.glyphs.xbox.rightStick,
    'right.joystick.right': Image.glyphs.xbox.rightStick
};

export type GamepadBindingCode = keyof typeof GLYPHS;
export type GlyphOverrides = Partial<Record<GamepadBindingCode, Component<any> | JSX.Element>>;