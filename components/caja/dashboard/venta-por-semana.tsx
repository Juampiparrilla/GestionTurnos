import { formatDateOnly } from "@/lib/format-date";
import { formatMonto } from "@/lib/caja/formato-moneda";
import { toISODate } from "@/lib/caja/periodos";
import { promedioPorDiaConVentas, semanasDelMes } from "@/lib/caja/comparacion";
import { CollapsibleCard } from "./collapsible-card";
import type { CajaMovimiento } from "@/types/caja";

export function VentaPorSemana({
  activos,
  year,
  month,
}: {
  activos: CajaMovimiento[];
  year: number;
  month: number;
}) {
  // `month` es 0-indexado (convención Date).
  const semanas = semanasDelMes({ year, month: month + 1 }).map((semana) => {
    let ingresos = 0;
    let egresos = 0;
    const porDia = new Map<number, number>();
    for (const m of activos) {
      const dia = Number(m.fecha.slice(8, 10));
      if (dia < semana.diaInicio || dia > semana.diaFin) continue;
      if (m.tipo === "ingreso") {
        ingresos += m.monto;
        porDia.set(dia, (porDia.get(dia) ?? 0) + m.monto);
      } else {
        egresos += m.monto;
      }
    }
    return {
      ...semana,
      desde: toISODate(new Date(year, month, semana.diaInicio)),
      hasta: toISODate(new Date(year, month, semana.diaFin)),
      ingresos,
      egresos,
      promedio: promedioPorDiaConVentas([...porDia.values()]) ?? 0,
    };
  });

  return (
    <CollapsibleCard title="Venta por semana" defaultOpen={false}>
      <div className="space-y-2">
        {semanas.map((semana) => (
          <div key={semana.numero} className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-medium">Semana {semana.numero}</p>
            <p className="text-xs text-muted-foreground">
              {formatDateOnly(semana.desde)} al {formatDateOnly(semana.hasta)}
            </p>
            <div className="mt-1.5 space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Ingresos</span>
                <span className="font-medium text-emerald-600">{formatMonto(semana.ingresos)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Egresos</span>
                <span className="font-medium text-rose-600">{formatMonto(semana.egresos)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Promedio diario</span>
                <span className="font-medium">{formatMonto(semana.promedio)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </CollapsibleCard>
  );
}
