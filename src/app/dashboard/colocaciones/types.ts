import { ChartConfig } from "@/components/ui/chart";
import { COLORES_CARTERA } from "@/lib/utils/constants";

export interface BancoCarteraData {
  id: number;
  nombre: string;
  nombreCorto: string;
  comercial: number;
  vivienda: number;
  consumo: number;
  total: number;
  comercialPct: number;
  viviendaPct: number;
  consumoPct: number;
  variacion: number;
  // KPIs
  roe: number | null;
  roa: number | null;
  colocacionesPorEmpleado: number | null;
  marketShare: number | null;
  datos: {
    periodo: string;
    periodoKey: string;
    comercial: number;
    vivienda: number;
    consumo: number;
  }[];
}

export interface SistemaData {
  comercial: number;
  vivienda: number;
  consumo: number;
  total: number;
  // KPIs del sistema para comparación
  roe: number | null;
  roa: number | null;
  colocacionesPorEmpleado: number | null;
}

export const chartConfig = {
  comercial: { label: "Comerciales", color: COLORES_CARTERA.comercial },
  vivienda: { label: "Vivienda", color: COLORES_CARTERA.vivienda },
  consumo: { label: "Consumo", color: COLORES_CARTERA.consumo },
} satisfies ChartConfig;

export const TIME_RANGES = [
  { label: "1A", months: 12, description: "Último año" },
  { label: "2A", months: 24, description: "Últimos 2 años" },
  { label: "3A", months: 36, description: "Últimos 3 años" },
  { label: "Todo", months: 0, description: "Todo el historial" },
] as const;
