# Contexto del Proyecto: Dashboard Bancario Chile

## 1. Descripción General

Dashboard web para visualizar métricas financieras de instituciones bancarias chilenas. Los datos provienen de la CMF (Comisión para el Mercado Financiero) y están procesados en capas bronze/silver.

**Stack:**
- Frontend: Next.js + TypeScript
- Backend/DB: Supabase (PostgreSQL)
- Visualización: A definir (recharts, chart.js, etc.)

---

## 2. Estructura de Base de Datos

### Schema: `silver`

#### Tabla: `bancos`
Catálogo de instituciones financieras.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | INTEGER | ID único del banco (PK) |
| nombre | VARCHAR | Nombre oficial |
| codigo_cmf | VARCHAR | Código en API CMF (ej: "001") |
| activo | BOOLEAN | Si está activo actualmente |

#### Tabla: `metricas`
Catálogo de métricas disponibles.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | VARCHAR(20) | ID de métrica (PK, ej: "TAM_001") |
| nombre | VARCHAR | Nombre descriptivo |
| categoria | VARCHAR | Categoría (tamaño, cartera, fondeo, rentabilidad, operacional) |
| descripcion | TEXT | Descripción detallada |
| unidad | VARCHAR | Unidad (pesos, porcentaje, unidades) |
| es_kpi | BOOLEAN | Si es un KPI calculado |

#### Tabla: `metricas_mensuales`
Datos históricos de métricas por banco y período.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | SERIAL | PK autoincremental |
| id_banco | INTEGER | FK a bancos |
| metrica_id | VARCHAR(20) | FK a metricas |
| anio | INTEGER | Año (2022-2025) |
| mes | INTEGER | Mes (1-12) |
| valor | NUMERIC | Valor original (YTD para resultados) |
| valor_mes | NUMERIC | Valor mensualizado |

**Índice único:** `(id_banco, metrica_id, anio, mes)`

#### Tabla: `market_share`
Participación de mercado y desglose Chile/Exterior.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | SERIAL | PK autoincremental |
| id_banco | INTEGER | FK a bancos |
| metrica_id | VARCHAR(20) | FK a metricas |
| anio | INTEGER | Año |
| mes | INTEGER | Mes |
| pct_chile | NUMERIC | % operación en Chile |
| pct_exterior | NUMERIC | % operación en exterior |
| pct_sistema | NUMERIC | Market share total |
| pct_sistema_chile | NUMERIC | Market share solo Chile |
| pct_sistema_exterior | NUMERIC | Market share solo exterior |

---

## 3. Catálogo de Métricas

### Tamaño (TAM_XXX)
| ID | Nombre | Descripción |
|----|--------|-------------|
| TAM_001 | Total Activos | Suma total de activos del banco |
| TAM_002 | Colocaciones Totales | Cartera total de créditos |
| TAM_003 | Depósitos Totales | Total de depósitos (vista + plazo) |

### Cartera (CAR_XXX)
| ID | Nombre | Descripción |
|----|--------|-------------|
| CAR_001 | Colocaciones Comerciales | Créditos a empresas |
| CAR_002 | Colocaciones Vivienda | Créditos hipotecarios |
| CAR_003 | Colocaciones Consumo | Créditos de consumo a personas |
| CAR_004 | Créditos en Cuotas | Créditos de consumo en cuotas |
| CAR_005 | Tarjetas de Crédito | Deudores por tarjetas de crédito |

### Fondeo (FON_XXX)
| ID | Nombre | Descripción |
|----|--------|-------------|
| FON_001 | Depósitos Vista | Depósitos y obligaciones a la vista |
| FON_002 | Depósitos Plazo | Depósitos y captaciones a plazo |
| FON_003 | Bonos Emitidos | Bonos corrientes e hipotecarios |
| FON_004 | Bonos Subordinados | Bonos subordinados (capital regulatorio) |
| FON_005 | Deuda Emitida Total | Total instrumentos de deuda emitidos |

### Rentabilidad (REN_XXX)
| ID | Nombre | Descripción | Nota |
|----|--------|-------------|------|
| REN_001 | Resultado del Ejercicio | Utilidad neta del período | **YTD acumulado** |
| REN_002 | Patrimonio | Patrimonio total | |
| REN_003 | Margen de Intereses | Resultado por intereses neto | **YTD acumulado** |

> **Importante:** REN_001 y REN_003 son YTD (acumulados año a año). Usar `valor_mes` para el dato mensualizado.

### Operacional (OPE_XXX)
| ID | Nombre | Descripción |
|----|--------|-------------|
| OPE_001 | Número de Oficinas | Cantidad de sucursales |
| OPE_002 | Número de Empleados | Dotación de personal |

### KPIs Calculados (KPI_XXX)
| ID | Nombre | Fórmula |
|----|--------|---------|
| KPI_001 | ROE | REN_001 / REN_002 * 100 |
| KPI_002 | ROA | REN_001 / TAM_001 * 100 |
| KPI_003 | Ratio Colocaciones/Depósitos | TAM_002 / TAM_003 * 100 |
| KPI_010 | % Cartera Comercial | CAR_001 / TAM_002 * 100 |
| KPI_011 | % Cartera Vivienda | CAR_002 / TAM_002 * 100 |
| KPI_012 | % Cartera Consumo | CAR_003 / TAM_002 * 100 |

---

## 4. Catálogo de Bancos (Top 15 por colocaciones)

| ID | Nombre | Perfil |
|----|--------|--------|
| 5 | Banco de Crédito e Inversiones (BCI) | Líder, enfoque comercial (66%) |
| 10 | Banco Santander-Chile | Mixto equilibrado |
| 1 | Banco de Chile | Mixto, segundo más grande |
| 3 | Banco del Estado de Chile | Estatal, equilibrado comercial/vivienda |
| 4 | Scotiabank Chile | Fuerte en vivienda (45%) |
| 11 | Itaú Corpbanca | Enfoque comercial (59%) |
| 8 | Banco BICE | Muy comercial (74%) |
| 21 | Banco Consorcio | Comercial medio |
| 17 | Banco Falabella | Retail, consumo (83%) |
| 2 | Banco Internacional | Comercial (85%) |
| 25 | Banco BTG Pactual Chile | 100% comercial/corporativo |
| 19 | Banco Ripley | Retail, consumo (99%) |
| 9 | HSBC Bank Chile | 100% comercial |
| 26 | China Construction Bank | 100% comercial |
| 30 | Sistema Financiero | Agregado total (excluir en comparaciones) |

---

## 5. Queries de Ejemplo (Supabase JS)

### Obtener lista de bancos
```typescript
const { data: bancos } = await supabase
  .from('bancos')
  .select('*')
  .eq('activo', true)
  .order('nombre')
```

### Obtener métricas de un banco
```typescript
const { data: metricas } = await supabase
  .from('metricas_mensuales')
  .select('*')
  .eq('id_banco', 5) // BCI
  .eq('metrica_id', 'TAM_001')
  .gte('anio', 2022)
  .order('anio', { ascending: true })
  .order('mes', { ascending: true })
```

### Obtener último período disponible
```typescript
const { data } = await supabase
  .from('metricas_mensuales')
  .select('anio, mes')
  .order('anio', { ascending: false })
  .order('mes', { ascending: false })
  .limit(1)
```

### Ranking de bancos por métrica
```typescript
const { data: ranking } = await supabase
  .from('metricas_mensuales')
  .select('id_banco, valor')
  .eq('metrica_id', 'TAM_001')
  .eq('anio', 2025)
  .eq('mes', 11)
  .neq('id_banco', 30) // Excluir sistema
  .order('valor', { ascending: false })
```

### Composición de cartera (múltiples métricas)
```typescript
const { data } = await supabase
  .from('metricas_mensuales')
  .select('id_banco, metrica_id, valor')
  .in('metrica_id', ['CAR_001', 'CAR_002', 'CAR_003'])
  .eq('anio', 2025)
  .eq('mes', 11)
```

### Market share de un banco
```typescript
const { data } = await supabase
  .from('market_share')
  .select('*')
  .eq('id_banco', 5)
  .eq('metrica_id', 'TAM_001')
  .order('anio')
  .order('mes')
```

---

## 6. Consideraciones de Datos

### Valores y escalas
- Los valores están en **pesos chilenos** (sin dividir)
- Bancos grandes: ~40-60 billones (10^12) en activos
- Para mostrar: dividir por 1e6 (millones) o 1e9 (miles de millones)

### Métricas YTD vs Mensuales
- `valor`: Dato original de la CMF
- `valor_mes`: Dato mensualizado (para REN_001, REN_003)
- Para gráficos de evolución de resultados, usar `valor_mes`

### Período de datos
- Desde: Enero 2022
- Hasta: Noviembre 2025 (actualización mensual)

### Banco Sistema (id=30)
- Representa el agregado del sistema financiero
- **Excluir** en rankings y comparaciones individuales
- **Incluir** solo para mostrar totales del sistema

---

## 7. Visualizaciones Sugeridas

### Dashboard principal
1. **KPIs cards**: Total activos sistema, colocaciones, depósitos
2. **Ranking**: Top 10 bancos por activos (bar chart horizontal)
3. **Evolución**: Línea temporal de activos top 5 bancos

### Detalle por banco
1. **Composición cartera**: Area chart (comercial/vivienda/consumo)
2. **Evolución métricas**: Líneas con selector de métrica
3. **Market share**: Gauge o indicador de participación
4. **Chile vs Exterior**: Stacked bar (si aplica)

### Comparador
1. **Selección múltiple de bancos**
2. **Radar chart**: Comparar perfiles (% comercial, % vivienda, ROE, etc.)
3. **Tabla comparativa**: Métricas lado a lado

---

## 8. Buenas Prácticas Next.js + Supabase

### Estructura de proyecto
```
src/
├── app/
│   ├── page.tsx              # Dashboard principal
│   ├── bancos/
│   │   └── [id]/page.tsx     # Detalle de banco
│   └── comparador/page.tsx   # Comparador
├── components/
│   ├── charts/               # Componentes de gráficos
│   ├── ui/                   # Componentes UI reutilizables
│   └── dashboard/            # Componentes específicos
├── lib/
│   ├── supabase/
│   │   ├── client.ts         # Cliente Supabase
│   │   ├── queries.ts        # Funciones de queries
│   │   └── types.ts          # Tipos TypeScript
│   └── utils/
│       ├── formatters.ts     # Formateo de números/fechas
│       └── constants.ts      # Constantes (categorías, colores)
└── hooks/
    ├── useBancos.ts          # Hook para bancos
    └── useMetricas.ts        # Hook para métricas
```

### Tipos TypeScript
```typescript
// lib/supabase/types.ts
export interface Banco {
  id: number
  nombre: string
  codigo_cmf: string
  activo: boolean
}

export interface Metrica {
  id: string
  nombre: string
  categoria: 'tamaño' | 'cartera' | 'fondeo' | 'rentabilidad' | 'operacional'
  descripcion: string
  unidad: string
  es_kpi: boolean
}

export interface MetricaMensual {
  id: number
  id_banco: number
  metrica_id: string
  anio: number
  mes: number
  valor: number
  valor_mes: number
}

export interface MarketShare {
  id: number
  id_banco: number
  metrica_id: string
  anio: number
  mes: number
  pct_chile: number
  pct_exterior: number
  pct_sistema: number
}
```

### Cliente Supabase (SSR compatible)
```typescript
// lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

### Queries centralizadas
```typescript
// lib/supabase/queries.ts
import { supabase } from './client'
import type { Banco, MetricaMensual } from './types'

export async function getBancos(): Promise<Banco[]> {
  const { data, error } = await supabase
    .from('bancos')
    .select('*')
    .eq('activo', true)
    .order('nombre')

  if (error) throw error
  return data
}

export async function getMetricasBanco(
  bancoId: number,
  metricaId: string,
  añoDesde?: number
): Promise<MetricaMensual[]> {
  let query = supabase
    .from('metricas_mensuales')
    .select('*')
    .eq('id_banco', bancoId)
    .eq('metrica_id', metricaId)
    .order('anio')
    .order('mes')

  if (añoDesde) {
    query = query.gte('anio', añoDesde)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}
```

### Formateo de valores
```typescript
// lib/utils/formatters.ts
export function formatMoney(value: number, decimals = 1): string {
  if (value >= 1e12) {
    return `${(value / 1e12).toFixed(decimals)}T`
  }
  if (value >= 1e9) {
    return `${(value / 1e9).toFixed(decimals)}B`
  }
  if (value >= 1e6) {
    return `${(value / 1e6).toFixed(decimals)}M`
  }
  return value.toLocaleString('es-CL')
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function formatPeriodo(anio: number, mes: number): string {
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
                 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  return `${meses[mes - 1]} ${anio}`
}
```

### Constantes
```typescript
// lib/utils/constants.ts
export const CATEGORIAS = {
  tamaño: { label: 'Tamaño', color: '#3498db' },
  cartera: { label: 'Cartera', color: '#2ecc71' },
  fondeo: { label: 'Fondeo', color: '#9b59b6' },
  rentabilidad: { label: 'Rentabilidad', color: '#e74c3c' },
  operacional: { label: 'Operacional', color: '#f39c12' },
}

export const COLORES_CARTERA = {
  comercial: '#3498db',
  vivienda: '#2ecc71',
  consumo: '#e74c3c',
}

export const BANCO_SISTEMA_ID = 30 // Excluir en rankings
```

### Hook de ejemplo
```typescript
// hooks/useMetricas.ts
import { useEffect, useState } from 'react'
import { getMetricasBanco } from '@/lib/supabase/queries'
import type { MetricaMensual } from '@/lib/supabase/types'

export function useMetricasBanco(
  bancoId: number | null,
  metricaId: string
) {
  const [data, setData] = useState<MetricaMensual[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!bancoId) return

    setLoading(true)
    getMetricasBanco(bancoId, metricaId)
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [bancoId, metricaId])

  return { data, loading, error }
}
```

---

## 9. Consideraciones de Performance

1. **Índices en Supabase**: Ya existen en `(id_banco, metrica_id, anio, mes)`

2. **Cacheo**: Usar React Query o SWR para cachear queries frecuentes

3. **Paginación**: Para tablas grandes, usar `.range(from, to)`

4. **Select específico**: Solo traer columnas necesarias
   ```typescript
   .select('id_banco, valor') // en vez de select('*')
   ```

5. **Filtros en servidor**: Siempre filtrar en Supabase, no en cliente

---

## 10. Variables de Entorno

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```
