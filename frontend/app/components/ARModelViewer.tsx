"use client";

import { createElement, useEffect, useRef, useState } from "react";
import { Smartphone } from "lucide-react";

// Pinned CDN build — avoids an npm peer-dependency clash with three@0.182.
const MODEL_VIEWER_SRC =
  "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
const SCRIPT_ID = "model-viewer-script";

type LoadState = "loading" | "ready" | "error";

function useModelViewerScript(): LoadState {
  const [state, setState] = useState<LoadState>(() =>
    typeof window !== "undefined" && customElements.get("model-viewer")
      ? "ready"
      : "loading",
  );

  useEffect(() => {
    if (customElements.get("model-viewer")) {
      setState("ready");
      return;
    }
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.type = "module";
      script.src = MODEL_VIEWER_SRC;
      document.head.appendChild(script);
    }
    const onLoad = () => setState("ready");
    const onError = () => setState("error");
    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);
    // Module scripts may already have finished before we attached listeners.
    customElements.whenDefined("model-viewer").then(onLoad);
    return () => {
      script?.removeEventListener("load", onLoad);
      script?.removeEventListener("error", onError);
    };
  }, []);

  return state;
}

// Convert sRGB hex (#RRGGBB) to linear RGB [r, g, b] in 0..1.
// glTF's baseColorFactor is defined in linear colorspace.
function hexToLinearRGB(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return [toLinear(r), toLinear(g), toLinear(b)];
}

// Common names of parts that are the "paintable" shell of a printed assembly.
const PAINTABLE_KEYWORDS = ["frame", "body", "shell", "case", "cover", "housing"];

function isPaintable(name: string | undefined | null): boolean {
  if (!name) return false;
  const n = name.toLowerCase();
  return PAINTABLE_KEYWORDS.some((k) => n.includes(k));
}

interface ModelViewerMaterial {
  name?: string;
  pbrMetallicRoughness: {
    baseColorFactor: number[];
    setBaseColorFactor: (rgba: [number, number, number, number]) => void;
  };
}

interface ModelViewerElement extends HTMLElement {
  model?: { materials: ModelViewerMaterial[] };
  loaded?: boolean;
}

interface ARModelViewerProps {
  src: string;
  title: string;
  poster?: string;
  color?: string | null;
}

export default function ARModelViewer({ src, title, poster, color = null }: ARModelViewerProps) {
  const state = useModelViewerScript();
  const ref = useRef<ModelViewerElement | null>(null);
  // Remember the original baseColorFactor of each material so "Reset" (color=null)
  // returns to the model's authored color.
  const originalFactorsRef = useRef<number[][] | null>(null);

  // Apply / reset color whenever the picked color or the model changes.
  useEffect(() => {
    if (state !== "ready") return;
    const el = ref.current;
    if (!el) return;

    const apply = () => {
      const materials = el.model?.materials;
      if (!materials || materials.length === 0) return;

      // Capture originals on first run per-model.
      if (!originalFactorsRef.current) {
        originalFactorsRef.current = materials.map((m) => [
          ...m.pbrMetallicRoughness.baseColorFactor,
        ]);
      }

      const anyPaintable = materials.some((m) => isPaintable(m.name));

      if (!anyPaintable) {
        // Model has no named paintable parts → paint everything with picked color
        // or restore the original when nothing is picked.
        materials.forEach((m, i) => {
          if (color) {
            const [r, g, b] = hexToLinearRGB(color);
            m.pbrMetallicRoughness.setBaseColorFactor([r, g, b, 1]);
          } else {
            const orig = originalFactorsRef.current?.[i];
            if (!orig) return;
            m.pbrMetallicRoughness.setBaseColorFactor([
              orig[0] ?? 1, orig[1] ?? 1, orig[2] ?? 1, orig[3] ?? 1,
            ]);
          }
        });
        return;
      }

      // Model declares which parts are paintable → paintable = picker color (or
      // original if nothing picked), everything else → forced WHITE.
      materials.forEach((m, i) => {
        if (isPaintable(m.name)) {
          if (color) {
            const [r, g, b] = hexToLinearRGB(color);
            m.pbrMetallicRoughness.setBaseColorFactor([r, g, b, 1]);
          } else {
            const orig = originalFactorsRef.current?.[i];
            if (!orig) return;
            m.pbrMetallicRoughness.setBaseColorFactor([
              orig[0] ?? 1, orig[1] ?? 1, orig[2] ?? 1, orig[3] ?? 1,
            ]);
          }
        } else {
          // Non-paintable (body, face plate, ...) → always white.
          m.pbrMetallicRoughness.setBaseColorFactor([1, 1, 1, 1]);
        }
      });
    };

    if (el.loaded) {
      apply();
    } else {
      el.addEventListener("load", apply, { once: true });
      return () => el.removeEventListener("load", apply);
    }
  }, [state, color, src]);

  // Reset captured originals when the model source changes.
  useEffect(() => {
    originalFactorsRef.current = null;
  }, [src]);

  if (state === "error") {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-center px-6 text-sm text-ink-soft">
        לא ניתן לטעון את מציג התלת-ממד. בדקו את החיבור ונסו שוב.
      </div>
    );
  }

  if (state === "loading") {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand/30 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  // createElement avoids needing JSX typings for the custom element.
  return createElement(
    "model-viewer",
    {
      ref,
      src,
      alt: `מודל תלת-ממד של ${title}`,
      poster,
      ar: true,
      "ar-modes": "webxr scene-viewer quick-look",
      "ar-scale": "auto",
      "camera-controls": true,
      "auto-rotate": true,
      "shadow-intensity": "1",
      "environment-image": "neutral",
      "touch-action": "pan-y",
      loading: "eager",
      style: {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        background: "transparent",
        "--progress-bar-color": "#B5492A",
      },
    },
    createElement(
      "button",
      {
        slot: "ar-button",
        className:
          "absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-brand text-white font-semibold px-5 py-3 rounded-xl shadow-lg",
      },
      createElement(Smartphone, { className: "w-4 h-4" }),
      "צפייה במרחב שלכם",
    ),
  );
}
