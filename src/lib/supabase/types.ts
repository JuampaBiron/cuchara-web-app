export interface Banco {
  id: number;
  nombre: string;
  codigo_cmf: string;
  activo: boolean;
}

export interface Metrica {
  id: string;
  nombre: string;
  categoria: "tamaño" | "cartera" | "fondeo" | "rentabilidad" | "operacional";
  descripcion: string;
  unidad: string;
  es_kpi: boolean;
}

export interface MetricaMensual {
  id: number;
  id_banco: number;
  metrica_id: string;
  anio: number;
  mes: number;
  valor: number;
  valor_mes: number;
}

export interface MarketShare {
  id: number;
  id_banco: number;
  metrica_id: string;
  anio: number;
  mes: number;
  pct_chile: number;
  pct_exterior: number;
  pct_sistema: number;
  pct_sistema_chile: number;
  pct_sistema_exterior: number;
}

export interface MetricaConBanco extends MetricaMensual {
  bancos?: Banco;
}

export interface RankingItem {
  id_banco: number;
  valor: number;
  nombre?: string;
}
