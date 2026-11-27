import { useState } from "react";
import { SectionEyebrow } from "@/components/SectionEyebrow";
import { toolkitGroups, totalTools, type ToolkitGroup } from "@/data/toolkit";
import { cn } from "@/lib/utils";

type Filter = "all" | ToolkitGroup["id"];

function padded(value: number) {
  return String(value).padStart(2, "0");
}

export function ToolkitSection() {
  const [active, setActive] = useState<Filter>("all");
  const visible = active === "all" ? toolkitGroups : toolkitGroups.filter((group) => group.id === active);

  const tabs: Array<{ id: Filter; label: string; count: number }> = [
    { id: "all", label: "All", count: totalTools },
    ...toolkitGroups.map((group) => ({
      id: group.id as Filter,
      label: group.label,
      count: group.items.length,
    })),
  ];

  return (
    <section id="toolkit" className="bg-bg px-5 py-20 text-fg sm:px-8 lg:px-12 lg:py-28">
      <div className="reveal">
        <SectionEyebrow className="text-muted">04 / Toolkit</SectionEyebrow>
        <h2 className="text-section mt-6 max-w-3xl">Tools I use to bring ideas to life.</h2>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted md:text-base">
          A list, not a ranking. Nothing here is labeled expert. It should be easy to extend as the work grows.
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Tool groups">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls="toolkit-rows"
            className={cn(
              "tool-tab min-h-11 border px-4 text-label uppercase",
              active === tab.id ? "border-fg bg-surface text-fg" : "border-line text-muted",
            )}
            onClick={() => setActive(tab.id)}
          >
            {tab.label} <span className="font-mono">[{padded(tab.count)}]</span>
          </button>
        ))}
      </div>
      <div key={active} id="toolkit-rows" className="toolkit-rows mt-8">
        {visible.map((group) => (
          <div key={group.id} className="border-t border-line">
            <h3 className="pt-6 text-label text-muted uppercase">{group.label}</h3>
            <ul className="mt-2">
              {group.items.map((item, index) => (
                <li
                  key={item.name}
                  tabIndex={0}
                  aria-label={item.name}
                  className="tool-row group grid gap-2 border-b border-l-2 border-l-transparent py-5 pl-3 sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="font-mono text-label text-muted sm:col-span-1">{padded(index + 1)}</span>
                  <p className="text-2xl font-medium tracking-tight sm:col-span-3">{item.name}</p>
                  <p className="text-sm leading-relaxed text-muted sm:col-span-8">{item.note}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
