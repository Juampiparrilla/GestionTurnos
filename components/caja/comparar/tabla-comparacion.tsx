import { Fragment } from "react";
import type { ResumenMes } from "@/lib/caja/comparacion";
import { formatMonto } from "@/lib/caja/formato-moneda";
import { MESES } from "@/lib/caja/periodos";
import { cn } from "@/lib/utils";

type Metrica = { label: string; celda: (r: ResumenMes) => React.ReactNode };
type Seccion = { titulo: string; metricas: Metrica[] };

const monto = (valor: number | null) => (valor === null ? "—" : formatMonto(Math.round(valor)));

const simple = (titulo: string, celda: Metrica["celda"]): Seccion => ({ titulo, metricas: [{ label: titulo, celda }] });

const SECCIONES: Seccion[] = [
  simple("Total ingresos", (r) => <span className="text-emerald-600">{monto(r.ingresos)}</span>),
  simple("Promedio diario", (r) => monto(r.promedioDiario)),
  simple("Mejor venta", (r) => monto(r.mejorDia?.monto ?? null)),
  simple("Venta más baja", (r) => monto(r.peorDia?.monto ?? null)),
  ...[0, 1, 2, 3].map((s) => ({
    titulo: `Semana ${s + 1}`,
    metricas: [
      { label: "Ingresos", celda: (r: ResumenMes) => monto(r.semanas[s].ingresos) },
      { label: "Promedio", celda: (r: ResumenMes) => monto(r.semanas[s].promedio) },
    ],
  })),
];

const clave = (r: ResumenMes) => `${r.mes.year}-${r.mes.month}`;

// La misma información en dos formas: tabla con un mes por columna en la compu,
// y en el celular una tarjeta por dato con los meses uno debajo del otro (varias
// columnas de importes no entran sin deslizar de costado).
export function TablaComparacion({ resumenes }: { resumenes: ResumenMes[] }) {
  return (
    <>
      <div className="overflow-x-auto rounded-lg border bg-background shadow-sm max-md:hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-3" />
              {resumenes.map((r) => (
                <th key={clave(r)} scope="col" className="px-2 py-3 text-right align-top font-semibold">
                  {MESES[r.mes.month - 1]}
                  <span className="block text-xs font-normal text-muted-foreground">{r.mes.year}</span>
                  {r.enCurso && <span className="block text-xs font-medium text-amber-600">En curso</span>}
                </th>
              ))}
            </tr>
          </thead>
          {SECCIONES.map((seccion) => (
            <Fragment key={seccion.titulo}>
            {seccion.titulo === "Semana 1" && (
              <tbody aria-hidden="true" className="border-b">
                <tr>
                  <td colSpan={resumenes.length + 1} className="h-8" />
                </tr>
              </tbody>
            )}
            <tbody className="border-b last:border-b-0">
              {seccion.metricas.length > 1 && (
                <tr className="bg-zinc-200">
                  <th colSpan={resumenes.length + 1} scope="colgroup" className="px-3 py-1.5 text-left font-semibold">
                    {seccion.titulo}
                  </th>
                </tr>
              )}
              {seccion.metricas.map((metrica) => (
                <tr key={metrica.label}>
                  <th
                    scope="row"
                    className={cn("px-3 py-2 text-left font-medium", seccion.metricas.length > 1 && "pl-6 font-normal")}
                  >
                    {metrica.label}
                  </th>
                  {resumenes.map((r) => (
                    <td key={clave(r)} className="px-2 py-2 text-right align-top font-medium whitespace-nowrap">
                      {metrica.celda(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            </Fragment>
          ))}
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {SECCIONES.map((seccion) => {
          const esSemana = seccion.metricas.length > 1;
          const columnas = { gridTemplateColumns: `minmax(0, 1fr) repeat(${seccion.metricas.length}, auto)` };
          return (
            <section
              key={seccion.titulo}
              className={cn(
                "overflow-hidden rounded-lg border bg-card shadow-sm",
                seccion.titulo === "Semana 1" && "mt-8",
              )}
            >
              <h2 className={cn("px-3 pt-3 text-sm font-semibold", esSemana && "bg-muted pb-2")}>{seccion.titulo}</h2>
              <div className="px-3 pb-3">
                {esSemana && (
                  <div className="mt-2 grid gap-x-4 text-xs text-muted-foreground" style={columnas}>
                    <span />
                    {seccion.metricas.map((m) => (
                      <span key={m.label} className="text-right">
                        {m.label}
                      </span>
                    ))}
                  </div>
                )}
                {resumenes.map((r) => (
                  <div key={clave(r)} className="grid gap-x-4 border-b py-2 text-sm last:border-b-0 last:pb-0" style={columnas}>
                    <span className="text-muted-foreground">
                      {MESES[r.mes.month - 1].slice(0, 3)} {r.mes.year}
                      {r.enCurso && <span className="block text-xs font-medium text-amber-600">En curso</span>}
                    </span>
                    {seccion.metricas.map((m) => (
                      <span key={m.label} className="text-right font-medium">
                        {m.celda(r)}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
