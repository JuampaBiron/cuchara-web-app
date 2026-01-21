# Prompt de Contexto - Dashboard Bancario Chile

> Copia este texto al inicio de tu conversación con el LLM para darle contexto del proyecto.

---

## Prompt

```
Estoy construyendo un dashboard web para visualizar métricas financieras de bancos chilenos. Stack: Next.js 14 (App Router) + TypeScript + Supabase + Tailwind CSS.

## Base de datos (Supabase, schema "silver")

**Tablas:**
- `bancos`: id (int PK), nombre, codigo_cmf, activo (bool)
- `metricas`: id (varchar PK, ej: "TAM_001"), nombre, categoria, descripcion, unidad, es_kpi
- `metricas_mensuales`: id_banco, metrica_id, anio, mes, valor, valor_mes
- `market_share`: id_banco, metrica_id, anio, mes, pct_chile, pct_exterior, pct_sistema

**Métricas principales:**
- TAM_001: Total Activos
- TAM_002: Colocaciones Totales
- TAM_003: Depósitos Totales
- CAR_001/002/003: Colocaciones Comerciales/Vivienda/Consumo
- FON_001/002: Depósitos Vista/Plazo
- REN_001: Resultado del Ejercicio (usar valor_mes para mensualizado)
- REN_002: Patrimonio
- OPE_001/002: Oficinas/Empleados

**Bancos principales (por tamaño):**
1. BCI (id=5) - 56T, 66% comercial
2. Santander (id=10) - 41T, mixto
3. Chile (id=1) - 39T, mixto
4. Estado (id=3) - 38T, equilibrado
5. Scotiabank (id=4) - 33T, fuerte vivienda
6. Itaú (id=11) - 29T, comercial

**Notas importantes:**
- Valores en pesos CLP sin dividir (bancos grandes ~40-60 billones)
- Formatear: /1e6 para millones, /1e9 para miles de MM, /1e12 para billones
- id_banco=30 es "Sistema Financiero" (agregado total) - excluir en rankings
- REN_001 y REN_003 son YTD acumulados - usar columna valor_mes para datos mensuales
- Período: 2022-01 a 2025-11

**Query de ejemplo (Supabase JS):**
```typescript
const { data } = await supabase
  .from('metricas_mensuales')
  .select('id_banco, metrica_id, anio, mes, valor')
  .eq('metrica_id', 'TAM_001')
  .eq('anio', 2025)
  .eq('mes', 11)
  .neq('id_banco', 30)
  .order('valor', { ascending: false })
```

Para más detalles, consulta el documento CONTEXTO_PROYECTO.md
```

---

## Variante corta (si necesitas ahorrar tokens)

```
Dashboard bancario Chile. Next.js 14 + Supabase + Tailwind.

DB schema "silver":
- bancos: id, nombre, codigo_cmf, activo
- metricas_mensuales: id_banco, metrica_id, anio, mes, valor, valor_mes
- market_share: id_banco, metrica_id, anio, mes, pct_chile, pct_exterior, pct_sistema

Métricas: TAM_001 (activos), TAM_002 (colocaciones), CAR_001/002/003 (comercial/vivienda/consumo), REN_001 (resultado), FON_001/002 (depósitos vista/plazo)

Top bancos: BCI(5), Santander(10), Chile(1), Estado(3), Scotiabank(4), Itaú(11)

Notas: valores en CLP, dividir por 1e12 para billones. id_banco=30 es sistema (excluir en rankings). REN_001 es YTD, usar valor_mes.
```

---

## Tips para el LLM

Cuando trabajes con el otro LLM, puedes pedirle cosas como:

1. **Componentes de gráficos:**
   > "Crea un componente AreaChart para mostrar composición de cartera (CAR_001, CAR_002, CAR_003) de un banco. Usa recharts."

2. **Queries:**
   > "Crea una función que obtenga el ranking de bancos por cualquier métrica para un período dado."

3. **Dashboard:**
   > "Diseña el layout del dashboard principal con: KPI cards arriba, ranking de bancos a la izquierda, gráfico de evolución a la derecha."

4. **Página de detalle:**
   > "Crea la página /bancos/[id] que muestre métricas del banco seleccionado con selector de período."
