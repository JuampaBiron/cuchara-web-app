"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { COLORES_CARTERA } from "@/lib/utils/constants";
import { formatMoneyShort } from "@/lib/utils/formatters";
import { BancoCarteraData, chartConfig } from "./types";

interface ComparativoTabProps {
  bancosData: BancoCarteraData[];
}

export function ComparativoTab({ bancosData }: ComparativoTabProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Comparación de Carteras</CardTitle>
          <CardDescription>
            Distribución porcentual por tipo de colocación
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[400px]">
            <BarChart
              data={bancosData.map((b) => ({
                nombre: b.nombreCorto,
                comercial: b.comercialPct,
                vivienda: b.viviendaPct,
                consumo: b.consumoPct,
              }))}
              layout="vertical"
              margin={{ left: 80 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <YAxis dataKey="nombre" type="category" width={75} tick={{ fontSize: 12 }} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => `${(value as number).toFixed(1)}%`}
                  />
                }
              />
              <Bar dataKey="comercial" stackId="a" fill={COLORES_CARTERA.comercial} radius={[0, 0, 0, 0]} />
              <Bar dataKey="vivienda" stackId="a" fill={COLORES_CARTERA.vivienda} radius={[0, 0, 0, 0]} />
              <Bar dataKey="consumo" stackId="a" fill={COLORES_CARTERA.consumo} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
          {/* Legend */}
          <div className="mt-4 flex justify-center gap-8">
            {Object.entries(chartConfig).map(([key, config]) => (
              <div key={key} className="flex items-center gap-2">
                <div className="h-3 w-3 rounded" style={{ backgroundColor: config.color }} />
                <span className="text-sm text-muted-foreground">{config.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rankings side by side */}
      <div className="grid gap-4 md:grid-cols-3">
        {(["comercial", "vivienda", "consumo"] as const).map((tipo) => (
          <Card key={tipo}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORES_CARTERA[tipo] }} />
                <CardTitle className="text-base">
                  {tipo === "comercial" ? "Comerciales" : tipo === "vivienda" ? "Vivienda" : "Consumo"}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {[...bancosData]
                .sort((a, b) => b[tipo] - a[tipo])
                .slice(0, 5)
                .map((banco, i) => (
                  <div key={banco.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground w-5">{i + 1}.</span>
                      <span className="text-sm">{banco.nombreCorto}</span>
                    </div>
                    <span className="text-sm font-medium">{formatMoneyShort(banco[tipo])}</span>
                  </div>
                ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
