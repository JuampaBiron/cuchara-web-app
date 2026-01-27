export const BANCO_SISTEMA_ID = 30;

export const CATEGORIAS = {
  tamaño: { label: "Tamaño", color: "hsl(var(--chart-1))" },
  cartera: { label: "Cartera", color: "hsl(var(--chart-2))" },
  fondeo: { label: "Fondeo", color: "hsl(var(--chart-3))" },
  rentabilidad: { label: "Rentabilidad", color: "hsl(var(--chart-4))" },
  operacional: { label: "Operacional", color: "hsl(var(--chart-5))" },
} as const;

export const COLORES_CARTERA = {
  comercial: "#4f46e5", 
  vivienda:"#10b981", 
  consumo: "#f59e0b", 
} as const;

export const COLORES_BANCOS = [
  "#2563eb", // blue-600
  "#16a34a", // green-600
  "#7c3aed", // violet-600
  "#dc2626", // red-600
  "#ea580c", // orange-600
  "#0891b2", // cyan-600
  "#c026d3", // fuchsia-600
  "#ca8a04", // yellow-600
  "#059669", // emerald-600
  "#e11d48", // rose-600
] as const;

export const METRICAS_PRINCIPALES = {
  TAM_001: "Total Activos",
  TAM_002: "Colocaciones Totales",
  TAM_003: "Depósitos Totales",
  CAR_001: "Colocaciones Comerciales",
  CAR_002: "Colocaciones Vivienda",
  CAR_003: "Colocaciones Consumo",
  REN_001: "Resultado del Ejercicio",
  REN_002: "Patrimonio",
} as const;

export const METRICAS_CARTERA: Record<string, { nombre: string; color: string }> = {
  CAR_001: { nombre: "Comercial", color: COLORES_CARTERA.comercial },
  CAR_002: { nombre: "Vivienda", color: COLORES_CARTERA.vivienda },
  CAR_003: { nombre: "Consumo", color: COLORES_CARTERA.consumo },
};

export const TOP_BANCOS_IDS = [5, 10, 1, 3, 4, 11, 8, 21, 17, 2];

export const BANCOS_INFO: Record<number, { nombre: string; nombreCorto: string; perfil: string }> = {
  1: { nombre: "Banco de Chile", nombreCorto: "Chile", perfil: "Mixto, segundo más grande" },
  2: { nombre: "Banco Internacional", nombreCorto: "Internacional", perfil: "Comercial" },
  3: { nombre: "Banco del Estado de Chile", nombreCorto: "BancoEstado", perfil: "Estatal, equilibrado" },
  4: { nombre: "Scotiabank Chile", nombreCorto: "Scotiabank", perfil: "Fuerte en vivienda" },
  5: { nombre: "Banco de Crédito e Inversiones", nombreCorto: "BCI", perfil: "Líder, enfoque comercial" },
  8: { nombre: "Banco BICE", nombreCorto: "BICE", perfil: "Muy comercial" },
  10: { nombre: "Banco Santander-Chile", nombreCorto: "Santander", perfil: "Mixto equilibrado" },
  11: { nombre: "Itaú Corpbanca", nombreCorto: "Itaú", perfil: "Enfoque comercial" },
  17: { nombre: "Banco Falabella", nombreCorto: "Falabella", perfil: "Retail, consumo" },
  21: { nombre: "Banco Consorcio", nombreCorto: "Consorcio", perfil: "Comercial medio" },
  25: { nombre: "Banco BTG Pactual Chile", nombreCorto: "BTG Pactual", perfil: "Corporativo" },
};
