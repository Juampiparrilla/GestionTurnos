"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Columns3, HandCoins, List, Tag, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkPendingSpinner } from "@/components/link-pending-spinner";
import { showErrorToast } from "@/lib/toast";
import { MOVIMIENTO_CREADO_EVENT } from "@/lib/caja/eventos";
import { MESES, PERIODO_LABEL, resolverRangoPeriodo, type MesElegido, type PeriodoCaja } from "@/lib/caja/periodos";
import { formatDateOnly } from "@/lib/format-date";
import { TIPO_MOVIMIENTO_LABEL, type CajaMovimiento } from "@/types/caja";
import type { Board } from "@/types/board";
import type { ShiftConfiguration } from "@/types/shift";
import { ResumenCards } from "./resumen-cards";
import { IngresosChart } from "./ingresos-chart";
import { ResumenTurnos } from "./resumen-turnos";
import { MejorPeorDia } from "./mejor-peor-dia";
import { VentaPorSemana } from "./venta-por-semana";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { FuncionalidadesDialog } from "@/components/caja/funcionalidades-dialog";

const SIN_TURNO = "sin_turno";
const PERIODOS: PeriodoCaja[] = [
  "hoy",
  "ayer",
  "ultimos_7",
  "ultimos_30",
  "este_mes",
  "mes_anterior",
  "mes_elegido",
  "personalizado",
];

export function DashboardView({
  boards,
  shifts,
  isAdmin,
}: {
  boards: Board[];
  shifts: ShiftConfiguration[];
  isAdmin: boolean;
}) {
  const [periodo, setPeriodo] = useState<PeriodoCaja>("este_mes");
  const [rangoPersonalizado, setRangoPersonalizado] = useState({ desde: "", hasta: "" });
  const [mesElegido, setMesElegido] = useState<MesElegido | null>(null);
  const [boardId, setBoardId] = useState("");
  const [turnoNombre, setTurnoNombre] = useState("");
  const [tipo, setTipo] = useState("");
  const [movimientos, setMovimientos] = useState<CajaMovimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtrosOpen, setFiltrosOpen] = useState(false);
  const [recarga, setRecarga] = useState(0);

  // "Hoy" se resuelve recién después de montar, nunca durante el render que
  // se manda al servidor: el server corre en UTC y el navegador en hora
  // local (Argentina), así que a la noche pueden "estar" en días de
  // calendario distintos -- calcular la fecha en el render del servidor
  // producía un mismatch de hidratación (React #418) en ese horario.
  const [hoy, setHoy] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- necesita correr después de montar (ver comentario arriba), no hay forma de evitarlo
  useEffect(() => setHoy(new Date()), []);

  const hayFiltrosActivos = periodo !== "este_mes" || boardId !== "" || turnoNombre !== "" || tipo !== "";
  const shiftPorId = useMemo(() => new Map(shifts.map((s) => [s.id, s.name])), [shifts]);

  const rango = useMemo(() => {
    if (!hoy) return null;
    try {
      return resolverRangoPeriodo(
        periodo,
        hoy,
        periodo === "personalizado" && rangoPersonalizado.desde && rangoPersonalizado.hasta
          ? rangoPersonalizado
          : undefined,
        periodo === "mes_elegido" && mesElegido ? mesElegido : undefined,
      );
    } catch {
      return null;
    }
  }, [periodo, rangoPersonalizado, mesElegido, hoy]);

  // "Venta por semana" solo tiene sentido para un mes completo -- el mes se
  // toma del inicio del rango ya resuelto (no de `new Date()`) para que
  // también funcione con "Mes anterior".
  const mesVentaPorSemana = useMemo(() => {
    if (!rango || (periodo !== "este_mes" && periodo !== "mes_anterior" && periodo !== "mes_elegido")) return null;
    const [anio, mes] = rango.desde.split("-").map(Number);
    return { year: anio, month: mes - 1 };
  }, [rango, periodo]);

  const turnosDelLocal = boardId ? shifts.filter((s) => s.board_id === boardId) : shifts;
  const nombresDeTurno = useMemo(
    () => Array.from(new Set(turnosDelLocal.map((s) => s.name).filter((n): n is string => Boolean(n)))),
    [turnosDelLocal],
  );

  useEffect(() => {
    const alCrear = () => setRecarga((n) => n + 1);
    window.addEventListener(MOVIMIENTO_CREADO_EVENT, alCrear);
    return () => window.removeEventListener(MOVIMIENTO_CREADO_EVENT, alCrear);
  }, []);

  useEffect(() => {
    if (!rango) return;

    const params = new URLSearchParams({ desde: rango.desde, hasta: rango.hasta });
    if (boardId) params.set("boardId", boardId);
    if (tipo) params.set("tipo", tipo);

    // eslint-disable-next-line react-hooks/set-state-in-effect -- kickoff del fetch de este mismo efecto, no hay librería de data-fetching en el proyecto
    setLoading(true);
    fetch(`/api/caja/movimientos?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => setMovimientos(data.movimientos ?? []))
      .catch(() => showErrorToast("No se pudieron cargar los movimientos."))
      .finally(() => setLoading(false));
  }, [rango, boardId, tipo, recarga]);

  // El turno se filtra por NOMBRE, no por id (ver misma nota en
  // MovimientosView): dos locales pueden tener cada uno su propio "Mañana".
  const movimientosDelTurno = useMemo(() => {
    if (!turnoNombre) return movimientos;
    if (turnoNombre === SIN_TURNO) {
      return movimientos.filter((m) => !m.shift_configuration_id);
    }
    return movimientos.filter(
      (m) => m.shift_configuration_id && shiftPorId.get(m.shift_configuration_id) === turnoNombre,
    );
  }, [movimientos, turnoNombre, shiftPorId]);

  const activos = useMemo(() => movimientosDelTurno.filter((m) => m.estado === "activo"), [movimientosDelTurno]);

  const ingresos = useMemo(() => activos.filter((m) => m.tipo === "ingreso").reduce((acc, m) => acc + m.monto, 0), [activos]);
  const egresos = useMemo(() => activos.filter((m) => m.tipo === "egreso").reduce((acc, m) => acc + m.monto, 0), [activos]);

  const chartData = useMemo(() => {
    const porDia = new Map<string, number>();
    for (const m of activos) {
      if (m.tipo !== "ingreso") continue;
      porDia.set(m.fecha, (porDia.get(m.fecha) ?? 0) + m.monto);
    }
    return Array.from(porDia.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([fecha, valor]) => ({ fecha, ingresos: valor }));
  }, [activos]);

  const resumenTurnos = useMemo(() => {
    const porTurno = new Map<string, number>();
    for (const m of activos) {
      if (m.tipo !== "ingreso") continue;
      const nombre = m.shift_configuration_id
        ? (shifts.find((s) => s.id === m.shift_configuration_id)?.name ?? "Turno")
        : "Sin turno";
      porTurno.set(nombre, (porTurno.get(nombre) ?? 0) + m.monto);
    }
    return Array.from(porTurno.entries()).map(([turno, monto]) => ({ turno, monto }));
  }, [activos, shifts]);

  // Promedio diario = ingresos totales / cantidad de días del período que
  // efectivamente tuvieron algún ingreso (no los días del rango sin ventas).
  const promedioDiario = chartData.length > 0 ? ingresos / chartData.length : 0;

  function limpiarFiltros() {
    setPeriodo("este_mes");
    setRangoPersonalizado({ desde: "", hasta: "" });
    setMesElegido(null);
    setBoardId("");
    setTurnoNombre("");
    setTipo("");
  }

  return (
    <div className="space-y-4">
      <FuncionalidadesDialog triggerClassName="max-md:hidden" />

      <div className="space-y-2 max-md:hidden">
        <Link
          href="/caja/movimientos"
          className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 p-4 text-center text-white shadow-sm transition-colors hover:bg-zinc-800"
        >
          <List className="size-5" aria-hidden="true" />
          <span className="font-medium">Movimientos</span>
          <LinkPendingSpinner />
        </Link>
        {isAdmin && (
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/caja/etiquetas"
              className="flex flex-col items-center justify-center gap-1 rounded-lg bg-zinc-900 p-3 text-center text-white shadow-sm transition-colors hover:bg-zinc-800"
            >
              <Tag className="size-5" aria-hidden="true" />
              <span className="text-sm font-medium">Etiqueta</span>
              <LinkPendingSpinner />
            </Link>
            <Link
              href="/caja/deudas"
              className="flex flex-col items-center justify-center gap-1 rounded-lg bg-zinc-900 p-3 text-center text-white shadow-sm transition-colors hover:bg-zinc-800"
            >
              <HandCoins className="size-5" aria-hidden="true" />
              <span className="text-sm font-medium">Deuda</span>
              <LinkPendingSpinner />
            </Link>
          </div>
        )}
      </div>

      {isAdmin && (
        <Link href="/caja/comparar" className={cn(buttonVariants({ variant: "outline" }), "w-full gap-2")}>
          <Columns3 className="size-4" aria-hidden="true" />
          Comparar meses
          <LinkPendingSpinner />
        </Link>
      )}

      <div className="flex gap-2">
      <Button
        type="button"
        className="min-w-0 flex-1 justify-between max-md:border max-md:border-input max-md:bg-background max-md:text-foreground max-md:hover:bg-muted"
        onClick={() => setFiltrosOpen((v) => !v)}
      >
        <span>Filtros{hayFiltrosActivos ? " (activos)" : ""}</span>
        {filtrosOpen ? (
          <ChevronUp className="size-4" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4" aria-hidden="true" />
        )}
      </Button>
        <FuncionalidadesDialog triggerClassName="md:hidden" />
      </div>

      {rango && (
        <p className="text-xs text-muted-foreground">
          {formatDateOnly(rango.desde)} — {formatDateOnly(rango.hasta)}
        </p>
      )}

      {filtrosOpen && (
      <div className="grid gap-3 rounded-lg border border-zinc-300 bg-zinc-100 max-md:border-border max-md:bg-card p-3 dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Filtros</p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={limpiarFiltros}
            disabled={!hayFiltrosActivos}
            className="h-auto gap-1 px-2 py-1 text-muted-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
            Limpiar filtros
          </Button>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="periodo">Período</Label>
          <Select
            value={periodo}
            onValueChange={(v) => {
              const nuevo = (v as PeriodoCaja) ?? "este_mes";
              setPeriodo(nuevo);
              // Al elegir "Elegir mes" arranca en el mes actual (ya cargado y listo para cambiar).
              if (nuevo === "mes_elegido" && !mesElegido && hoy) {
                setMesElegido({ year: hoy.getFullYear(), month: hoy.getMonth() + 1 });
              }
            }}
          >
            <SelectTrigger id="periodo" className="w-full">
              <SelectValue>{(v: PeriodoCaja) => PERIODO_LABEL[v]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {PERIODOS.map((p) => (
                <SelectItem key={p} value={p}>
                  {PERIODO_LABEL[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {periodo === "mes_elegido" && mesElegido && hoy && (
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="mes-elegido">Mes</Label>
              <Select
                value={String(mesElegido.month)}
                onValueChange={(v) => setMesElegido((m) => (m ? { ...m, month: Number(v) } : m))}
              >
                <SelectTrigger id="mes-elegido" className="w-full">
                  <SelectValue>{(v: string) => MESES[Number(v) - 1]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {MESES.map((nombre, i) => (
                    <SelectItem key={nombre} value={String(i + 1)}>
                      {nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="anio-elegido">Año</Label>
              <Select
                value={String(mesElegido.year)}
                onValueChange={(v) => setMesElegido((m) => (m ? { ...m, year: Number(v) } : m))}
              >
                <SelectTrigger id="anio-elegido" className="w-full">
                  <SelectValue>{(v: string) => v}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {[0, 1, 2, 3].map((atras) => {
                    const anio = hoy.getFullYear() - atras;
                    return (
                      <SelectItem key={anio} value={String(anio)}>
                        {anio}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {periodo === "personalizado" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="rango-desde">Desde</Label>
              <Input
                id="rango-desde"
                type="date"
                value={rangoPersonalizado.desde}
                onChange={(e) => setRangoPersonalizado((r) => ({ ...r, desde: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rango-hasta">Hasta</Label>
              <Input
                id="rango-hasta"
                type="date"
                value={rangoPersonalizado.hasta}
                onChange={(e) => setRangoPersonalizado((r) => ({ ...r, hasta: e.target.value }))}
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="dash-local">Local</Label>
          <Select value={boardId} onValueChange={(v) => { setBoardId(v ?? ""); setTurnoNombre(""); }}>
            <SelectTrigger id="dash-local" className="w-full">
              <SelectValue>{(v: string) => boards.find((b) => b.id === v)?.name ?? "Todos"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              {boards.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dash-turno">Turno</Label>
          <Select value={turnoNombre} onValueChange={(v) => setTurnoNombre(v ?? "")}>
            <SelectTrigger id="dash-turno" className="w-full">
              <SelectValue>{(v: string) => (v === SIN_TURNO ? "Sin turno" : v || "Todos")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              <SelectItem value={SIN_TURNO}>Sin turno</SelectItem>
              {nombresDeTurno.map((nombre) => (
                <SelectItem key={nombre} value={nombre}>
                  {nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dash-tipo">Tipo</Label>
          <Select value={tipo} onValueChange={(v) => setTipo(v ?? "")}>
            <SelectTrigger id="dash-tipo" className="w-full">
              <SelectValue>{(v: string) => (v ? TIPO_MOVIMIENTO_LABEL[v as "ingreso" | "egreso"] : "Todos")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              <SelectItem value="ingreso">Ingresos</SelectItem>
              <SelectItem value="egreso">Egresos</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <ResumenCards ingresos={ingresos} egresos={egresos} balance={ingresos - egresos} promedioDiario={promedioDiario} />
          <IngresosChart datos={chartData} />
          {mesVentaPorSemana && (
            <VentaPorSemana activos={activos} year={mesVentaPorSemana.year} month={mesVentaPorSemana.month} />
          )}
          <MejorPeorDia datos={chartData} />
          <ResumenTurnos resumen={resumenTurnos} />
        </>
      )}
    </div>
  );
}
