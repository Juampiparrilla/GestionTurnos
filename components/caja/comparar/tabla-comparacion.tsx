import { ArrowDown, ArrowUp } from "lucide-react";
import { variacion, type DiaDestacado, type ResumenMes } from "@/lib/caja/comparacion";
import { formatMonto } from "@/lib/caja/formato-moneda";
import { MESES } from "@/lib/caja/periodos";
import { formatDateOnly } from "@/lib/format-date";
import { cn } from "@/lib/utils";

type Metrica = { label: string; celda: (r: ResumenMes, i: number) => React.ReactNode };
type Seccion = { titulo: string; metricas: Metrica[] };

const monto = (valor: number | null) => (valor === null ? "—" : formatMonto(Math.round(valor)));

function Variacion({ valor, subeEsBueno = true }: { valor: number | null; subeEsBueno?: boolean }) {
  if (valor === null || Math.round(valor) === 0) return null;
  const sube = valor > 0;
  const Icono = sube ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "flex items-center justify-end gap-0.5 text-xs",
        sube === subeEsBueno ? "text-emerald-600" : "text-rose-600",
      )}
    >
      <Icono className="size-3" aria-hidden="true" />
      <span className="sr-only">{sube ? "subió" : "bajó"}</span>
      {Math.abs(Math.round(valor))} %
    </span>
  );
}

function Dia({ dia }: { dia: DiaDestacado | null }) {
  if (!dia) return <>—</>;
  return (
    <>
      {monto(dia.monto)}
      <span className="block text-xs font-normal text-muted-foreground">{formatDateOnly(dia.fecha).slice(0, 5)}</span>
    </>
  );
}

function secciones(resumenes: ResumenMes[], mismosDias: boolean): Seccion[] {
  // Un total de un mes a medias contra uno completo da un % engañoso: solo se
  // muestra si se comparan los mismos días. El promedio diario sí es comparable.
  const total = (
    campo: "ingresos" | "egresos" | "balance",
    className: string,
    subeEsBueno = true,
  ): Metrica["celda"] => {
    return function Celda(r, i) {
      const parcial = r.enCurso && !mismosDias;
      return (
        <>
          <span className={className}>{monto(r[campo])}</span>
          {i > 0 && !parcial && (
            <Variacion valor={variacion(r[campo], resumenes[i - 1][campo])} subeEsBueno={subeEsBueno} />
          )}
        </>
      );
    };
  };

  return [
    { titulo: "Total ingresos", metricas: [{ label: "Total ingresos", celda: total("ingresos", "text-emerald-600") }] },
    { titulo: "Total egresos", metricas: [{ label: "Total egresos", celda: total("egresos", "text-rose-600", false) }] },
    { titulo: "Balance", metricas: [{ label: "Balance", celda: total("balance", "") }] },
    {
      titulo: "Promedio diario",
      metricas: [
        {
          label: "Promedio diario",
          celda: (r, i) => (
            <>
              {monto(r.promedioDiario)}
              {i > 0 && <Variacion valor={variacion(r.promedioDiario, resumenes[i - 1].promedioDiario)} />}
            </>
          ),
        },
      ],
    },
    ...[0, 1, 2, 3].map((s) => ({
      titulo: `Semana ${s + 1}`,
      metricas: [
        { label: "Ingresos", celda: (r: ResumenMes) => monto(r.semanas[s].ingresos) },
        { label: "Promedio", celda: (r: ResumenMes) => monto(r.semanas[s].promedio) },
      ],
    })),
    { titulo: "Mejor día", metricas: [{ label: "Mejor día", celda: (r) => <Dia dia={r.mejorDia} /> }] },
    { titulo: "Día más bajo", metricas: [{ label: "Día más bajo", celda: (r) => <Dia dia={r.peorDia} /> }] },
  ];
}

const clave = (r: ResumenMes) => `${r.mes.year}-${r.mes.month}`;

// La misma información en dos formas: tabla con un mes por columna en la compu,
// y en el celular una tarjeta por dato con los meses uno debajo del otro (4
// columnas de importes no entran sin deslizar de costado).
export function TablaComparacion({ resumenes, mismosDias }: { resumenes: ResumenMes[]; mismosDias: boolean }) {
  const filas = secciones(resumenes, mismosDias);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border bg-background shadow-sm max-md:hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-3" />
              {resumenes.map((r) => (
                <th key={clave(r)} scope="col" className="p-3 text-right font-semibold">
                  {MESES[r.mes.month - 1]} {r.mes.year}
                  {r.enCurso && <span className="block text-xs font-medium text-amber-600">En curso</span>}
                </th>
              ))}
            </tr>
          </thead>
          {filas.map((seccion) => (
            <tbody key={seccion.titulo} className="border-b last:border-b-0">
              {seccion.metricas.length > 1 && (
                <tr className="bg-muted/50">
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
                  {resumenes.map((r, i) => (
                    <td key={clave(r)} className="px-3 py-2 text-right align-top font-medium">
                      {metrica.celda(r, i)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {filas.map((seccion) => {
          const columnas = { gridTemplateColumns: `minmax(0, 1fr) repeat(${seccion.metricas.length}, auto)` };
          return (
            <section key={seccion.titulo} className="rounded-lg border bg-card p-3 shadow-sm">
              <h2 className="text-sm font-semibold">{seccion.titulo}</h2>
              {seccion.metricas.length > 1 && (
                <div className="mt-1 grid gap-x-4 text-xs text-muted-foreground" style={columnas}>
                  <span />
                  {seccion.metricas.map((m) => (
                    <span key={m.label} className="text-right">
                      {m.label}
                    </span>
                  ))}
                </div>
              )}
              {resumenes.map((r, i) => (
                <div key={clave(r)} className="grid gap-x-4 border-b py-2 text-sm last:border-b-0 last:pb-0" style={columnas}>
                  <span className="text-muted-foreground">
                    {MESES[r.mes.month - 1].slice(0, 3)} {r.mes.year}
                    {r.enCurso && <span className="block text-xs font-medium text-amber-600">En curso</span>}
                  </span>
                  {seccion.metricas.map((m) => (
                    <span key={m.label} className="text-right font-medium">
                      {m.celda(r, i)}
                    </span>
                  ))}
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
