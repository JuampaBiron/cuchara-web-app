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
import { COLORES_BANCOS, METRICAS_CARTERA } from "@/lib/utils/constants";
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

const BANCO_SISTEMA_ID = 30;

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState<{ anio: number; mes: number } | null>(null);
  const [kpisSistema, setKpisSistema] = useState<Record<string, number>>({});
  const [rankingActivos, setRankingActivos] = useState<RankingData[]>([]);
  const [evolucionTop5, setEvolucionTop5] = useState<EvolucionData[]>([]);
  const [carteraSistema, setCarteraSistema] = useState<CarteraData[]>([]);
  const [topBancos, setTopBancos] = useState<Banco[]>([]);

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

        setRankingActivos((ranking as RankingData[]) || []);

        const top5Ids = ranking?.slice(0, 5).map((r) => r.id_banco) || [];
        setTopBancos(ranking?.slice(0, 5).map((r) => r.bancos) || []);

        // 4. Evolución de activos top 5 bancos (últimos 12 meses)
        if (top5Ids.length > 0) {
          const { data: evolucion } = await supabase
            .from("metricas_mensuales")
            .select("id_banco, anio, mes, valor")
            .eq("metrica_id", "TAM_001")
            .in("id_banco", top5Ids)
            .gte("anio", anio - 1)
            .order("anio")
            .order("mes");

          // Transformar datos para el gráfico
          const periodos = new Map<string, EvolucionData>();
          evolucion?.forEach((e) => {
            const key = `${e.anio}-${e.mes}`;
            if (!periodos.has(key)) {
              periodos.set(key, { periodo: formatPeriodo(e.anio, e.mes) });
            }
            const banco = ranking?.find((r) => r.id_banco === e.id_banco);
            if (banco) {
              periodos.get(key)![banco.bancos.nombre] = e.valor;
            }
          });
          setEvolucionTop5(Array.from(periodos.values()).slice(-12));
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
          const metrica = METRICAS_CARTERA[c.metrica_id as keyof typeof METRICAS_CARTERA];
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

  const rankingChartConfig = {
    valor: {
      label: "Total Activos",
      color: "hsl(var(--chart-1))",
    },
  } satisfies ChartConfig;

  const evolucionChartConfig = topBancos.reduce((acc, banco, i) => {
    acc[banco.nombre] = {
      label: banco.nombre,
      color: COLORES_BANCOS[i],
    };
    return acc;
  }, {} as ChartConfig);

  const carteraChartConfig = {
    comercial: { label: "Comercial", color: METRICAS_CARTERA.CAR_001.color },
    vivienda: { label: "Vivienda", color: METRICAS_CARTERA.CAR_002.color },
    consumo: { label: "Consumo", color: METRICAS_CARTERA.CAR_003.color },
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
                      nombre: r.bancos.nombre,
                      valor: r.valor,
                      id: r.id_banco,
                    }))}
                    layout="vertical"
                    margin={{ left: 120 }}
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
                      width={110}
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
                  Últimos 12 meses de datos históricos
                </CardDescription>
              </CardHeader>
              <CardContent>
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
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent formatter={(value) => formatMoney(value as number)} />}
                    />
                    {topBancos.map((banco, i) => (
                      <Line
                        key={banco.id}
                        type="monotone"
                        dataKey={banco.nombre}
                        stroke={COLORES_BANCOS[i]}
                        strokeWidth={2}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ChartContainer>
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
                  <div className="mt-4 grid grid-cols-3 gap-2">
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
                      const percentage = ((item.value / total) * 100).toFixed(1);
                      return (
                        <div key={item.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{item.name}</span>
                            <span>{formatMoney(item.value)}</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full"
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
