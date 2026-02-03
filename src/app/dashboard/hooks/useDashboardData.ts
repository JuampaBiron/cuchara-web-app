"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatPeriodo } from "@/lib/utils/formatters";
import { METRICAS_CARTERA, METRICAS_FONDEO, BANCOS_INFO } from "@/lib/utils/constants";
import type { Banco } from "@/lib/supabase/types";
import type {
  RankingData,
  CarteraData,
  TopBancoInfo,
  Periodo,
  MetricaId,
} from "../types";
import { BANCO_SISTEMA_ID } from "../types";

function getNombreCorto(banco: Banco): string {
  const info = BANCOS_INFO[banco.id];
  return info?.nombreCorto || banco.nombre.split(" ").slice(0, 2).join(" ");
}

export function useDashboardData() {
  // Estados principales
  const [loading, setLoading] = useState(true);
  const [periodosDisponibles, setPeriodosDisponibles] = useState<Periodo[]>([]);
  const [selectedPeriodo, setSelectedPeriodo] = useState<Periodo | null>(null);
  const [kpisSistema, setKpisSistema] = useState<Record<string, number>>({});
  const [rankingActivos, setRankingActivos] = useState<RankingData[]>([]);
  const [carteraSistema, setCarteraSistema] = useState<CarteraData[]>([]);
  const [topBancosInfo, setTopBancosInfo] = useState<TopBancoInfo[]>([]);
  const [selectedBancos, setSelectedBancos] = useState<number[]>([]);

  // Estados para pestaña Mercado
  const [selectedMetrica, setSelectedMetrica] = useState<MetricaId>("TAM_001");
  const [rankingMetrica, setRankingMetrica] = useState<RankingData[]>([]);
  const [rankingPeriodoAnterior, setRankingPeriodoAnterior] = useState<Map<number, number>>(new Map());
  const [loadingMercado, setLoadingMercado] = useState(false);

  // Estados para gráfico de series de tiempo
  const [datosHistoricos, setDatosHistoricos] = useState<Record<string, unknown>[]>([]);
  const [loadingHistoricos, setLoadingHistoricos] = useState(false);

  // Estados para pestaña Cartera
  const [kpisCartera, setKpisCartera] = useState<Record<string, number>>({});
  const [carteraHistoricaPorBanco, setCarteraHistoricaPorBanco] = useState<Map<number, Record<string, unknown>[]>>(new Map());
  const [loadingCartera, setLoadingCartera] = useState(false);

  // Estados para pestaña Fondeo
  const [kpisFondeo, setKpisFondeo] = useState<Record<string, number>>({});
  const [fondeoSistema, setFondeoSistema] = useState<{ name: string; value: number; fill: string }[]>([]);
  const [fondeoHistoricoPorBanco, setFondeoHistoricoPorBanco] = useState<Map<number, Record<string, unknown>[]>>(new Map());
  const [loadingFondeo, setLoadingFondeo] = useState(false);

  // Estados para pestaña Resultados
  const [vistaResultados, setVistaResultados] = useState<"acumulada" | "mensual">("acumulada");
  const [kpisResultados, setKpisResultados] = useState<Record<string, number>>({});
  const [kpisResultadosMensual, setKpisResultadosMensual] = useState<Record<string, number>>({});
  const [rankingRoe, setRankingRoe] = useState<RankingData[]>([]);
  const [resultadosHistoricoPorBanco, setResultadosHistoricoPorBanco] = useState<Map<number, Record<string, unknown>[]>>(new Map());
  const [loadingResultados, setLoadingResultados] = useState(false);

  // Cargar períodos disponibles al inicio
  useEffect(() => {
    async function fetchPeriodos() {
      const supabase = createClient();

      try {
        const { data: periodos } = await supabase
          .from("metricas_mensuales")
          .select("anio, mes")
          .order("anio", { ascending: false })
          .order("mes", { ascending: false });

        if (!periodos || periodos.length === 0) return;

        const periodosUnicos = Array.from(
          new Map(periodos.map(p => [`${p.anio}-${p.mes}`, p])).values()
        );

        setPeriodosDisponibles(periodosUnicos);
        setSelectedPeriodo(periodosUnicos[0]);
      } catch (error) {
        console.error("Error fetching períodos:", error);
      }
    }

    fetchPeriodos();
  }, []);

  // Cargar estructura inicial de bancos
  useEffect(() => {
    async function fetchBancosInfo() {
      const supabase = createClient();

      try {
        const { data: ultimoPeriodo } = await supabase
          .from("metricas_mensuales")
          .select("anio, mes")
          .order("anio", { ascending: false })
          .order("mes", { ascending: false })
          .limit(1)
          .single();

        if (!ultimoPeriodo) return;

        const { data: ranking } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, valor, bancos(*)")
          .eq("metrica_id", "TAM_001")
          .eq("anio", ultimoPeriodo.anio)
          .eq("mes", ultimoPeriodo.mes)
          .neq("id_banco", BANCO_SISTEMA_ID)
          .order("valor", { ascending: false });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rankingData: RankingData[] = (ranking || []).map((r: any) => ({
          id_banco: r.id_banco,
          valor: r.valor,
          bancos: r.bancos as Banco,
        }));

        const bancosInfo: TopBancoInfo[] = rankingData.map((r) => ({
          id: r.id_banco,
          nombre: r.bancos.nombre,
          nombreCorto: getNombreCorto(r.bancos),
        }));
        setTopBancosInfo(bancosInfo);

        if (bancosInfo.length > 0) {
          setSelectedBancos(bancosInfo.slice(0, 5).map(b => b.id));
        }
      } catch (error) {
        console.error("Error fetching bancos info:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchBancosInfo();
  }, []);

  // Cargar datos que dependen del período seleccionado
  useEffect(() => {
    if (!selectedPeriodo) return;

    async function fetchPeriodoData() {
      const supabase = createClient();

      try {
        const { anio, mes } = selectedPeriodo!;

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

        const { data: ranking } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, valor, bancos(*)")
          .eq("metrica_id", "TAM_001")
          .eq("anio", anio)
          .eq("mes", mes)
          .neq("id_banco", BANCO_SISTEMA_ID)
          .order("valor", { ascending: false });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rankingData: RankingData[] = (ranking || []).map((r: any) => ({
          id_banco: r.id_banco,
          valor: r.valor,
          bancos: r.bancos as Banco,
        }));
        setRankingActivos(rankingData);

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

  // Cargar datos para pestaña Mercado
  useEffect(() => {
    if (!selectedPeriodo) return;

    async function fetchMercadoData() {
      setLoadingMercado(true);
      const supabase = createClient();

      try {
        const { anio, mes } = selectedPeriodo!;
        const mesAnterior = mes === 1 ? 12 : mes - 1;
        const anioMesAnterior = mes === 1 ? anio - 1 : anio;

        const { data: ranking } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, valor, bancos(*)")
          .eq("metrica_id", selectedMetrica)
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
        setRankingMetrica(rankingData);

        const bancosIds = rankingData.map(r => r.id_banco);
        if (bancosIds.length > 0) {
          const { data: rankingAnterior } = await supabase
            .from("metricas_mensuales")
            .select("id_banco, valor")
            .eq("metrica_id", selectedMetrica)
            .eq("anio", anioMesAnterior)
            .eq("mes", mesAnterior)
            .in("id_banco", bancosIds);

          const anteriorMap = new Map<number, number>();
          rankingAnterior?.forEach((r) => {
            anteriorMap.set(r.id_banco, r.valor);
          });
          setRankingPeriodoAnterior(anteriorMap);
        }
      } catch (error) {
        console.error("Error fetching mercado data:", error);
      } finally {
        setLoadingMercado(false);
      }
    }

    fetchMercadoData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPeriodo, selectedMetrica]);

  // Cargar datos históricos para gráfico de series de tiempo
  useEffect(() => {
    if (selectedBancos.length === 0 || periodosDisponibles.length === 0) {
      setDatosHistoricos([]);
      return;
    }

    async function fetchDatosHistoricos() {
      setLoadingHistoricos(true);
      const supabase = createClient();

      try {
        const periodosParaConsulta = periodosDisponibles.slice(0, 12).reverse();

        const { data: historicos } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, anio, mes, valor, bancos(*)")
          .eq("metrica_id", selectedMetrica)
          .in("id_banco", selectedBancos)
          .order("anio", { ascending: true })
          .order("mes", { ascending: true });

        if (!historicos || historicos.length === 0) {
          setDatosHistoricos([]);
          return;
        }

        const nombresMap = new Map<number, string>();
        historicos.forEach((h) => {
          if (!nombresMap.has(h.id_banco) && h.bancos) {
            nombresMap.set(h.id_banco, getNombreCorto(h.bancos as unknown as Banco));
          }
        });

        const datosAgrupados = new Map<string, Record<string, unknown>>();

        periodosParaConsulta.forEach((p) => {
          const key = `${p.anio}-${String(p.mes).padStart(2, "0")}`;
          datosAgrupados.set(key, {
            periodo: formatPeriodo(p.anio, p.mes),
            periodoKey: key,
          });
        });

        historicos.forEach((h) => {
          const key = `${h.anio}-${String(h.mes).padStart(2, "0")}`;
          const registro = datosAgrupados.get(key);
          if (registro) {
            const nombreBanco = nombresMap.get(h.id_banco) || `Banco ${h.id_banco}`;
            registro[nombreBanco] = h.valor;
          }
        });

        const datosArray = Array.from(datosAgrupados.values())
          .sort((a, b) => (a.periodoKey as string).localeCompare(b.periodoKey as string));

        setDatosHistoricos(datosArray);
      } catch (error) {
        console.error("Error fetching datos históricos:", error);
      } finally {
        setLoadingHistoricos(false);
      }
    }

    fetchDatosHistoricos();
  }, [selectedBancos, selectedMetrica, periodosDisponibles]);

  // Cargar datos de cartera
  useEffect(() => {
    if (!selectedPeriodo || selectedBancos.length === 0 || periodosDisponibles.length === 0) {
      return;
    }

    async function fetchCarteraData() {
      setLoadingCartera(true);
      const supabase = createClient();

      try {
        const { anio, mes } = selectedPeriodo!;
        const metricasCartera = ["CAR_001", "CAR_002", "CAR_003", "CAR_004", "CAR_005"];

        const { data: kpis } = await supabase
          .from("metricas_mensuales")
          .select("metrica_id, valor")
          .eq("id_banco", BANCO_SISTEMA_ID)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", metricasCartera);

        const kpisMap: Record<string, number> = {};
        kpis?.forEach((k) => (kpisMap[k.metrica_id] = k.valor));
        setKpisCartera(kpisMap);

        const periodosParaConsulta = periodosDisponibles.slice(0, 12).reverse();

        const { data: historicos } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, anio, mes, metrica_id, valor")
          .in("metrica_id", ["CAR_001", "CAR_002", "CAR_003"])
          .in("id_banco", selectedBancos)
          .order("anio", { ascending: true })
          .order("mes", { ascending: true });

        if (!historicos || historicos.length === 0) {
          setCarteraHistoricaPorBanco(new Map());
          return;
        }

        const datosPorBanco = new Map<number, Record<string, unknown>[]>();

        selectedBancos.forEach((bancoId) => {
          const datosAgrupados = new Map<string, Record<string, unknown>>();

          periodosParaConsulta.forEach((p) => {
            const key = `${p.anio}-${String(p.mes).padStart(2, "0")}`;
            datosAgrupados.set(key, {
              periodo: formatPeriodo(p.anio, p.mes),
              periodoKey: key,
              Comercial: 0,
              Vivienda: 0,
              Consumo: 0,
            });
          });

          const datosBanco = historicos.filter((h) => h.id_banco === bancoId);

          datosBanco.forEach((h) => {
            const key = `${h.anio}-${String(h.mes).padStart(2, "0")}`;
            const registro = datosAgrupados.get(key);
            if (registro) {
              if (h.metrica_id === "CAR_001") registro.Comercial = h.valor;
              if (h.metrica_id === "CAR_002") registro.Vivienda = h.valor;
              if (h.metrica_id === "CAR_003") registro.Consumo = h.valor;
            }
          });

          const datosArray = Array.from(datosAgrupados.values())
            .sort((a, b) => (a.periodoKey as string).localeCompare(b.periodoKey as string));

          datosPorBanco.set(bancoId, datosArray);
        });

        setCarteraHistoricaPorBanco(datosPorBanco);
      } catch (error) {
        console.error("Error fetching cartera data:", error);
      } finally {
        setLoadingCartera(false);
      }
    }

    fetchCarteraData();
  }, [selectedPeriodo, selectedBancos, periodosDisponibles]);

  // Cargar datos de fondeo
  useEffect(() => {
    if (!selectedPeriodo || periodosDisponibles.length === 0) {
      return;
    }

    async function fetchFondeoData() {
      setLoadingFondeo(true);
      const supabase = createClient();

      try {
        const { anio, mes } = selectedPeriodo!;
        const metricasFondeo = ["FON_001", "FON_002", "FON_003", "FON_004", "FON_005"];
        const metricasKpis = ["KPI_003", "KPI_004"];

        const { data: kpis } = await supabase
          .from("metricas_mensuales")
          .select("metrica_id, valor")
          .eq("id_banco", BANCO_SISTEMA_ID)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", [...metricasFondeo, ...metricasKpis]);

        const kpisMap: Record<string, number> = {};
        kpis?.forEach((k) => (kpisMap[k.metrica_id] = k.valor));
        setKpisFondeo(kpisMap);

        const fondeoData: { name: string; value: number; fill: string }[] = [];
        if (kpisMap.FON_001) fondeoData.push({ name: "Depósitos Vista", value: kpisMap.FON_001, fill: METRICAS_FONDEO.FON_001.color });
        if (kpisMap.FON_002) fondeoData.push({ name: "Depósitos Plazo", value: kpisMap.FON_002, fill: METRICAS_FONDEO.FON_002.color });
        if (kpisMap.FON_003) fondeoData.push({ name: "Bonos Emitidos", value: kpisMap.FON_003, fill: METRICAS_FONDEO.FON_003.color });
        if (kpisMap.FON_004) fondeoData.push({ name: "Bonos Subordinados", value: kpisMap.FON_004, fill: METRICAS_FONDEO.FON_004.color });
        setFondeoSistema(fondeoData);

        if (selectedBancos.length > 0) {
          const periodosParaConsulta = periodosDisponibles.slice(0, 12).reverse();

          const { data: historicos } = await supabase
            .from("metricas_mensuales")
            .select("id_banco, anio, mes, metrica_id, valor")
            .in("metrica_id", ["FON_001", "FON_002", "FON_003"])
            .in("id_banco", selectedBancos)
            .order("anio", { ascending: true })
            .order("mes", { ascending: true });

          if (historicos && historicos.length > 0) {
            const datosPorBanco = new Map<number, Record<string, unknown>[]>();

            selectedBancos.forEach((bancoId) => {
              const datosAgrupados = new Map<string, Record<string, unknown>>();

              periodosParaConsulta.forEach((p) => {
                const key = `${p.anio}-${String(p.mes).padStart(2, "0")}`;
                datosAgrupados.set(key, {
                  periodo: formatPeriodo(p.anio, p.mes),
                  periodoKey: key,
                  Vista: 0,
                  Plazo: 0,
                  Bonos: 0,
                });
              });

              const datosBanco = historicos.filter((h) => h.id_banco === bancoId);

              datosBanco.forEach((h) => {
                const key = `${h.anio}-${String(h.mes).padStart(2, "0")}`;
                const registro = datosAgrupados.get(key);
                if (registro) {
                  if (h.metrica_id === "FON_001") registro.Vista = h.valor;
                  if (h.metrica_id === "FON_002") registro.Plazo = h.valor;
                  if (h.metrica_id === "FON_003") registro.Bonos = h.valor;
                }
              });

              const datosArray = Array.from(datosAgrupados.values())
                .sort((a, b) => (a.periodoKey as string).localeCompare(b.periodoKey as string));

              datosPorBanco.set(bancoId, datosArray);
            });

            setFondeoHistoricoPorBanco(datosPorBanco);
          } else {
            setFondeoHistoricoPorBanco(new Map());
          }
        }
      } catch (error) {
        console.error("Error fetching fondeo data:", error);
      } finally {
        setLoadingFondeo(false);
      }
    }

    fetchFondeoData();
  }, [selectedPeriodo, selectedBancos, periodosDisponibles]);

  // Cargar datos de resultados
  useEffect(() => {
    if (!selectedPeriodo || periodosDisponibles.length === 0) {
      return;
    }

    async function fetchResultadosData() {
      setLoadingResultados(true);
      const supabase = createClient();

      try {
        const { anio, mes } = selectedPeriodo!;
        // Métricas base para calcular KPIs
        const metricasResultados = [
          "RES_001", "RES_002", "RES_003", "RES_004",
          "RES_005", "RES_006", "RES_007", "RES_008",
          "REN_001", "REN_002", "TAM_001"
        ];

        // KPIs del sistema para resultados (valor acumulado YTD y valor mensual)
        const { data: kpis } = await supabase
          .from("metricas_mensuales")
          .select("metrica_id, valor, valor_mes")
          .eq("id_banco", BANCO_SISTEMA_ID)
          .eq("anio", anio)
          .eq("mes", mes)
          .in("metrica_id", metricasResultados);

        const kpisMapAcum: Record<string, number> = {};
        const kpisMapMensual: Record<string, number> = {};
        kpis?.forEach((k) => {
          kpisMapAcum[k.metrica_id] = k.valor;
          kpisMapMensual[k.metrica_id] = k.valor_mes ?? k.valor;
        });

        // Calcular KPIs derivados (acumulados)
        const margenFinAcum = (kpisMapAcum.RES_001 || 0) + (kpisMapAcum.RES_002 || 0) + (kpisMapAcum.RES_003 || 0);
        kpisMapAcum.KPI_030 = margenFinAcum;
        kpisMapAcum.KPI_031 = margenFinAcum + (kpisMapAcum.RES_004 || 0);
        if (kpisMapAcum.REN_002 && kpisMapAcum.REN_002 !== 0) {
          kpisMapAcum.KPI_001 = (kpisMapAcum.REN_001 / kpisMapAcum.REN_002) * 100;
        }
        if (kpisMapAcum.TAM_001 && kpisMapAcum.TAM_001 !== 0) {
          kpisMapAcum.KPI_002 = (kpisMapAcum.REN_001 / kpisMapAcum.TAM_001) * 100;
        }

        // Calcular KPIs derivados (mensuales)
        const margenFinMes = (kpisMapMensual.RES_001 || 0) + (kpisMapMensual.RES_002 || 0) + (kpisMapMensual.RES_003 || 0);
        kpisMapMensual.KPI_030 = margenFinMes;
        kpisMapMensual.KPI_031 = margenFinMes + (kpisMapMensual.RES_004 || 0);
        // ROE/ROA mensual no tiene mucho sentido, usamos los acumulados
        kpisMapMensual.KPI_001 = kpisMapAcum.KPI_001;
        kpisMapMensual.KPI_002 = kpisMapAcum.KPI_002;

        setKpisResultados(kpisMapAcum);
        setKpisResultadosMensual(kpisMapMensual);

        // Ranking por ROE calculado (REN_001 / REN_002)
        const { data: datosRentabilidad } = await supabase
          .from("metricas_mensuales")
          .select("id_banco, metrica_id, valor, bancos(*)")
          .in("metrica_id", ["REN_001", "REN_002"])
          .eq("anio", anio)
          .eq("mes", mes)
          .neq("id_banco", BANCO_SISTEMA_ID);

        // Agrupar por banco y calcular ROE
        const bancosMap = new Map<number, { resultado: number; patrimonio: number; banco: Banco }>();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        datosRentabilidad?.forEach((r: any) => {
          if (!bancosMap.has(r.id_banco)) {
            bancosMap.set(r.id_banco, { resultado: 0, patrimonio: 0, banco: r.bancos as Banco });
          }
          const entry = bancosMap.get(r.id_banco)!;
          if (r.metrica_id === "REN_001") entry.resultado = r.valor;
          if (r.metrica_id === "REN_002") entry.patrimonio = r.valor;
        });

        // Calcular ROE y ordenar
        const roeCalculado: RankingData[] = [];
        bancosMap.forEach((data, idBanco) => {
          if (data.patrimonio && data.patrimonio !== 0) {
            const roe = (data.resultado / data.patrimonio) * 100;
            roeCalculado.push({
              id_banco: idBanco,
              valor: roe,
              bancos: data.banco,
            });
          }
        });
        roeCalculado.sort((a, b) => b.valor - a.valor);
        setRankingRoe(roeCalculado.slice(0, 15));

        // Datos históricos de P&L por banco (todas las métricas de resultados)
        if (selectedBancos.length > 0) {
          const periodosParaConsulta = periodosDisponibles.slice(0, 12).reverse();

          const { data: historicos } = await supabase
            .from("metricas_mensuales")
            .select("id_banco, anio, mes, metrica_id, valor, valor_mes")
            .in("metrica_id", ["RES_001", "RES_002", "RES_003", "RES_004", "RES_005", "RES_006", "RES_007", "RES_008"])
            .in("id_banco", selectedBancos)
            .order("anio", { ascending: true })
            .order("mes", { ascending: true });

          if (historicos && historicos.length > 0) {
            const datosPorBanco = new Map<number, Record<string, unknown>[]>();

            selectedBancos.forEach((bancoId) => {
              const datosAgrupados = new Map<string, Record<string, unknown>>();

              periodosParaConsulta.forEach((p) => {
                const key = `${p.anio}-${String(p.mes).padStart(2, "0")}`;
                datosAgrupados.set(key, {
                  periodo: formatPeriodo(p.anio, p.mes),
                  periodoKey: key,
                  // Ingresos (positivos) - Valores acumulados (YTD)
                  MargenFinanciero: 0,
                  Comisiones: 0,
                  // Ingresos (positivos) - Valores mensuales
                  MargenFinancieroMes: 0,
                  ComisionesMes: 0,
                  // Costos (negativos) - Valores acumulados (YTD)
                  CostoCredito: 0,
                  GastosAdmin: 0,
                  Impuestos: 0,
                  InteresNC: 0,
                  // Costos (negativos) - Valores mensuales
                  CostoCreditoMes: 0,
                  GastosAdminMes: 0,
                  ImpuestosMes: 0,
                  InteresNCMes: 0,
                  // Auxiliares para calcular margen financiero
                  _intereses: 0,
                  _financiero: 0,
                  _otros: 0,
                  _interesesMes: 0,
                  _financieroMes: 0,
                  _otrosMes: 0,
                });
              });

              const datosBanco = historicos.filter((h) => h.id_banco === bancoId);

              datosBanco.forEach((h) => {
                const key = `${h.anio}-${String(h.mes).padStart(2, "0")}`;
                const registro = datosAgrupados.get(key);
                if (registro) {
                  const valorMes = h.valor_mes ?? h.valor;
                  // Componentes del Margen Financiero (se suman después)
                  if (h.metrica_id === "RES_001") {
                    registro._intereses = h.valor;
                    registro._interesesMes = valorMes;
                  }
                  if (h.metrica_id === "RES_002") {
                    registro._financiero = h.valor;
                    registro._financieroMes = valorMes;
                  }
                  if (h.metrica_id === "RES_003") {
                    registro._otros = h.valor;
                    registro._otrosMes = valorMes;
                  }
                  // Comisiones (positivo)
                  if (h.metrica_id === "RES_004") {
                    registro.Comisiones = h.valor;
                    registro.ComisionesMes = valorMes;
                  }
                  // Costos (negativos para visualización)
                  if (h.metrica_id === "RES_005") {
                    registro.CostoCredito = -Math.abs(h.valor);
                    registro.CostoCreditoMes = -Math.abs(valorMes);
                  }
                  if (h.metrica_id === "RES_006") {
                    registro.GastosAdmin = -Math.abs(h.valor);
                    registro.GastosAdminMes = -Math.abs(valorMes);
                  }
                  if (h.metrica_id === "RES_007") {
                    registro.Impuestos = -Math.abs(h.valor);
                    registro.ImpuestosMes = -Math.abs(valorMes);
                  }
                  if (h.metrica_id === "RES_008") {
                    registro.InteresNC = -Math.abs(h.valor);
                    registro.InteresNCMes = -Math.abs(valorMes);
                  }
                }
              });

              // Calcular Margen Financiero y Resultado para cada período
              datosAgrupados.forEach((registro) => {
                registro.MargenFinanciero = (registro._intereses as number) + (registro._financiero as number) + (registro._otros as number);
                registro.MargenFinancieroMes = (registro._interesesMes as number) + (registro._financieroMes as number) + (registro._otrosMes as number);

                // Calcular Resultado (ingresos + costos, donde costos ya son negativos)
                const ingresosAcum = (registro.MargenFinanciero as number) + (registro.Comisiones as number);
                const costosAcum = (registro.CostoCredito as number) + (registro.GastosAdmin as number) + (registro.Impuestos as number) + (registro.InteresNC as number);
                registro.Resultado = ingresosAcum + costosAcum;

                const ingresosMes = (registro.MargenFinancieroMes as number) + (registro.ComisionesMes as number);
                const costosMes = (registro.CostoCreditoMes as number) + (registro.GastosAdminMes as number) + (registro.ImpuestosMes as number) + (registro.InteresNCMes as number);
                registro.ResultadoMes = ingresosMes + costosMes;
              });

              const datosArray = Array.from(datosAgrupados.values())
                .sort((a, b) => (a.periodoKey as string).localeCompare(b.periodoKey as string));

              datosPorBanco.set(bancoId, datosArray);
            });

            setResultadosHistoricoPorBanco(datosPorBanco);
          } else {
            setResultadosHistoricoPorBanco(new Map());
          }
        }
      } catch (error) {
        console.error("Error fetching resultados data:", error);
      } finally {
        setLoadingResultados(false);
      }
    }

    fetchResultadosData();
  }, [selectedPeriodo, selectedBancos, periodosDisponibles]);

  return {
    // Estado general
    loading,
    periodosDisponibles,
    selectedPeriodo,
    setSelectedPeriodo,
    kpisSistema,
    rankingActivos,
    carteraSistema,
    topBancosInfo,
    selectedBancos,
    setSelectedBancos,

    // Mercado
    selectedMetrica,
    setSelectedMetrica,
    rankingMetrica,
    rankingPeriodoAnterior,
    loadingMercado,
    datosHistoricos,
    loadingHistoricos,

    // Cartera
    kpisCartera,
    carteraHistoricaPorBanco,
    loadingCartera,

    // Fondeo
    kpisFondeo,
    fondeoSistema,
    fondeoHistoricoPorBanco,
    loadingFondeo,

    // Resultados
    vistaResultados,
    setVistaResultados,
    kpisResultados,
    kpisResultadosMensual,
    rankingRoe,
    resultadosHistoricoPorBanco,
    loadingResultados,

    // Utilidad
    getNombreCorto,
  };
}
