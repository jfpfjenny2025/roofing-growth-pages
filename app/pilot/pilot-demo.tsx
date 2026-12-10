"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Globe2, House, Inbox, LayoutDashboard, MonitorSmartphone, ShieldCheck } from "lucide-react";

const words = {
  en: {
    label: "Private pilot preview",
    headline: "Your roofing business deserves a professional website.",
    intro: "Show your services, make it easy to request an estimate, and organize the leads your website generates — all in one place.",
    cta: "Try the interactive demo",
    sample: "Illustrative contractor website",
    sampleName: "Summit Roof Co.",
    sampleTitle: "A better roof starts with a conversation.",
    sampleDescription: "Roof replacement and repair. Request an estimate for your next roofing project.",
    services: ["Roof replacement", "Roof repair", "Storm damage"],
    lead: "Simulate an estimate request",
    leadDone: "Sample request created",
    dashboard: "Contractor dashboard",
    dashboardHint: "Your website inquiries in one place",
    newLeads: "New leads",
    sampleCustomer: "Sample customer",
    sampleJob: "Roof replacement estimate",
    noLeads: "No sample leads yet. Try the request button.",
    contacted: "Contacted",
    mark: "Mark contacted",
    statusNew: "New",
    reset: "Reset demo",
    demoNotice: "This is an interactive simulation with fictional information. No messages are sent, no accounts are created, and no data is saved to a server.",
    features: [
      ["Your website", "A branded page showing your roofing services and service areas."],
      ["Estimate requests", "A dedicated contact form for prospective customers."],
      ["Lead dashboard", "Review inquiries and update their status as you follow up."],
    ],
    pricing: "Proposed founding contractor offer",
    price: "$99",
    perMonth: "/ month",
    includes: ["Personalized website", "Estimate request form", "Lead management dashboard", "Hosting and maintenance"],
    priceNote: "Indicative pilot price. Availability, final terms, and billing are not yet confirmed. No payment is collected on this page.",
    footer: "Roofing Growth — commercial concept, not a public launch.",
  },
  es: {
    label: "Demostración piloto privada",
    headline: "Tu negocio de roofing merece una página web profesional.",
    intro: "Presenta tus servicios, facilita las solicitudes de cotización y organiza los prospectos que llegan desde tu página, todo en un solo lugar.",
    cta: "Prueba la demostración interactiva",
    sample: "Ejemplo de página para un contratista",
    sampleName: "Summit Roof Co.",
    sampleTitle: "Un mejor techo comienza con una conversación.",
    sampleDescription: "Reemplazo y reparación de techos. Solicita una cotización para tu próximo proyecto.",
    services: ["Reemplazo de techos", "Reparación de techos", "Daños por tormentas"],
    lead: "Simular solicitud de cotización",
    leadDone: "Solicitud de ejemplo creada",
    dashboard: "Panel del contratista",
    dashboardHint: "Las solicitudes de tu página en un solo lugar",
    newLeads: "Prospectos nuevos",
    sampleCustomer: "Cliente de ejemplo",
    sampleJob: "Cotización de reemplazo de techo",
    noLeads: "Todavía no hay prospectos de ejemplo. Prueba el botón de solicitud.",
    contacted: "Contactado",
    mark: "Marcar contactado",
    statusNew: "Nuevo",
    reset: "Reiniciar demo",
    demoNotice: "Esta es una simulación interactiva con datos ficticios. No se envían mensajes, no se crean cuentas ni se guardan datos en un servidor.",
    features: [
      ["Tu página web", "Una página con tu marca, tus servicios de roofing y áreas de servicio."],
      ["Solicitudes de cotización", "Un formulario de contacto para clientes potenciales."],
      ["Panel de prospectos", "Revisa las solicitudes y actualiza su estado al darles seguimiento."],
    ],
    pricing: "Oferta piloto propuesta para contratistas fundadores",
    price: "$99",
    perMonth: "/ mes",
    includes: ["Página web personalizada", "Formulario de cotización", "Panel de prospectos", "Alojamiento y mantenimiento"],
    priceNote: "Precio piloto orientativo. Disponibilidad, condiciones finales y facturación aún por confirmar. No se cobra ningún pago en esta página.",
    footer: "Roofing Growth — concepto comercial, no es un lanzamiento público.",
  },
} as const;

export function PilotDemo() {
  const [language, setLanguage] = useState<"en" | "es">("en");
  const [stage, setStage] = useState<"empty" | "new" | "contacted">("empty");
  const t = words[language];
  const icons = [MonitorSmartphone, Inbox, LayoutDashboard];
  return (
    <main lang={language} className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div className="flex items-center gap-2 text-lg font-bold">
            <House aria-hidden="true" className="h-6 w-6 text-orange-400" />
            Roofing Growth
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-slate-600 p-1">
            <Globe2 aria-hidden="true" className="mx-2 h-4 w-4" />
            <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")} className={language === "en" ? "rounded bg-white px-3 py-1 text-sm font-semibold text-slate-950" : "rounded px-3 py-1 text-sm text-white"}>English</button>
            <button type="button" aria-pressed={language === "es"} onClick={() => setLanguage("es")} className={language === "es" ? "rounded bg-white px-3 py-1 text-sm font-semibold text-slate-950" : "rounded px-3 py-1 text-sm text-white"}>Español</button>
          </div>
        </div>
      </header>

      <section className="bg-slate-950 px-5 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-orange-300">{t.label}</p>
          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-6xl">{t.headline}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">{t.intro}</p>
          <a href="#demo" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-orange-400 px-5 py-3 font-bold text-slate-950 hover:bg-orange-300">
            {t.cta}<ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-8 md:grid-cols-3" aria-label={language === "es" ? "Funciones" : "Features"}>
        {t.features.map(([title, detail], i) => {
          const Icon = icons[i];
          return (
            <article key={title} className="rounded-xl border bg-white p-6">
              <Icon aria-hidden="true" className="mb-3 h-7 w-7 text-primary" />
              <h2 className="font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{detail}</p>
            </article>
          );
        })}
      </section>

      <section id="demo" className="mx-auto max-w-6xl scroll-mt-4 px-5 py-8">
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-700">
          <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" /><p>{t.demoNotice}</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="border-b p-4 text-xs font-semibold uppercase tracking-wider text-slate-600">{t.sample}</div>
            <div className="bg-primary p-7 text-white sm:p-9">
              <p className="mb-5 flex items-center gap-2 font-bold"><House aria-hidden="true" className="h-6 w-6" />{t.sampleName}</p>
              <h2 className="text-3xl font-bold">{t.sampleTitle}</h2>
              <p className="mt-4 text-blue-100">{t.sampleDescription}</p>
            </div>
            <div className="space-y-4 p-6">
              <div className="flex flex-wrap gap-2">{t.services.map(service => <span key={service} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{service}</span>)}</div>
              <button type="button" disabled={stage !== "empty"} onClick={() => setStage("new")} className="w-full rounded-lg bg-primary px-4 py-3 font-semibold text-white hover:opacity-90 disabled:bg-slate-200 disabled:text-slate-700">
                {stage === "empty" ? t.lead : t.leadDone}
              </button>
            </div>
          </article>
          <article className="rounded-2xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2"><LayoutDashboard aria-hidden="true" className="h-6 w-6 text-primary" /><h2 className="text-lg font-bold">{t.dashboard}</h2></div>
            <p className="mt-1 text-sm text-slate-600">{t.dashboardHint}</p>
            <div className="mt-5 rounded-xl bg-slate-100 p-5">
              <p className="text-sm text-slate-600">{t.newLeads}</p>
              <p data-testid="demo-lead-count" className="mt-1 text-4xl font-bold tabular-nums">{stage === "new" ? "1" : "0"}</p>
            </div>
            <div aria-live="polite" className="mt-4 rounded-xl border p-4">
              {stage === "empty" ? <p className="text-sm text-slate-600">{t.noLeads}</p> : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{t.sampleCustomer}</p><span className="rounded-full bg-slate-100 px-3 py-1 text-sm">{stage === "new" ? t.statusNew : t.contacted}</span></div>
                  <p className="mt-2 text-sm text-slate-600">{t.sampleJob}</p>
                  {stage === "new" && <button type="button" onClick={() => setStage("contacted")} className="mt-4 rounded-md border px-3 py-2 text-sm font-semibold hover:bg-slate-100">{t.mark}</button>}
                </>
              )}
            </div>
            <button type="button" onClick={() => setStage("empty")} className="mt-5 text-sm font-semibold text-primary underline">{t.reset}</button>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <article className="grid gap-6 rounded-2xl border bg-white p-7 md:grid-cols-2 md:p-10">
          <div>
            <h2 className="text-2xl font-bold">{t.pricing}</h2>
            <div className="my-4 text-5xl font-extrabold">{t.price}<span className="ml-1 text-base font-normal text-slate-600">{t.perMonth}</span></div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">{t.priceNote}</p>
          </div>
          <ul className="space-y-3 self-center">
            {t.includes.map(item => <li key={item} className="flex gap-3"><CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-green-700" />{item}</li>)}
          </ul>
        </article>
      </section>
      <footer className="border-t px-5 py-6 text-center text-sm text-slate-600">{t.footer}</footer>
    </main>
  );
}
