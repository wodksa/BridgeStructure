import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  bridgePartConfig,
  bridgePartDetails,
  getPartIdByObjectName,
  normalizeName,
  type BridgePartId,
} from "../../data/bridgeParts";

type BridgeModelProps = {
  selectedPartId: BridgePartId;
  exploded: boolean;
  labelsVisible: boolean;
  onPartSelect: (id: BridgePartId) => void;
  onPartHover?: (id: BridgePartId | null) => void;
};

type EditableMaterial = THREE.Material & {
  color?: THREE.Color;
  emissive?: THREE.Color;
  emissiveIntensity?: number;
};

type MaterialState = {
  material: EditableMaterial;
  baseColor: THREE.Color;
  baseEmissive?: THREE.Color;
  baseEmissiveIntensity?: number;
};

type PartRecord = {
  object: THREE.Object3D;
  meshes: THREE.Mesh[];
  basePosition: THREE.Vector3;
  explodedPosition: THREE.Vector3;
  baseRotation: THREE.Euler;
  baseScale: THREE.Vector3;
  materialStates: MaterialState[];
};

const modelUrl = "/models/ancient-bridge.glb";
const highlightColor = new THREE.Color("#f2d27f");
const glowColor = new THREE.Color("#1f6b60");

function cloneMeshMaterials(mesh: THREE.Mesh) {
  if (Array.isArray(mesh.material)) {
    mesh.material = mesh.material.map((material) => material.clone());
    return;
  }

  mesh.material = mesh.material.clone();
}

function getMaterialStates(mesh: THREE.Mesh) {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

  return materials.flatMap((material) => {
    const editable = material as EditableMaterial;
    if (!(editable.color instanceof THREE.Color)) {
      return [];
    }

    return [
      {
        material: editable,
        baseColor: editable.color.clone(),
        baseEmissive: editable.emissive instanceof THREE.Color ? editable.emissive.clone() : undefined,
        baseEmissiveIntensity: editable.emissiveIntensity,
      },
    ];
  });
}

function collectMeshes(object: THREE.Object3D) {
  const meshes: THREE.Mesh[] = [];

  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      meshes.push(child);
    }
  });

  return meshes;
}

function getZeroBasedPartId(name: string): BridgePartId | null {
  const match = /^part([0-5])$/.exec(normalizeName(name));
  if (!match) {
    return null;
  }

  return `part${Number(match[1]) + 1}` as BridgePartId;
}

function usesZeroBasedPartNames(root: THREE.Object3D) {
  const normalizedNames = new Set<string>();
  root.traverse((object) => {
    normalizedNames.add(normalizeName(object.name));
  });

  return normalizedNames.has("part0") && !normalizedNames.has("part6");
}

function getTopLevelPartCandidates(root: THREE.Object3D) {
  const candidates: Array<{ id: BridgePartId; object: THREE.Object3D }> = [];
  const zeroBasedPartNames = usesZeroBasedPartNames(root);

  root.traverse((object) => {
    const partId = zeroBasedPartNames ? getZeroBasedPartId(object.name) : getPartIdByObjectName(object.name);
    if (partId) {
      candidates.push({ id: partId, object });
    }
  });

  const candidateObjects = new Set(candidates.map((candidate) => candidate.object));

  return candidates.filter(({ object }) => {
    let parent = object.parent;
    while (parent) {
      if (candidateObjects.has(parent)) {
        return false;
      }
      parent = parent.parent;
    }
    return true;
  });
}

function easeInOut(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

function getPartScreenPosition(record: PartRecord, camera: THREE.Camera, renderer: THREE.WebGLRenderer) {
  const box = new THREE.Box3().setFromObject(record.object);
  if (box.isEmpty()) {
    return null;
  }

  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const anchor = center.clone();
  anchor.y += size.y * 0.55 + 0.18;
  anchor.project(camera);

  if (anchor.z < -1 || anchor.z > 1) {
    return null;
  }

  const rect = renderer.domElement.getBoundingClientRect();

  return {
    x: (anchor.x * 0.5 + 0.5) * rect.width,
    y: (-anchor.y * 0.5 + 0.5) * rect.height,
  };
}

function FriendlyModelMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[430px] items-center justify-center rounded-[1.35rem] border border-rice-100/12 bg-ink-950 p-6 text-rice-100 shadow-glow md:min-h-[560px]">
      <div className="max-w-lg rounded-2xl border border-rice-100/12 bg-rice-100/8 p-6">
        <p className="text-sm font-medium text-bronze-300">模型加载提示</p>
        <h3 className="mt-3 text-2xl font-semibold">{title}</h3>
        <p className="mt-3 text-sm leading-7 text-slate-300">{description}</p>
      </div>
    </div>
  );
}

export default function BridgeModel({
  selectedPartId,
  exploded,
  labelsVisible,
  onPartSelect,
  onPartHover,
}: BridgeModelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const recordsRef = useRef<Map<BridgePartId, PartRecord>>(new Map());
  const labelRefs = useRef<Partial<Record<BridgePartId, HTMLButtonElement | null>>>({});
  const selectedPartRef = useRef(selectedPartId);
  const hoverPartRef = useRef<BridgePartId | null>(null);
  const explodedRef = useRef(exploded);
  const labelsVisibleRef = useRef(labelsVisible);
  const onPartSelectRef = useRef(onPartSelect);
  const onPartHoverRef = useRef(onPartHover);
  const explodeProgressRef = useRef(exploded ? 1 : 0);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [missingPartIds, setMissingPartIds] = useState<BridgePartId[]>([]);

  useEffect(() => {
    selectedPartRef.current = selectedPartId;
  }, [selectedPartId]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    labelsVisibleRef.current = labelsVisible;
  }, [labelsVisible]);

  useEffect(() => {
    onPartSelectRef.current = onPartSelect;
  }, [onPartSelect]);

  useEffect(() => {
    onPartHoverRef.current = onPartHover;
  }, [onPartHover]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0f172a");

    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000);
    camera.position.set(4.8, 3.2, 5.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setWebglAvailable(false);
      setIsLoading(false);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2;
    controls.maxDistance = 16;
    controls.target.set(0, 0, 0);

    const ambientLight = new THREE.AmbientLight("#f7f0e4", 0.72);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight("#f7f0e4", "#0c211d", 1.2);
    scene.add(hemisphereLight);

    const keyLight = new THREE.DirectionalLight("#fff1d5", 3.6);
    keyLight.position.set(4.5, 7, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 50;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#63d6cf", 1.15);
    fillLight.position.set(-5, 3.4, -3.5);
    scene.add(fillLight);

    const groundMaterial = new THREE.MeshStandardMaterial({
      color: "#17223a",
      roughness: 0.86,
      metalness: 0.04,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    scene.add(ground);

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    const interactiveMeshes: THREE.Mesh[] = [];
    const records = recordsRef.current;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const loader = new GLTFLoader();
    let frameId = 0;
    let disposed = false;

    const resize = () => {
      const width = container.clientWidth || 640;
      const height = container.clientHeight || 460;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const fitCameraToModel = () => {
      const box = new THREE.Box3().setFromObject(modelRoot);
      if (box.isEmpty()) {
        return;
      }

      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const radius = Math.max(size.length() * 0.5, 1);
      const distance = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov * 0.5));

      camera.position.set(center.x + distance * 0.66, center.y + distance * 0.38, center.z + distance * 0.82);
      camera.near = Math.max(radius / 120, 0.01);
      camera.far = distance * 5;
      camera.updateProjectionMatrix();

      controls.target.copy(center);
      controls.minDistance = Math.max(radius * 0.55, 1);
      controls.maxDistance = radius * 4.2;
      controls.update();

      ground.geometry.dispose();
      ground.geometry = new THREE.PlaneGeometry(Math.max(size.x, size.z) * 2.1 + 2, Math.max(size.x, size.z) * 1.5 + 2);
      ground.position.y = box.min.y - 0.04;

      keyLight.shadow.camera.left = -radius * 2;
      keyLight.shadow.camera.right = radius * 2;
      keyLight.shadow.camera.top = radius * 2;
      keyLight.shadow.camera.bottom = -radius * 2;
      keyLight.shadow.camera.updateProjectionMatrix();
    };

    const buildPartRecords = (modelScene: THREE.Object3D) => {
      records.clear();
      interactiveMeshes.length = 0;

      const candidates = getTopLevelPartCandidates(modelScene);

      candidates.forEach(({ id, object }) => {
        if (records.has(id)) {
          return;
        }

        const meshes = collectMeshes(object);
        const materialStates: MaterialState[] = [];

        meshes.forEach((mesh) => {
          cloneMeshMaterials(mesh);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.userData.partId = id;
          interactiveMeshes.push(mesh);
          materialStates.push(...getMaterialStates(mesh));
        });

        const baseWorldPosition = object.getWorldPosition(new THREE.Vector3());
        const explodedWorldPosition = baseWorldPosition.clone().add(new THREE.Vector3(...bridgePartConfig[id].explodeOffset));
        const explodedLocalPosition = object.parent
          ? object.parent.worldToLocal(explodedWorldPosition)
          : explodedWorldPosition;

        records.set(id, {
          object,
          meshes,
          basePosition: object.position.clone(),
          explodedPosition: explodedLocalPosition,
          baseRotation: object.rotation.clone(),
          baseScale: object.scale.clone(),
          materialStates,
        });
      });

      const missing = bridgePartDetails
        .filter((part) => !records.has(part.id))
        .map((part) => part.id);
      setMissingPartIds(missing);
    };

    const loadModel = async () => {
      try {
        const gltf = await loader.loadAsync(modelUrl);
        if (disposed) {
          return;
        }

        const modelScene = gltf.scene;

        modelScene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
          }
        });

        const rawBox = new THREE.Box3().setFromObject(modelScene);
        if (rawBox.isEmpty()) {
          throw new Error("模型内容为空，无法进行结构拆解。");
        }

        const rawCenter = rawBox.getCenter(new THREE.Vector3());
        const rawSize = rawBox.getSize(new THREE.Vector3());
        const maxDimension = Math.max(rawSize.x, rawSize.y, rawSize.z, 1);

        modelScene.position.sub(rawCenter);
        modelRoot.scale.setScalar(5.2 / maxDimension);
        modelRoot.add(modelScene);
        modelRoot.updateWorldMatrix(true, true);

        buildPartRecords(modelScene);
        fitCameraToModel();
        setIsLoading(false);
        setLoadError("");
      } catch {
        setIsLoading(false);
        setLoadError("未能加载 public/models/ancient-bridge.glb，请确认模型文件存在且 GLB 未损坏。");
      }
    };

    const getIntersectedPart = (event: PointerEvent): BridgePartId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(interactiveMeshes, false);
      const partId = intersects[0]?.object.userData.partId;
      return partId ?? null;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const partId = getIntersectedPart(event);
      hoverPartRef.current = partId;
      renderer.domElement.style.cursor = partId ? "pointer" : "grab";
      onPartHoverRef.current?.(partId);
    };

    const handleClick = (event: PointerEvent) => {
      const partId = getIntersectedPart(event);
      if (partId) {
        onPartSelectRef.current(partId);
      }
    };

    const handlePointerLeave = () => {
      hoverPartRef.current = null;
      renderer.domElement.style.cursor = "grab";
      onPartHoverRef.current?.(null);
    };

    const updateLabels = () => {
      bridgePartDetails.forEach((part) => {
        const label = labelRefs.current[part.id];
        const record = records.get(part.id);

        if (!label || !record || !labelsVisibleRef.current) {
          if (label) {
            label.style.opacity = "0";
            label.style.pointerEvents = "none";
          }
          return;
        }

        const position = getPartScreenPosition(record, camera, renderer);
        if (!position) {
          label.style.opacity = "0";
          label.style.pointerEvents = "none";
          return;
        }

        label.style.opacity = "1";
        label.style.pointerEvents = "auto";
        label.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)`;
      });
    };

    const renderFrame = () => {
      const targetProgress = explodedRef.current ? 1 : 0;
      const currentProgress = explodeProgressRef.current;
      const nextProgress =
        Math.abs(targetProgress - currentProgress) < 0.002
          ? targetProgress
          : THREE.MathUtils.lerp(currentProgress, targetProgress, 0.085);
      explodeProgressRef.current = nextProgress;
      const easedProgress = easeInOut(nextProgress);

      records.forEach((record, partId) => {
        record.object.position.lerpVectors(record.basePosition, record.explodedPosition, easedProgress);
        record.object.rotation.copy(record.baseRotation);
        record.object.scale.copy(record.baseScale);

        const active = selectedPartRef.current === partId || hoverPartRef.current === partId;
        record.materialStates.forEach((state) => {
          state.material.color?.lerp(active ? highlightColor : state.baseColor, 0.2);
          if (state.material.emissive instanceof THREE.Color) {
            state.material.emissive.lerp(active ? glowColor : state.baseEmissive ?? new THREE.Color("#000000"), 0.2);
            state.material.emissiveIntensity = active ? 0.45 : state.baseEmissiveIntensity ?? 0;
          }
        });
      });

      controls.update();
      updateLabels();
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(renderFrame);
    };

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("click", handleClick);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);

    loadModel();
    renderFrame();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("click", handleClick);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) {
            material.forEach((item) => item.dispose());
          } else {
            material.dispose();
          }
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      records.clear();
    };
  }, []);

  if (!webglAvailable) {
    return (
      <FriendlyModelMessage
        title="当前环境无法启用 WebGL"
        description="请确认浏览器已开启硬件加速，或换用支持 WebGL 的浏览器后再次进入 3D 结构拆解课堂。"
      />
    );
  }

  return (
    <div className="relative min-h-[430px] overflow-hidden rounded-[1.35rem] border border-rice-100/12 bg-ink-950 shadow-glow md:min-h-[560px]">
      <div ref={containerRef} className="absolute inset-0" aria-label="古代桥梁 3D 结构拆解模型" />

      {bridgePartDetails.map((part) => (
        <button
          key={part.id}
          ref={(element) => {
            labelRefs.current[part.id] = element;
          }}
          type="button"
          onClick={() => onPartSelect(part.id)}
          className={[
            "pointer-events-none absolute left-0 top-0 z-20 rounded-md border px-3 py-1.5 text-xs font-semibold shadow-glow backdrop-blur transition",
            selectedPartId === part.id
              ? "border-bronze-300 bg-bronze-300 text-ink-950"
              : "border-rice-100/20 bg-ink-950/88 text-rice-100",
          ].join(" ")}
          style={{ opacity: 0 }}
        >
          {part.name}
        </button>
      ))}

      {isLoading ? (
        <div className="absolute inset-0 z-30 grid place-items-center bg-ink-950/82 text-rice-100 backdrop-blur-sm">
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 px-5 py-4 text-center">
            <p className="text-sm font-medium text-bronze-300">正在加载 3D 模型</p>
            <p className="mt-2 text-sm text-rice-100/70">正在读取 ancient-bridge.glb 并识别 part1 至 part6。</p>
          </div>
        </div>
      ) : null}

      {loadError ? (
        <div className="absolute inset-0 z-30 grid place-items-center bg-ink-950/86 p-6 text-rice-100 backdrop-blur-sm">
          <div className="max-w-lg rounded-2xl border border-bronze-300/30 bg-rice-100/8 p-6">
            <p className="text-sm font-medium text-bronze-300">模型加载失败</p>
            <h3 className="mt-3 text-2xl font-semibold">暂时无法显示 3D 桥梁模型</h3>
            <p className="mt-3 text-sm leading-7 text-rice-100/74">{loadError}</p>
          </div>
        </div>
      ) : null}

      {!isLoading && !loadError && missingPartIds.length > 0 ? (
        <div className="absolute bottom-4 left-4 right-4 z-20 rounded-2xl border border-bronze-300/24 bg-ink-950/86 px-4 py-3 text-sm leading-6 text-slate-200 backdrop-blur md:right-auto md:max-w-xl">
          模型中未识别到：
          <span className="font-semibold text-bronze-300">
            {missingPartIds.map((id) => `${bridgePartConfig[id].name}（${id}）`).join("、")}
          </span>
          ，请检查 GLB 对象命名。
        </div>
      ) : null}

      <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-xl border border-rice-100/12 bg-ink-950/76 px-3 py-2 text-xs text-slate-200 backdrop-blur">
        拖动旋转 · 滚轮缩放 · 悬停高亮 · 点击部件查看说明
      </div>
    </div>
  );
}
