import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  Environment,
  ContactShadows,
} from "@react-three/drei";
import * as THREE from 'three';

function Model({ url, color }) {
  const { scene } = useGLTF(url);
  
  useEffect(() => {
    if (color && scene) {
      scene.traverse((child) => {
        if (child.isMesh && child.material) {
          // Clone material để không ảnh hưởng đến cache của useGLTF
          child.material = child.material.clone();
          child.material.color = new THREE.Color(color);
          child.material.needsUpdate = true;
        }
      });
    }
  }, [scene, color]);

  return <primitive object={scene} scale={1.5} position={[0, -1, 0]} />;
}

export default function Viewer3D({ modelUrl, color }) {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [3, 2, 5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <Suspense fallback={null}>
          <Model url={modelUrl} color={color} />
          <Environment preset="apartment" />
          <ContactShadows
            position={[0, -1, 0]}
            opacity={0.3}
            scale={10}
            blur={2}
          />
        </Suspense>
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  );
}
