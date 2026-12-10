import { rangoDeMes, type MesElegido } from "@/lib/caja/periodos";
import type { CajaMovimiento } from "@/types/caja";

type Movimiento = Pick<CajaMovimiento, "fecha" | "tipo" | "monto" | "estado">;

// 4 bloques fijos (1-7, 8-14, 15-21, 22-fin de mes), no semanas de calendario:
// la 4ta se lleva los días que sobran.
export function semanasDelMes(mes: MesElegido) {
  const ultimoDia = Number(rangoDeMes(mes).hasta.slice(8, 10));
  return [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, ultimoDia],
  ].map(([diaInicio, diaFin], i) => ({ numero: i + 1, diaInicio, diaFin }));
}

export type DiaDestacado = { fecha: string; monto: number };

export type ResumenMes = {
  mes: MesElegido;
  enCurso: boolean;
  // Último día del mes que entra en las cuentas.
  diaCorte: number;
  ingresos: number;
  egresos: number;
  balance: number;
  promedioDiario: number | null;
  // null = la semana todavía no llegó (o quedó fuera del corte).
  semanas: { numero: number; ingresos: number | null; promedio: number | null }[];
  mejorDia: DiaDestacado | null;
  peorDia: DiaDestacado | null;
};

// Los promedios se dividen por los días que tuvieron ingresos, para que un día
// cerrado no baje el número.
export function promedioPorDiaConVentas(porDia: number[]) {
  if (porDia.length === 0) return null;
  return porDia.reduce((acc, monto) => acc + monto, 0) / porDia.length;
}

export function resumirMes(
  movimientos: Movimiento[],
  mes: MesElegido,
  { hoy, hastaDia }: { hoy: string; hastaDia?: number },
): ResumenMes {
  const { desde, hasta } = rangoDeMes(mes);
  const prefijo = desde.slice(0, 7);
  const ultimoDia = Number(hasta.slice(8, 10));
  const enCurso = hoy.slice(0, 7) === prefijo;
  const diaHoy = Number(hoy.slice(8, 10));
  const diaCorte = Math.min(ultimoDia, hastaDia ?? (enCurso ? diaHoy : ultimoDia));

  let ingresos = 0;
  let egresos = 0;
  const porDia = new Map<number, number>();

  for (const m of movimientos) {
    if (m.estado !== "activo" || !m.fecha.startsWith(prefijo)) continue;
    const dia = Number(m.fecha.slice(8, 10));
    if (dia > diaCorte) continue;
    if (m.tipo === "ingreso") {
      ingresos += m.monto;
      porDia.set(dia, (porDia.get(dia) ?? 0) + m.monto);
    } else {
      egresos += m.monto;
    }
  }

  const semanas = semanasDelMes(mes).map(({ numero, diaInicio, diaFin }) => {
    if (diaInicio > diaCorte) return { numero, ingresos: null, promedio: null };
    const montos = [...porDia].filter(([dia]) => dia >= diaInicio && dia <= diaFin).map(([, monto]) => monto);
    return {
      numero,
      ingresos: montos.reduce((acc, monto) => acc + monto, 0),
      promedio: promedioPorDiaConVentas(montos),
    };
  });

  const aDestacado = ([dia, monto]: [number, number]): DiaDestacado => ({
    fecha: `${prefijo}-${String(dia).padStart(2, "0")}`,
    monto,
  });
  const dias = [...porDia];
  // Hoy todavía no terminó: no puede quedar como el día más bajo.
  const diasTerminados = enCurso ? dias.filter(([dia]) => dia !== diaHoy) : dias;
  const mejor = dias.length ? dias.reduce((a, b) => (b[1] > a[1] ? b : a)) : null;
  const peor = diasTerminados.length ? diasTerminados.reduce((a, b) => (b[1] < a[1] ? b : a)) : null;

  return {
    mes,
    enCurso,
    diaCorte,
    ingresos,
    egresos,
    balance: ingresos - egresos,
    promedioDiario: promedioPorDiaConVentas(dias.map(([, monto]) => monto)),
    semanas,
    mejorDia: mejor && aDestacado(mejor),
    peorDia: peor && aDestacado(peor),
  };
}

// Diferencia porcentual contra el valor anterior; null si no hay con qué comparar.
export function variacion(actual: number | null, anterior: number | null) {
  if (actual === null || anterior === null || anterior === 0) return null;
  return ((actual - anterior) / Math.abs(anterior)) * 100;
}
