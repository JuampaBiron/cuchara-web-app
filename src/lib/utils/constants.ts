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

export const COLORES_FONDEO = {
  vista: "#3b82f6",      // blue-500
  plazo: "#8b5cf6",      // violet-500
  bonos: "#14b8a6",      // teal-500
  subordinados: "#f97316", // orange-500
  deudaTotal: "#ec4899",  // pink-500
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

export const METRICAS_FONDEO: Record<string, { nombre: string; color: string }> = {
  FON_001: { nombre: "Depósitos Vista", color: COLORES_FONDEO.vista },
  FON_002: { nombre: "Depósitos Plazo", color: COLORES_FONDEO.plazo },
  FON_003: { nombre: "Bonos Emitidos", color: COLORES_FONDEO.bonos },
  FON_004: { nombre: "Bonos Subordinados", color: COLORES_FONDEO.subordinados },
  FON_005: { nombre: "Deuda Total", color: COLORES_FONDEO.deudaTotal },
};

export const COLORES_RESULTADOS = {
  // Ingresos (tonos verdes/azules - positivos)
  intereses: "#22c55e",      // green-500
  financiero: "#14b8a6",     // teal-500
  otrosIngresos: "#06b6d4",  // cyan-500
  comisiones: "#3b82f6",     // blue-500
  // Costos (tonos rojos/naranjas - negativos)
  costoCredito: "#ef4444",   // red-500
  gastosAdmin: "#f97316",    // orange-500
  impuestos: "#eab308",      // yellow-500
  interesNC: "#a855f7",      // purple-500
  // Agregados
  margenFinanciero: "#10b981", // emerald-500
  productoBancario: "#0ea5e9", // sky-500
  resultado: "#8b5cf6",        // violet-500
} as const;

export const METRICAS_RESULTADOS: Record<string, { nombre: string; color: string; tipo: "ingreso" | "costo" | "agregado" }> = {
  RES_001: { nombre: "Intereses Netos", color: COLORES_RESULTADOS.intereses, tipo: "ingreso" },
  RES_002: { nombre: "Resultado Financiero", color: COLORES_RESULTADOS.financiero, tipo: "ingreso" },
  RES_003: { nombre: "Otros Ingresos", color: COLORES_RESULTADOS.otrosIngresos, tipo: "ingreso" },
  RES_004: { nombre: "Comisiones", color: COLORES_RESULTADOS.comisiones, tipo: "ingreso" },
  RES_005: { nombre: "Costo de Crédito", color: COLORES_RESULTADOS.costoCredito, tipo: "costo" },
  RES_006: { nombre: "Gastos Admin", color: COLORES_RESULTADOS.gastosAdmin, tipo: "costo" },
  RES_007: { nombre: "Impuestos", color: COLORES_RESULTADOS.impuestos, tipo: "costo" },
  RES_008: { nombre: "Interés NC", color: COLORES_RESULTADOS.interesNC, tipo: "costo" },
  KPI_030: { nombre: "Margen Financiero", color: COLORES_RESULTADOS.margenFinanciero, tipo: "agregado" },
  KPI_031: { nombre: "Producto Bancario", color: COLORES_RESULTADOS.productoBancario, tipo: "agregado" },
  REN_001: { nombre: "Resultado Ejercicio", color: COLORES_RESULTADOS.resultado, tipo: "agregado" },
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
