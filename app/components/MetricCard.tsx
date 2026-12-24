import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface MetricCardProps {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  tone: "green" | "blue" | "amber";
}

export default function MetricCard({
  title,
  value,
  detail,
  icon,
  tone,
}: MetricCardProps) {
  const toneClasses = {
    green: "bg-[#cdf7ad] text-[#184c39]",
    blue: "bg-[#e8f0fb] text-[#4c70a5]",
    amber: "bg-[#fbf1dc] text-[#a47b28]",
  };

  return (
    <Card className={`gap-1.5 border-0 p-3.5 ring-0 sm:p-4 ${tone === "green" ? "balance col-span-2 bg-[#184c39] text-white sm:col-span-1" : "bg-white"}`}>
      <CardHeader className="flex flex-row-reverse justify-end items-center gap-2 p-0">
        <CardTitle className="text-xs font-medium sm:text-sm">
          {title}
        </CardTitle>
        <span
          className={`flex size-7 shrink-0 sm:size-8 items-center justify-center rounded-full ${toneClasses[tone]}`}
        >
          {icon}
        </span>
      </CardHeader>

      <CardContent className="space-y-0.5 p-0">
        <p className="text-xl font-semibold tracking-tight wrap-anywhere sm:text-2xl">
          {value}
        </p>
        <p className="text-xs opacity-80">{detail}</p>
      </CardContent>
    </Card>
  );
}