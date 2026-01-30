"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  Building2,
  TrendingUp,
  Wallet,
  PiggyBank,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatMoney, formatMoneyShort, formatPeriodo } from "@/lib/utils/formatters";
import { COLORES_BANCOS, METRICAS_CARTERA, BANCOS_INFO } from "@/lib/utils/constants";
import type { Banco } from "@/lib/supabase/types";

interface RankingData {
  id_banco: number;
  valor: number;
  bancos: Banco;
}

interface EvolucionData {
  periodo: string;
  [key: string]: string | number;
}

interface CarteraData {
  name: string;
  value: number;
  fill: string;
}

interface TopBancoInfo {
  id: number;
  nombre: string;
  nombreCorto: string;
}

interface Periodo {
  anio: number;
  mes: number;
}

const BANCO_SISTEMA_ID = 30;

// Función para obtener nombre corto de un banco
function getNombreCorto(banco: Banco): string {
  const info = BANCOS_INFO[banco.id];
  return info?.nombreCorto || banco.nombre.split(" ").slice(0, 2).join(" ");
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [periodosDisponibles, setPeriodosDisponibles] = useState<Periodo[]>([]);
  const [selectedPeriodo, setSelectedPeriodo] = useState<Periodo | null>(null);
  const [kpisSistema, setKpisSistema] = useState<Record<string, number>>({});
  const [rankingActivos, setRankingActivos] = useState<RankingData[]>([]);
  const [evolucionTop5, setEvolucionTop5] = useState<EvolucionData[]>([]);
  const [carteraSistema, setCarteraSistema] = useState<CarteraData[]>([]);
  const [topBancosInfo, setTopBancosInfo] = useState<TopBancoInfo[]>([]);
  const [selectedBancos, setSelectedBancos] = useState<number[]>([]);

  // Cargar períodos disponibles al inicio
  useEffect(() => {
    async function fetchPeriodos() {
      const supabase = createClient();

      try {
        // Obtener todos los períodos disponibles
        const { data: periodos } = await supabase
          .from("metricas_mensuales")
          .select("anio, mes")
          .eq("id_banco", BANCO_SISTEMA_ID)
          .order("anio", { ascending: false })
          .order("mes", { ascending: false });

        if (!periodos || periodos.length === 0) return;

        // Eliminar duplicados y crear lista única de períodos
        const periodosUnicos = Array.from(
          new Map(periodos.map(p => [`${p.anio}-${p.mes}`, p])).values()
        );

        setPeriodosDisponibles(periodosUnicos);
        // Seleccionar el período más reciente por defecto
        setSelectedPeriodo(periodosUnicos[0]);
      } catch (error) {
        console.error("Error fetching períodos:", error);
      }
    }

    fetchPeriodos();
  }, []);

  // Cargar estructura inicial de bancos (solo una vez)
  useEffect(() => {
    async function fetchBancosInfo() {
      const supabase = createClient();

      try {
        // Obtener último período para estructura de bancos
        const { data: ultimoPeriodo } = await supabase
          .from("metricas_mensuales")
          .select("anio, mes")
          .order("anio", { ascending: false })
          .order("mes", { ascending: false })
          .limit(1)
          .single();

        if (!ultimoPeriodo) return;

        // Obtener top 20 bancos del último período
        const { data: ranking } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, valor, bancos(*)")
          .eq("metrica_id", "TAM_001")
          .eq("anio", ultimoPeriodo.anio)
          .eq("mes", ultimoPeriodo.mes)
          .neq("id_banco", BANCO_SISTEMA_ID)
          .order("valor", { ascending: false })
          .limit(20);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rankingData: RankingData[] = (ranking || []).map((r: any) => ({
          id_banco: r.id_banco,
          valor: r.valor,
          bancos: r.bancos as Banco,
        }));

        // Preparar info de todos los bancos con nombres cortos
        const bancosInfo: TopBancoInfo[] = rankingData.map((r) => ({
          id: r.id_banco,
          nombre: r.bancos.nombre,
          nombreCorto: getNombreCorto(r.bancos),
        }));
        setTopBancosInfo(bancosInfo);

        // Seleccionar los primeros 5 bancos por defecto
        if (bancosInfo.length > 0) {
          setSelectedBancos(bancosInfo.slice(0, 5).map(b => b.id));
        }

        // Cargar evolución de activos (últimos 12 meses, independiente del período seleccionado)
        const bancosIds = rankingData.map((r) => r.id_banco);
        const { data: evolucion } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, anio, mes, valor")
          .eq("metrica_id", "TAM_001")
          .in("id_banco", bancosIds)
          .order("anio", { ascending: true })
          .order("mes", { ascending: true });

        // Transformar datos para el gráfico usando nombres cortos
        const periodos = new Map<string, EvolucionData>();

        evolucion?.forEach((e) => {
          const key = `${e.anio}-${String(e.mes).padStart(2, "0")}`;
          if (!periodos.has(key)) {
            periodos.set(key, { periodo: formatPeriodo(e.anio, e.mes) });
          }
          const bancoInfo = bancosInfo.find((b: TopBancoInfo) => b.id === e.id_banco);
          if (bancoInfo) {
            periodos.get(key)![bancoInfo.nombreCorto] = e.valor;
          }
        });

        // Ordenar y tomar últimos 12
        const sortedPeriodos = Array.from(periodos.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([, data]) => data)
          .slice(-12);

        setEvolucionTop5(sortedPeriodos);
      } catch (error) {
        console.error("Error fetching bancos info:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchBancosInfo();
  }, []);

  // Cargar datos que dependen del período seleccionado (KPIs, ranking, cartera)
  useEffect(() => {
    if (!selectedPeriodo) return;

    async function fetchPeriodoData() {
      const supabase = createClient();

      try {
        const { anio, mes } = selectedPeriodo!;

        // KPIs del sistema para el período seleccionado
        const { data: kpis } = await supabase
          .from("metricas_mensuales")
          .select("metrica_id, valor")
          .eq("id_banco", BANCO_SISTEMA_ID)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", ["TAM_001", "TAM_002", "TAM_003", "REN_001"]);

        const kpisMap: Record<string, number> = {};
        kpis?.forEach((k) => (kpisMap[k.metrica_id] = k.valor));
        setKpisSistema(kpisMap);

        // Ranking de bancos para el período seleccionado
        const { data: ranking } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, valor, bancos(*)")
          .eq("metrica_id", "TAM_001")
          .eq("anio", anio)
          .eq("mes", mes)
          .neq("id_banco", BANCO_SISTEMA_ID)
          .order("valor", { ascending: false })
          .limit(20);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rankingData: RankingData[] = (ranking || []).map((r: any) => ({
          id_banco: r.id_banco,
          valor: r.valor,
          bancos: r.bancos as Banco,
        }));
        setRankingActivos(rankingData);

        // Composición de cartera del sistema para el período seleccionado
        const { data: cartera } = await supabase
          .from("metricas_mensuales")
          .select("metrica_id, valor")
          .eq("id_banco", BANCO_SISTEMA_ID)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", ["CAR_001", "CAR_002", "CAR_003"]);

        const carteraData: CarteraData[] = [];
        cartera?.forEach((c) => {
          const metrica = METRICAS_CARTERA[c.metrica_id];
          if (metrica) {
            carteraData.push({
              name: metrica.nombre,
              value: c.valor,
              fill: metrica.color,
            });
          }
        });
        setCarteraSistema(carteraData);
      } catch (error) {
        console.error("Error fetching periodo data:", error);
      }
    }

    fetchPeriodoData();
  }, [selectedPeriodo]);

  // Chart configs
  const rankingChartConfig = {
    valor: {
      label: "Total Activos",
      color: COLORES_BANCOS[0],
    },
  } satisfies ChartConfig;

  const evolucionChartConfig = topBancosInfo.reduce((acc, banco, i) => {
    acc[banco.nombreCorto] = {
      label: banco.nombreCorto,
      color: COLORES_BANCOS[i],
    };
    return acc;
  }, {} as ChartConfig);

  const carteraChartConfig = {
    Comercial: { label: "Comercial", color: METRICAS_CARTERA.CAR_001.color },
    Vivienda: { label: "Vivienda", color: METRICAS_CARTERA.CAR_002.color },
    Consumo: { label: "Consumo", color: METRICAS_CARTERA.CAR_003.color },
  } satisfies ChartConfig;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Dashboard Sistema Bancario</h1>
          <p className="text-muted-foreground">
            {selectedPeriodo
              ? `Datos al ${formatPeriodo(selectedPeriodo.anio, selectedPeriodo.mes)}`
              : "Cargando período..."}
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="ejecutivo" className="space-y-4">
          <TabsList>
            <TabsTrigger value="ejecutivo">Ejecutivo</TabsTrigger>
            <TabsTrigger value="mercado">Mercado</TabsTrigger>
            <TabsTrigger value="cartera">Cartera</TabsTrigger>
            <TabsTrigger value="fondeo">Fondeo</TabsTrigger>
            <TabsTrigger value="rentabilidad">Rentabilidad</TabsTrigger>
          </TabsList>

          {/* Selectores */}
          <div className="flex flex-wrap items-center gap-6">
            {/* Selector de período */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Período:</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[180px] justify-start">
                    {selectedPeriodo
                      ? formatPeriodo(selectedPeriodo.anio, selectedPeriodo.mes)
                      : "Seleccionar período..."}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                  <div className="max-h-[300px] overflow-y-auto">
                    {periodosDisponibles.map((periodo) => {
                      const key = `${periodo.anio}-${periodo.mes}`;
                      const isSelected = selectedPeriodo?.anio === periodo.anio && selectedPeriodo?.mes === periodo.mes;

                      return (
                        <div
                          key={key}
                          className={`px-4 py-2 cursor-pointer hover:bg-muted ${isSelected ? "bg-muted font-medium" : ""}`}
                          onClick={() => setSelectedPeriodo(periodo)}
                        >
                          {formatPeriodo(periodo.anio, periodo.mes)}
                        </div>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Selector de bancos */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Bancos:</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[280px] justify-start">
                    {selectedBancos.length === 0
                      ? "Seleccionar bancos..."
                      : `${selectedBancos.length} banco${selectedBancos.length > 1 ? "s" : ""} seleccionado${selectedBancos.length > 1 ? "s" : ""}`}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                  <div className="max-h-[400px] overflow-y-auto p-4">
                    <div className="space-y-2">
                      {topBancosInfo.map((banco) => {
                        const totalSistema = kpisSistema.TAM_001 || 1;
                        const bancoData = rankingActivos.find(r => r.id_banco === banco.id);
                        const participacion = bancoData
                          ? ((bancoData.valor / totalSistema) * 100).toFixed(1)
                          : "0.0";

                        const isSelected = selectedBancos.includes(banco.id);

                        return (
                          <div
                            key={banco.id}
                            className="flex items-center space-x-2 hover:bg-muted p-2 rounded cursor-pointer"
                            onClick={() => {
                              setSelectedBancos(prev =>
                                prev.includes(banco.id)
                                  ? prev.filter(id => id !== banco.id)
                                  : [...prev, banco.id]
                              );
                            }}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => {
                                setSelectedBancos(prev =>
                                  prev.includes(banco.id)
                                    ? prev.filter(id => id !== banco.id)
                                    : [...prev, banco.id]
                                );
                              }}
                            />
                            <label className="flex-1 cursor-pointer text-sm">
                              {banco.nombreCorto}
                            </label>
                            <span className="text-sm text-muted-foreground">
                              {participacion}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

        {/* Tab Content */}
        <TabsContent value="ejecutivo" className="space-y-4">
          {/* Grid superior: KPI Cards 2x2 (50%) + Concentración (50%) */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Columna 1: KPI Cards 2x2 */}
            <div className="grid gap-4 grid-cols-2 grid-rows-2">
              <Card className="p-6 flex flex-col justify-center">
                <div className="flex flex-row items-center justify-between mb-6">
                  <div className="text-xl font-medium text-muted-foreground uppercase tracking-wide">
                    Total Activos
                  </div>
                  <Building2 className="h-15 w-15 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <div className="text-6xl font-bold mb-3 leading-tight">
                    {formatMoney(kpisSistema.TAM_001 || 0)}
                  </div>
                  <p className="text-l text-muted-foreground">
                    Sistema bancario completo
                  </p>
                </div>
              </Card>
              <Card className="p-6 flex flex-col justify-center">
                <div className="flex flex-row items-center justify-between mb-6">
                  <div className="text-xl font-medium text-muted-foreground uppercase tracking-wide">
                    Colocaciones
                  </div>
                  <TrendingUp className="h-15 w-15 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <div className="text-6xl font-bold mb-3 leading-tight">
                    {formatMoney(kpisSistema.TAM_002 || 0)}
                  </div>
                  <p className="text-l text-muted-foreground">
                    Créditos al mercado
                  </p>
                </div>
              </Card>
              <Card className="p-6 flex flex-col justify-center">
                <div className="flex flex-row items-center justify-between mb-6">
                  <div className="text-xl font-medium text-muted-foreground uppercase tracking-wide">
                    Depósitos
                  </div>
                  <Wallet className="h-15 w-15 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <div className="text-6xl font-bold mb-3 leading-tight">
                    {formatMoney(kpisSistema.TAM_003 || 0)}
                  </div>
                  <p className="text-l text-muted-foreground">
                    Vista + Plazo
                  </p>
                </div>
              </Card>
              <Card className="p-6 flex flex-col justify-center">
                <div className="flex flex-row items-center justify-between mb-6">
                  <div className="text-xl font-medium text-muted-foreground uppercase tracking-wide">
                    Resultado
                  </div>
                  <PiggyBank className="h-15 w-15 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <div className="text-6xl font-bold mb-3 leading-tight">
                    {formatMoney(kpisSistema.REN_001 || 0)}
                  </div>
                  <p className="text-l text-muted-foreground">
                    Utilidad YTD
                  </p>
                </div>
              </Card>
            </div>

            {/* Columna 2: Concentración de mercado */}
            <Card>
              <CardHeader>
                <CardTitle>Concentración del Mercado</CardTitle>
                <CardDescription>
                  {selectedBancos.length > 0
                    ? `Participación de los ${selectedBancos.length} banco${selectedBancos.length > 1 ? "s" : ""} seleccionado${selectedBancos.length > 1 ? "s" : ""}`
                    : "Selecciona bancos para ver su participación"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {rankingActivos.length > 0 && selectedBancos.length > 0 ? (
                  <div className="space-y-4">
                    {/* Gráfico de barras horizontales */}
                    <div className="h-[320px] overflow-y-auto pr-2">
                      <ChartContainer config={rankingChartConfig} className="h-full">
                        <BarChart
                          data={rankingActivos
                            .filter(banco => selectedBancos.includes(banco.id_banco))
                            .map((banco) => {
                              const totalSistema = kpisSistema.TAM_001 || 1;
                              const participacion = (banco.valor / totalSistema) * 100;
                              const colorIndex = topBancosInfo.findIndex(b => b.id === banco.id_banco);
                              return {
                                nombre: getNombreCorto(banco.bancos),
                                participacion: participacion,
                                color: COLORES_BANCOS[colorIndex % COLORES_BANCOS.length],
                              };
                            })
                            .sort((a, b) => b.participacion - a.participacion)}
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
                                        {payload[0].value}% del sistema
                                      </span>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="participacion" radius={[0, 4, 4, 0]}>
                            {rankingActivos
                              .filter(banco => selectedBancos.includes(banco.id_banco))
                              .map((banco) => {
                                const colorIndex = topBancosInfo.findIndex(b => b.id === banco.id_banco);
                                return (
                                  <Cell
                                    key={banco.id_banco}
                                    fill={COLORES_BANCOS[colorIndex % COLORES_BANCOS.length]}
                                  />
                                );
                              })}
                          </Bar>
                        </BarChart>
                      </ChartContainer>
                    </div>

                    {/* Participación agregada de bancos seleccionados */}
                    {(() => {
                      const totalSistema = kpisSistema.TAM_001 || 1;
                      const selectedTotal = rankingActivos
                        .filter(banco => selectedBancos.includes(banco.id_banco))
                        .reduce((sum, b) => sum + b.valor, 0);
                      const participacionSelected = (selectedTotal / totalSistema) * 100;
                      return (
                        <div className="pt-4 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-semibold">
                              Concentración Total
                            </span>
                            <span className="text-2xl font-bold">
                              {participacionSelected.toFixed(1)}%
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            del total de activos del sistema
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    {selectedBancos.length === 0
                      ? "Selecciona bancos desde el menú superior"
                      : "No hay datos disponibles"}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Evolución de Activos - Full Width */}
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>
                Evolución de Activos
                {selectedBancos.length > 0 && ` - ${selectedBancos.length} ${selectedBancos.length === 1 ? "Banco" : "Bancos"}`}
              </CardTitle>
              <CardDescription>
                Tendencia de los bancos seleccionados
              </CardDescription>
            </CardHeader>
            <CardContent className="pr-2">
              {evolucionTop5.length > 1 && selectedBancos.length > 0 ? (
                <ChartContainer config={evolucionChartConfig} className="h-[500px] w-full">
                  <LineChart
                    data={evolucionTop5}
                    margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="periodo"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => formatMoneyShort(v)}
                      width={60}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent formatter={(value) => formatMoney(value as number)} />}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    {topBancosInfo
                      .filter(banco => selectedBancos.includes(banco.id))
                      .map((banco, i) => (
                        <Line
                          key={banco.id}
                          type="monotone"
                          dataKey={banco.nombreCorto}
                          stroke={COLORES_BANCOS[i % COLORES_BANCOS.length]}
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      ))}
                  </LineChart>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-[500px] text-muted-foreground">
                  <p>
                    {selectedBancos.length === 0
                      ? "Selecciona al menos un banco para visualizar"
                      : "No hay suficientes datos históricos para mostrar la evolución"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

          <TabsContent value="mercado" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Top 10 Bancos por Total Activos</CardTitle>
                <CardDescription>
                  Ranking de las principales instituciones bancarias
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={rankingChartConfig} className="h-[400px]">
                  <BarChart
                    data={rankingActivos.map((r) => ({
                      nombre: getNombreCorto(r.bancos),
                      valor: r.valor,
                      id: r.id_banco,
                    }))}
                    layout="vertical"
                    margin={{ left: 100 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => formatMoneyShort(v)}
                    />
                    <YAxis
                      dataKey="nombre"
                      type="category"
                      tickLine={false}
                      axisLine={false}
                      width={90}
                      tick={{ fontSize: 12 }}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent formatter={(value) => formatMoney(value as number)} />}
                    />
                    <Bar dataKey="valor" radius={[0, 4, 4, 0]}>
                      {rankingActivos.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORES_BANCOS[index % COLORES_BANCOS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
                <div className="mt-4 text-center">
                  <Link href="/bancos" className="text-sm text-primary hover:underline">
                    Ver todos los bancos →
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fondeo" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Fondeo</CardTitle>
                <CardDescription>
                  Estructura de pasivos del sistema (Próximamente)
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[400px] flex items-center justify-center">
                <p className="text-muted-foreground">
                  Esta sección estará disponible próximamente
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rentabilidad" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Rentabilidad</CardTitle>
                <CardDescription>
                  Performance financiero del sistema (Próximamente)
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[400px] flex items-center justify-center">
                <p className="text-muted-foreground">
                  Esta sección estará disponible próximamente
                </p>
              </CardContent>
            </Card>
          </TabsContent>

<TabsContent value="cartera" className="space-y-4">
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
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
