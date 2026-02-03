"use client";

import { Dispatch, SetStateAction } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { DollarSign, TrendingUp, Percent, PiggyBank, Landmark, Loader2 } from "lucide-react";
import { formatMoney, formatMoneyShort } from "@/lib/utils/formatters";
import { COLORES_BANCOS } from "@/lib/utils/constants";
import { KpiCard } from "./KpiCard";
import type { RankingData, TopBancoInfo } from "../types";
import type { Banco } from "@/lib/supabase/types";

interface ResultadosTabProps {
  vistaResultados: "acumulada" | "mensual";
  setVistaResultados: Dispatch<SetStateAction<"acumulada" | "mensual">>;
  kpisResultados: Record<string, number>;
  kpisResultadosMensual: Record<string, number>;
  rankingRoe: RankingData[];
  loadingResultados: boolean;
  selectedBancos: number[];
  topBancosInfo: TopBancoInfo[];
  resultadosHistoricoPorBanco: Map<number, Record<string, unknown>[]>;
  getNombreCorto: (banco: Banco) => string;
}

// Colores para P&L
const COLORES_PL = {
  // Ingresos (tonos verdes)
  margenFinanciero: "#22c55e",  // green-500
  comisiones: "#10b981",        // emerald-500
  // Costos (tonos rojos/naranjas)
  costoCredito: "#ef4444",      // red-500
  gastosAdmin: "#f97316",       // orange-500
  impuestos: "#eab308",         // yellow-500
  interesNC: "#a855f7",         // purple-500
  // Resultado (línea)
  resultado: "#1e40af",         // blue-800
};

export function ResultadosTab({
  vistaResultados,
  setVistaResultados,
  kpisResultados,
  kpisResultadosMensual,
  rankingRoe,
  loadingResultados,
  selectedBancos,
  topBancosInfo,
  resultadosHistoricoPorBanco,
  getNombreCorto,
}: ResultadosTabProps) {
  // Seleccionar KPIs según la vista temporal
  const kpisActivos = vistaResultados === "acumulada" ? kpisResultados : kpisResultadosMensual;

  // Sufijo para las claves según vista temporal
  const sufijo = vistaResultados === "acumulada" ? "" : "Mes";

  // Configuración de áreas para P&L
  const areasConfig = [
    // Ingresos (positivos, apilan hacia arriba)
    { dataKey: `MargenFinanciero${sufijo}`, color: COLORES_PL.margenFinanciero, label: "Margen Financiero", stackId: "ingresos" },
    { dataKey: `Comisiones${sufijo}`, color: COLORES_PL.comisiones, label: "Comisiones", stackId: "ingresos" },
    // Costos (negativos, apilan hacia abajo)
    { dataKey: `CostoCredito${sufijo}`, color: COLORES_PL.costoCredito, label: "Costo de Crédito", stackId: "costos" },
    { dataKey: `GastosAdmin${sufijo}`, color: COLORES_PL.gastosAdmin, label: "Gastos Admin", stackId: "costos" },
    { dataKey: `Impuestos${sufijo}`, color: COLORES_PL.impuestos, label: "Impuestos", stackId: "costos" },
    { dataKey: `InteresNC${sufijo}`, color: COLORES_PL.interesNC, label: "Interés NC", stackId: "costos" },
  ];

  // DataKey para la línea de resultado
  const resultadoKey = `Resultado${sufijo}`;

  // Chart config dinámico
  const chartConfig = areasConfig.reduce((acc, area) => {
    acc[area.dataKey] = { label: area.label, color: area.color };
    return acc;
  }, {} as ChartConfig);
  chartConfig[resultadoKey] = { label: "Resultado", color: COLORES_PL.resultado };

  const rankingChartConfig = {
    valor: { label: "ROE", color: "#10b981" },
  } satisfies ChartConfig;

  return (
    <div className="space-y-4">
      {/* Selector de período */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium">Vista:</span>
        <Tabs value={vistaResultados} onValueChange={(v) => setVistaResultados(v as "acumulada" | "mensual")}>
          <TabsList>
            <TabsTrigger value="acumulada">Acumulada (YTD)</TabsTrigger>
            <TabsTrigger value="mensual">Mensual</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* KPIs principales del Sistema */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
        <KpiCard
          label="Producto Bancario"
          value={kpisActivos.KPI_031 || 0}
          icon={DollarSign}
        />
        <KpiCard
          label="Margen Financiero"
          value={kpisActivos.KPI_030 || 0}
          icon={TrendingUp}
        />
        <KpiCard
          label="Resultado Ejercicio"
          value={kpisActivos.REN_001 || 0}
          icon={PiggyBank}
        />
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground uppercase">ROE</span>
            <Percent className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">
            {kpisActivos.KPI_001 ? `${kpisActivos.KPI_001.toFixed(1)}%` : "N/A"}
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground uppercase">ROA</span>
            <Landmark className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">
            {kpisActivos.KPI_002 ? `${kpisActivos.KPI_002.toFixed(2)}%` : "N/A"}
          </div>
        </Card>
      </div>

      {/* Indicadores ROE/ROA destacados */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">ROE del Sistema</h3>
              <p className="text-sm text-muted-foreground">Rentabilidad sobre patrimonio</p>
            </div>
            <Percent className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="text-4xl font-bold">
            {kpisActivos.KPI_001 ? `${kpisActivos.KPI_001.toFixed(1)}%` : "N/A"}
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${Math.min(Math.max(kpisActivos.KPI_001 || 0, 0), 30) / 30 * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Escala 0-30%</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">ROA del Sistema</h3>
              <p className="text-sm text-muted-foreground">Rentabilidad sobre activos</p>
            </div>
            <Landmark className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="text-4xl font-bold">
            {kpisActivos.KPI_002 ? `${kpisActivos.KPI_002.toFixed(2)}%` : "N/A"}
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{ width: `${Math.min(Math.max(kpisActivos.KPI_002 || 0, 0), 3) / 3 * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Escala 0-3%</p>
        </Card>
      </div>

      {loadingResultados ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Ranking por ROE */}
          <Card>
            <CardHeader>
              <CardTitle>Ranking por ROE</CardTitle>
              <CardDescription>
                Top 15 bancos más rentables
              </CardDescription>
            </CardHeader>
            <CardContent>
              {rankingRoe.length > 0 ? (
                <div className="h-[350px] overflow-y-auto pr-2">
                  <ChartContainer config={rankingChartConfig} className="h-full w-full">
                    <BarChart
                      data={rankingRoe.map((r) => ({
                        nombre: getNombreCorto(r.bancos),
                        valor: r.valor,
                        id: r.id_banco,
                      }))}
                      layout="vertical"
                      margin={{ left: 80, right: 30, top: 5, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis
                        type="number"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `${v.toFixed(0)}%`}
                        domain={[0, 'dataMax']}
                      />
                      <YAxis
                        dataKey="nombre"
                        type="category"
                        tickLine={false}
                        axisLine={false}
                        width={75}
                        tick={{ fontSize: 11 }}
                      />
                      <ChartTooltip
                        content={<ChartTooltipContent formatter={(value) => `${(value as number).toFixed(2)}%`} />}
                      />
                      <Bar dataKey="valor" radius={[0, 4, 4, 0]}>
                        {rankingRoe.map((r, idx) => {
                          const colorIndex = topBancosInfo.findIndex(b => b.id === r.id_banco);
                          return (
                            <Cell
                              key={r.id_banco}
                              fill={COLORES_BANCOS[colorIndex >= 0 ? colorIndex % COLORES_BANCOS.length : idx % COLORES_BANCOS.length]}
                            />
                          );
                        })}
                      </Bar>
                    </BarChart>
                  </ChartContainer>
                </div>
              ) : (
                <div className="h-[350px] flex items-center justify-center text-muted-foreground">
                  No hay datos de ROE disponibles
                </div>
              )}
            </CardContent>
          </Card>

          {/* Estado de Resultados por Banco */}
          <Card>
            <CardHeader>
              <CardTitle>Estado de Resultados por Banco</CardTitle>
              <CardDescription>
                Ingresos (arriba) vs Costos (abajo) - La brecha representa el resultado
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedBancos.length === 0 ? (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  Selecciona al menos un banco para ver el estado de resultados
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {selectedBancos.map((bancoId) => {
                    const bancoInfo = topBancosInfo.find(b => b.id === bancoId);
                    const nombreBanco = bancoInfo?.nombreCorto || `Banco ${bancoId}`;
                    const datosBanco = resultadosHistoricoPorBanco.get(bancoId) || [];

                    return (
                      <div key={bancoId} className="space-y-2">
                        <h4 className="font-semibold text-sm">{nombreBanco}</h4>
                        <div className="h-[300px]">
                          <ChartContainer config={chartConfig} className="h-full w-full">
                            <ComposedChart
                              data={datosBanco}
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
                              <ReferenceLine y={0} stroke="#888" strokeDasharray="3 3" />
                              <ChartTooltip
                                content={({ active, payload, label }) => {
                                  if (active && payload && payload.length) {
                                    const ingresos = payload.filter(p =>
                                      p.dataKey?.toString().includes("MargenFinanciero") ||
                                      p.dataKey?.toString().includes("Comisiones")
                                    );
                                    const costos = payload.filter(p =>
                                      p.dataKey?.toString().includes("CostoCredito") ||
                                      p.dataKey?.toString().includes("GastosAdmin") ||
                                      p.dataKey?.toString().includes("Impuestos") ||
                                      p.dataKey?.toString().includes("InteresNC")
                                    );

                                    const totalIngresos = ingresos.reduce((sum, p) => sum + (p.value as number || 0), 0);
                                    const totalCostos = costos.reduce((sum, p) => sum + Math.abs(p.value as number || 0), 0);
                                    const resultado = totalIngresos - totalCostos;

                                    return (
                                      <div className="rounded-lg border bg-background p-3 shadow-sm min-w-[220px]">
                                        <p className="font-semibold text-sm mb-2">{label}</p>

                                        <div className="mb-2">
                                          <p className="text-xs font-medium text-green-600 mb-1">Ingresos</p>
                                          {ingresos.map((entry, i) => (
                                            <div key={i} className="flex items-center justify-between gap-4 text-xs">
                                              <div className="flex items-center gap-2">
                                                <div
                                                  className="w-2 h-2 rounded-full"
                                                  style={{ backgroundColor: entry.color }}
                                                />
                                                <span>{entry.name}</span>
                                              </div>
                                              <span className="font-medium">
                                                {formatMoney(entry.value as number)}
                                              </span>
                                            </div>
                                          ))}
                                        </div>

                                        <div className="mb-2">
                                          <p className="text-xs font-medium text-red-600 mb-1">Costos</p>
                                          {costos.map((entry, i) => (
                                            <div key={i} className="flex items-center justify-between gap-4 text-xs">
                                              <div className="flex items-center gap-2">
                                                <div
                                                  className="w-2 h-2 rounded-full"
                                                  style={{ backgroundColor: entry.color }}
                                                />
                                                <span>{entry.name}</span>
                                              </div>
                                              <span className="font-medium">
                                                {formatMoney(Math.abs(entry.value as number))}
                                              </span>
                                            </div>
                                          ))}
                                        </div>

                                        <div className="pt-2 border-t">
                                          <div className="flex items-center justify-between text-xs font-semibold">
                                            <span>Resultado</span>
                                            <span className={resultado >= 0 ? "text-green-600" : "text-red-600"}>
                                              {formatMoney(resultado)}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                              {areasConfig.map((area) => (
                                <Area
                                  key={area.dataKey}
                                  type="monotone"
                                  dataKey={area.dataKey}
                                  name={area.label}
                                  stackId={area.stackId}
                                  stroke={area.color}
                                  fill={area.color}
                                  fillOpacity={0.7}
                                />
                              ))}
                              <Line
                                type="monotone"
                                dataKey={resultadoKey}
                                name="Resultado"
                                stroke={COLORES_PL.resultado}
                                strokeWidth={2}
                                dot={{ fill: COLORES_PL.resultado, r: 3 }}
                                activeDot={{ r: 5 }}
                              />
                            </ComposedChart>
                          </ChartContainer>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {/* Leyenda */}
              {selectedBancos.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-medium text-green-600">Ingresos:</span>
                      {areasConfig.slice(0, 2).map((area) => (
                        <div key={area.dataKey} className="flex items-center gap-1">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: area.color }} />
                          <span className="text-xs text-muted-foreground">{area.label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-medium text-red-600">Costos:</span>
                      {areasConfig.slice(2).map((area) => (
                        <div key={area.dataKey} className="flex items-center gap-1">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: area.color }} />
                          <span className="text-xs text-muted-foreground">{area.label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-0.5 w-4" style={{ backgroundColor: COLORES_PL.resultado }} />
                      <span className="text-xs font-medium" style={{ color: COLORES_PL.resultado }}>Resultado</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
