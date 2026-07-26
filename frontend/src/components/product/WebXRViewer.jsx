import { Suspense, useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { createXRStore, XR, useXRHitTest, useXR } from "@react-three/xr";
import { useGLTF, Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

// Tạo XR Store theo chuẩn v6 mới của @react-three/xr
const store = createXRStore({
  sessionInit: { requiredFeatures: ["hit-test"] }
});

function PlaceableModel({ url, position, color }) {
  // Dùng Box màu đỏ chót làm vật thế thân. Nếu cái ghế không load được, ít nhất bạn cũng thấy cái Hộp Đỏ!
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="red" />
      </mesh>
      {/* Load model thật bất đồng bộ */}
      <Suspense fallback={null}>
        <RealModel url={url} color={color} />
      </Suspense>
    </group>
  );
}

function RealModel({ url, color }) {
  const { scene } = useGLTF(url);
  const clone = scene.clone(true);
  
  clone.traverse((child) => {
    if (child.isMesh) {
      if (!child.userData.originalMat) {
        child.userData.originalMat = child.material.clone();
      }
      if (color) {
        const newMat = child.material.clone();
        newMat.color = new THREE.Color(color);
        child.material = newMat;
      } else {
        child.material = child.userData.originalMat;
      }
    }
  });

  return <primitive object={clone} scale={1.5} />;
}

function HitTestManager({ onPlaceModel }) {
  const reticleRef = useRef();
  
  useXRHitTest((results, getWorldMatrix) => {
    if (results.length > 0 && reticleRef.current) {
      getWorldMatrix(reticleRef.current.matrix, results[0]);
      reticleRef.current.matrix.decompose(
        reticleRef.current.position,
        reticleRef.current.quaternion,
        reticleRef.current.scale
      );
      reticleRef.current.rotation.set(-Math.PI / 2, 0, 0);
      reticleRef.current.visible = true;
    } else if (reticleRef.current) {
      reticleRef.current.visible = false;
    }
  }, 'viewer');

  const placeModel = () => {
    if (reticleRef.current && reticleRef.current.visible) {
      onPlaceModel(reticleRef.current.position.clone());
    } else {
      // ÉP BUỘC RỚT: Nếu không thấy vòng trắng, cứ thả đại cách camera 2 mét!
      onPlaceModel(new THREE.Vector3(0, -1, -2));
    }
  };

  return (
    <group ref={reticleRef} visible={false}>
      {/* Tấm bạt vô hình khổng lồ (100x100 mét) */}
      <mesh rotation-x={-Math.PI / 2} onPointerDown={placeModel}>
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Vòng tròn hiển thị */}
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.2, 0.25, 32]} />
        <meshBasicMaterial color="yellow" />
      </mesh>
    </group>
  );
}

// Component theo dõi trạng thái AR (để ẩn/hiện nút bấm)
function SessionManager({ onSessionChange }) {
  const session = useXR((state) => state.session);
  useEffect(() => {
    onSessionChange(!!session);
  }, [session, onSessionChange]);
  return null;
}

const COLORS = [
  { label: "Mặc định", value: null, hex: "#FFFFFF" },
  { label: "Đỏ", value: "red", hex: "#EF4444" },
  { label: "Xanh", value: "blue", hex: "#3B82F6" },
  { label: "Nâu", value: "saddlebrown", hex: "#8B4513" },
];

export default function WebXRViewer({ modelUrl }) {
  const [placedModels, setPlacedModels] = useState([]);
  const [activeColor, setActiveColor] = useState(null);
  const [isAR, setIsAR] = useState(false);

  const handlePlaceModel = (position) => {
    setPlacedModels((prev) => [
      ...prev,
      { id: Date.now(), position, color: activeColor },
    ]);
  };

  const handleSessionChange = (active) => {
    setIsAR(active);
    if (!active) {
      setPlacedModels([]); // Xoá model khi thoát AR
    }
  };

  return (
    <div className="w-full h-full relative group">
      {/* Nút vào AR (Chỉ dùng button thường thay vì ARButton) */}
      <button
        className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-indigo-600 text-white px-6 py-2 rounded-full font-medium shadow-md pointer-events-auto"
        onClick={() => store.enterAR()}
      >
        Mở AR (Thả nhiều model)
      </button>

      {/* Menu Đổi màu */}
      <div className="absolute bottom-4 left-0 right-0 z-10 flex justify-center gap-2 pointer-events-auto">
        {COLORS.map((c) => (
          <button
            key={c.label}
            onClick={() => setActiveColor(c.value)}
            className={`w-10 h-10 rounded-full border-2 shadow-sm flex items-center justify-center transition-all ${
              activeColor === c.value ? "border-slate-800 scale-110" : "border-transparent"
            }`}
            style={{ backgroundColor: c.hex }}
            title={`Chọn màu: ${c.label}`}
          >
            {activeColor === c.value && <span className="text-xs text-white mix-blend-difference">✓</span>}
          </button>
        ))}
      </div>

      <Canvas className="w-full h-full bg-slate-100">
        <XR store={store}>
          <SessionManager onSessionChange={handleSessionChange} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          
          <Suspense fallback={null}>
            <Environment preset="apartment" />
            
            {placedModels.map((m) => (
              <PlaceableModel
                key={m.id}
                url={modelUrl}
                position={m.position}
                color={m.color}
              />
            ))}
            
            <HitTestManager onPlaceModel={handlePlaceModel} />
            
            <ContactShadows
              position={[0, 0, 0]}
              opacity={0.3}
              scale={10}
              blur={2}
            />
          </Suspense>
        </XR>
      </Canvas>

      {!isAR && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-slate-400 bg-white/80 px-4 py-2 rounded">
            Bấm "Mở AR" để quét sàn
          </p>
        </div>
      )}
    </div>
  );
}
