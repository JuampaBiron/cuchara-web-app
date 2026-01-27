"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { COLORES_CARTERA } from "@/lib/utils/constants";
import { formatMoney, formatMoneyShort } from "@/lib/utils/formatters";
import { BancoCarteraData, chartConfig, TIME_RANGES } from "./types";
import { BankSelector } from "./BankSelector";

interface EvolucionTabProps {
  bancosData: BancoCarteraData[];
  timeRange: number;
  setTimeRange: (value: number) => void;
  selectedBankIds: Set<number>;
  setSelectedBankIds: (ids: Set<number>) => void;
}

function TrendIcon({ value }: { value: number }) {
  if (value > 1) return <TrendingUp className="h-3 w-3" />;
  if (value < -1) return <TrendingDown className="h-3 w-3" />;
  return <Minus className="h-3 w-3" />;
}

export function EvolucionTab({
  bancosData,
  timeRange,
  setTimeRange,
  selectedBankIds,
  setSelectedBankIds,
}: EvolucionTabProps) {
  // Filter banks based on selection
  const filteredBancos = bancosData.filter((banco) => selectedBankIds.has(banco.id));

  return (
    <div className="space-y-6">
      {/* Controls: Bank Selector + Legend + Time Range */}
      <div className="flex flex-col gap-4">
        {/* Top row: Bank selector and Time range */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          {/* Bank Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Bancos:</span>
            <BankSelector
              bancosData={bancosData}
              selectedBankIds={selectedBankIds}
              setSelectedBankIds={setSelectedBankIds}
            />
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Período:</span>
            <div className="flex rounded-lg border p-1 gap-1">
              {TIME_RANGES.map((range) => (
                <button
                  key={range.label}
                  onClick={() => setTimeRange(range.months)}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    timeRange === range.months
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-muted-foreground"
                  }`}
                  title={range.description}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-6">
          {Object.entries(chartConfig).map(([key, config]) => (
            <div key={key} className="flex items-center gap-2">
              <div className="h-3 w-3 rounded" style={{ backgroundColor: config.color }} />
              <span className="text-sm text-muted-foreground">{config.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts grid */}
      {filteredBancos.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          Selecciona al menos un banco para ver su evolución
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredBancos.map((banco) => {
            const chartData = timeRange === 0
              ? banco.datos
              : banco.datos.slice(-timeRange);
            const firstPeriodo = chartData[0]?.periodo || "";
            const lastPeriodo = chartData[chartData.length - 1]?.periodo || "";

            return (
              <Card key={banco.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold">{banco.nombreCorto}</CardTitle>
                    <Badge
                      variant={banco.variacion >= 0 ? "default" : "destructive"}
                      className="font-mono text-xs"
                    >
                      <TrendIcon value={banco.variacion} />
                      <span className="ml-1">{banco.variacion >= 0 ? "+" : ""}{banco.variacion.toFixed(1)}% YoY</span>
                    </Badge>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">{formatMoneyShort(banco.total)}</span>
                    <span className="text-sm text-muted-foreground">total colocaciones</span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <ChartContainer config={chartConfig} className="h-[200px]">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
                      <XAxis
                        dataKey="periodo"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 10 }}
                        ticks={[firstPeriodo, lastPeriodo]}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => formatMoneyShort(v)}
                        tick={{ fontSize: 10 }}
                        width={45}
                        domain={['dataMin', 'dataMax']}
                      />
                      <Area
                        type="monotone"
                        dataKey="comercial"
                        stackId="1"
                        stroke={COLORES_CARTERA.comercial}
                        fill={COLORES_CARTERA.comercial}
                        fillOpacity={0.7}
                      />
                      <Area
                        type="monotone"
                        dataKey="vivienda"
                        stackId="1"
                        stroke={COLORES_CARTERA.vivienda}
                        fill={COLORES_CARTERA.vivienda}
                        fillOpacity={0.7}
                      />
                      <Area
                        type="monotone"
                        dataKey="consumo"
                        stackId="1"
                        stroke={COLORES_CARTERA.consumo}
                        fill={COLORES_CARTERA.consumo}
                        fillOpacity={0.7}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value, name) => (
                              <span>{chartConfig[name as keyof typeof chartConfig]?.label}: {formatMoney(value as number)}</span>
                            )}
                          />
                        }
                      />
                    </AreaChart>
                  </ChartContainer>
                  {/* Composition breakdown */}
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex justify-between text-xs">
                      <div className="flex items-center gap-1">
                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORES_CARTERA.comercial }} />
                        <span className="text-muted-foreground">{banco.comercialPct.toFixed(0)}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORES_CARTERA.vivienda }} />
                        <span className="text-muted-foreground">{banco.viviendaPct.toFixed(0)}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORES_CARTERA.consumo }} />
                        <span className="text-muted-foreground">{banco.consumoPct.toFixed(0)}%</span>
                      </div>
                    </div>
                    {/* Composition bar */}
                    <div className="mt-2 h-2 rounded-full overflow-hidden flex">
                      <div style={{ width: `${banco.comercialPct}%`, backgroundColor: COLORES_CARTERA.comercial }} />
                      <div style={{ width: `${banco.viviendaPct}%`, backgroundColor: COLORES_CARTERA.vivienda }} />
                      <div style={{ width: `${banco.consumoPct}%`, backgroundColor: COLORES_CARTERA.consumo }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
