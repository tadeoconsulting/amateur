"use client";

import { useEffect } from "react";
import { injectContentsquareScript } from "@contentsquare/tag-sdk";

// Seguimiento y analítica de uso con Contentsquare. Solo corre en el navegador (nunca en el servidor): el script se inyecta
// una vez cuando se monta el layout raíz.
const CONTENTSQUARE_TAG_ID = "fd9d3d57f639a";

// En desarrollo React ejecuta los efectos dos veces; la guarda evita inyectar el script por duplicado.
let inyectado = false;

export function Contentsquare() {
  useEffect(() => {
    if (inyectado) return;
    inyectado = true;
    injectContentsquareScript({ clientId: CONTENTSQUARE_TAG_ID });
  }, []);
  return null;
}
