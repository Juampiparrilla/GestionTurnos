import { describe, expect, it } from "vitest";
import { resumirMes, semanasDelMes, variacion } from "@/lib/caja/comparacion";

const mov = (fecha: string, tipo: "ingreso" | "egreso", monto: number, estado: "activo" | "anulado" = "activo") => ({
  fecha,
  tipo,
  monto,
  estado,
});

const NOVIEMBRE = { year: 2026, month: 11 };
const DICIEMBRE = { year: 2026, month: 12 };
const HOY = "2026-12-10";

describe("semanasDelMes", () => {
  it("la 4ta semana llega hasta el último día del mes", () => {
    expect(semanasDelMes({ year: 2026, month: 2 })[3]).toEqual({ numero: 4, diaInicio: 22, diaFin: 28 });
    expect(semanasDelMes(DICIEMBRE)[3].diaFin).toBe(31);
  });
});

describe("resumirMes", () => {
  const movimientos = [
    mov("2026-11-02", "ingreso", 100),
    mov("2026-11-02", "ingreso", 50),
    mov("2026-11-03", "ingreso", 450),
    mov("2026-11-20", "ingreso", 300),
    mov("2026-11-05", "egreso", 200),
    mov("2026-11-06", "ingreso", 9999, "anulado"),
    mov("2026-10-31", "ingreso", 7777),
  ];

  it("totales: ignora anulados y movimientos de otros meses", () => {
    const r = resumirMes(movimientos, NOVIEMBRE, { hoy: HOY });
    expect(r).toMatchObject({ ingresos: 900, egresos: 200, balance: 700, enCurso: false, diaCorte: 30 });
  });

  it("promedios: divide por los días con ventas, no por los días del período", () => {
    const r = resumirMes(movimientos, NOVIEMBRE, { hoy: HOY });
    expect(r.promedioDiario).toBe(300);
    expect(r.semanas[0]).toEqual({ numero: 1, ingresos: 600, promedio: 300 });
    expect(r.semanas[1]).toEqual({ numero: 2, ingresos: 0, promedio: null });
  });

  it("mejor y peor día suman todo lo del día", () => {
    const r = resumirMes(movimientos, NOVIEMBRE, { hoy: HOY });
    expect(r.mejorDia).toEqual({ fecha: "2026-11-03", monto: 450 });
    expect(r.peorDia).toEqual({ fecha: "2026-11-02", monto: 150 });
  });

  it("mes en curso: corta en hoy y las semanas que no llegaron quedan vacías", () => {
    const r = resumirMes([mov("2026-12-01", "ingreso", 500), mov("2026-12-10", "ingreso", 20)], DICIEMBRE, { hoy: HOY });
    expect(r).toMatchObject({ enCurso: true, diaCorte: 10, ingresos: 520 });
    expect(r.semanas[2]).toEqual({ numero: 3, ingresos: null, promedio: null });
    // el día de hoy no cuenta como el más bajo
    expect(r.peorDia).toEqual({ fecha: "2026-12-01", monto: 500 });
  });

  it("mismos días: corta un mes cerrado en el día indicado", () => {
    const r = resumirMes(movimientos, NOVIEMBRE, { hoy: HOY, hastaDia: 10 });
    expect(r).toMatchObject({ diaCorte: 10, ingresos: 600 });
  });

  it("mes sin movimientos", () => {
    const r = resumirMes([], NOVIEMBRE, { hoy: HOY });
    expect(r).toMatchObject({ ingresos: 0, promedioDiario: null, mejorDia: null, peorDia: null });
  });
});

describe("variacion", () => {
  it("calcula el porcentaje y devuelve null sin base", () => {
    expect(variacion(110, 100)).toBeCloseTo(10);
    expect(variacion(50, 100)).toBe(-50);
    expect(variacion(100, -100)).toBe(200);
    expect(variacion(100, 0)).toBeNull();
    expect(variacion(null, 100)).toBeNull();
  });
});
