"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const BANCO_SISTEMA_ID = 30;

// Función para obtener nombre corto de un banco
function getNombreCorto(banco: Banco): string {
  const info = BANCOS_INFO[banco.id];
  return info?.nombreCorto || banco.nombre.split(" ").slice(0, 2).join(" ");
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState<{ anio: number; mes: number } | null>(null);
  const [kpisSistema, setKpisSistema] = useState<Record<string, number>>({});
  const [rankingActivos, setRankingActivos] = useState<RankingData[]>([]);
  const [evolucionTop5, setEvolucionTop5] = useState<EvolucionData[]>([]);
  const [carteraSistema, setCarteraSistema] = useState<CarteraData[]>([]);
  const [topBancosInfo, setTopBancosInfo] = useState<TopBancoInfo[]>([]);

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();

      try {
        // 1. Obtener último período
        const { data: ultimoPeriodo } = await supabase
          .from("metricas_mensuales")
          .select("anio, mes")
          .order("anio", { ascending: false })
          .order("mes", { ascending: false })
          .limit(1)
          .single();

        if (!ultimoPeriodo) return;
        setPeriodo(ultimoPeriodo);

        const { anio, mes } = ultimoPeriodo;

        // 2. KPIs del sistema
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

        // 3. Ranking top 10 por activos
        const { data: ranking } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, valor, bancos(*)")
          .eq("metrica_id", "TAM_001")
          .eq("anio", anio)
          .eq("mes", mes)
          .neq("id_banco", BANCO_SISTEMA_ID)
          .order("valor", { ascending: false })
          .limit(10);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rankingData: RankingData[] = (ranking || []).map((r: any) => ({
          id_banco: r.id_banco,
          valor: r.valor,
          bancos: r.bancos as Banco,
        }));
        setRankingActivos(rankingData);

        // Preparar info de top 5 bancos con nombres cortos
        const top5 = rankingData.slice(0, 5);
        const top5Info: TopBancoInfo[] = top5.map((r) => ({
          id: r.id_banco,
          nombre: r.bancos.nombre,
          nombreCorto: getNombreCorto(r.bancos),
        }));
        setTopBancosInfo(top5Info);

        // 4. Evolución de activos top 5 bancos
        if (top5.length > 0) {
          const top5Ids = top5.map((r) => r.id_banco);

          const { data: evolucion } = await supabase
            .from("metricas_mensuales")
            .select("id_banco, anio, mes, valor")
            .eq("metrica_id", "TAM_001")
            .in("id_banco", top5Ids)
            .order("anio", { ascending: true })
            .order("mes", { ascending: true });

          // Transformar datos para el gráfico usando nombres cortos
          const periodos = new Map<string, EvolucionData>();

          evolucion?.forEach((e) => {
            const key = `${e.anio}-${String(e.mes).padStart(2, "0")}`;
            if (!periodos.has(key)) {
              periodos.set(key, { periodo: formatPeriodo(e.anio, e.mes) });
            }
            const bancoInfo = top5Info.find((b) => b.id === e.id_banco);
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
        }

        // 5. Composición de cartera del sistema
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
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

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
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard Sistema Bancario</h1>
          <p className="text-muted-foreground">
            {periodo
              ? `Datos al ${formatPeriodo(periodo.anio, periodo.mes)}`
              : "Cargando período..."}
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Total Activos Sistema
              </CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatMoney(kpisSistema.TAM_001 || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Suma de activos de todos los bancos
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Colocaciones Totales
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatMoney(kpisSistema.TAM_002 || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Créditos otorgados al mercado
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Depósitos Totales
              </CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatMoney(kpisSistema.TAM_003 || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Vista + Plazo
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Resultado del Sistema
              </CardTitle>
              <PiggyBank className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatMoney(kpisSistema.REN_001 || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Utilidad acumulada YTD
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="ranking" className="space-y-4">
          <TabsList>
            <TabsTrigger value="ranking">Ranking</TabsTrigger>
            <TabsTrigger value="evolucion">Evolución</TabsTrigger>
            <TabsTrigger value="cartera">Composición</TabsTrigger>
          </TabsList>

          <TabsContent value="ranking" className="space-y-4">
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

          <TabsContent value="evolucion" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Evolución de Activos - Top 5 Bancos</CardTitle>
                <CardDescription>
                  Histórico de datos disponibles
                </CardDescription>
              </CardHeader>
              <CardContent>
                {evolucionTop5.length > 1 ? (
                  <ChartContainer config={evolucionChartConfig} className="h-[400px]">
                    <LineChart data={evolucionTop5}>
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
                      {topBancosInfo.map((banco, i) => (
                        <Line
                          key={banco.id}
                          type="monotone"
                          dataKey={banco.nombreCorto}
                          stroke={COLORES_BANCOS[i]}
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      ))}
                    </LineChart>
                  </ChartContainer>
                ) : (
                  <div className="flex items-center justify-center h-[400px] text-muted-foreground">
                    <p>No hay suficientes datos históricos para mostrar la evolución</p>
                  </div>
                )}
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
