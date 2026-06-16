import { Link } from "react-router-dom";
import { card, text } from "@/theme";
import { useState } from "react";
const PRODUCTS = [
  {
    id: 1,
    name: "Sofa Milano",
    price: 15000000,
    category: "Phòng khách",
    thumbnail: "public/ptc/images.jpg",
    has3D: true,
  },
  {
    id: 2,
    name: "Bàn ăn gỗ sồi",
    price: 8500000,
    category: "Phòng ăn",
    thumbnail: "/images/table.jpg",
    has3D: true,
  },
  {
    id: 3,
    name: "Giường ngủ Bắc Âu",
    price: 12000000,
    category: "Phòng ngủ",
    thumbnail: "/images/bed.jpg",
    has3D: false,
  },
  {
    id: 4,
    name: "Kệ sách gỗ thông",
    price: 4500000,
    category: "Phòng khách",
    thumbnail: "/images/shelf.jpg",
    has3D: false,
  },
  {
    id: 5,
    name: "Ghế văn phòng ergonomic",
    price: 6800000,
    category: "Phòng làm việc",
    thumbnail: "/images/chair.jpg",
    has3D: true,
  },
  {
    id: 6,
    name: "Tủ quần áo 4 cánh",
    price: 18000000,
    category: "Phòng ngủ",
    thumbnail: "/images/wardrobe.jpg",
    has3D: false,
  },
];

const CATEGORIES = ["Tất cả", ...new Set(PRODUCTS.map((p) => p.category))];

export default function ProductList() {
  const [activeCategory, setActiveCategory] = useState("Tất cả");
  const filtered =
    activeCategory === "Tất cả"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium tracking-widest text-amber-700 uppercase mb-1">
            Bộ sưu tập
          </p>
          <h1 className={text.h1}>Sản phẩm</h1>
          <p className={text.caption}>{PRODUCTS.length} sản phẩm</p>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors duration-150 ${activeCategory === cat ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((product) => (
          <Link
            key={product.id}
            to={`/san-pham/${product.id}`}
            className={`${card.hover} group flex flex-col overflow-hidden`}
          >
            <div className="relative w-full aspect-4/3 bg-linear-to-br from-amber-50 to-slate-100 overflow-hidden ">
              {product.thumbnail && (
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              )}
              {product.has3D && (
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-900/80 text-white backdrop-blur-sm">
                  3D AR
                </span>
              )}
            </div>
            <div className="p-4 flex flex-col gap-0.5 flex-1">
              <p className="text-xs text-amber-700 font-medium">
                {product.category}
              </p>
              <div className="flex items-end justify-between gap-2 mt-1">
                <h3 className="text-slate-900 font-semibold text-base leading-snug group-hover:text-amber-800 transition-colors">
                  {product.name}
                </h3>
                <p className="text-sm font-bold text-slate-900 whitespace-nowrap shrink-0">
                  {product.price.toLocaleString("vi-VN")}
                  <span className="text-xs font-normal text-slate-500">đ</span>
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
