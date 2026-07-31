import fetch from 'node-fetch';

async function test() {
  const res = await fetch('http://localhost:5000/api/products');
  const products = await res.json();
  console.log("Tổng sản phẩm:", products.length);
  
  const discounted = products.filter(p => p.gia_khuyen_mai);
  console.log("Sản phẩm có khuyến mãi:", discounted.length);
  if (discounted.length > 0) {
    console.log(discounted[0].ten, "Giá:", discounted[0].gia, "Khuyến mãi:", discounted[0].gia_khuyen_mai, "Thông tin:", discounted[0].thong_tin_khuyen_mai);
  }

  const promosRes = await fetch('http://localhost:5000/api/promotions/public');
  const promos = await promosRes.json();
  console.log("\nKhuyến mãi public:", promos);
}

test();
