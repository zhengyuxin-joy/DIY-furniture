"use client";

import type { BomLine } from "@/lib/calculator";
import { categoryLabel } from "@/lib/labels";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const categoryOrder: BomLine["category"][] = [
  "frame",
  "drawer",
  "panel",
  "hardware",
];

const categoryHint: Record<BomLine["category"], string> = {
  frame: "2020 机架 · 立柱与横梁",
  drawer: "1515 抽屉盒型材",
  panel: "5mm 亚克力",
  hardware: "内置角槽、滑轨、螺母等",
};

function groupLines(lines: BomLine[]) {
  const map = new Map<BomLine["category"], BomLine[]>();
  for (const c of categoryOrder) map.set(c, []);
  for (const line of lines) {
    map.get(line.category)?.push(line);
  }
  return categoryOrder.map((c) => ({ category: c, lines: map.get(c) ?? [] }));
}

export function BomOverview({ lines }: { lines: BomLine[] }) {
  const groups = groupLines(lines);
  const headline = groups
    .find((g) => g.category === "frame")
    ?.lines.slice(0, 4) ?? [];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {headline.map((line) => (
          <Card key={`${line.name}-${line.spec}`} className="border-dashed">
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">{line.name}</p>
              <p className="font-mono text-lg font-semibold tracking-tight">
                {line.spec}
              </p>
              <p className="text-sm text-muted-foreground">
                × {line.quantity}
                {line.unit}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Accordion
        multiple
        defaultValue={["frame", "drawer", "hardware"]}
        className="w-full"
      >
        {groups.map(
          (g) =>
            g.lines.length > 0 && (
              <AccordionItem key={g.category} value={g.category}>
                <AccordionTrigger className="text-sm hover:no-underline">
                  <span className="flex flex-col items-start gap-0.5">
                    <span>{categoryLabel[g.category]}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {categoryHint[g.category]} · {g.lines.length} 项
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="divide-y rounded-lg border">
                    {g.lines.map((line, i) => (
                      <li
                        key={`${line.spec}-${i}`}
                        className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2.5 text-sm"
                      >
                        <span className="min-w-0 flex-1">{line.name}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {line.spec}
                        </span>
                        <span className="font-medium tabular-nums">
                          {line.quantity}
                          {line.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ),
        )}
      </Accordion>
    </div>
  );
}