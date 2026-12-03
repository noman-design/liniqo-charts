# Liniqo Charts

**528 interactive React charts in 62 components. Monochrome, 2px corners, dashed grids. Plain SVG and TypeScript, no chart library, no dependencies, light and dark.**

[Browse all 528 and copy the code →](https://liniqo.com/charts/?utm_source=github&utm_medium=readme&utm_campaign=charts) · [Get the Figma file →](https://www.figma.com/community/file/1710276707112622101/liniqo-charts-528-chart-components)

![Liniqo Charts preview](.github/preview.png)

Copy the folder into your project and own the code. There's no package to install, no chart engine to configure and no runtime to load: each chart is a small React component that draws SVG.

## Figma

All 528 charts are also a free Figma file on Figma Community: one component per style, a monochrome set and a coloured set, with each section linked to its React code here. [Get the Figma file](https://www.figma.com/community/file/1710276707112622101/liniqo-charts-528-chart-components).

## Install

1. Copy [`components/charts`](components/charts) into your project, at `src/components/charts` (or `components/charts` in Next.js).

   ```bash
   npx degit noman-design/liniqo-charts/components/charts src/components/charts
   ```

   Or [download the zip](https://liniqo.com/charts/liniqo-charts.zip).

2. Import the styles once, for example in your root layout or `main.tsx`:

   ```ts
   import "@/components/charts/charts.css";
   ```

3. Use any chart:

   ```tsx
   import { LineChart } from "@/components/charts";

   const data = { labels: ["Jan", "Feb", "Mar"], series: [{ name: "Revenue", values: [12, 18, 15] }] };

   export default function Revenue() {
     return <LineChart data={data} area gradient />;
   }
   ```

Every chart on [liniqo.com/charts](https://liniqo.com/charts/?utm_source=github&utm_medium=readme&utm_campaign=charts) has a **Code** button with the exact props and sample data for that style.

## What's included

| Group | Components |
| --- | --- |
| Line & area | LineChart, AreaChart, RangeAreaChart, StreamChart, BumpChart, SlopeChart, CandlestickChart, ErrorBarChart |
| Bars | ColumnChart, BarChart, GroupedColumnChart, StackedColumnChart, StackedBarChart, DivergingChart, WaterfallChart, LollipopChart, DumbbellChart, RangeBarChart, MarimekkoChart, BulletChart, PyramidChart, ProgressList |
| Circular | PieChart, DonutChart, RoseChart, RadarChart, RadialBarChart, RadialColumnChart, RadialLineChart, Gauge, ProgressRing, SunburstChart |
| Distribution | ScatterChart, BubbleChart, Histogram, BoxPlot, ViolinPlot, DensityPlot, RidgelineChart, StripPlot, Heatmap, CalendarHeatmap, PunchCard |
| Flow & hierarchy | SankeyChart, FunnelChart, Treemap, CirclePack, TreeChart, NetworkGraph, ChordDiagram, ArcDiagram, VennDiagram, GanttChart, WaffleChart, Pictogram, SegmentedBar |
| KPI & micro | StatTile, Sparkline, SparkBars, WinLoss, Meter, DotMatrix |

Each component has many styles (smooth, stepped, stacked, gradient, labelled and more), 528 in the gallery.

## Needs

- React 18 or 19. Nothing else.
- The `@/` path alias (shadcn/ui and Next.js projects have it). Without it, import from a relative path such as `./components/charts`.
- Next.js App Router: the files start with `'use client'`, so they work in server pages as client components.

## Theming

Colours are CSS variables on `.ch` in `charts.css`: `--c1` to `--c8` for series, plus `--ink`, `--muted`, `--grid` and friends. Override them in your own CSS:

```css
.ch { --c1: #2563eb; --c2: #f97316; }
```

Dark mode switches when any parent has the `dark` class (Tailwind, next-themes) or `data-theme="dark"`.

The default palette is eight modern greys. To use your brand colours, open **Colours** on [liniqo.com/charts](https://liniqo.com/charts/?utm_source=github&utm_medium=readme&utm_campaign=charts), pick one or more colours, and copy the palette CSS: every series gets a lighter or darker shade of your colours so neighbouring series stay apart. Or set `--c1` to `--c8` yourself. Empty parts of bars, rings and tracks use a quiet square-dot fill (`--track` and `--dot`).

Charts have tooltips, a dashed crosshair on hover and entry animations, and the animations respect `prefers-reduced-motion`.

## Files

```
components/charts/
  core.tsx        scales, paths, axes, tooltip and the <Chart> wrapper
  xy.tsx          line, area and other x/y charts
  bars.tsx        column and bar charts
  round.tsx       pie, donut, radial and gauge charts
  dist.tsx        scatter, histogram, heatmap and distribution charts
  flow.tsx        sankey, funnel, treemap and hierarchy charts
  kpi.tsx         stat tiles, sparklines and micro charts
  index.ts        named exports for every chart
  charts.css      colours, tooltip, hover and animations
gallery/          the source of liniqo.com/charts (Vite + React)
```

Run the gallery locally:

```bash
cd gallery && npm install && npm run dev
```

## Contributing

Issues and pull requests are welcome. If a chart breaks in your setup, open an issue with your React and framework versions.

## Licence

[MIT](LICENSE). Free for personal and commercial projects.

---

Made by [Liniqo](https://liniqo.com/?utm_source=github&utm_medium=readme&utm_campaign=charts): 5,000+ hairline isometric illustrations for SaaS, apps and websites, in the same clean line style as these charts. Your AI coding tools can pull them straight into your site through the Liniqo MCP.
