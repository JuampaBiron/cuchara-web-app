"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Cell, Pie, PieChart } from "recharts";
import { Briefcase, Home, ShoppingCart, CreditCard, Receipt, Loader2 } from "lucide-react";
import { formatMoney } from "@/lib/utils/formatters";
import { METRICAS_CARTERA } from "@/lib/utils/constants";
import { KpiCard } from "./KpiCard";
import { BancoAreaChart } from "./BancoAreaChart";
import type { CarteraData, TopBancoInfo } from "../types";

interface CarteraTabProps {
  kpisCartera: Record<string, number>;
  carteraSistema: CarteraData[];
  loadingCartera: boolean;
  selectedBancos: number[];
  topBancosInfo: TopBancoInfo[];
  carteraHistoricaPorBanco: Map<number, Record<string, unknown>[]>;
}

const carteraChartConfig = {
  Comercial: { label: "Comercial", color: METRICAS_CARTERA.CAR_001.color },
  Vivienda: { label: "Vivienda", color: METRICAS_CARTERA.CAR_002.color },
  Consumo: { label: "Consumo", color: METRICAS_CARTERA.CAR_003.color },
} satisfies ChartConfig;

const carteraAreas = [
  { dataKey: "Comercial", color: METRICAS_CARTERA.CAR_001.color, label: "Comercial" },
  { dataKey: "Vivienda", color: METRICAS_CARTERA.CAR_002.color, label: "Vivienda" },
  { dataKey: "Consumo", color: METRICAS_CARTERA.CAR_003.color, label: "Consumo" },
];

export function CarteraTab({
  kpisCartera,
  carteraSistema,
  loadingCartera,
  selectedBancos,
  topBancosInfo,
  carteraHistoricaPorBanco,
}: CarteraTabProps) {
  return (
    <div className="space-y-4">
      {/* KPIs de Cartera del Sistema */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
        <KpiCard
          label="Comercial"
          value={kpisCartera.CAR_001 || carteraSistema.find(c => c.name === "Comercial")?.value || 0}
          icon={Briefcase}
        />
        <KpiCard
          label="Vivienda"
          value={kpisCartera.CAR_002 || carteraSistema.find(c => c.name === "Vivienda")?.value || 0}
          icon={Home}
        />
        <KpiCard
          label="Consumo"
          value={kpisCartera.CAR_003 || carteraSistema.find(c => c.name === "Consumo")?.value || 0}
          icon={ShoppingCart}
        />
        <KpiCard label="Cuotas" value={kpisCartera.CAR_004 || 0} icon={Receipt} />
        <KpiCard label="Tarjetas" value={kpisCartera.CAR_005 || 0} icon={CreditCard} />
      </div>

      {/* Composición y Detalle */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Composición de Cartera del Sistema</CardTitle>
            <CardDescription>
              Distribución de colocaciones por tipo de crédito
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={carteraChartConfig} className="h-[300px]">
              <PieChart>
                <Pie
                  data={carteraSistema}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                >
                  {carteraSistema.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartTooltip
                  content={<ChartTooltipContent formatter={(value) => formatMoney(value as number)} />}
                />
              </PieChart>
            </ChartContainer>
            <div className="mt-4 flex justify-center gap-6">
              {carteraSistema.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalle de Cartera</CardTitle>
            <CardDescription>
              Valores absolutos por categoría
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {carteraSistema.map((item) => {
                const total = carteraSistema.reduce((sum, i) => sum + i.value, 0);
                const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0";
                return (
                  <div key={item.name} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{item.name}</span>
                      <span>{formatMoney(item.value)}</span>
                    </div>
                    <div className="h-3 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: item.fill,
                        }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground text-right">
                      {percentage}% del total
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Evolución Temporal de Cartera por Banco */}
      <Card>
        <CardHeader>
          <CardTitle>Evolución de Colocaciones por Banco</CardTitle>
          <CardDescription>
            Composición de cartera a través del tiempo (Comercial, Vivienda, Consumo)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingCartera ? (
            <div className="h-[400px] flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : selectedBancos.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              Selecciona al menos un banco para ver la evolución de cartera
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {selectedBancos.map((bancoId) => {
                const bancoInfo = topBancosInfo.find(b => b.id === bancoId);
                const nombreBanco = bancoInfo?.nombreCorto || `Banco ${bancoId}`;
                const datosBanco = carteraHistoricaPorBanco.get(bancoId) || [];

                return (
                  <BancoAreaChart
                    key={bancoId}
                    nombreBanco={nombreBanco}
                    data={datosBanco}
                    areas={carteraAreas}
                    chartConfig={carteraChartConfig}
                  />
                );
              })}
            </div>
          )}
          {/* Leyenda compartida */}
          {selectedBancos.length > 0 && !loadingCartera && (
            <div className="mt-4 flex justify-center gap-6">
              {carteraAreas.map((area) => (
                <div key={area.dataKey} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: area.color }} />
                  <span className="text-sm text-muted-foreground">{area.label}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
