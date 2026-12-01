# Chart Line

> Documentation index: https://gameface-ui.coherent-labs.com/llms.txt lists every page of this documentation as Markdown; the full text is in https://gameface-ui.coherent-labs.com/llms-full.txt.

Source: https://gameface-ui.coherent-labs.com/components/feedback/chart-line/

The `Chart.Line` component traces values across categories. It uses the same cartesian system as `Chart.Bar` — axes, gridlines, legend, and domain handling — but it behaves differently on hover.

## Usage

**index.tsx:**

```tsx
import Chart from '@components/Feedback/Chart/Chart';
import { createSignal } from 'solid-js';

const App = () => {
    const [stats] = createSignal([
        {
            label: 'Player',
            points: [
                { type: 'strength', value: 13 },
                { type: 'agility', value: 9 },
                { type: 'stamina', value: 16 },
            ],
        },
        {
            label: 'Enemy',
            points: [
                { type: 'strength', value: 7 },
                { type: 'agility', value: 18 },
                { type: 'stamina', value: 11 },
            ],
        },
    ]);

    return (
        <Chart.Line data={stats()} interactive>
            <Chart.Line.Point show="always" />
            <Chart.YAxis />
            <Chart.XAxis />
            <Chart.Grid horizontal />
            <Chart.Legend position="bottom" />
        </Chart.Line>
    );
};
```

Vertices sit at category centers, so a line drawn over the same data as a bar chart lands in the middle of each bar rather than on the boundary between categories.

### Curves

```tsx
<Chart.Line data={stats()} curve="smooth" />
```

Value | Shape
`'linear'` (default) | Straight segments between vertices.
`'smooth'` | A monotone curve that does not overshoot the values, so it never invents a peak that is not in the data.
`'step'` | Holds each value and steps at the midpoint.
`'step-before'` / `'step-after'` | Steps at the start or end of each interval.

### Gaps

A category that a series does not declare counts as zero by default, and the line runs straight through it. Set `connectNulls={false}` to treat it as missing instead, which breaks the line.

```tsx
<Chart.Line data={stats()} connectNulls={false} />
```

**Caution:** An undeclared category with values on both sides breaks the line into two visible runs, but a declared point sitting alone between two gaps has no segment to draw and renders as nothing. Show markers with `<Chart.Line.Point show="always" />` whenever your data is sparse.

### Hovering

Line and area charts use `overlay` hit-testing by default instead of native SVG events. That is intentional: a 2px stroke is too small to target reliably, so the chart resolves the nearest vertex instead. The category comes from the pointer’s x position, and the series is whichever line is vertically closest.

The tooltip then snaps to that vertex rather than following the pointer, which keeps the crosshair readable.

```tsx
<Chart.Line data={stats()} interactive>
    <Chart.Tooltip content={(e) => <div>{e.series.label}: {e.point.value}</div>} />
</Chart.Line>
```

Passing `interactive="svg"` forces per-element hit-testing, but that asks people to hover a hairline. It is rarely the right choice for this chart type.

## API

### Props

Takes the shared chart props, plus:

Prop Name | Type | Default | Description
`curve` | `CurveType` | `'linear'` | Interpolation between vertices.
`connectNulls` | `boolean` | `true` | Whether an undeclared category breaks the line.
`domain` | `[number, number]` | computed | Fixes the minimum and maximum of the value axis instead of deriving them from the data.
`nice` | `boolean` | `true` | Rounds the computed domain out to readable ticks.

`interactive={true}` resolves to `'overlay'` here, and hover events fire for the nearest vertex. See Types for the shared data and event types.

## Slots

### Chart.Line.Stroke

Prop Name | Type | Default | Description
`class` | `string` | `""` | CSS classes applied to every line.
`style` | `JSX.CSSProperties` | `{}` | Inline styles applied to every line.
`width` | `ChartLength` | `'0.125rem'` | Stroke width.
`curve` | `CurveType` | inherits `curve` | Overrides the chart’s curve.
`dash` | `string` | `undefined` | SVG dash pattern, for example `'6 4'`.

### Chart.Line.Point

Prop Name | Type | Default | Description
`class` | `string` | `""` | CSS classes applied to every marker.
`style` | `JSX.CSSProperties` | `{}` | Inline styles applied to every marker.
`radius` | `ChartLength` | `'0.25rem'` | Marker radius. The default is the smallest that stays comfortable to read.
`show` | `'always' \| 'hover' \| 'never'` | `'hover'` | When markers appear.

Markers include a 2px surface-colored ring so that when two series cross, the points stay distinct instead of merging into one blob.

### Chart.XAxis, Chart.YAxis, Chart.Grid, Chart.Legend, Chart.Tooltip, Chart.Labels

Shared with other chart types. See Shared slots for their props. `Chart.Labels` places a value just above each vertex.
