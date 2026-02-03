"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import { Building2, TrendingUp, Wallet, PiggyBank, Loader2 } from "lucide-react";
import { formatMoney, formatMoneyShort } from "@/lib/utils/formatters";
import { COLORES_BANCOS, BANCOS_INFO } from "@/lib/utils/constants";
import { KpiCard } from "./KpiCard";
import type { RankingData, TopBancoInfo, MetricaId } from "../types";
import { METRICAS_MERCADO } from "../types";
import type { Banco } from "@/lib/supabase/types";

interface MercadoTabProps {
  kpisSistema: Record<string, number>;
  loadingMercado: boolean;
  selectedMetrica: MetricaId;
  rankingMetrica: RankingData[];
  topBancosInfo: TopBancoInfo[];
  selectedBancos: number[];
  datosHistoricos: Record<string, unknown>[];
  loadingHistoricos: boolean;
  getNombreCorto: (banco: Banco) => string;
}

export function MercadoTab({
  kpisSistema,
  loadingMercado,
  selectedMetrica,
  rankingMetrica,
  topBancosInfo,
  selectedBancos,
  datosHistoricos,
  loadingHistoricos,
  getNombreCorto,
}: MercadoTabProps) {
  const rankingChartConfig = {
    valor: {
      label: "Total Activos",
      color: COLORES_BANCOS[0],
    },
  } satisfies ChartConfig;

  return (
    <div className="space-y-4">
      {/* KPI Cards del Sistema en 1x4 */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
        <KpiCard label="Total Activos" value={kpisSistema.TAM_001 || 0} icon={Building2} />
        <KpiCard label="Colocaciones" value={kpisSistema.TAM_002 || 0} icon={TrendingUp} />
        <KpiCard label="Depósitos" value={kpisSistema.TAM_003 || 0} icon={Wallet} />
        <KpiCard label="Resultado" value={kpisSistema.REN_001 || 0} icon={PiggyBank} />
      </div>

      {loadingMercado ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Grid superior: Ranking (50%) + Market Share (50%) */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Ranking por métrica */}
            <Card>
              <CardHeader>
                <CardTitle>Ranking por {METRICAS_MERCADO[selectedMetrica].nombre}</CardTitle>
                <CardDescription>
                  Top 10 instituciones bancarias
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] overflow-hidden">
                  <ChartContainer config={rankingChartConfig} className="h-full w-full">
                    <LineChart
                      data={rankingMetrica.slice(0, 10).map((r, idx) => ({
                        nombre: getNombreCorto(r.bancos),
                        valor: r.valor,
                        rank: idx + 1,
                      }))}
                      margin={{ left: 20, right: 20, top: 20, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="nombre"
                        type="category"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis
                        type="number"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => formatMoneyShort(v)}
                      />
                      <ChartTooltip
                        content={<ChartTooltipContent formatter={(value) => formatMoney(value as number)} />}
                      />
                      <Line
                        type="monotone"
                        dataKey="valor"
                        stroke={COLORES_BANCOS[0]}
                        strokeWidth={2}
                        dot={{ fill: COLORES_BANCOS[0], r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>

            {/* Market Share */}
            <Card>
              <CardHeader>
                <CardTitle>Participación de Mercado</CardTitle>
                <CardDescription>
                  Distribución del mercado por {METRICAS_MERCADO[selectedMetrica].nombre.toLowerCase()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {rankingMetrica.length > 0 ? (
                  <div className="space-y-4">
                    <div className="h-[320px] overflow-y-auto pr-2">
                      <ChartContainer config={rankingChartConfig} className="h-full">
                        <BarChart
                          data={(() => {
                            const totalSistema = rankingMetrica.reduce((sum, r) => sum + r.valor, 0);
                            return rankingMetrica
                              .filter(banco => selectedBancos.length === 0 || selectedBancos.includes(banco.id_banco))
                              .map((banco) => {
                                const participacion = totalSistema > 0 ? (banco.valor / totalSistema) * 100 : 0;
                                const colorIndex = topBancosInfo.findIndex(b => b.id === banco.id_banco);
                                return {
                                  nombre: getNombreCorto(banco.bancos),
                                  participacion: participacion,
                                  color: COLORES_BANCOS[colorIndex >= 0 ? colorIndex % COLORES_BANCOS.length : 0],
                                };
                              })
                              .sort((a, b) => b.participacion - a.participacion);
                          })()}
                          layout="vertical"
                          margin={{ left: 80, right: 20, top: 5, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                          <XAxis
                            type="number"
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v) => `${v.toFixed(1)}%`}
                            domain={[0, 'dataMax']}
                          />
                          <YAxis
                            dataKey="nombre"
                            type="category"
                            tickLine={false}
                            axisLine={false}
                            width={75}
                            tick={{ fontSize: 12 }}
                          />
                          <ChartTooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="rounded-lg border bg-background p-2 shadow-sm">
                                    <div className="flex flex-col">
                                      <span className="text-xs font-semibold">
                                        {payload[0].payload.nombre}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        {Number(payload[0].value).toFixed(2)}% del mercado
                                      </span>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="participacion" radius={[0, 4, 4, 0]}>
                            {rankingMetrica
                              .filter(banco => selectedBancos.length === 0 || selectedBancos.includes(banco.id_banco))
                              .map((banco, idx) => {
                                const colorIndex = topBancosInfo.findIndex(b => b.id === banco.id_banco);
                                return (
                                  <Cell
                                    key={banco.id_banco}
                                    fill={COLORES_BANCOS[colorIndex >= 0 ? colorIndex % COLORES_BANCOS.length : idx % COLORES_BANCOS.length]}
                                  />
                                );
                              })}
                          </Bar>
                        </BarChart>
                      </ChartContainer>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    No hay datos disponibles para esta métrica
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Gráfico Evolución Temporal */}
          <Card>
            <CardHeader>
              <CardTitle>Evolución Temporal - {METRICAS_MERCADO[selectedMetrica].nombre}</CardTitle>
              <CardDescription>
                Evolución histórica de los bancos seleccionados (últimos 12 períodos)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingHistoricos ? (
                <div className="h-[400px] flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : datosHistoricos.length === 0 ? (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  {selectedBancos.length === 0
                    ? "Selecciona al menos un banco para ver la evolución"
                    : "No hay datos históricos disponibles"}
                </div>
              ) : (
                <div className="h-[400px] overflow-hidden">
                  <ChartContainer config={rankingChartConfig} className="h-full w-full">
                    <LineChart
                      data={datosHistoricos}
                      margin={{ left: 20, right: 20, top: 20, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="periodo"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => formatMoneyShort(v)}
                      />
                      <ChartTooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="rounded-lg border bg-background p-3 shadow-sm">
                                <p className="font-semibold mb-2">{label}</p>
                                <div className="flex flex-col gap-1">
                                  {payload.map((entry, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-sm">
                                      <div
                                        className="w-3 h-3 rounded-full"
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
                      <Legend />
                      {selectedBancos.map((bancoId, idx) => {
                        const bancoInfo = topBancosInfo.find(b => b.id === bancoId);
                        const nombreCorto = bancoInfo?.nombreCorto || `Banco ${bancoId}`;
                        return (
                          <Line
                            key={bancoId}
                            type="monotone"
                            dataKey={nombreCorto}
                            stroke={COLORES_BANCOS[idx % COLORES_BANCOS.length]}
                            strokeWidth={2}
                            dot={{ fill: COLORES_BANCOS[idx % COLORES_BANCOS.length], r: 3 }}
                            activeDot={{ r: 5 }}
                            connectNulls
                          />
                        );
                      })}
                    </LineChart>
                  </ChartContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
