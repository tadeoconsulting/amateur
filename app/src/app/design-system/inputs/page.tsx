"use client";

import { useState, type ReactNode } from "react";
import { DatePicker } from "@/_components/date-picker";
import { MonthPicker } from "@/_components/month-picker";
import { Field } from "@/_components/field";
import { fieldBox, fieldInvalidStates, fieldStates, picklistMenuItemClass, picklistMenuPanelClass, picklistOptionClass, picklistPanelClass } from "@/_components/field-styles";
import { Label, labelText } from "@/_components/label";
import { PasswordInput } from "@/_components/password-input";
import { Picklist, type PicklistItem } from "@/_components/picklist";
import { actionIcons, CalendarIcon } from "@/_components/picklist-icons";
import { TextArea, TextField } from "@/_components/text-field";
import { TimePicker } from "@/_components/time-picker";
import { WeekdayPicker } from "@/_components/weekday-picker";

// Esta página usa los componentes REALES de la plataforma, no copias: lo que se ve aquí es lo que se ve en el organizador, el
// administrador, el club, el jugador y el acceso. Si se cambia un campo, se cambia en `src/_components/` y esta página lo refleja;
// si se agrega un componente de formulario, hay que mostrarlo aquí (una prueba lo vigila). Especificación 022.

const FORMATOS = [
  { value: "liga", label: "Liga (todos contra todos)" },
  { value: "copa", label: "Copa (eliminación directa)" },
  { value: "grupos", label: "Fase de grupos y llaves" },
  { value: "relampago", label: "Relámpago", disabled: true },
];

const SEDES = ["Estadio Central", "Parque Zonal", "Complejo Norte", "Cancha Municipal", "Polideportivo Sur", "Campo Deportivo Este", "Club Atlético", "Estadio Sur"].map((s) => ({
  value: s,
  label: s,
}));

const EQUIPOS = ["Atlético Norte", "Real Sur", "Ciclón", "Deportivo Este", "Juventud", "Sporting", "Unión", "Academia"].map((n, i) => ({
  value: String(i),
  label: n,
  hint: i % 3 === 0 ? "oficial" : undefined,
}));

const ACCIONES: PicklistItem[] = [
  { key: "compartir", label: "Compartir", icon: actionIcons.share, onSelect: () => {} },
  { key: "editar", label: "Editar torneo", icon: actionIcons.edit, href: "#" },
  { key: "mesa", label: "Mesa", icon: actionIcons.desk, href: "#" },
  { key: "deshacer", label: "Deshacer fixture", icon: actionIcons.undo, tone: "danger", separated: true, onSelect: () => {} },
];

function Seccion({ titulo, descripcion, children }: { titulo: string; descripcion?: string; children: ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="font-heading text-xl font-bold text-text-primary">{titulo}</h2>
      {descripcion && <p className="mt-1 max-w-xl font-body text-sm text-text-secondary">{descripcion}</p>}
      <div className="mt-5 grid gap-6 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function InputsPage() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [formato, setFormato] = useState("");
  const [formatoLiga, setFormatoLiga] = useState("liga");
  const [sede, setSede] = useState("");
  const [equipos, setEquipos] = useState<string[]>([]);
  const [fecha, setFecha] = useState<Date | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [dias, setDias] = useState<number[]>([2, 4]);
  const [mes, setMes] = useState("2026-12");
  const [clave, setClave] = useState("");
  const [notas, setNotas] = useState("");


  return (
    <>
      <header className="mb-10">
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.08em] text-verification">Components</p>
        <h1 className="mt-2 font-heading text-4xl font-bold text-text-primary">Campos, selectores y desplegables</h1>
        <p className="mt-3 max-w-xl font-body text-base leading-relaxed text-text-secondary">
          Un solo estilo para todos los campos de la plataforma y un solo desplegable, Picklist, con tres variantes: selector, selector de varios y menú de acciones. Cada control de esta página es el componente real: pruébalo con el
          ratón, el teclado y el dedo. Medidas: radio de 8 px, relleno de 12 px (alto de unos 46 px en escritorio y 50 px en el celular), letra de 16 px en el celular y 14 px desde 768 px. Entre la etiqueta, el campo y el texto de ayuda o de error van 8 px.
        </p>
      </header>

      <Seccion titulo="Etiqueta y campo de texto" descripcion="Field junta la etiqueta (DM Sans, 14 px, peso 600), el control y la ayuda o el error.">
        <Field label="Nombre del torneo" htmlFor="ds-nombre">
          <TextField id="ds-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ingresar nombre" />
        </Field>
        <Field label="Correo del delegado" htmlFor="ds-correo" optional help="Le enviaremos la invitación.">
          <TextField id="ds-correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@correo.com" />
        </Field>
        <Field label="Con error" htmlFor="ds-error" error="Ingresa un correo válido (debe contener @).">
          <TextField id="ds-error" defaultValue="ana" />
        </Field>
        <Field label="Deshabilitado" htmlFor="ds-off">
          <TextField id="ds-off" defaultValue="No se puede editar" disabled />
        </Field>
        <Field label="Con ícono" htmlFor="ds-icono">
          <TextField
            id="ds-icono"
            defaultValue="Estadio Central"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
              </svg>
            }
          />
        </Field>
        <Field label="Notas" htmlFor="ds-notas" optional>
          <TextArea id="ds-notas" value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Escribe aquí" />
        </Field>
      </Seccion>

      <Seccion titulo="Contraseña" descripcion="Con el botón para verla u ocultarla; mismo campo y mismos estados.">
        <Field label="Contraseña nueva" htmlFor="ds-clave" help="Mínimo 8 caracteres, con una mayúscula.">
          <PasswordInput id="ds-clave" autoComplete="new-password" value={clave} onChange={(e) => setClave(e.target.value)} placeholder="••••••••" />
        </Field>
      </Seccion>

      <Seccion
        titulo="Selector (Picklist)"
        descripcion="Reemplaza al select nativo. Teclado: ↓ ↑ abren y mueven, Inicio y Fin saltan, Enter o Espacio eligen, Escape cierra, y al escribir salta a la opción."
      >
        <Field label="Formato del torneo" htmlFor="ds-formato">
          <Picklist id="ds-formato" value={formato} onChange={setFormato} options={FORMATOS} placeholder="Elige un formato" />
        </Field>
        <Field label="Con valor elegido" htmlFor="ds-formato2">
          <Picklist id="ds-formato2" value={formatoLiga} onChange={setFormatoLiga} options={FORMATOS} />
        </Field>
        <Field label="Con error" htmlFor="ds-formato3" error="Selecciona un formato de torneo.">
          <Picklist id="ds-formato3" value="" onChange={() => {}} options={FORMATOS} placeholder="Elige un formato" />
        </Field>
        <Field label="Deshabilitado" htmlFor="ds-formato4">
          <Picklist id="ds-formato4" value="copa" onChange={() => {}} options={FORMATOS} disabled />
        </Field>
        <Field label="Lista larga (se desplaza)" htmlFor="ds-sede" className="sm:col-span-2">
          <Picklist id="ds-sede" value={sede} onChange={setSede} options={SEDES} placeholder="Elige una sede" />
        </Field>
      </Seccion>

      <Seccion
        titulo="Selector de varios (Picklist · multi)"
        descripcion="La misma pieza con casillas: resumen en el botón, buscador con más de 6 opciones y «Limpiar». Sin nada elegido no filtra."
      >
        <Field label="Equipos" htmlFor="ds-equipos">
          <Picklist variant="multi" id="ds-equipos" options={EQUIPOS} selected={equipos} onChange={setEquipos} allLabel="Todos los equipos" noun="equipos" />
        </Field>
      </Seccion>

      <section className="mt-14">
        <h2 className="font-heading text-xl font-bold text-text-primary">Menú de acciones (Picklist · menu)</h2>
        <p className="mt-1 max-w-xl font-body text-sm text-text-secondary">
          La misma pieza como menú: acciones con ícono, enlaces, lo destructivo separado y en rojo. En el celular el botón es solo el ícono
          de tres puntos. Teclado: Enter, Espacio o ↓ abren; ↑ ↓ recorren; Inicio y Fin saltan; Escape cierra.
        </p>
        <p className="mt-1 max-w-xl font-body text-sm text-text-secondary">
          El menú de la cuenta (<code>fullWidthOnMobile</code>) ocupa todo el ancho de la pantalla en el celular, pegado bajo la barra
          superior, sin esquinas redondeadas; en escritorio es el panel de 256 px alineado a la derecha. Vale para todos los perfiles.
        </p>
        <div className="mt-5 flex flex-wrap items-start gap-4">
          <Picklist variant="menu" label="Acciones" items={ACCIONES} />
          <Picklist
            variant="menu"
            triggerStyle="ghost"
            label="Cuenta de ejemplo"
            fullWidthOnMobile
            items={[
              { key: "perfil", label: "Mi perfil y ajustes", href: "#" },
              { key: "salir", label: "Cerrar sesión", onSelect: () => {} },
            ]}
            trigger={<span className="font-body text-sm font-semibold">Ejemplo de cuenta ▾</span>}
            header={
              <>
                <p className="font-body text-base font-semibold text-text-primary">Club Ejemplo</p>
                <p className="font-body text-base text-text-secondary">Organizador de torneo</p>
              </>
            }
          />
        </div>
      </section>

      <Seccion titulo="Fecha y hora" descripcion="Los selectores de fecha y de hora usan la misma caja.">
        <Field label="Fecha de inicio" htmlFor="ds-fecha">
          <DatePicker value={fecha} onChange={setFecha} placeholder="dd/mm/aaaa" />
        </Field>
        <Field label="Hora" htmlFor="ds-hora">
          <TimePicker value={hora} onChange={setHora} placeholder="--:--" />
        </Field>
      </Seccion>

      <section className="mt-14">
        <h2 className="font-heading text-xl font-bold text-text-primary">Días de la semana (WeekdayPicker)</h2>
        <p className="mt-1 max-w-xl font-body text-sm text-text-secondary">
          Siete botones de selección múltiple, de lunes a domingo, con las tres primeras letras del día (cada uno lleva el nombre completo para
          lectores de pantalla). Alto de 44 px y 8 px entre botones; el elegido va relleno. Se usa para elegir en qué días entrena un club.
        </p>
        <div className="mt-5 max-w-md">
          <WeekdayPicker value={dias} onChange={setDias} label="Días de entrenamiento" />
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-heading text-xl font-bold text-text-primary">Selector de mes (MonthPicker)</h2>
        <p className="mt-1 max-w-xl font-body text-sm text-text-secondary">
          Un botón con el ícono de calendario (<code>CalendarIcon</code>, el mismo del selector de fecha) y el mes, siempre con las tres primeras letras
          del mes y el año («Dic. 2026»). Al tocarlo abre un panel con el año (‹ 2026 ›) y los doce meses. Solo se pueden elegir los meses que tienen
          datos; los demás se ven desactivados, y las flechas del año se desactivan si no hay meses en ese año. El mes de hoy lleva un borde. Cierra con
          Escape, al elegir o al tocar fuera. Mismo tamaño en celular y escritorio. Es el filtro de mes de Inicio del delegado.
        </p>
        <div className="mt-5 flex flex-wrap items-start gap-6">
          <div className="min-h-[24rem]">
            <MonthPicker
              value={mes}
              onChange={setMes}
              currentMonth="2026-12"
              months={["2026-12", "2026-11", "2026-10", "2026-08", "2026-07", "2026-06", "2025-12", "2025-11", "2025-10"]}
            />
          </div>
          <div className="flex flex-col gap-3">
            <p className="font-body text-xs text-text-secondary">Desactivado (mientras carga):</p>
            <MonthPicker value="" months={[]} disabled onChange={() => {}} />
            <p className="mt-2 flex items-center gap-2 font-body text-xs text-text-secondary">
              <CalendarIcon /> Ícono de calendario compartido
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-heading text-xl font-bold text-text-primary">Tokens (salen del código)</h2>
        <p className="mt-1 max-w-xl font-body text-sm text-text-secondary">
          Estas son las clases exactas de <code className="font-mono text-xs">field-styles.ts</code> y de <code className="font-mono text-xs">label.tsx</code>.
          Se muestran tal como están en el código: si cambian allí, cambian aquí.
        </p>
        <dl className="mt-5 space-y-4 font-mono text-xs text-text-secondary">
          {[
            ["Etiqueta (labelText)", labelText],
            ["Caja del campo (fieldBox)", fieldBox],
            ["Estados normales (fieldStates)", fieldStates],
            ["Estado con error (fieldInvalidStates)", fieldInvalidStates],
            ["Panel del selector (picklistPanelClass)", picklistPanelClass],
            ["Panel del menú (picklistMenuPanelClass)", picklistMenuPanelClass],
            ["Opción del selector (picklistOptionClass)", picklistOptionClass],
            ["Acción del menú (picklistMenuItemClass)", picklistMenuItemClass],
          ].map(([nombre, clases]) => (
            <div key={nombre} className="rounded-lg border border-border-primary p-3">
              <dt className="font-body text-sm font-semibold text-text-primary">{nombre}</dt>
              <dd className="mt-1 break-words">{clases}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Label as="span">Ejemplo de etiqueta</Label>
          <span className="font-body text-sm text-text-secondary">DM Sans · 14 px · 600</span>
        </div>
      </section>
    </>
  );
}
