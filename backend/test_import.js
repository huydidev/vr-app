import fetch from 'node-fetch';

async function test() {
  try {
    const res = await fetch('http://localhost:5000/api/imports/batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nha_cung_cap_id: null,
        nha_cung_cap_ten: 'Test',
        items: [
          { san_pham_id: 'SP000001', phan_loai_ten: '', so_luong_nhap: 10, gia_nhap: 1000 },
          { san_pham_id: 'SP000001', phan_loai_ten: '', so_luong_nhap: 20, gia_nhap: 2000 }
        ]
      })
    });
    console.log(res.status);
    const data = await res.text();
    console.log(data);
  } catch (e) {
    console.error(e);
  }
}
test();
