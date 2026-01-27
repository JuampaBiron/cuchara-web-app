"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { TrendingUp, TrendingDown, Minus, Percent, PieChart, Users, Building2 } from "lucide-react";
import { COLORES_CARTERA, COLORES_BANCOS } from "@/lib/utils/constants";
import { formatMoney, formatMoneyShort } from "@/lib/utils/formatters";
import { BancoCarteraData, SistemaData, chartConfig, TIME_RANGES } from "./types";

interface DetalleTabProps {
  bancosData: BancoCarteraData[];
  selectedBanco: BancoCarteraData | null;
  setSelectedBanco: (banco: BancoCarteraData) => void;
  timeRange: number;
  setTimeRange: (value: number) => void;
  sistemaData: SistemaData | null;
}

function KpiCard({
  label,
  value,
  sistemaValue,
  icon: Icon,
  format = "percent",
}: {
  label: string;
  value: number | null;
  sistemaValue: number | null;
  icon: React.ElementType;
  format?: "percent" | "money" | "number";
}) {
  const formatValue = (v: number | null | undefined) => {
    if (v === null || v === undefined) return "N/D";
    if (format === "percent") return `${v.toFixed(2)}%`;
    if (format === "money") return formatMoneyShort(v);
    return v.toFixed(1);
  };

  const diff = value !== null && sistemaValue !== null ? value - sistemaValue : null;
  const diffColor = diff === null ? "text-muted-foreground" : diff > 0 ? "text-green-600" : diff < 0 ? "text-red-600" : "text-muted-foreground";
  const DiffIcon = diff === null ? Minus : diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus;

  return (
    <div className="p-4 rounded-lg border bg-card">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold">{formatValue(value)}</p>
      <div className={`flex items-center gap-1 text-xs mt-1 ${diffColor}`}>
        <DiffIcon className="h-3 w-3" />
        <span>
          {diff !== null ? `${diff > 0 ? "+" : ""}${diff.toFixed(2)}pp vs sistema` : "Sin comparación"}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mt-1">
        Sistema: {formatValue(sistemaValue)}
      </p>
    </div>
  );
}

export function DetalleTab({
  bancosData,
  selectedBanco,
  setSelectedBanco,
  timeRange,
  setTimeRange,
  sistemaData,
}: DetalleTabProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Bank selector */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">Seleccionar Banco</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 max-h-[600px] overflow-y-auto">
          {bancosData.map((banco, i) => (
            <button
              key={banco.id}
              onClick={() => setSelectedBanco(banco)}
              className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                selectedBanco?.id === banco.id
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ backgroundColor: COLORES_BANCOS[i % COLORES_BANCOS.length], color: "white" }}
                >
                  {i + 1}
                </div>
                <span className="font-medium">{banco.nombreCorto}</span>
              </div>
              <span className={`text-sm ${selectedBanco?.id === banco.id ? "" : "text-muted-foreground"}`}>
                {formatMoneyShort(banco.total)}
              </span>
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Selected bank detail */}
      {selectedBanco && (
        <div className="lg:col-span-2 space-y-6">
          {/* KPIs Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Indicadores Clave</CardTitle>
              <CardDescription>Comparación con el sistema bancario</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                  label="ROE"
                  value={selectedBanco.roe}
                  sistemaValue={sistemaData?.roe ?? null}
                  icon={Percent}
                  format="percent"
                />
                <KpiCard
                  label="ROA"
                  value={selectedBanco.roa}
                  sistemaValue={sistemaData?.roa ?? null}
                  icon={Building2}
                  format="percent"
                />
                <KpiCard
                  label="Market Share"
                  value={selectedBanco.marketShare}
                  sistemaValue={null}
                  icon={PieChart}
                  format="percent"
                />
                <KpiCard
                  label="Coloc. / Empleado"
                  value={selectedBanco.colocacionesPorEmpleado}
                  sistemaValue={sistemaData?.colocacionesPorEmpleado ?? null}
                  icon={Users}
                  format="money"
                />
              </div>
            </CardContent>
          </Card>

          {/* Cartera breakdown */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{selectedBanco.nombre}</CardTitle>
              <CardDescription>Composición de cartera</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Stats */}
              <div className="grid gap-4 sm:grid-cols-3">
                {(["comercial", "vivienda", "consumo"] as const).map((tipo) => (
                  <div
                    key={tipo}
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: `${COLORES_CARTERA[tipo]}15` }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORES_CARTERA[tipo] }} />
                      <span className="text-sm font-medium">
                        {tipo === "comercial" ? "Comerciales" : tipo === "vivienda" ? "Vivienda" : "Consumo"}
                      </span>
                    </div>
                    <p className="text-xl font-bold">{formatMoney(selectedBanco[tipo])}</p>
                    <p className="text-sm text-muted-foreground">
                      {(selectedBanco[`${tipo}Pct` as keyof BancoCarteraData] as number)?.toFixed(1)}% del total
                    </p>
                  </div>
                ))}
              </div>

              {/* Evolution chart */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-sm font-medium">Evolución Histórica</h4>
                  <div className="flex rounded-md border p-0.5 gap-0.5">
                    {TIME_RANGES.map((range) => (
                      <button
                        key={range.label}
                        onClick={() => setTimeRange(range.months)}
                        className={`px-2 py-0.5 text-xs font-medium rounded transition-colors ${
                          timeRange === range.months
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-muted text-muted-foreground"
                        }`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>
                <ChartContainer config={chartConfig} className="h-[250px]">
                  <AreaChart
                    data={timeRange === 0 ? selectedBanco.datos : selectedBanco.datos.slice(-timeRange)}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="periodo"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => formatMoneyShort(v)}
                      tick={{ fontSize: 11 }}
                      width={50}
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
                    <Area type="monotone" dataKey="comercial" stackId="1" stroke={COLORES_CARTERA.comercial} fill={COLORES_CARTERA.comercial} fillOpacity={0.7} />
                    <Area type="monotone" dataKey="vivienda" stackId="1" stroke={COLORES_CARTERA.vivienda} fill={COLORES_CARTERA.vivienda} fillOpacity={0.7} />
                    <Area type="monotone" dataKey="consumo" stackId="1" stroke={COLORES_CARTERA.consumo} fill={COLORES_CARTERA.consumo} fillOpacity={0.7} />
                  </AreaChart>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
