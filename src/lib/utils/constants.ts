export const BANCO_SISTEMA_ID = 30;

export const CATEGORIAS = {
  tamaño: { label: "Tamaño", color: "hsl(var(--chart-1))" },
  cartera: { label: "Cartera", color: "hsl(var(--chart-2))" },
  fondeo: { label: "Fondeo", color: "hsl(var(--chart-3))" },
  rentabilidad: { label: "Rentabilidad", color: "hsl(var(--chart-4))" },
  operacional: { label: "Operacional", color: "hsl(var(--chart-5))" },
} as const;

export const COLORES_CARTERA = {
  comercial: "hsl(var(--chart-1))",
  vivienda: "hsl(var(--chart-2))",
  consumo: "hsl(var(--chart-4))",
} as const;

export const COLORES_BANCOS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(210, 70%, 50%)",
  "hsl(280, 70%, 50%)",
  "hsl(30, 70%, 50%)",
  "hsl(180, 70%, 50%)",
  "hsl(330, 70%, 50%)",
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

export const METRICAS_CARTERA = {
  CAR_001: { nombre: "Comercial", color: COLORES_CARTERA.comercial },
  CAR_002: { nombre: "Vivienda", color: COLORES_CARTERA.vivienda },
  CAR_003: { nombre: "Consumo", color: COLORES_CARTERA.consumo },
} as const;

export const TOP_BANCOS_IDS = [5, 10, 1, 3, 4, 11, 8, 21, 17, 2];

export const BANCOS_INFO: Record<number, { nombre: string; perfil: string }> = {
  5: { nombre: "BCI", perfil: "Líder, enfoque comercial" },
  10: { nombre: "Santander Chile", perfil: "Mixto equilibrado" },
  1: { nombre: "Banco de Chile", perfil: "Mixto, segundo más grande" },
  3: { nombre: "BancoEstado", perfil: "Estatal, equilibrado" },
  4: { nombre: "Scotiabank", perfil: "Fuerte en vivienda" },
  11: { nombre: "Itaú Corpbanca", perfil: "Enfoque comercial" },
  8: { nombre: "BICE", perfil: "Muy comercial" },
  21: { nombre: "Consorcio", perfil: "Comercial medio" },
  17: { nombre: "Falabella", perfil: "Retail, consumo" },
  2: { nombre: "Internacional", perfil: "Comercial" },
};
