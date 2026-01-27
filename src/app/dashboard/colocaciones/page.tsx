"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatMoney, formatPeriodo } from "@/lib/utils/formatters";
import { COLORES_CARTERA, BANCOS_INFO } from "@/lib/utils/constants";
import { BancoCarteraData, SistemaData } from "./types";
import { ComparativoTab } from "./ComparativoTab";
import { EvolucionTab } from "./EvolucionTab";
import { DetalleTab } from "./DetalleTab";

const BANCO_SISTEMA_ID = 30;

function getNombreCorto(id: number, nombre: string): string {
  const info = BANCOS_INFO[id];
  return info?.nombreCorto || nombre.split(" ").slice(0, 2).join(" ");
}

export default function ColocacionesPage() {
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState<{ anio: number; mes: number } | null>(null);
  const [bancosData, setBancosData] = useState<BancoCarteraData[]>([]);
  const [sistemaData, setSistemaData] = useState<SistemaData | null>(null);
  const [selectedBanco, setSelectedBanco] = useState<BancoCarteraData | null>(null);
  const [timeRange, setTimeRange] = useState<number>(24);
  const [selectedBankIds, setSelectedBankIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();

      try {
        // 1. Get the latest period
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

        // Previous year same month for YoY variation
        const prevAnioYoY = anio - 1;

        // 2. Get sistema data (cartera + KPIs)
        const { data: sistemaMetrics } = await supabase
          .from("metricas_mensuales")
          .select("metrica_id, valor")
          .eq("id_banco", BANCO_SISTEMA_ID)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", ["CAR_001", "CAR_002", "CAR_003", "TAM_002", "KPI_001", "KPI_002", "KPI_020"]);

        let sistemaTotal = 0;
        if (sistemaMetrics) {
          const sistema: SistemaData = {
            comercial: 0, vivienda: 0, consumo: 0, total: 0,
            roe: null, roa: null, colocacionesPorEmpleado: null
          };
          sistemaMetrics.forEach((row) => {
            if (row.metrica_id === "CAR_001") sistema.comercial = row.valor;
            if (row.metrica_id === "CAR_002") sistema.vivienda = row.valor;
            if (row.metrica_id === "CAR_003") sistema.consumo = row.valor;
            if (row.metrica_id === "TAM_002") sistemaTotal = row.valor;
            if (row.metrica_id === "KPI_001") sistema.roe = row.valor;
            if (row.metrica_id === "KPI_002") sistema.roa = row.valor;
            if (row.metrica_id === "KPI_020") sistema.colocacionesPorEmpleado = row.valor;
          });
          sistema.total = sistema.comercial + sistema.vivienda + sistema.consumo;
          setSistemaData(sistema);
        }

        // 3. Get banks by total colocaciones
        const { data: topBancos } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, valor, bancos(id, nombre)")
          .eq("metrica_id", "TAM_002")
          .eq("anio", anio)
          .eq("mes", mes)
          .neq("id_banco", BANCO_SISTEMA_ID)
          .order("valor", { ascending: false });

        if (!topBancos || topBancos.length === 0) return;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bancoIds = topBancos.map((b: any) => b.id_banco);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bancosInfoMap = new Map(topBancos.map((b: any) => [
          b.id_banco,
          { id: b.id_banco, nombre: b.bancos?.nombre || `Banco ${b.id_banco}` }
        ]));

        // 4. Get current cartera data for all banks
        const { data: currentCartera } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, metrica_id, valor")
          .in("id_banco", bancoIds)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", ["CAR_001", "CAR_002", "CAR_003"]);

        // 5. Get same month previous year data for YoY variation
        const { data: prevCartera } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, metrica_id, valor")
          .in("id_banco", bancoIds)
          .eq("anio", prevAnioYoY)
          .eq("mes", mes)
          .in("metrica_id", ["CAR_001", "CAR_002", "CAR_003"]);

        // 6. Get historical data
        const { data: historicalData } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, anio, mes, metrica_id, valor")
          .in("id_banco", bancoIds)
          .in("metrica_id", ["CAR_001", "CAR_002", "CAR_003"])
          .order("anio", { ascending: true })
          .order("mes", { ascending: true });

        // 7. Get KPI data for all banks
        const { data: kpiData } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, metrica_id, valor")
          .in("id_banco", bancoIds)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", ["KPI_001", "KPI_002", "KPI_020"]);

        // Process KPI data
        const kpiByBanco = new Map<number, { roe: number | null; roa: number | null; colocacionesPorEmpleado: number | null }>();
        kpiData?.forEach((row) => {
          if (!kpiByBanco.has(row.id_banco)) {
            kpiByBanco.set(row.id_banco, { roe: null, roa: null, colocacionesPorEmpleado: null });
          }
          const data = kpiByBanco.get(row.id_banco)!;
          if (row.metrica_id === "KPI_001") data.roe = row.valor;
          if (row.metrica_id === "KPI_002") data.roa = row.valor;
          if (row.metrica_id === "KPI_020") data.colocacionesPorEmpleado = row.valor;
        });

        // Process current data
        const currentByBanco = new Map<number, { comercial: number; vivienda: number; consumo: number }>();
        currentCartera?.forEach((row) => {
          if (!currentByBanco.has(row.id_banco)) {
            currentByBanco.set(row.id_banco, { comercial: 0, vivienda: 0, consumo: 0 });
          }
          const data = currentByBanco.get(row.id_banco)!;
          if (row.metrica_id === "CAR_001") data.comercial = row.valor;
          if (row.metrica_id === "CAR_002") data.vivienda = row.valor;
          if (row.metrica_id === "CAR_003") data.consumo = row.valor;
        });

        // Process previous data
        const prevByBanco = new Map<number, number>();
        prevCartera?.forEach((row) => {
          const current = prevByBanco.get(row.id_banco) || 0;
          prevByBanco.set(row.id_banco, current + row.valor);
        });

        // Process historical data
        const historicalByBanco = new Map<number, Map<string, { comercial: number; vivienda: number; consumo: number }>>();
        historicalData?.forEach((row) => {
          if (!historicalByBanco.has(row.id_banco)) {
            historicalByBanco.set(row.id_banco, new Map());
          }
          const periodoKey = `${row.anio}-${String(row.mes).padStart(2, "0")}`;
          const periodosMap = historicalByBanco.get(row.id_banco)!;
          if (!periodosMap.has(periodoKey)) {
            periodosMap.set(periodoKey, { comercial: 0, vivienda: 0, consumo: 0 });
          }
          const data = periodosMap.get(periodoKey)!;
          if (row.metrica_id === "CAR_001") data.comercial = row.valor;
          if (row.metrica_id === "CAR_002") data.vivienda = row.valor;
          if (row.metrica_id === "CAR_003") data.consumo = row.valor;
        });

        // Build final data structure
        const result: BancoCarteraData[] = [];
        bancosInfoMap.forEach((info, bancoId) => {
          const current = currentByBanco.get(bancoId) || { comercial: 0, vivienda: 0, consumo: 0 };
          const total = current.comercial + current.vivienda + current.consumo;
          const prevTotal = prevByBanco.get(bancoId) || total;
          const variacion = prevTotal > 0 ? ((total - prevTotal) / prevTotal) * 100 : 0;

          const historical = historicalByBanco.get(bancoId);
          const datos: BancoCarteraData["datos"] = [];
          if (historical) {
            const sortedPeriodos = Array.from(historical.entries()).sort(([a], [b]) => a.localeCompare(b));
            sortedPeriodos.forEach(([key, data]) => {
              const [year, month] = key.split("-");
              const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
              datos.push({
                periodo: `${monthNames[parseInt(month) - 1]} ${year.slice(2)}`,
                periodoKey: key,
                ...data,
              });
            });
          }

          const kpis = kpiByBanco.get(bancoId) || { roe: null, roa: null, colocacionesPorEmpleado: null };
          const marketShare = sistemaTotal > 0 ? (total / sistemaTotal) * 100 : null;

          result.push({
            id: bancoId,
            nombre: info.nombre,
            nombreCorto: getNombreCorto(bancoId, info.nombre),
            ...current,
            total,
            comercialPct: total > 0 ? (current.comercial / total) * 100 : 0,
            viviendaPct: total > 0 ? (current.vivienda / total) * 100 : 0,
            consumoPct: total > 0 ? (current.consumo / total) * 100 : 0,
            variacion,
            roe: kpis.roe,
            roa: kpis.roa,
            colocacionesPorEmpleado: kpis.colocacionesPorEmpleado,
            marketShare,
            datos,
          });
        });

        // Sort by total
        result.sort((a, b) => b.total - a.total);
        setBancosData(result);
        if (result.length > 0) setSelectedBanco(result[0]);
        // Initialize with all banks selected
        setSelectedBankIds(new Set(result.map((b) => b.id)));

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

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
          <h1 className="text-3xl font-bold">Composición de Cartera</h1>
          <p className="text-muted-foreground">
            {periodo ? `Datos al ${formatPeriodo(periodo.anio, periodo.mes)}` : "Cargando..."}
          </p>
        </div>

        {/* Sistema Overview */}
        {sistemaData && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Sistema Bancario</CardTitle>
              <CardDescription>Composición total de colocaciones del sistema • T = Billones CLP</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Total Colocaciones</p>
                  <p className="text-2xl font-bold">{formatMoney(sistemaData.total)}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORES_CARTERA.comercial }} />
                    <p className="text-sm text-muted-foreground">Comerciales</p>
                  </div>
                  <p className="text-xl font-semibold">{formatMoney(sistemaData.comercial)}</p>
                  <p className="text-sm text-muted-foreground">
                    {((sistemaData.comercial / sistemaData.total) * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORES_CARTERA.vivienda }} />
                    <p className="text-sm text-muted-foreground">Vivienda</p>
                  </div>
                  <p className="text-xl font-semibold">{formatMoney(sistemaData.vivienda)}</p>
                  <p className="text-sm text-muted-foreground">
                    {((sistemaData.vivienda / sistemaData.total) * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORES_CARTERA.consumo }} />
                    <p className="text-sm text-muted-foreground">Consumo</p>
                  </div>
                  <p className="text-xl font-semibold">{formatMoney(sistemaData.consumo)}</p>
                  <p className="text-sm text-muted-foreground">
                    {((sistemaData.consumo / sistemaData.total) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
              {/* Stacked bar for sistema */}
              <div className="mt-6 h-4 rounded-full overflow-hidden flex">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${(sistemaData.comercial / sistemaData.total) * 100}%`,
                    backgroundColor: COLORES_CARTERA.comercial,
                  }}
                />
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${(sistemaData.vivienda / sistemaData.total) * 100}%`,
                    backgroundColor: COLORES_CARTERA.vivienda,
                  }}
                />
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${(sistemaData.consumo / sistemaData.total) * 100}%`,
                    backgroundColor: COLORES_CARTERA.consumo,
                  }}
                />
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="comparativo" className="space-y-6">
          <TabsList>
            <TabsTrigger value="comparativo">Comparativo</TabsTrigger>
            <TabsTrigger value="evolucion">Evolución</TabsTrigger>
            <TabsTrigger value="detalle">Detalle por Banco</TabsTrigger>
          </TabsList>

          <TabsContent value="comparativo" className="space-y-6">
            <ComparativoTab bancosData={bancosData} />
          </TabsContent>

          <TabsContent value="evolucion" className="space-y-6">
            <EvolucionTab
              bancosData={bancosData}
              timeRange={timeRange}
              setTimeRange={setTimeRange}
              selectedBankIds={selectedBankIds}
              setSelectedBankIds={setSelectedBankIds}
            />
          </TabsContent>

          <TabsContent value="detalle" className="space-y-6">
            <DetalleTab
              bancosData={bancosData}
              selectedBanco={selectedBanco}
              setSelectedBanco={setSelectedBanco}
              timeRange={timeRange}
              setTimeRange={setTimeRange}
              sistemaData={sistemaData}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
