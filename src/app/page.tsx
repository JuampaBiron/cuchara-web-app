import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart3,
  PieChart,
  TrendingUp,
  Building2,
  LineChart,
  Scale,
  ArrowRight,
  Database,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-medium">
              <span className="text-primary">CMF Chile</span>
              <span className="ml-2 text-muted-foreground">
                Datos actualizados al último período disponible
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              De datos dispersos a {" "}
              <span className="text-primary">Inteligencia Financiera</span>
            </h1>

            <p className="text-xl text-muted-foreground">
              Consolidamos información financiera pública y la servimos en dashboards interactivos. 
              Todo el análisis, sin el trabajo pesado.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  Ver Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Análisis completo del sistema financiero
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Herramientas para visualizar, comparar y entender las métricas
              de los bancos chilenos de manera eficiente.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <BarChart3 className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Rankings por Métrica</CardTitle>
                <CardDescription>
                  Visualiza el ranking de bancos por activos, colocaciones, depósitos
                  y otras métricas clave del sistema.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <PieChart className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Composición de Cartera</CardTitle>
                <CardDescription>
                  Analiza la distribución de créditos comerciales, vivienda y consumo
                  de cada institución bancaria.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Evolución Histórica</CardTitle>
                <CardDescription>
                  Series de tiempo desde 2022 para identificar tendencias y
                  cambios en el mercado financiero.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Scale className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Market Share</CardTitle>
                <CardDescription>
                  Participación de mercado de cada banco con desglose de
                  operaciones en Chile y exterior.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <LineChart className="h-10 w-10 text-primary mb-4" />
                <CardTitle>KPIs Financieros</CardTitle>
                <CardDescription>
                  ROE, ROA, ratio colocaciones/depósitos y otros indicadores
                  clave de rentabilidad y eficiencia.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Building2 className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Comparador de Bancos</CardTitle>
                <CardDescription>
                  Compara múltiples instituciones lado a lado con gráficos
                  radar y tablas detalladas.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                15+
              </div>
              <div className="text-muted-foreground">Bancos analizados</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                20+
              </div>
              <div className="text-muted-foreground">Métricas disponibles</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                4 años
              </div>
              <div className="text-muted-foreground">De datos históricos</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                Mensual
              </div>
              <div className="text-muted-foreground">Actualización de datos</div>
            </div>
          </div>
        </div>
      </section>

      {/* Data Source Section */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <Database className="h-12 w-12 text-primary mx-auto" />
            <h2 className="text-2xl md:text-3xl font-bold">
              Datos oficiales de la CMF
            </h2>
            <p className="text-muted-foreground">
              Toda la información proviene de la Comisión para el Mercado Financiero
              de Chile, procesada y estructurada en capas bronze/silver para garantizar
              calidad y consistencia en el análisis.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Explora el sistema bancario chileno
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Accede a dashboards interactivos con datos actualizados de las
            principales instituciones financieras del país.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/dashboard">
              Ir al Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
