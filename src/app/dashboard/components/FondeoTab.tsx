"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Cell, Pie, PieChart } from "recharts";
import { Eye, Clock, FileText, Shield, Banknote, Percent, TrendingUp, Loader2 } from "lucide-react";
import { formatMoney } from "@/lib/utils/formatters";
import { METRICAS_FONDEO } from "@/lib/utils/constants";
import { KpiCard } from "./KpiCard";
import { BancoAreaChart } from "./BancoAreaChart";
import type { TopBancoInfo } from "../types";

interface FondeoTabProps {
  kpisFondeo: Record<string, number>;
  fondeoSistema: { name: string; value: number; fill: string }[];
  loadingFondeo: boolean;
  selectedBancos: number[];
  topBancosInfo: TopBancoInfo[];
  fondeoHistoricoPorBanco: Map<number, Record<string, unknown>[]>;
}

const fondeoChartConfig = {
  Vista: { label: "Depósitos Vista", color: METRICAS_FONDEO.FON_001.color },
  Plazo: { label: "Depósitos Plazo", color: METRICAS_FONDEO.FON_002.color },
  Bonos: { label: "Bonos Emitidos", color: METRICAS_FONDEO.FON_003.color },
} satisfies ChartConfig;

const fondeoAreas = [
  { dataKey: "Vista", color: METRICAS_FONDEO.FON_001.color, label: "Depósitos Vista" },
  { dataKey: "Plazo", color: METRICAS_FONDEO.FON_002.color, label: "Depósitos Plazo" },
  { dataKey: "Bonos", color: METRICAS_FONDEO.FON_003.color, label: "Bonos Emitidos" },
];

export function FondeoTab({
  kpisFondeo,
  fondeoSistema,
  loadingFondeo,
  selectedBancos,
  topBancosInfo,
  fondeoHistoricoPorBanco,
}: FondeoTabProps) {
  return (
    <div className="space-y-4">
      {/* KPIs de Fondeo del Sistema */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
        <KpiCard label="Dep. Vista" value={kpisFondeo.FON_001 || 0} icon={Eye} />
        <KpiCard label="Dep. Plazo" value={kpisFondeo.FON_002 || 0} icon={Clock} />
        <KpiCard label="Bonos" value={kpisFondeo.FON_003 || 0} icon={FileText} />
        <KpiCard label="Subordinados" value={kpisFondeo.FON_004 || 0} icon={Shield} />
        <KpiCard label="Deuda Total" value={kpisFondeo.FON_005 || 0} icon={Banknote} />
      </div>

      {/* Indicadores de Calidad de Fondeo */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Ratio Colocaciones/Depósitos</h3>
              <p className="text-sm text-muted-foreground">Qué porcentaje de los depósitos se presta</p>
            </div>
            <Percent className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="text-4xl font-bold">
            {kpisFondeo.KPI_003 ? `${kpisFondeo.KPI_003.toFixed(1)}%` : "N/A"}
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${Math.min(kpisFondeo.KPI_003 || 0, 100)}%` }}
            />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">% Depósitos Vista/Total</h3>
              <p className="text-sm text-muted-foreground">Calidad del fondeo (más vista = menor costo)</p>
            </div>
            <TrendingUp className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="text-4xl font-bold">
            {kpisFondeo.KPI_004 ? `${kpisFondeo.KPI_004.toFixed(1)}%` : "N/A"}
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${Math.min(kpisFondeo.KPI_004 || 0, 100)}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Composición y Detalle de Fondeo */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Composición de Fondeo del Sistema</CardTitle>
            <CardDescription>
              Distribución de fuentes de financiamiento
            </CardDescription>
          </CardHeader>
          <CardContent>
            {fondeoSistema.length > 0 ? (
              <>
                <ChartContainer config={fondeoChartConfig} className="h-[300px]">
                  <PieChart>
                    <Pie
                      data={fondeoSistema}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      nameKey="name"
                    >
                      {fondeoSistema.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={<ChartTooltipContent formatter={(value) => formatMoney(value as number)} />}
                    />
                  </PieChart>
                </ChartContainer>
                <div className="mt-4 flex flex-wrap justify-center gap-4">
                  {fondeoSistema.map((item) => (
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
              </>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No hay datos disponibles
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalle de Fondeo</CardTitle>
            <CardDescription>
              Valores absolutos por fuente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {fondeoSistema.map((item) => {
                const total = fondeoSistema.reduce((sum, i) => sum + i.value, 0);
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

      {/* Evolución Temporal de Fondeo por Banco */}
      <Card>
        <CardHeader>
          <CardTitle>Evolución de Fondeo por Banco</CardTitle>
          <CardDescription>
            Composición del fondeo a través del tiempo (Vista, Plazo, Bonos)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingFondeo ? (
            <div className="h-[400px] flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : selectedBancos.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              Selecciona al menos un banco para ver la evolución de fondeo
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {selectedBancos.map((bancoId) => {
                const bancoInfo = topBancosInfo.find(b => b.id === bancoId);
                const nombreBanco = bancoInfo?.nombreCorto || `Banco ${bancoId}`;
                const datosBanco = fondeoHistoricoPorBanco.get(bancoId) || [];

                return (
                  <BancoAreaChart
                    key={bancoId}
                    nombreBanco={nombreBanco}
                    data={datosBanco}
                    areas={fondeoAreas}
                    chartConfig={fondeoChartConfig}
                  />
                );
              })}
            </div>
          )}
          {/* Leyenda compartida */}
          {selectedBancos.length > 0 && !loadingFondeo && (
            <div className="mt-4 flex justify-center gap-6">
              {fondeoAreas.map((area) => (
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
