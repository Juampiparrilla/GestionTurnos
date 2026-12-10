"use client";

import { useEffect, useMemo, useState } from "react";
import { Columns3, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/empty-state";
import { InfoPantalla } from "@/components/info-pantalla";
import { DashboardSkeleton } from "@/components/caja/dashboard/dashboard-skeleton";
import { resumirMes } from "@/lib/caja/comparacion";
import { MOVIMIENTO_CREADO_EVENT } from "@/lib/caja/eventos";
import { MESES, hoyISO, rangoDeMes, type MesElegido } from "@/lib/caja/periodos";
import { showErrorToast } from "@/lib/toast";
import { formatDateOnly } from "@/lib/format-date";
import type { CajaMovimiento } from "@/types/caja";
import { TablaComparacion } from "./tabla-comparacion";

const MAX_MESES = 4;
const DESCRIPCION =
  "Elegí de 2 a 4 meses para verlos uno al lado del otro. Los promedios se calculan sobre los días que tuvieron ventas y el % compara cada mes con el anterior de la lista.";

const clave = (mes: MesElegido) => `${mes.year}-${String(mes.month).padStart(2, "0")}`;
const nombre = (mes: MesElegido) => `${MESES[mes.month - 1]} ${mes.year}`;
const mesDeClave = (key: string): MesElegido => {
  const [year, month] = key.split("-").map(Number);
  return { year, month };
};

// Los últimos `cantidad` meses contando desde el de `hoy` (YYYY-MM-DD) hacia atrás.
function ultimosMeses(hoy: string, cantidad: number): MesElegido[] {
  const actual = mesDeClave(hoy.slice(0, 7));
  return Array.from({ length: cantidad }, (_, i) => {
    const fecha = new Date(actual.year, actual.month - 1 - i, 1);
    return { year: fecha.getFullYear(), month: fecha.getMonth() + 1 };
  });
}

export function CompararView() {
  const [hoy, setHoy] = useState<string | null>(null);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [mismosDias, setMismosDias] = useState(false);
  const [datos, setDatos] = useState<Record<string, CajaMovimiento[]>>({});
  const [recarga, setRecarga] = useState(0);

  // "Hoy" se resuelve después de montar: el servidor corre en UTC y puede estar
  // en otro día que el celular (mismatch de hidratación).
  useEffect(() => {
    const fecha = hoyISO();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- necesita correr después de montar
    setHoy(fecha);
    setElegidos(ultimosMeses(fecha, 3).map(clave).reverse());
  }, []);

  useEffect(() => {
    const alCrear = () => setRecarga((n) => n + 1);
    window.addEventListener(MOVIMIENTO_CREADO_EVENT, alCrear);
    return () => window.removeEventListener(MOVIMIENTO_CREADO_EVENT, alCrear);
  }, []);

  useEffect(() => {
    let vigente = true;
    Promise.all(
      elegidos.map(async (key) => {
        const { desde, hasta } = rangoDeMes(mesDeClave(key));
        const res = await fetch(`/api/caja/movimientos?desde=${desde}&hasta=${hasta}`);
        if (!res.ok) throw new Error("fetch");
        const data = await res.json();
        return [key, (data.movimientos ?? []) as CajaMovimiento[]] as const;
      }),
    )
      .then((pares) => {
        if (vigente) setDatos(Object.fromEntries(pares));
      })
      .catch(() => showErrorToast("No se pudieron cargar los movimientos."));
    return () => {
      vigente = false;
    };
  }, [elegidos, recarga]);

  const mesActual = hoy?.slice(0, 7);
  const incluyeActual = mesActual !== undefined && elegidos.includes(mesActual);
  const cortar = mismosDias && incluyeActual;
  const cargando = !hoy || elegidos.some((key) => !datos[key]);

  const resumenes = useMemo(() => {
    if (!hoy || elegidos.some((key) => !datos[key])) return [];
    const hastaDia = cortar ? Number(hoy.slice(8, 10)) : undefined;
    return elegidos.map((key) => resumirMes(datos[key], mesDeClave(key), { hoy, hastaDia }));
  }, [hoy, elegidos, datos, cortar]);

  const disponibles = hoy ? ultimosMeses(hoy, 24).filter((m) => !elegidos.includes(clave(m))) : [];
  const lleno = elegidos.length >= MAX_MESES;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground max-md:hidden">{DESCRIPCION}</p>

      <div className="flex gap-2">
        <div className="min-w-0 flex-1">
          <Select
            value=""
            disabled={lleno}
            onValueChange={(v) => {
              // la clave es YYYY-MM, así que ordenar el texto ordena por fecha
              if (v) setElegidos((prev) => [...prev, v].sort());
            }}
          >
            <SelectTrigger aria-label="Agregar un mes" className="w-full">
              <SelectValue>{() => (lleno ? `Máximo ${MAX_MESES} meses` : "Agregar un mes...")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {disponibles.map((m) => (
                <SelectItem key={clave(m)} value={clave(m)}>
                  {nombre(m)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <InfoPantalla titulo="Comparar meses" texto={DESCRIPCION} />
      </div>

      <div className="flex flex-wrap gap-2">
        {elegidos.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setElegidos((prev) => prev.filter((k) => k !== key))}
            aria-label={`Quitar ${nombre(mesDeClave(key))}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border bg-background px-3 text-sm font-medium max-md:h-10"
          >
            {nombre(mesDeClave(key))}
            <X className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </button>
        ))}
      </div>

      {hoy && incluyeActual && (
        <div className="rounded-lg border bg-muted/40 p-3 text-sm">
          <p>
            <span className="font-medium">{nombre(mesDeClave(hoy.slice(0, 7)))} está en curso:</span> datos hasta el{" "}
            {formatDateOnly(hoy)}.
          </p>
          <label className="mt-2 flex min-h-10 items-center gap-2">
            <input
              type="checkbox"
              checked={mismosDias}
              onChange={(e) => setMismosDias(e.target.checked)}
              className="size-4 accent-primary"
            />
            Comparar los mismos días (del 1 al {Number(hoy.slice(8, 10))} de cada mes)
          </label>
        </div>
      )}

      {cargando ? (
        <DashboardSkeleton />
      ) : elegidos.length < 2 ? (
        <EmptyState icon={Columns3}>Elegí al menos 2 meses para comparar.</EmptyState>
      ) : (
        <TablaComparacion resumenes={resumenes} mismosDias={cortar} />
      )}
    </div>
  );
}
