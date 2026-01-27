-- Schema para Supabase - Proyecto Cuchara
-- Datos de CMF Chile
-- Actualizado con nombres estandarizados y precisión decimal completa

-- ============================================
-- Crear esquema CMF
-- ============================================
CREATE SCHEMA IF NOT EXISTS cmf;

-- Comentario del esquema
COMMENT ON SCHEMA cmf IS 'Datos de la Comisión para el Mercado Financiero (CMF) de Chile';

-- ============================================
-- Función auxiliar para actualizar updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Tabla: cmf.dim_instituciones
-- Tabla dimensional de instituciones financieras
-- Fuente única de verdad para mapear códigos entre diferentes APIs
-- ============================================

CREATE TABLE IF NOT EXISTS cmf.dim_instituciones (
    id_banco INTEGER PRIMARY KEY,
    nombre_oficial VARCHAR(255) NOT NULL,
    descripcion_corta VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    activo BOOLEAN DEFAULT true,
    marcas_adicionales TEXT[],
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para búsqueda por nombre
CREATE INDEX IF NOT EXISTS idx_dim_instituciones_nombre ON cmf.dim_instituciones(descripcion_corta);
CREATE INDEX IF NOT EXISTS idx_dim_instituciones_tipo ON cmf.dim_instituciones(tipo);
CREATE INDEX IF NOT EXISTS idx_dim_instituciones_activo ON cmf.dim_instituciones(activo);

-- Comentarios para documentación
COMMENT ON TABLE cmf.dim_instituciones IS 'Tabla dimensional de instituciones financieras - Mapeo entre códigos CMF, BEST y otros sistemas';
COMMENT ON COLUMN cmf.dim_instituciones.id_banco IS 'Código de la institución usado en API CMF (ej: 001, 012, 016, 999)';
COMMENT ON COLUMN cmf.dim_instituciones.nombre_oficial IS 'Nombre oficial de la institución';
COMMENT ON COLUMN cmf.dim_instituciones.descripcion_corta IS 'Nombre corto para usar en joins con API BEST y otros sistemas';
COMMENT ON COLUMN cmf.dim_instituciones.tipo IS 'Tipo de institución: establecido, estatal, sucursal_extranjera, agregado';
COMMENT ON COLUMN cmf.dim_instituciones.activo IS 'Si la institución está actualmente operando';
COMMENT ON COLUMN cmf.dim_instituciones.marcas_adicionales IS 'Marcas comerciales o bancos absorbidos (array de strings)';
COMMENT ON COLUMN cmf.dim_instituciones.notas IS 'Notas adicionales (fusiones, cambios de nombre, etc)';

-- Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_dim_instituciones_updated_at ON cmf.dim_instituciones;
CREATE TRIGGER update_dim_instituciones_updated_at
    BEFORE UPDATE ON cmf.dim_instituciones
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Tabla: cmf.balances
-- Balances por cuenta contable e institución
-- ============================================

CREATE TABLE IF NOT EXISTS cmf.balances (
    id BIGSERIAL PRIMARY KEY,
    codigo_cuenta VARCHAR(20) NOT NULL,
    descripcion_cuenta TEXT NOT NULL,
    id_banco INTEGER NOT NULL,
    nombre_institucion VARCHAR(100) NOT NULL,
    anio INTEGER NOT NULL,
    mes INTEGER NOT NULL,
    monto_mn NUMERIC(22, 2),
    monto_total NUMERIC(22, 2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_balances_anio_mes ON cmf.balances(anio, mes);
CREATE INDEX IF NOT EXISTS idx_balances_institucion ON cmf.balances(id_banco);
CREATE INDEX IF NOT EXISTS idx_balances_cuenta ON cmf.balances(codigo_cuenta);
CREATE INDEX IF NOT EXISTS idx_balances_anio_mes_institucion ON cmf.balances(anio, mes, id_banco);

-- Constraint único para evitar duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_balances_unique ON cmf.balances(codigo_cuenta, id_banco, anio, mes);

-- Comentarios para documentación
COMMENT ON TABLE cmf.balances IS 'Balances por cuenta contable e institución - Datos de CMF Chile';
COMMENT ON COLUMN cmf.balances.codigo_cuenta IS 'Código de la cuenta contable';
COMMENT ON COLUMN cmf.balances.descripcion_cuenta IS 'Descripción de la cuenta contable';
COMMENT ON COLUMN cmf.balances.id_banco IS 'ID unificado del banco (referencia a BANCOS_CHILE)';
COMMENT ON COLUMN cmf.balances.nombre_institucion IS 'Nombre de la institución bancaria';
COMMENT ON COLUMN cmf.balances.anio IS 'Año del reporte';
COMMENT ON COLUMN cmf.balances.mes IS 'Mes del reporte (1-12)';
COMMENT ON COLUMN cmf.balances.monto_mn IS 'Monto en moneda nacional (peso chileno)';
COMMENT ON COLUMN cmf.balances.monto_total IS 'Monto total';

-- Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_balances_updated_at ON cmf.balances;
CREATE TRIGGER update_balances_updated_at
    BEFORE UPDATE ON cmf.balances
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Tabla: cmf.resultados
-- Estados de resultados por cuenta contable e institución
-- ============================================

CREATE TABLE IF NOT EXISTS cmf.resultados (
    id BIGSERIAL PRIMARY KEY,
    codigo_cuenta VARCHAR(20) NOT NULL,
    descripcion_cuenta TEXT NOT NULL,
    id_banco INTEGER NOT NULL,
    nombre_institucion VARCHAR(100) NOT NULL,
    anio INTEGER NOT NULL,
    mes INTEGER NOT NULL,
    monto_mn NUMERIC(22, 2),
    monto_total NUMERIC(22, 2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_resultados_anio_mes ON cmf.resultados(anio, mes);
CREATE INDEX IF NOT EXISTS idx_resultados_institucion ON cmf.resultados(id_banco);
CREATE INDEX IF NOT EXISTS idx_resultados_cuenta ON cmf.resultados(codigo_cuenta);
CREATE INDEX IF NOT EXISTS idx_resultados_anio_mes_institucion ON cmf.resultados(anio, mes, id_banco);

-- Constraint único para evitar duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_resultados_unique ON cmf.resultados(codigo_cuenta, id_banco, anio, mes);

-- Comentarios para documentación
COMMENT ON TABLE cmf.resultados IS 'Estados de resultados por cuenta contable e institución - Datos de CMF Chile';
COMMENT ON COLUMN cmf.resultados.codigo_cuenta IS 'Código de la cuenta contable';
COMMENT ON COLUMN cmf.resultados.descripcion_cuenta IS 'Descripción de la cuenta contable';
COMMENT ON COLUMN cmf.resultados.id_banco IS 'ID unificado del banco (referencia a BANCOS_CHILE)';
COMMENT ON COLUMN cmf.resultados.nombre_institucion IS 'Nombre de la institución bancaria';
COMMENT ON COLUMN cmf.resultados.anio IS 'Año del reporte';
COMMENT ON COLUMN cmf.resultados.mes IS 'Mes del reporte (1-12)';
COMMENT ON COLUMN cmf.resultados.monto_mn IS 'Monto en moneda nacional (peso chileno)';
COMMENT ON COLUMN cmf.resultados.monto_total IS 'Monto total';

-- Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_resultados_updated_at ON cmf.resultados;
CREATE TRIGGER update_resultados_updated_at
    BEFORE UPDATE ON cmf.resultados
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Tabla: cmf.exterior_bancario
-- Importes en el exterior por banco
-- Actualizado con nombres estandarizados y precisión completa
-- ============================================

CREATE TABLE IF NOT EXISTS cmf.exterior_bancario (
    id BIGSERIAL PRIMARY KEY,
    anio INTEGER NOT NULL,
    mes INTEGER NOT NULL,
    id_banco INTEGER NOT NULL,
    nombre_institucion VARCHAR(100) NOT NULL,
    codigo_ifrs VARCHAR(100) NOT NULL,
    descripcion TEXT,
    sucursal_pct NUMERIC(25, 16),
    filial_pct NUMERIC(25, 16),
    sistema_total_mm NUMERIC(25, 11),
    sistema_participacion_pct NUMERIC(25, 16),
    sistema_sucursal_pct NUMERIC(25, 16),
    sistema_filial_pct NUMERIC(25, 16),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar performance en queries comunes
CREATE INDEX IF NOT EXISTS idx_exterior_anio_mes ON cmf.exterior_bancario(anio, mes);
CREATE INDEX IF NOT EXISTS idx_exterior_institucion ON cmf.exterior_bancario(id_banco);
CREATE INDEX IF NOT EXISTS idx_exterior_ifrs ON cmf.exterior_bancario(codigo_ifrs);
CREATE INDEX IF NOT EXISTS idx_exterior_anio_mes_institucion ON cmf.exterior_bancario(anio, mes, id_banco);

-- Constraint único para evitar duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_exterior_unique ON cmf.exterior_bancario(anio, mes, id_banco, descripcion);

-- Comentarios para documentación
COMMENT ON TABLE cmf.exterior_bancario IS 'Importes en el exterior por banco - Datos de CMF Chile';
COMMENT ON COLUMN cmf.exterior_bancario.anio IS 'Año del reporte';
COMMENT ON COLUMN cmf.exterior_bancario.mes IS 'Mes del reporte (1-12)';
COMMENT ON COLUMN cmf.exterior_bancario.id_banco IS 'ID unificado del banco (referencia a BANCOS_CHILE)';
COMMENT ON COLUMN cmf.exterior_bancario.nombre_institucion IS 'Nombre de la institución bancaria';
COMMENT ON COLUMN cmf.exterior_bancario.codigo_ifrs IS 'Código IFRS de la partida';
COMMENT ON COLUMN cmf.exterior_bancario.descripcion IS 'Descripción de la partida contable';
COMMENT ON COLUMN cmf.exterior_bancario.sucursal_pct IS 'Participación de sucursal en el exterior (%)';
COMMENT ON COLUMN cmf.exterior_bancario.filial_pct IS 'Participación de filial en el exterior (%)';
COMMENT ON COLUMN cmf.exterior_bancario.sistema_total_mm IS 'Total del sistema bancario en millones de pesos';
COMMENT ON COLUMN cmf.exterior_bancario.sistema_participacion_pct IS 'Participación sobre total del sistema (%)';
COMMENT ON COLUMN cmf.exterior_bancario.sistema_sucursal_pct IS 'Participación de sucursales en el sistema (%)';
COMMENT ON COLUMN cmf.exterior_bancario.sistema_filial_pct IS 'Participación de filiales en el sistema (%)';

-- Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_exterior_bancario_updated_at ON cmf.exterior_bancario;
CREATE TRIGGER update_exterior_bancario_updated_at
    BEFORE UPDATE ON cmf.exterior_bancario
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Tabla: cmf.oficinas
-- Serie temporal de número de oficinas bancarias por institución
-- ============================================

CREATE TABLE IF NOT EXISTS cmf.oficinas (
    id BIGSERIAL PRIMARY KEY,
    descripcion_corta VARCHAR(100) NOT NULL,
    descripcion TEXT,
    codigo_serie VARCHAR(100),
    fecha DATE NOT NULL,
    valor INTEGER,
    estado INTEGER,
    id_banco INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_oficinas_fecha ON cmf.oficinas(fecha);
CREATE INDEX IF NOT EXISTS idx_oficinas_descripcion_corta ON cmf.oficinas(descripcion_corta);
CREATE INDEX IF NOT EXISTS idx_oficinas_fecha_descripcion ON cmf.oficinas(fecha, descripcion_corta);

-- Constraint único para evitar duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_oficinas_unique ON cmf.oficinas(id_banco, fecha);

-- Comentarios para documentación
COMMENT ON TABLE cmf.oficinas IS 'Serie temporal de número de oficinas bancarias por institución - Datos de CMF/SBIF';
COMMENT ON COLUMN cmf.oficinas.descripcion_corta IS 'Nombre corto de la institución';
COMMENT ON COLUMN cmf.oficinas.descripcion IS 'Descripción completa';
COMMENT ON COLUMN cmf.oficinas.codigo_serie IS 'Código de la serie temporal';
COMMENT ON COLUMN cmf.oficinas.fecha IS 'Fecha de la observación';
COMMENT ON COLUMN cmf.oficinas.valor IS 'Número de oficinas';
COMMENT ON COLUMN cmf.oficinas.estado IS 'Estado de la observación (1=preliminar, 2=definitivo)';
COMMENT ON COLUMN cmf.oficinas.id_banco IS 'ID unificado del banco (referencia a BANCOS_CHILE)';

-- Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_oficinas_updated_at ON cmf.oficinas;
CREATE TRIGGER update_oficinas_updated_at
    BEFORE UPDATE ON cmf.oficinas
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Tabla: cmf.empleados
-- Serie temporal de número de empleados bancarios por institución
-- ============================================

CREATE TABLE IF NOT EXISTS cmf.empleados (
    id BIGSERIAL PRIMARY KEY,
    descripcion_corta VARCHAR(100) NOT NULL,
    descripcion TEXT,
    codigo_serie VARCHAR(100),
    fecha DATE NOT NULL,
    valor INTEGER,
    estado INTEGER,
    id_banco INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_empleados_fecha ON cmf.empleados(fecha);
CREATE INDEX IF NOT EXISTS idx_empleados_descripcion_corta ON cmf.empleados(descripcion_corta);
CREATE INDEX IF NOT EXISTS idx_empleados_fecha_descripcion ON cmf.empleados(fecha, descripcion_corta);

-- Constraint único para evitar duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_empleados_unique ON cmf.empleados(id_banco, fecha);

-- Comentarios para documentación
COMMENT ON TABLE cmf.empleados IS 'Serie temporal de número de empleados bancarios por institución - Datos de CMF/SBIF';
COMMENT ON COLUMN cmf.empleados.descripcion_corta IS 'Nombre corto de la institución';
COMMENT ON COLUMN cmf.empleados.descripcion IS 'Descripción completa';
COMMENT ON COLUMN cmf.empleados.codigo_serie IS 'Código de la serie temporal';
COMMENT ON COLUMN cmf.empleados.fecha IS 'Fecha de la observación';
COMMENT ON COLUMN cmf.empleados.valor IS 'Número de empleados';
COMMENT ON COLUMN cmf.empleados.estado IS 'Estado de la observación (1=preliminar, 2=definitivo)';
COMMENT ON COLUMN cmf.empleados.id_banco IS 'ID unificado del banco (referencia a BANCOS_CHILE)';

-- Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_empleados_updated_at ON cmf.empleados;
CREATE TRIGGER update_empleados_updated_at
    BEFORE UPDATE ON cmf.empleados
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SCHEMA SILVER - Tablas agregadas para la API
-- ============================================

CREATE SCHEMA IF NOT EXISTS silver;

COMMENT ON SCHEMA silver IS 'Capa Silver - Datos agregados y normalizados para consumo de la API';

-- Permisos para el schema
GRANT USAGE ON SCHEMA silver TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA silver TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA silver GRANT ALL ON TABLES TO anon, authenticated;

-- ============================================
-- Tabla: silver.bancos (catálogo)
-- ============================================

CREATE TABLE IF NOT EXISTS silver.bancos (
    id INTEGER PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    codigo_cmf VARCHAR(10),
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE silver.bancos IS 'Catálogo maestro de instituciones bancarias';

-- Insertar bancos desde el catálogo
INSERT INTO silver.bancos (id, nombre, codigo_cmf) VALUES
(1, 'BANCO DE CHILE', '001'),
(2, 'BANCO INTERNACIONAL', '009'),
(3, 'BANCO DEL ESTADO DE CHILE', '012'),
(4, 'SCOTIABANK CHILE', '014'),
(5, 'BANCO DE CREDITO E INVERSIONES', '016'),
(6, 'BANCO DO BRASIL S.A.', '017'),
(7, 'CORPBANCA', '027'),
(8, 'BANCO BICE', '028'),
(9, 'HSBC BANK CHILE', '031'),
(10, 'BANCO SANTANDER-CHILE', '037'),
(11, 'ITAU CORPBANCA', '039'),
(12, 'JP MORGAN CHASE BANK', '041'),
(13, 'BANCO DE LA NACIÓN ARGENTINA', '043'),
(14, 'THE BANK OF TOKYO-MITSUBISHI UFJ, LTD.', '045'),
(15, 'BANCO SUDAMERICANO', '046'),
(16, 'BANCO SECURITY', '049'),
(17, 'BANCO FALABELLA', '051'),
(18, 'DEUTSCHE BANK CHILE', '052'),
(19, 'BANCO RIPLEY', '053'),
(20, 'RABOBANK CHILE', '054'),
(21, 'BANCO CONSORCIO', '055'),
(22, 'BANCO PENTA', '056'),
(23, 'BANCO PARÍS', '057'),
(24, 'DNB BANK ASA', '058'),
(25, 'BANCO BTG PACTUAL CHILE', '059'),
(26, 'CHINA CONSTRUCTION BANK', '060'),
(27, 'BANK OF CHINA, AGENCIA EN CHILE', '061'),
(28, 'TANNER BANCO DIGITAL', '062'),
(29, 'BANCO BILBAO VIZCAYA ARGENTARIA CHILE', '504'),
(30, 'SISTEMA FINANCIERO', '999')
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    codigo_cmf = EXCLUDED.codigo_cmf;

-- ============================================
-- Tabla: silver.metricas (catálogo)
-- ============================================

CREATE TABLE IF NOT EXISTS silver.metricas (
    id VARCHAR(20) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    descripcion TEXT,
    unidad VARCHAR(20),
    es_kpi BOOLEAN DEFAULT FALSE,
    es_ytd BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE silver.metricas IS 'Catálogo de métricas e indicadores';
COMMENT ON COLUMN silver.metricas.es_ytd IS 'Indica si el valor es acumulado año a año (Year-to-Date)';

-- Insertar métricas
INSERT INTO silver.metricas (id, nombre, categoria, descripcion, unidad, es_kpi, es_ytd) VALUES
-- Tamaño
('TAM_001', 'Total Activos', 'tamaño', 'Suma total de activos del banco', 'pesos', FALSE, FALSE),
('TAM_002', 'Colocaciones Totales', 'tamaño', 'Cartera total de créditos', 'pesos', FALSE, FALSE),
('TAM_003', 'Depósitos Totales', 'tamaño', 'Total de depósitos (vista + plazo)', 'pesos', FALSE, FALSE),
-- Cartera
('CAR_001', 'Colocaciones Comerciales', 'cartera', 'Créditos a empresas', 'pesos', FALSE, FALSE),
('CAR_002', 'Colocaciones Vivienda', 'cartera', 'Créditos hipotecarios', 'pesos', FALSE, FALSE),
('CAR_003', 'Colocaciones Consumo', 'cartera', 'Créditos de consumo a personas', 'pesos', FALSE, FALSE),
('CAR_004', 'Créditos en Cuotas', 'cartera', 'Créditos de consumo en cuotas', 'pesos', FALSE, FALSE),
('CAR_005', 'Tarjetas de Crédito', 'cartera', 'Deudores por tarjetas de crédito', 'pesos', FALSE, FALSE),
-- Fondeo
('FON_001', 'Depósitos Vista', 'fondeo', 'Depósitos y obligaciones a la vista', 'pesos', FALSE, FALSE),
('FON_002', 'Depósitos Plazo', 'fondeo', 'Depósitos y captaciones a plazo', 'pesos', FALSE, FALSE),
('FON_003', 'Bonos Emitidos', 'fondeo', 'Bonos corrientes e hipotecarios emitidos', 'pesos', FALSE, FALSE),
('FON_004', 'Bonos Subordinados', 'fondeo', 'Bonos subordinados (capital regulatorio)', 'pesos', FALSE, FALSE),
('FON_005', 'Deuda Emitida Total', 'fondeo', 'Total instrumentos de deuda emitidos', 'pesos', FALSE, FALSE),
-- Rentabilidad
('REN_001', 'Resultado del Ejercicio', 'rentabilidad', 'Utilidad neta del período (YTD)', 'pesos', FALSE, TRUE),
('REN_002', 'Patrimonio', 'rentabilidad', 'Patrimonio total', 'pesos', FALSE, FALSE),
('REN_003', 'Margen de Intereses', 'rentabilidad', 'Resultado por intereses neto (YTD)', 'pesos', FALSE, TRUE),
-- Operacional
('OPE_001', 'Número de Oficinas', 'operacional', 'Cantidad de oficinas bancarias', 'unidades', FALSE, FALSE),
('OPE_002', 'Número de Empleados', 'operacional', 'Dotación de personal', 'unidades', FALSE, FALSE),
-- KPIs
('KPI_001', 'ROE', 'rentabilidad', 'Return on Equity - Rentabilidad sobre patrimonio', 'porcentaje', TRUE, FALSE),
('KPI_002', 'ROA', 'rentabilidad', 'Return on Assets - Rentabilidad sobre activos', 'porcentaje', TRUE, FALSE),
('KPI_003', 'Ratio Colocaciones/Depósitos', 'fondeo', 'Indica qué porcentaje de los depósitos se prestan', 'porcentaje', TRUE, FALSE),
('KPI_004', 'Ratio Depósitos Vista/Total', 'fondeo', 'Calidad del fondeo - mayor vista = menor costo', 'porcentaje', TRUE, FALSE),
('KPI_010', '% Cartera Comercial', 'cartera', 'Proporción de colocaciones comerciales', 'porcentaje', TRUE, FALSE),
('KPI_011', '% Cartera Vivienda', 'cartera', 'Proporción de colocaciones hipotecarias', 'porcentaje', TRUE, FALSE),
('KPI_012', '% Cartera Consumo', 'cartera', 'Proporción de colocaciones de consumo', 'porcentaje', TRUE, FALSE),
('KPI_020', 'Colocaciones por Empleado', 'eficiencia', 'Productividad medida en colocaciones por empleado', 'millones', TRUE, FALSE),
('KPI_021', 'Colocaciones por Oficina', 'eficiencia', 'Eficiencia de la red de sucursales', 'millones', TRUE, FALSE)
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    categoria = EXCLUDED.categoria,
    descripcion = EXCLUDED.descripcion,
    unidad = EXCLUDED.unidad,
    es_kpi = EXCLUDED.es_kpi,
    es_ytd = EXCLUDED.es_ytd;

-- ============================================
-- Tabla: silver.metricas_mensuales
-- Métricas del catálogo unificado por banco y período
-- ============================================

CREATE TABLE IF NOT EXISTS silver.metricas_mensuales (
    id SERIAL PRIMARY KEY,
    id_banco INTEGER NOT NULL,
    metrica_id VARCHAR(20) NOT NULL,
    anio INTEGER NOT NULL,
    mes INTEGER NOT NULL,
    valor NUMERIC,
    valor_mes NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_metricas_banco ON silver.metricas_mensuales(id_banco);
CREATE INDEX IF NOT EXISTS idx_metricas_metrica ON silver.metricas_mensuales(metrica_id);
CREATE INDEX IF NOT EXISTS idx_metricas_periodo ON silver.metricas_mensuales(anio, mes);
CREATE INDEX IF NOT EXISTS idx_metricas_banco_metrica ON silver.metricas_mensuales(id_banco, metrica_id);
CREATE INDEX IF NOT EXISTS idx_metricas_metrica_periodo ON silver.metricas_mensuales(metrica_id, anio, mes);

-- Constraint único para evitar duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_metricas_unique ON silver.metricas_mensuales(id_banco, metrica_id, anio, mes);

COMMENT ON TABLE silver.metricas_mensuales IS 'Métricas financieras mensuales por banco - Capa Silver';
COMMENT ON COLUMN silver.metricas_mensuales.id_banco IS 'ID del banco (FK a catálogo de bancos)';
COMMENT ON COLUMN silver.metricas_mensuales.metrica_id IS 'ID de la métrica (ej: TAM_001, CAR_001)';
COMMENT ON COLUMN silver.metricas_mensuales.valor IS 'Valor original de la métrica (YTD para métricas acumuladas)';
COMMENT ON COLUMN silver.metricas_mensuales.valor_mes IS 'Valor mensualizado (para YTD es calculado, para el resto igual a valor)';

-- ============================================
-- Tabla: silver.market_share
-- Participación de mercado y desglose Chile/Exterior
-- ============================================

CREATE TABLE IF NOT EXISTS silver.market_share (
    id SERIAL PRIMARY KEY,
    id_banco INTEGER NOT NULL,
    metrica_id VARCHAR(20) NOT NULL,
    anio INTEGER NOT NULL,
    mes INTEGER NOT NULL,
    pct_chile NUMERIC,
    pct_exterior NUMERIC,
    pct_sistema NUMERIC,
    pct_sistema_chile NUMERIC,
    pct_sistema_exterior NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_market_banco ON silver.market_share(id_banco);
CREATE INDEX IF NOT EXISTS idx_market_metrica ON silver.market_share(metrica_id);
CREATE INDEX IF NOT EXISTS idx_market_periodo ON silver.market_share(anio, mes);
CREATE INDEX IF NOT EXISTS idx_market_banco_metrica ON silver.market_share(id_banco, metrica_id);

-- Constraint único para evitar duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_market_unique ON silver.market_share(id_banco, metrica_id, anio, mes);

COMMENT ON TABLE silver.market_share IS 'Participación de mercado por banco y métrica - Capa Silver';
COMMENT ON COLUMN silver.market_share.pct_chile IS 'Porcentaje de la métrica que proviene de Chile';
COMMENT ON COLUMN silver.market_share.pct_exterior IS 'Porcentaje de la métrica que proviene de filiales en exterior';
COMMENT ON COLUMN silver.market_share.pct_sistema IS 'Participación total en el sistema financiero';
COMMENT ON COLUMN silver.market_share.pct_sistema_chile IS 'Participación en el sistema considerando solo Chile';
COMMENT ON COLUMN silver.market_share.pct_sistema_exterior IS 'Participación de filiales en exterior';

-- ============================================
-- Foreign Keys - Relaciones entre tablas Silver
-- ============================================

-- metricas_mensuales -> bancos
ALTER TABLE silver.metricas_mensuales
    DROP CONSTRAINT IF EXISTS fk_metricas_mensuales_banco;
ALTER TABLE silver.metricas_mensuales
    ADD CONSTRAINT fk_metricas_mensuales_banco
    FOREIGN KEY (id_banco) REFERENCES silver.bancos(id);

-- metricas_mensuales -> metricas
ALTER TABLE silver.metricas_mensuales
    DROP CONSTRAINT IF EXISTS fk_metricas_mensuales_metrica;
ALTER TABLE silver.metricas_mensuales
    ADD CONSTRAINT fk_metricas_mensuales_metrica
    FOREIGN KEY (metrica_id) REFERENCES silver.metricas(id);

-- market_share -> bancos
ALTER TABLE silver.market_share
    DROP CONSTRAINT IF EXISTS fk_market_share_banco;
ALTER TABLE silver.market_share
    ADD CONSTRAINT fk_market_share_banco
    FOREIGN KEY (id_banco) REFERENCES silver.bancos(id);

-- market_share -> metricas
ALTER TABLE silver.market_share
    DROP CONSTRAINT IF EXISTS fk_market_share_metrica;
ALTER TABLE silver.market_share
    ADD CONSTRAINT fk_market_share_metrica
    FOREIGN KEY (metrica_id) REFERENCES silver.metricas(id);

-- ============================================
-- Foreign Keys - Relaciones CMF -> Silver (opcional)
-- Nota: Solo si quieres consistencia referencial entre schemas
-- ============================================

-- cmf.balances -> silver.bancos
ALTER TABLE cmf.balances
    DROP CONSTRAINT IF EXISTS fk_balances_banco;
ALTER TABLE cmf.balances
    ADD CONSTRAINT fk_balances_banco
    FOREIGN KEY (id_banco) REFERENCES silver.bancos(id);

-- cmf.resultados -> silver.bancos
ALTER TABLE cmf.resultados
    DROP CONSTRAINT IF EXISTS fk_resultados_banco;
ALTER TABLE cmf.resultados
    ADD CONSTRAINT fk_resultados_banco
    FOREIGN KEY (id_banco) REFERENCES silver.bancos(id);

-- cmf.exterior_bancario -> silver.bancos
ALTER TABLE cmf.exterior_bancario
    DROP CONSTRAINT IF EXISTS fk_exterior_banco;
ALTER TABLE cmf.exterior_bancario
    ADD CONSTRAINT fk_exterior_banco
    FOREIGN KEY (id_banco) REFERENCES silver.bancos(id);

-- cmf.oficinas -> silver.bancos
ALTER TABLE cmf.oficinas
    DROP CONSTRAINT IF EXISTS fk_oficinas_banco;
ALTER TABLE cmf.oficinas
    ADD CONSTRAINT fk_oficinas_banco
    FOREIGN KEY (id_banco) REFERENCES silver.bancos(id);

-- cmf.empleados -> silver.bancos
ALTER TABLE cmf.empleados
    DROP CONSTRAINT IF EXISTS fk_empleados_banco;
ALTER TABLE cmf.empleados
    ADD CONSTRAINT fk_empleados_banco
    FOREIGN KEY (id_banco) REFERENCES silver.bancos(id);

-- ============================================
-- Permisos finales para schema silver
-- ============================================

GRANT SELECT ON ALL TABLES IN SCHEMA silver TO anon, authenticated;
