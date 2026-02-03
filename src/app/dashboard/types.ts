import type { Banco } from "@/lib/supabase/types";

export interface RankingData {
  id_banco: number;
  valor: number;
  bancos: Banco;
}

export interface CarteraData {
  name: string;
  value: number;
  fill: string;
}

export interface TopBancoInfo {
  id: number;
  nombre: string;
  nombreCorto: string;
}

export interface Periodo {
  anio: number;
  mes: number;
}

export const BANCO_SISTEMA_ID = 30;

export const METRICAS_MERCADO = {
  TAM_001: { id: "TAM_001", nombre: "Total Activos", categoria: "Tamaño" },
  TAM_002: { id: "TAM_002", nombre: "Colocaciones Totales", categoria: "Tamaño" },
  TAM_003: { id: "TAM_003", nombre: "Depósitos Totales", categoria: "Tamaño" },
  CAR_001: { id: "CAR_001", nombre: "Colocaciones Comerciales", categoria: "Cartera" },
  CAR_002: { id: "CAR_002", nombre: "Colocaciones Vivienda", categoria: "Cartera" },
  CAR_003: { id: "CAR_003", nombre: "Colocaciones Consumo", categoria: "Cartera" },
  REN_001: { id: "REN_001", nombre: "Resultado del Ejercicio", categoria: "Rentabilidad" },
  REN_002: { id: "REN_002", nombre: "Patrimonio", categoria: "Rentabilidad" },
} as const;

export type MetricaId = keyof typeof METRICAS_MERCADO;
