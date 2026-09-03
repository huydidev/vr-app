import { query, execute } from '../config/db.js';

// --- QUẢN LÝ NHÀ CUNG CẤP ---
export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await query('SELECT * FROM NhaCungCap ORDER BY id DESC');
    res.json(suppliers);
  } catch (error) {
    console.error('Lỗi lấy danh sách nhà cung cấp:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const createSupplier = async (req, res) => {
  try {
    const { ten, so_dien_thoai, email, dia_chi, ghi_chu } = req.body;
    if (!ten || !ten.trim()) {
      return res.status(400).json({ message: 'Tên nhà cung cấp không được để trống' });
    }
    const result = await execute(
      'INSERT INTO NhaCungCap (ten, so_dien_thoai, email, dia_chi, ghi_chu) VALUES (?, ?, ?, ?, ?)',
      [ten.trim(), so_dien_thoai || '', email || '', dia_chi || '', ghi_chu || '']
    );
    res.status(201).json({ message: 'Thêm nhà cung cấp thành công', id: result.lastID });
  } catch (error) {
    console.error('Lỗi thêm nhà cung cấp:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const { ten, so_dien_thoai, email, dia_chi, ghi_chu } = req.body;
    if (!ten || !ten.trim()) {
      return res.status(400).json({ message: 'Tên nhà cung cấp không được để trống' });
    }
    await execute(
      'UPDATE NhaCungCap SET ten = ?, so_dien_thoai = ?, email = ?, dia_chi = ?, ghi_chu = ? WHERE id = ?',
      [ten.trim(), so_dien_thoai || '', email || '', dia_chi || '', ghi_chu || '', id]
    );
    res.json({ message: 'Cập nhật nhà cung cấp thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật nhà cung cấp:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    await execute('DELETE FROM NhaCungCap WHERE id = ?', [id]);
    res.json({ message: 'Xóa nhà cung cấp thành công' });
  } catch (error) {
    console.error('Lỗi xóa nhà cung cấp:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// --- QUẢN LÝ LỊCH SỬ NHẬP HÀNG & NHẬP LÔ HÀNG ---
export const getImportHistory = async (req, res) => {
  try {
    const history = await query(`
      SELECT *
      FROM PhieuNhapHang 
      ORDER BY id DESC
    `);
    res.json(history);
  } catch (error) {
    console.error('Lỗi lấy danh sách phiếu nhập:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const getImportTicketDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const details = await query(`
      SELECT h.*, s.ten as san_pham_ten 
      FROM LichSuNhapHang h 
      LEFT JOIN SanPham s ON h.san_pham_id = s.id 
      WHERE h.phieu_nhap_id = ?
      ORDER BY h.id ASC
    `, [id]);
    res.json(details);
  } catch (error) {
    console.error('Lỗi lấy chi tiết phiếu nhập:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const createImportBatch = async (req, res) => {
  try {
    const { nha_cung_cap_id, nha_cung_cap_ten, ghi_chu, items } = req.body;
    const adminUser = req.user?.username || req.user?.ho_ten || 'admin';

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Vui lòng chọn ít nhất một sản phẩm để nhập hàng' });
    }

    let tongTien = 0;
    let tongSoLuong = 0;

    for (const item of items) {
      const soLuongNhap = Number(item.so_luong_nhap) || 0;
      const giaNhap = Number(item.gia_nhap) || 0;
      tongSoLuong += soLuongNhap;
      tongTien += (giaNhap * soLuongNhap);
    }

    // 1. Thêm vào bảng PhieuNhapHang
    const phieuNhapResult = await execute(
      'INSERT INTO PhieuNhapHang (nha_cung_cap_id, nha_cung_cap_ten, nguoi_nhap, tong_tien, tong_so_luong, ghi_chu) VALUES (?, ?, ?, ?, ?, ?)',
      [nha_cung_cap_id || null, nha_cung_cap_ten || '', adminUser, tongTien, tongSoLuong, ghi_chu || '']
    );
    const phieuNhapId = phieuNhapResult.lastID;

    for (const item of items) {
      const sanPhamId = item.san_pham_id;
      const phanLoaiTen = item.phan_loai_ten || '';
      const soLuongNhap = Number(item.so_luong_nhap) || 0;
      const giaNhap = Number(item.gia_nhap) || 0;

      if (!sanPhamId || soLuongNhap <= 0) continue;

      // 2. Thêm vào bảng LichSuNhapHang
      await execute(
        `INSERT INTO LichSuNhapHang (
          phieu_nhap_id, san_pham_id, phan_loai_ten, so_luong_nhap, so_luong_con_lai, 
          gia_nhap, nguoi_nhap, nha_cung_cap_id, nha_cung_cap_ten
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [phieuNhapId, sanPhamId, phanLoaiTen, soLuongNhap, soLuongNhap, giaNhap, adminUser, nha_cung_cap_id || null, nha_cung_cap_ten || '']
      );

      // 2. Lấy thông tin sản phẩm và giá bán hiện tại để ghi vào LichSuGia & cập nhật tồn kho
      const products = await query('SELECT ton_kho, ds_phan_loai, gia FROM SanPham WHERE id = ?', [sanPhamId]);
      if (products.length === 0) continue;

      let dsPhanLoai = [];
      try {
        dsPhanLoai = products[0].ds_phan_loai ? (typeof products[0].ds_phan_loai === 'string' ? JSON.parse(products[0].ds_phan_loai) : products[0].ds_phan_loai) : [];
      } catch (e) {
        dsPhanLoai = [];
      }

      let giaBan = products[0].gia || 0;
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
        if (optionIndex !== -1 && dsPhanLoai[optionIndex].gia) {
          giaBan = dsPhanLoai[optionIndex].gia;
        }
      }

      let giaNhapCu = 0;
      const oldImportRows = await query(
        'SELECT gia_nhap FROM LichSuNhapHang WHERE san_pham_id = ? AND (phan_loai_ten = ? OR phan_loai_ten IS NULL) ORDER BY id DESC LIMIT 1',
        [sanPhamId, phanLoaiTen]
      );
      if (oldImportRows.length > 0) {
        giaNhapCu = oldImportRows[0].gia_nhap || 0;
      }

      await execute(
        'INSERT INTO LichSuGia (san_pham_id, gia_nhap_cu, gia_nhap_moi, gia_ban_cu, gia_ban_moi, nguoi_doi, phan_loai_ten) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [sanPhamId, giaNhapCu, giaNhap, giaBan, giaBan, adminUser, phanLoaiTen]
      );

      // 2.5 Sinh mã cá thể (sanphamcuthe) cho lô hàng
      const timestamp = new Date().getTime();
      const uniqueSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      for (let i = 0; i < soLuongNhap; i++) {
        const maCaThe = `${sanPhamId}-${timestamp}-${uniqueSuffix}-${(i + 1).toString().padStart(3, '0')}`;
        await execute(
          'INSERT INTO sanphamcuthe (ma, san_pham_id) VALUES (?, ?)',
          [maCaThe, sanPhamId]
        );
      }

      // 3. Cập nhật số lượng kho trong ds_phan_loai và SanPham
      if (optionIndex !== -1) {
        const oldOptionStock = parseInt(dsPhanLoai[optionIndex].ton_kho || dsPhanLoai[optionIndex].so_luong_kho || 0, 10);
        dsPhanLoai[optionIndex].ton_kho = oldOptionStock + soLuongNhap;
        dsPhanLoai[optionIndex].so_luong_kho = oldOptionStock + soLuongNhap;
        if (giaNhap > 0) {
          dsPhanLoai[optionIndex].gia_nhap = giaNhap;
        }
      }

      const oldBaseStock = parseInt(products[0].ton_kho || 0, 10);
      const newBaseStock = oldBaseStock + soLuongNhap;

      await execute(
        'UPDATE SanPham SET ds_phan_loai = ?, ton_kho = ? WHERE id = ?',
        [JSON.stringify(dsPhanLoai), newBaseStock, sanPhamId]
      );
    }

    res.status(201).json({ message: 'Nhập lô hàng mới thành công' });
  } catch (error) {
    console.error('Lỗi nhập lô hàng:', error);
    res.status(500).json({ message: 'Lỗi server khi nhập lô hàng' });
  }
};
