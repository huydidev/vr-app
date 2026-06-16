import { Link } from "react-router-dom";

const PRODUCTS = [
  {
    id: 1,
    name: "Sofa Milano",
    price: 15000000,
    category: "Phòng khách",
    thumbnail: "/images/sofa.jpg",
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

export default function ProductList() {
  return (
    <div>
      <div>
        <div>
          <h1>San pham</h1>
          <p>{PRODUCTS.length} san pham</p>
        </div>
      </div>
      <div>
        {PRODUCTS.map((product) => (
          <Link key={product.id} to={`/san-pham/${product.id}`}>
            <div>
              <div>ANH SAN PHAM</div>
              {product.has3D && <div>Xem 3D</div>}
            </div>
            <div>
              <p>{product.category}</p>
              <h3>{product.name}</h3>
              <p>{product.price.toLocaleString("vi-VN")}đ</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
