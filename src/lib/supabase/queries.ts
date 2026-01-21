import { createClient } from "./client";
import type { Banco, MetricaMensual, Metrica, MarketShare } from "./types";

const BANCO_SISTEMA_ID = 30;

export async function getBancos(): Promise<Banco[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bancos")
    .select("*")
    .eq("activo", true)
    .neq("id", BANCO_SISTEMA_ID)
    .order("nombre");

  if (error) throw error;
  return data || [];
}

export async function getBanco(id: number): Promise<Banco | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bancos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function getMetricas(): Promise<Metrica[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("metricas")
    .select("*")
    .order("categoria")
    .order("id");

  if (error) throw error;
  return data || [];
}

export async function getMetricasBanco(
  bancoId: number,
  metricaId: string,
  anioDesde?: number
): Promise<MetricaMensual[]> {
  const supabase = createClient();
  let query = supabase
    .from("metricas_mensuales")
    .select("*")
    .eq("id_banco", bancoId)
    .eq("metrica_id", metricaId)
    .order("anio")
    .order("mes");

  if (anioDesde) {
    query = query.gte("anio", anioDesde);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getUltimoPeriodo(): Promise<{ anio: number; mes: number } | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("metricas_mensuales")
    .select("anio, mes")
    .order("anio", { ascending: false })
    .order("mes", { ascending: false })
    .limit(1)
    .single();

  if (error) throw error;
  return data;
}

export interface RankingBancoResult {
  id_banco: number;
  valor: number;
  bancos: Banco;
}

export async function getRankingBancos(
  metricaId: string,
  anio: number,
  mes: number,
  limit?: number
): Promise<RankingBancoResult[]> {
  const supabase = createClient();
  let query = supabase
    .from("metricas_mensuales")
    .select("id_banco, valor, bancos(*)")
    .eq("metrica_id", metricaId)
    .eq("anio", anio)
    .eq("mes", mes)
    .neq("id_banco", BANCO_SISTEMA_ID)
    .order("valor", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) throw error;
  // Cast necesario porque Supabase no tiene tipos generados
  return (data as unknown as RankingBancoResult[]) || [];
}

export async function getKPIsSistema(
  anio: number,
  mes: number
): Promise<Record<string, number>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("metricas_mensuales")
    .select("metrica_id, valor")
    .eq("id_banco", BANCO_SISTEMA_ID)
    .eq("anio", anio)
    .eq("mes", mes)
    .in("metrica_id", ["TAM_001", "TAM_002", "TAM_003", "REN_001"]);

  if (error) throw error;

  const kpis: Record<string, number> = {};
  data?.forEach((item) => {
    kpis[item.metrica_id] = item.valor;
  });
  return kpis;
}

export async function getComposicionCartera(
  bancoId: number,
  anio: number,
  mes: number
): Promise<{ metrica_id: string; valor: number }[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("metricas_mensuales")
    .select("metrica_id, valor")
    .eq("id_banco", bancoId)
    .eq("anio", anio)
    .eq("mes", mes)
    .in("metrica_id", ["CAR_001", "CAR_002", "CAR_003"]);

  if (error) throw error;
  return data || [];
}

export async function getEvolucionMetrica(
  bancoIds: number[],
  metricaId: string,
  anioDesde: number
): Promise<MetricaMensual[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("metricas_mensuales")
    .select("*")
    .in("id_banco", bancoIds)
    .eq("metrica_id", metricaId)
    .gte("anio", anioDesde)
    .order("anio")
    .order("mes");

  if (error) throw error;
  return data || [];
}

export async function getMarketShare(
  bancoId: number,
  metricaId: string
): Promise<MarketShare[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("market_share")
    .select("*")
    .eq("id_banco", bancoId)
    .eq("metrica_id", metricaId)
    .order("anio")
    .order("mes");

  if (error) throw error;
  return data || [];
}

export async function getMultipleMetricasBanco(
  bancoId: number,
  metricaIds: string[],
  anio: number,
  mes: number
): Promise<{ metrica_id: string; valor: number; valor_mes: number }[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("metricas_mensuales")
    .select("metrica_id, valor, valor_mes")
    .eq("id_banco", bancoId)
    .eq("anio", anio)
    .eq("mes", mes)
    .in("metrica_id", metricaIds);

  if (error) throw error;
  return data || [];
}
