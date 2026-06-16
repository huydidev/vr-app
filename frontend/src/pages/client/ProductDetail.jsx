import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import { btn, card, text, table, nav } from "@/theme";
import Viewer3D from "@/components/product/Viewer3d";
import ARViewer from "@/components/product/Arviewer";
import ModeToggle from "@/components/product/Modetoggle";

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

function ViewerPanel({ mode, product }) {
  if (mode === "3d" && product.has3D) {
    return <Viewer3D modelUrl={product.model3D} />;
  }
  if (mode === "ar" && product.has3D) {
    return <ARViewer iosModelUrl={product.modelUSDZ} />;
  }
  return (
    <div className="w-full h-full bg-gradient-to-br from-amber-50 to-slate-100 flex items-center justify-center text-slate-300">
      Ảnh sản phẩm
    </div>
  );
}

function AttributeTable({ attributes }) {
  return (
    <div className="space-y-2">
      <h3 className={`${text.h3} text-sm`}>Thông số sản phẩm</h3>
      <div className={table.wrapper}>
        {Object.entries(attributes).map(([key, value], i) => (
          <div key={key} className={i % 2 === 0 ? table.rowEven : table.rowOdd}>
            <span className={`${table.cell} w-32`}>{key}</span>
            <span className={table.value}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const product = PRODUCTS.find((p) => p.id === Number(id));
  const [mode, setMode] = useState("image");
  if (!product) {
    return (
      <div className="text-center py-24 text-slate-400">
        <p className="text-lg">Không tìm thấy sản phẩm</p>
        <Link to="/san-pham" className={`${nav.link} text-sm mt-2 block`}>
          Quay lại danh sách
        </Link>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <nav className="flex items-center gap-2 text-sm text-slate-400">
        <Link to="/" className={nav.link}>
          Trang chủ
        </Link>
        <span>/</span>
        <Link to="/san-pham" className={nav.link}>
          Sản phẩm
        </Link>
        <span>/</span>
        <span className="text-slate-700">{product.name}</span>
      </nav>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-3">
          <div className={`relative w-full h-96 overflow-hidden ${card.base}`}>
            <ViewerPanel mode={mode} product={product} />
          </div>
          {product.has3D && <ModeToggle mode={mode} onChange={setMode} />}
        </div>
        <div className="space-y-6">
          <div>
            <p className={`${text.accent} text-sm`}>{product.category}</p>
            <h1 className={`${text.h1} mt-1`}>{product.name}</h1>
            <p className={`${text.price} mt-3`}>
              {product.price.toLocaleString("vi-VN")}đ
            </p>
          </div>
          <p className={text.body}>{product.description}</p>
          <AttributeTable attributes={product.attributes} />
          <div className="flex gap-3 pt-2">
            <button className={`${btn.primary} flex-1 py-3`}>
              Thêm vào giỏ hàng
            </button>
            <button className={btn.icon}>♡</button>
          </div>
        </div>
      </div>
    </div>
  );
}
