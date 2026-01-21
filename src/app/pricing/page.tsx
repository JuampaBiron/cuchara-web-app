import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Starter",
    description: "Para usuarios individuales que comienzan",
    price: "Gratis",
    period: "",
    features: [
      "1 dashboard",
      "Hasta 3 fuentes de datos",
      "Actualización cada 24h",
      "Gráficos básicos",
      "Soporte por email",
    ],
    cta: "Comenzar gratis",
    highlighted: false,
  },
  {
    name: "Pro",
    description: "Para profesionales y pequeños equipos",
    price: "$29",
    period: "/mes",
    features: [
      "Dashboards ilimitados",
      "Hasta 20 fuentes de datos",
      "Actualización en tiempo real",
      "Gráficos avanzados",
      "Exportación a PDF/Excel",
      "Alertas personalizadas",
      "Soporte prioritario",
    ],
    cta: "Comenzar prueba gratis",
    highlighted: true,
  },
  {
    name: "Enterprise",
    description: "Para organizaciones con necesidades avanzadas",
    price: "Personalizado",
    period: "",
    features: [
      "Todo de Pro",
      "Fuentes de datos ilimitadas",
      "API dedicada",
      "SSO / SAML",
      "Auditoría y compliance",
      "Soporte dedicado 24/7",
      "SLA garantizado",
      "Onboarding personalizado",
    ],
    cta: "Contactar ventas",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Planes y precios
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Elige el plan que mejor se adapte a tus necesidades. Todos los
            planes incluyen acceso a nuestras herramientas de visualización.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={
                plan.highlighted
                  ? "border-primary shadow-lg scale-105"
                  : ""
              }
            >
              <CardHeader>
                {plan.highlighted && (
                  <div className="text-xs font-semibold text-primary uppercase tracking-wide mb-2">
                    Más popular
                  </div>
                )}
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                  asChild
                >
                  <Link href="/login">{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">
            Preguntas frecuentes
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">
                ¿Puedo cambiar de plan en cualquier momento?
              </h3>
              <p className="text-muted-foreground">
                Sí, puedes actualizar o degradar tu plan en cualquier momento.
                Los cambios se reflejarán en tu próximo ciclo de facturación.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">
                ¿Qué métodos de pago aceptan?
              </h3>
              <p className="text-muted-foreground">
                Aceptamos tarjetas de crédito/débito (Visa, Mastercard, American
                Express) y PayPal. Para planes Enterprise también aceptamos
                transferencia bancaria.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">
                ¿Hay algún compromiso de permanencia?
              </h3>
              <p className="text-muted-foreground">
                No, todos nuestros planes son mensuales y puedes cancelar en
                cualquier momento sin penalización.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">
                ¿Ofrecen descuentos para equipos grandes?
              </h3>
              <p className="text-muted-foreground">
                Sí, ofrecemos descuentos por volumen para equipos de más de 10
                usuarios. Contáctanos para más información.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
