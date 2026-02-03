"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart";
import { formatMoney, formatMoneyShort } from "@/lib/utils/formatters";

interface AreaConfig {
  dataKey: string;
  color: string;
  label: string;
}

interface BancoAreaChartProps {
  nombreBanco: string;
  data: Record<string, unknown>[];
  areas: AreaConfig[];
  chartConfig: ChartConfig;
}

export function BancoAreaChart({
  nombreBanco,
  data,
  areas,
  chartConfig,
}: BancoAreaChartProps) {
  return (
    <div className="space-y-2">
      <h4 className="font-semibold text-sm">{nombreBanco}</h4>
      <div className="h-[250px]">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <AreaChart
            data={data}
            margin={{ left: 10, right: 10, top: 10, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="periodo"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10 }}
              angle={-45}
              textAnchor="end"
              height={40}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatMoneyShort(v)}
              tick={{ fontSize: 10 }}
            />
            <ChartTooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border bg-background p-2 shadow-sm">
                      <p className="font-semibold text-sm mb-1">{label}</p>
                      <div className="flex flex-col gap-1">
                        {payload.map((entry, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: entry.color }}
                            />
                            <span>{entry.name}:</span>
                            <span className="font-medium">
                              {formatMoney(entry.value as number)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            {areas.map((area) => (
              <Area
                key={area.dataKey}
                type="monotone"
                dataKey={area.dataKey}
                stackId="1"
                stroke={area.color}
                fill={area.color}
                fillOpacity={0.6}
              />
            ))}
          </AreaChart>
        </ChartContainer>
      </div>
    </div>
  );
}
