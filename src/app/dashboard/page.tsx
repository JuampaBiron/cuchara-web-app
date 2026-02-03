"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { formatPeriodo } from "@/lib/utils/formatters";
import { useDashboardData } from "./hooks/useDashboardData";
import { MercadoTab, CarteraTab, FondeoTab, ResultadosTab } from "./components";

export default function DashboardPage() {
  const {
    // Estado general
    loading,
    periodosDisponibles,
    selectedPeriodo,
    setSelectedPeriodo,
    kpisSistema,
    rankingActivos,
    carteraSistema,
    topBancosInfo,
    selectedBancos,
    setSelectedBancos,

    // Mercado
    selectedMetrica,
    rankingMetrica,
    loadingMercado,
    datosHistoricos,
    loadingHistoricos,

    // Cartera
    kpisCartera,
    carteraHistoricaPorBanco,
    loadingCartera,

    // Fondeo
    kpisFondeo,
    fondeoSistema,
    fondeoHistoricoPorBanco,
    loadingFondeo,

    // Resultados
    vistaResultados,
    setVistaResultados,
    kpisResultados,
    kpisResultadosMensual,
    rankingRoe,
    resultadosHistoricoPorBanco,
    loadingResultados,

    // Utilidad
    getNombreCorto,
  } = useDashboardData();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Dashboard Sistema Bancario</h1>
          <p className="text-muted-foreground">
            {selectedPeriodo
              ? `Datos al ${formatPeriodo(selectedPeriodo.anio, selectedPeriodo.mes)}`
              : "Cargando período..."}
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="mercado" className="space-y-4">
          <TabsList>
            <TabsTrigger value="mercado">Mercado</TabsTrigger>
            <TabsTrigger value="cartera">Cartera</TabsTrigger>
            <TabsTrigger value="fondeo">Fondeo</TabsTrigger>
            <TabsTrigger value="resultados">Resultados</TabsTrigger>
          </TabsList>

          {/* Selectores */}
          <div className="flex flex-wrap items-center gap-6">
            {/* Selector de período */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Período:</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[180px] justify-start">
                    {selectedPeriodo
                      ? formatPeriodo(selectedPeriodo.anio, selectedPeriodo.mes)
                      : "Seleccionar período..."}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                  <div className="max-h-[300px] overflow-y-auto">
                    {periodosDisponibles.map((periodo) => {
                      const key = `${periodo.anio}-${periodo.mes}`;
                      const isSelected = selectedPeriodo?.anio === periodo.anio && selectedPeriodo?.mes === periodo.mes;

                      return (
                        <div
                          key={key}
                          className={`px-4 py-2 cursor-pointer hover:bg-muted ${isSelected ? "bg-muted font-medium" : ""}`}
                          onClick={() => setSelectedPeriodo(periodo)}
                        >
                          {formatPeriodo(periodo.anio, periodo.mes)}
                        </div>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Selector de bancos */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Bancos:</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[280px] justify-start">
                    {selectedBancos.length === 0
                      ? "Seleccionar bancos..."
                      : `${selectedBancos.length} banco${selectedBancos.length > 1 ? "s" : ""} seleccionado${selectedBancos.length > 1 ? "s" : ""}`}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                  <div className="max-h-[400px] overflow-y-auto p-4">
                    <div className="space-y-2">
                      {topBancosInfo.map((banco) => {
                        const totalSistema = kpisSistema.TAM_001 || 1;
                        const bancoData = rankingActivos.find(r => r.id_banco === banco.id);
                        const participacion = bancoData
                          ? ((bancoData.valor / totalSistema) * 100).toFixed(1)
                          : "0.0";

                        const isSelected = selectedBancos.includes(banco.id);

                        return (
                          <div
                            key={banco.id}
                            className="flex items-center space-x-2 hover:bg-muted p-2 rounded cursor-pointer"
                            onClick={() => {
                              setSelectedBancos(prev =>
                                prev.includes(banco.id)
                                  ? prev.filter(id => id !== banco.id)
                                  : [...prev, banco.id]
                              );
                            }}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => {
                                setSelectedBancos(prev =>
                                  prev.includes(banco.id)
                                    ? prev.filter(id => id !== banco.id)
                                    : [...prev, banco.id]
                                );
                              }}
                            />
                            <label className="flex-1 cursor-pointer text-sm">
                              {banco.nombreCorto}
                            </label>
                            <span className="text-sm text-muted-foreground">
                              {participacion}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Tab Content */}
          <TabsContent value="mercado">
            <MercadoTab
              kpisSistema={kpisSistema}
              loadingMercado={loadingMercado}
              selectedMetrica={selectedMetrica}
              rankingMetrica={rankingMetrica}
              topBancosInfo={topBancosInfo}
              selectedBancos={selectedBancos}
              datosHistoricos={datosHistoricos}
              loadingHistoricos={loadingHistoricos}
              getNombreCorto={getNombreCorto}
            />
          </TabsContent>

          <TabsContent value="cartera">
            <CarteraTab
              kpisCartera={kpisCartera}
              carteraSistema={carteraSistema}
              loadingCartera={loadingCartera}
              selectedBancos={selectedBancos}
              topBancosInfo={topBancosInfo}
              carteraHistoricaPorBanco={carteraHistoricaPorBanco}
            />
          </TabsContent>

          <TabsContent value="fondeo">
            <FondeoTab
              kpisFondeo={kpisFondeo}
              fondeoSistema={fondeoSistema}
              loadingFondeo={loadingFondeo}
              selectedBancos={selectedBancos}
              topBancosInfo={topBancosInfo}
              fondeoHistoricoPorBanco={fondeoHistoricoPorBanco}
            />
          </TabsContent>

          <TabsContent value="resultados">
            <ResultadosTab
              vistaResultados={vistaResultados}
              setVistaResultados={setVistaResultados}
              kpisResultados={kpisResultados}
              kpisResultadosMensual={kpisResultadosMensual}
              rankingRoe={rankingRoe}
              loadingResultados={loadingResultados}
              selectedBancos={selectedBancos}
              topBancosInfo={topBancosInfo}
              resultadosHistoricoPorBanco={resultadosHistoricoPorBanco}
              getNombreCorto={getNombreCorto}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
