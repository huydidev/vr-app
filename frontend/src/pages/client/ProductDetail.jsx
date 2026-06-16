import { useParams, Link } from "react-router-dom";
import { useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
// import "@google/model-viewer";
import {
  OrbitControls,
  useGLTF,
  Environment,
  ContactShadows,
} from "@react-three/drei";

const PRODUCTS = [
  {
    id: 1,
    name: "Sofa Milano",
    price: 15000000,
    category: "Phòng khách",
    has3D: true,
    model3D: "/models/couch.glb",
    modelUSDZ: "/models/couch.usdz",
    description:
      "Sofa cao cấp phong cách Ý, chất liệu da thật, khung gỗ sồi nguyên khối. Thiết kế tối giản nhưng sang trọng, phù hợp với không gian phòng khách hiện đại.",
    attributes: {
      "Chất liệu": "Da thật, gỗ sồi",
      "Kích thước": "200 x 90 x 85 cm",
      "Màu sắc": "Đen, Trắng, Nâu",
      "Bảo hành": "24 tháng",
    },
  },
  {
    id: 2,
    name: "Bàn ăn gỗ sồi",
    price: 8500000,
    category: "Phòng ăn",
    has3D: true,
    model3D: "/models/couch.glb",
    modelUSDZ: "/models/couch.usdz",
    description:
      "Bàn ăn gỗ sồi tự nhiên, vân gỗ đẹp, bền chắc theo thời gian. Thiết kế đơn giản, dễ phối hợp với nhiều phong cách nội thất.",
    attributes: {
      "Chất liệu": "Gỗ sồi tự nhiên",
      "Kích thước": "160 x 80 x 75 cm",
      "Màu sắc": "Vàng sồi tự nhiên",
      "Bảo hành": "12 tháng",
    },
  },
];

function Model({ url }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={1.5} position={[0, -1, 0]} />;
}

function Viewer3D({ modelUrl }) {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [3, 2, 5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <Suspense fallback={null}>
          <Model url={modelUrl} />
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

// AR viewer dùng model-viewer — iOS tự dùng AR Quick Look
function ARViewer({ modelUrl, iosModelUrl }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 gap-4">
      <a
        href={iosModelUrl}
        rel="ar"
        className="bg-amber-900 text-white px-6 py-3 rounded-xl font-semibold"
      >
        Dat vao phong (AR)
      </a>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const product = PRODUCTS.find((p) => p.id === Number(id));
  const [mode, setMode] = useState("image"); // "image" | "3d" | "ar"

  if (!product) {
    return (
      <div className="text-center py-24 text-slate-400">
        <p className="text-lg">Không tìm thấy sản phẩm</p>
        <Link
          to="/san-pham"
          className="text-amber-800 hover:underline text-sm mt-2 block"
        >
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link to="/" className="hover:text-amber-800">
          Trang chủ
        </Link>
        <span>/</span>
        <Link to="/san-pham" className="hover:text-amber-800">
          Sản phẩm
        </Link>
        <span>/</span>
        <span className="text-slate-700">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Cột trái */}
        <div className="space-y-3">
          <div className="relative w-full h-96 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200">
            {mode === "3d" && product.has3D ? (
              <Viewer3D modelUrl={product.model3D} />
            ) : mode === "ar" && product.has3D ? (
              <ARViewer
                modelUrl={product.model3D}
                iosModelUrl={product.modelUSDZ}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-amber-50 to-slate-100 flex items-center justify-center text-slate-300">
                Ảnh sản phẩm
              </div>
            )}
          </div>

          {/* 3 nút toggle */}
          {product.has3D && (
            <div className="flex gap-2">
              <button
                onClick={() => setMode("image")}
                className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  mode === "image"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Ảnh
              </button>
              <button
                onClick={() => setMode("3d")}
                className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  mode === "3d"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Xem 3D
              </button>
              <button
                onClick={() => setMode("ar")}
                className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  mode === "ar"
                    ? "bg-amber-900 text-white border-amber-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Thử trong phòng
              </button>
            </div>
          )}
        </div>

        {/* Cột phải — giữ nguyên */}
        <div className="space-y-6">
          <div>
            <p className="text-sm text-amber-800 font-medium">
              {product.category}
            </p>
            <h1 className="text-3xl font-bold text-slate-900 mt-1">
              {product.name}
            </h1>
            <p className="text-2xl font-bold text-amber-900 mt-3">
              {product.price.toLocaleString("vi-VN")}₫
            </p>
          </div>
          <p className="text-slate-600 leading-relaxed text-sm">
            {product.description}
          </p>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-800 text-sm">
              Thông số sản phẩm
            </h3>
            <div className="rounded-xl border border-slate-100 overflow-hidden">
              {Object.entries(product.attributes).map(([key, value], i) => (
                <div
                  key={key}
                  className={`flex text-sm px-4 py-3 ${i % 2 === 0 ? "bg-slate-50" : "bg-white"}`}
                >
                  <span className="w-32 text-slate-500 flex-shrink-0">
                    {key}
                  </span>
                  <span className="text-slate-800 font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button className="flex-1 bg-amber-900 hover:bg-amber-800 text-white py-3 rounded-xl font-semibold transition-colors">
              Thêm vào giỏ hàng
            </button>
            <button className="px-5 py-3 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
              ♡
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
