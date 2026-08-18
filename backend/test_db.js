import { query, execute } from './config/db.js';

async function test() {
  try {
    const items = [
      { san_pham_id: 'SP000001', phan_loai_ten: 'Size M', so_luong_nhap: 10, gia_nhap: 1000 },
      { san_pham_id: 'SP000001', phan_loai_ten: 'Size M', so_luong_nhap: 20, gia_nhap: 2000 }
    ];
    let nccId = null;
    let nccTen = 'Test';
    let adminUser = 'admin';

    for (const item of items) {
      const sanPhamId = item.san_pham_id;
      const phanLoaiTen = item.phan_loai_ten || '';
      const soLuongNhap = Number(item.so_luong_nhap) || 0;
      const giaNhap = Number(item.gia_nhap) || 0;

      await execute(
        `INSERT INTO LichSuNhapHang (
          san_pham_id, phan_loai_ten, so_luong_nhap, so_luong_con_lai, 
          gia_nhap, nguoi_nhap, nha_cung_cap_id, nha_cung_cap_ten
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [sanPhamId, phanLoaiTen, soLuongNhap, soLuongNhap, giaNhap, adminUser, nccId, nccTen]
      );
      
      const products = await query('SELECT ton_kho, ds_phan_loai, gia FROM SanPham WHERE id = ?', [sanPhamId]);
      if (products.length === 0) continue;

      let dsPhanLoai = [];
      try {
        dsPhanLoai = products[0].ds_phan_loai ? (typeof products[0].ds_phan_loai === 'string' ? JSON.parse(products[0].ds_phan_loai) : products[0].ds_phan_loai) : [];
      } catch (e) {
        dsPhanLoai = [];
      }

      console.log(`Before update ${soLuongNhap}:`, dsPhanLoai);
      
      let optionIndex = -1;
      if (phanLoaiTen && Array.isArray(dsPhanLoai) && dsPhanLoai.length > 0) {
        optionIndex = dsPhanLoai.findIndex((pl, idx) => {
          const label = [
            ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
            ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
            ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
          ].filter(Boolean).join(' - ') || pl.ten || `Cấu hình ${idx + 1}`;
          return label === phanLoaiTen || pl.ten === phanLoaiTen || `Cấu hình ${idx + 1}` === phanLoaiTen;
        });
      }

      if (optionIndex !== -1) {
        const oldOptionStock = parseInt(dsPhanLoai[optionIndex].ton_kho || dsPhanLoai[optionIndex].so_luong_kho || 0, 10);
        dsPhanLoai[optionIndex].ton_kho = oldOptionStock + soLuongNhap;
        dsPhanLoai[optionIndex].so_luong_kho = oldOptionStock + soLuongNhap;
      }

      const oldBaseStock = parseInt(products[0].ton_kho || 0, 10);
      const newBaseStock = oldBaseStock + soLuongNhap;

      console.log(`After update ${soLuongNhap}:`, dsPhanLoai);
      await execute(
        'UPDATE SanPham SET ds_phan_loai = ?, ton_kho = ? WHERE id = ?',
        [JSON.stringify(dsPhanLoai), newBaseStock, sanPhamId]
      );
    }
    
    console.log("Done");
  } catch (e) {
    console.error(e);
  }
}
test();
