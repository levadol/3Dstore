"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Center, useGLTF, useProgress, Html } from "@react-three/drei";
import { KTX2Loader, MeshoptDecoder } from "three-stdlib";
import { TextureLoader, MeshStandardMaterial, Mesh } from "three";
import { Component, ReactNode, Suspense, useEffect, useMemo } from "react";
import type { GLTFLoader, GLTFLoaderPlugin } from "three-stdlib";
import type { Object3D, Material } from "three";

// Common names of parts that are the "paintable" shell of a printed assembly —
// if a model has any of these, we only recolor those; otherwise the whole model.
const PAINTABLE_KEYWORDS = ["frame", "body", "shell", "case", "cover", "housing"];

function isPaintable(name: string | undefined): boolean {
  if (!name) return false;
  const n = name.toLowerCase();
  return PAINTABLE_KEYWORDS.some((k) => n.includes(k));
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
        <span className="text-white text-sm font-medium">{Math.round(progress)}%</span>
      </div>
    </Html>
  );
}

interface GLBModelProps {
  url: string;
  color?: string | null;
}

function GLBModel({ url, color }: GLBModelProps) {
  const gl = useThree((s) => s.gl);
  const { scene } = useGLTF(
    url,
    true, // Draco (CDN decoder)
    true, // Meshopt
    (loader: GLTFLoader) => {
      // KTX2 + Meshopt for compressed assets
      const ktx2 = new KTX2Loader()
        .setTranscoderPath("/basis/")
        .detectSupport(gl);
      loader.setKTX2Loader(ktx2);
      loader.setMeshoptDecoder(MeshoptDecoder);

      // Safari fix: GLTFParser uses ImageBitmapLoader on Safari 17+,
      // which fails to decode blob textures embedded in GLB bufferViews
      // ("Couldn't load texture blob:"). Force a plain TextureLoader.
      loader.register((parser) => {
        const p = parser as unknown as {
          options: { manager: unknown; crossOrigin: string; requestHeader: Record<string, string> };
          textureLoader: TextureLoader;
        };
        const tl = new TextureLoader(p.options.manager as ConstructorParameters<typeof TextureLoader>[0]);
        tl.setCrossOrigin(p.options.crossOrigin);
        tl.setRequestHeader(p.options.requestHeader);
        p.textureLoader = tl;
        const plugin: GLTFLoaderPlugin & { name: string } = { name: "FORCE_TEXTURE_LOADER" };
        return plugin;
      });
    }
  );

  // useGLTF caches the scene across viewers — never mutate it in place.
  // Clone once per scene; recolor on every color change.
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    // Find if the model declares any "paintable" parts by mesh or material name.
    let hasPaintable = false;
    cloned.traverse((obj: Object3D) => {
      if (!(obj instanceof Mesh)) return;
      if (isPaintable(obj.name)) { hasPaintable = true; return; }
      const mats: Material[] = Array.isArray(obj.material) ? obj.material : [obj.material];
      if (mats.some((m) => isPaintable(m?.name))) hasPaintable = true;
    });

    const recolor = (mat: unknown, hex: string): MeshStandardMaterial => {
      const next = mat instanceof MeshStandardMaterial
        ? mat.clone()
        : new MeshStandardMaterial({ roughness: 0.6, metalness: 0.1 });
      next.color.set(hex);
      // Printed plastic has no map — clearing it keeps the chosen color pure
      next.map = null;
      next.needsUpdate = true;
      return next;
    };

    cloned.traverse((obj: Object3D) => {
      if (!(obj instanceof Mesh)) return;

      if (hasPaintable) {
        // Model has named paintable parts: paintable = picked color (or leave original
        // if nothing picked); everything else → forced WHITE.
        const meshIsPaintable = isPaintable(obj.name);
        const paintPart = (m: Material | undefined | null): Material => {
          const matIsPaintable = meshIsPaintable || isPaintable(m?.name);
          if (matIsPaintable) {
            return color ? recolor(m, color) : (m as Material);
          }
          return recolor(m, "#FFFFFF");
        };
        obj.material = Array.isArray(obj.material)
          ? obj.material.map(paintPart)
          : paintPart(obj.material);
      } else if (color) {
        // Simple model — paint the whole thing.
        obj.material = Array.isArray(obj.material)
          ? obj.material.map((m) => recolor(m, color))
          : recolor(obj.material, color);
      }
    });
  }, [cloned, color]);

  return (
    <Center>
      <primitive object={cloned} />
    </Center>
  );
}

// Error boundary — a broken/unsupported GLB shouldn't crash the page
class ModelErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; onError?: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    console.error("ModelViewer failed to render model:", error);
    this.props.onError?.();
  }
  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div className="flex flex-col items-center gap-2 text-center px-4">
            <div className="text-3xl">⚠️</div>
            <p className="text-white text-sm font-medium">
              לא ניתן לטעון את מודל התלת-ממד
            </p>
            <p className="text-white/60 text-xs">
              ייתכן שהקובץ פגום או בפורמט שאינו נתמך
            </p>
          </div>
        </Html>
      );
    }
    return this.props.children;
  }
}

interface ModelViewerProps {
  url: string;
  autoRotate?: boolean;
  color?: string | null;
}

export default function ModelViewer({ url, autoRotate = true, color = null }: ModelViewerProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      style={{ width: "100%", height: "100%" }}
    >
      {/* Lighting — manual setup instead of <Stage> to avoid EnvironmentCube setState error */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} castShadow />
      <directionalLight position={[-5, -5, -5]} intensity={0.4} />
      <pointLight position={[0, 5, 0]} intensity={0.5} />

      <Suspense fallback={<Loader />}>
        <ModelErrorBoundary>
          <GLBModel url={url} color={color} />
        </ModelErrorBoundary>
      </Suspense>

      <OrbitControls
        autoRotate={autoRotate}
        autoRotateSpeed={1.5}
        enableZoom
        enablePan={false}
        minDistance={1}
        maxDistance={20}
      />
    </Canvas>
  );
}
