import { query, execute } from '../config/db.js';

// Hàm tạo mã Sản phẩm ngẫu nhiên (SP000001)
const generateProductId = async () => {
  const products = await query('SELECT id FROM SanPham ORDER BY id DESC LIMIT 1');
  if (products.length === 0) return 'SP000001';
  
  const lastId = products[0].id; // vd: SP000001
  const numberPart = parseInt(lastId.substring(2), 10);
  const nextNumber = numberPart + 1;
  return `SP${nextNumber.toString().padStart(6, '0')}`;
};

const cleanLabel = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/Size:\s*/gi, '')
    .replace(/Màu:\s*/gi, '')
    .replace(/Chất liệu:\s*/gi, '')
    .replace(/Vật liệu:\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
};

const computeBasePriceFromOptions = (p) => {
  if (!p) return p;
  let dsPhanLoai = [];
  try {
    dsPhanLoai = p.ds_phan_loai ? (typeof p.ds_phan_loai === 'string' ? JSON.parse(p.ds_phan_loai) : p.ds_phan_loai) : [];
  } catch (e) {
    dsPhanLoai = [];
  }
  if (Array.isArray(dsPhanLoai) && dsPhanLoai.length > 0) {
    const positivePrices = dsPhanLoai
      .map(pl => Number(pl.gia) || 0)
      .filter(price => price > 0);
    if (positivePrices.length > 0) {
      p.gia = Math.min(...positivePrices);
    }
  }
  return p;
};

const findOptionIndex = (dsPhanLoai, phan_loai_ten) => {
  if (!dsPhanLoai || !Array.isArray(dsPhanLoai) || !phan_loai_ten) return -1;
  const target = cleanLabel(phan_loai_ten);
  return dsPhanLoai.findIndex((pl, idx) => {
    const labelSimple = [
      ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
      ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
      ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
    ].join(' - ');

    const defaultLabel = `Cấu hình ${idx + 1}`;
    const cleanedSimple = cleanLabel(labelSimple);
    const cleanedDefault = cleanLabel(defaultLabel);
    const cleanedTen = cleanLabel(pl.ten);

    return cleanedSimple === target || cleanedDefault === target || cleanedTen === target ||
           cleanedSimple.includes(target) || target.includes(cleanedSimple);
  });
};

const enrichProductWithLatestImportPrices = async (prod) => {
  if (!prod || !prod.id) return prod;
  try {
    const importHistory = await query(
      'SELECT phan_loai_ten, gia_nhap FROM LichSuNhapHang WHERE san_pham_id = ? ORDER BY id DESC',
      [prod.id]
    );
    if (importHistory.length > 0) {
      const latestBase = importHistory.find(h => !h.phan_loai_ten || h.phan_loai_ten === 'Mặc định' || h.phan_loai_ten === '');
      if (latestBase && latestBase.gia_nhap !== undefined && latestBase.gia_nhap !== null && latestBase.gia_nhap !== '') {
        prod.gia_nhap = Number(latestBase.gia_nhap);
      } else if (importHistory[0].gia_nhap !== undefined && importHistory[0].gia_nhap !== null && importHistory[0].gia_nhap !== '') {
        prod.gia_nhap = Number(importHistory[0].gia_nhap);
      }

      if (Array.isArray(prod.ds_phan_loai) && prod.ds_phan_loai.length > 0) {
        for (let idx = 0; idx < prod.ds_phan_loai.length; idx++) {
          const pl = prod.ds_phan_loai[idx];
          const labelSimple = [
            ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
            ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
            ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
          ].join(' - ');

          const defaultLabel = `Cấu hình ${idx + 1}`;
          const targetCleaned = cleanLabel(labelSimple || defaultLabel || pl.ten);

          const latestOptHistory = importHistory.find(h => {
            if (!h.phan_loai_ten) return false;
            const hCleaned = cleanLabel(h.phan_loai_ten);
            return hCleaned === targetCleaned || hCleaned === cleanLabel(defaultLabel) ||
                   hCleaned.includes(targetCleaned) || targetCleaned.includes(hCleaned);
          });

          if (latestOptHistory && latestOptHistory.gia_nhap !== undefined && latestOptHistory.gia_nhap !== null && latestOptHistory.gia_nhap !== '') {
            pl.gia_nhap = Number(latestOptHistory.gia_nhap);
          } else if (pl.gia_nhap === undefined || pl.gia_nhap === null || pl.gia_nhap === 0 || pl.gia_nhap === '') {
            if (prod.gia_nhap !== undefined && prod.gia_nhap !== null && prod.gia_nhap !== '') {
              pl.gia_nhap = Number(prod.gia_nhap);
            }
          }
        }
      }
    }
  } catch (err) {
    console.error('Lỗi khi enrich giá nhập:', err);
  }
  return prod;
};

// GET /api/products
export const getAllProducts = async (req, res) => {
  try {
    const searchQuery = req.query.q || '';
    let products;
    if (searchQuery) {
      products = await query('SELECT * FROM SanPham WHERE ten LIKE ? ORDER BY thoi_gian_tao DESC', [`%${searchQuery}%`]);
    } else {
      products = await query('SELECT * FROM SanPham ORDER BY thoi_gian_tao DESC');
    }
    const today = new Date().toISOString().split('T')[0];
    const promos = await query(`
      SELECT ap_dung_cho_danh_muc, giam_gia, giam_toi_da, noi_dung, ngay_bat_dau, dieu_kien_san_pham 
      FROM KhuyenMai 
      WHERE (so_luong IS NULL OR so_luong >= 0)
      AND (ngay_het_han IS NULL OR ngay_het_han >= ?)
      AND (ngay_bat_dau IS NULL OR ngay_bat_dau = '' OR ngay_bat_dau <= ?)
    `, [today, today]);

    // Parse JSON ds_hinh_anh and apply promo
    const formattedProducts = products.map(p => {
      computeBasePriceFromOptions(p);
      let max_discount_amount = 0;
      let phan_tram_giam = 0;
      for (const promo of promos) {
        if (!promo.ap_dung_cho_danh_muc || promo.ap_dung_cho_danh_muc === p.danh_muc) {
          if (promo.dieu_kien_san_pham && p.gia < promo.dieu_kien_san_pham) {
            continue;
          }
          let discount_amount = p.gia * promo.giam_gia / 100;
          if (promo.giam_toi_da > 0 && discount_amount > promo.giam_toi_da) {
            discount_amount = promo.giam_toi_da;
          }
          if (discount_amount > max_discount_amount) {
            max_discount_amount = discount_amount;
            phan_tram_giam = promo.giam_gia;
            p.thong_tin_khuyen_mai = promo.noi_dung;
          }
        }
      }

      try { p.ds_hinh_anh = p.ds_hinh_anh ? JSON.parse(p.ds_hinh_anh) : []; } catch(e) { p.ds_hinh_anh = []; }
      try { p.ds_kich_thuoc = p.ds_kich_thuoc ? JSON.parse(p.ds_kich_thuoc) : []; } catch(e) { p.ds_kich_thuoc = []; }
      try { p.ds_mau_sac = p.ds_mau_sac ? JSON.parse(p.ds_mau_sac) : []; } catch(e) { p.ds_mau_sac = []; }
      try { p.ds_chat_lieu = p.ds_chat_lieu ? JSON.parse(p.ds_chat_lieu) : []; } catch(e) { p.ds_chat_lieu = []; }
      try { p.ds_phan_loai = p.ds_phan_loai ? JSON.parse(p.ds_phan_loai) : []; } catch(e) { p.ds_phan_loai = []; }

      return {
        ...p,
        phan_tram_giam_gia: max_discount_amount > 0 ? phan_tram_giam : null,
        gia_khuyen_mai: max_discount_amount > 0 ? p.gia - max_discount_amount : null
      };
    });

    await Promise.all(formattedProducts.map(p => enrichProductWithLatestImportPrices(p)));
    
    res.json(formattedProducts);
  } catch (error) {
    console.error('Lỗi lấy danh sách sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/products/categories
export const getCategories = async (req, res) => {
  try {
    const rows = await query('SELECT DISTINCT danh_muc FROM SanPham WHERE danh_muc IS NOT NULL AND danh_muc != ""');
    res.json(rows.map(r => r.danh_muc));
  } catch (error) {
    console.error('Lỗi lấy danh mục:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const products = await query('SELECT * FROM SanPham WHERE id = ?', [id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    
    const product = products[0];
    try { product.ds_hinh_anh = product.ds_hinh_anh ? JSON.parse(product.ds_hinh_anh) : []; } catch(e) { product.ds_hinh_anh = []; }
    try { product.ds_kich_thuoc = product.ds_kich_thuoc ? JSON.parse(product.ds_kich_thuoc) : []; } catch(e) { product.ds_kich_thuoc = []; }
    try { product.ds_mau_sac = product.ds_mau_sac ? JSON.parse(product.ds_mau_sac) : []; } catch(e) { product.ds_mau_sac = []; }
    try { product.ds_chat_lieu = product.ds_chat_lieu ? JSON.parse(product.ds_chat_lieu) : []; } catch(e) { product.ds_chat_lieu = []; }
    try { product.ds_phan_loai = product.ds_phan_loai ? JSON.parse(product.ds_phan_loai) : []; } catch(e) { product.ds_phan_loai = []; }
    computeBasePriceFromOptions(product);

    // Kiểm tra KM
    const today = new Date().toISOString().split('T')[0];
    const promos = await query(`
      SELECT ap_dung_cho_danh_muc, giam_gia, giam_toi_da, noi_dung, ngay_bat_dau, dieu_kien_san_pham 
      FROM KhuyenMai 
      WHERE (so_luong IS NULL OR so_luong >= 0)
      AND (ngay_het_han IS NULL OR ngay_het_han >= ?)
      AND (ngay_bat_dau IS NULL OR ngay_bat_dau = '' OR ngay_bat_dau <= ?)
    `, [today, today]);
    
    let max_discount_amount = 0;
    let phan_tram_giam = 0;
    let giam_toi_da_info = 0;
    for (const promo of promos) {
      if (!promo.ap_dung_cho_danh_muc || promo.ap_dung_cho_danh_muc === product.danh_muc) {
        if (promo.dieu_kien_san_pham && product.gia < promo.dieu_kien_san_pham) {
          continue;
        }
        let discount_amount = product.gia * promo.giam_gia / 100;
        if (promo.giam_toi_da > 0 && discount_amount > promo.giam_toi_da) {
          discount_amount = promo.giam_toi_da;
        }
        if (discount_amount > max_discount_amount) {
          max_discount_amount = discount_amount;
          phan_tram_giam = promo.giam_gia;
          product.thong_tin_khuyen_mai = promo.noi_dung;
          giam_toi_da_info = promo.giam_toi_da || 0;
        }
      }
    }
    
    if (max_discount_amount > 0) {
      product.phan_tram_giam_gia = phan_tram_giam;
      product.gia_khuyen_mai = product.gia - max_discount_amount;
      product.giam_toi_da = giam_toi_da_info;
    }

    await enrichProductWithLatestImportPrices(product);

    res.json(product);
  } catch (error) {
    console.error('Lỗi lấy chi tiết sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/products (Admin Only)
export const createProduct = async (req, res) => {
  try {
    // Chỉ Admin mới được thêm
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { ten, mo_ta, gia_nhap, gia, danh_muc, loai_san_pham, hinh_anh_url, has_3d, mo_hinh_url, ios_mo_hinh_url, ton_kho, bao_hanh, ds_hinh_anh, ds_kich_thuoc, ds_mau_sac, ds_chat_lieu, ds_phan_loai } = req.body;
    
    if (!ten) {
      return res.status(400).json({ message: 'Vui lòng nhập tên sản phẩm' });
    }

    const importPrice = 0;
    const initialPrice = 0;
    const dsHinhAnhStr = Array.isArray(ds_hinh_anh) ? JSON.stringify(ds_hinh_anh) : '[]';
    
    const dsKichThuocStr = Array.isArray(ds_kich_thuoc) ? JSON.stringify(ds_kich_thuoc) : '[]';
    const dsMauSacStr = Array.isArray(ds_mau_sac) ? JSON.stringify(ds_mau_sac) : '[]';
    const dsChatLieuStr = Array.isArray(ds_chat_lieu) ? JSON.stringify(ds_chat_lieu) : '[]';
    
    // Set ton_kho = 0, gia = 0, gia_nhap = 0 for all variants initially
    const cleanedPhanLoai = Array.isArray(ds_phan_loai) ? ds_phan_loai.map(pl => ({
      ...pl,
      gia_nhap: 0,
      gia: 0,
      ton_kho: 0
    })) : [];
    const dsPhanLoaiStr = JSON.stringify(cleanedPhanLoai);

    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      const newId = await generateProductId();
      await execute(
        'INSERT INTO SanPham (id, ten, mo_ta, gia_nhap, gia, danh_muc, loai_san_pham, hinh_anh_url, has_3d, mo_hinh_url, ios_mo_hinh_url, ton_kho, bao_hanh, ds_hinh_anh, ds_kich_thuoc, ds_mau_sac, ds_chat_lieu, ds_phan_loai) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [newId, ten, mo_ta || '', importPrice, initialPrice, danh_muc || 'Khác', loai_san_pham || '', hinh_anh_url || '', has_3d ? 1 : 0, mo_hinh_url || '', ios_mo_hinh_url || '', 0, bao_hanh !== undefined ? bao_hanh : 0, dsHinhAnhStr, dsKichThuocStr, dsMauSacStr, dsChatLieuStr, dsPhanLoaiStr]
      );
      await execute('COMMIT');
      res.status(201).json({ message: 'Thêm sản phẩm thành công', id: newId });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }

  } catch (error) {
    console.error('Lỗi thêm sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/products/:id (Admin Only)
export const updateProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    const { ten, mo_ta, gia_nhap, gia, danh_muc, loai_san_pham, hinh_anh_url, has_3d, mo_hinh_url, ios_mo_hinh_url, ton_kho, nhap_them_ton_kho, bao_hanh, ds_hinh_anh, ds_kich_thuoc, ds_mau_sac, ds_chat_lieu, ds_phan_loai } = req.body;

    const products = await query('SELECT * FROM SanPham WHERE id = ?', [id]);
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    const oldPrice = products[0].gia;
    const oldImportPrice = products[0].gia_nhap !== undefined ? products[0].gia_nhap : 0;
    
    const newPrice = gia !== undefined ? parseInt(gia, 10) : oldPrice;
    const newImportPrice = gia_nhap !== undefined ? parseInt(gia_nhap, 10) : oldImportPrice;

    // Tính toán Tồn kho mới
    let newTonKho = products[0].ton_kho !== undefined ? products[0].ton_kho : 10;
    if (nhap_them_ton_kho !== undefined && nhap_them_ton_kho !== '') {
      newTonKho += parseInt(nhap_them_ton_kho, 10);
    } else if (ton_kho !== undefined) {
      newTonKho = parseInt(ton_kho, 10);
    }

    const dsHinhAnhStr = Array.isArray(ds_hinh_anh) ? JSON.stringify(ds_hinh_anh) : products[0].ds_hinh_anh;
    const dsKichThuocStr = ds_kich_thuoc !== undefined ? (Array.isArray(ds_kich_thuoc) ? JSON.stringify(ds_kich_thuoc) : ds_kich_thuoc) : products[0].ds_kich_thuoc;
    const dsMauSacStr = ds_mau_sac !== undefined ? (Array.isArray(ds_mau_sac) ? JSON.stringify(ds_mau_sac) : ds_mau_sac) : products[0].ds_mau_sac;
    const dsChatLieuStr = ds_chat_lieu !== undefined ? (Array.isArray(ds_chat_lieu) ? JSON.stringify(ds_chat_lieu) : ds_chat_lieu) : products[0].ds_chat_lieu;
    const dsPhanLoaiStr = ds_phan_loai !== undefined ? (Array.isArray(ds_phan_loai) ? JSON.stringify(ds_phan_loai) : ds_phan_loai) : products[0].ds_phan_loai;

    let computedPrice = newPrice;
    if (Array.isArray(ds_phan_loai) && ds_phan_loai.length > 0) {
      const positivePrices = ds_phan_loai.map(pl => Number(pl.gia) || 0).filter(p => p > 0);
      if (positivePrices.length > 0) {
        computedPrice = Math.min(...positivePrices);
      }
    }

    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      await execute(
        'UPDATE SanPham SET ten = ?, mo_ta = ?, gia_nhap = ?, gia = ?, danh_muc = ?, loai_san_pham = ?, hinh_anh_url = ?, has_3d = ?, mo_hinh_url = ?, ios_mo_hinh_url = ?, ton_kho = ?, bao_hanh = ?, ds_hinh_anh = ?, ds_kich_thuoc = ?, ds_mau_sac = ?, ds_chat_lieu = ?, ds_phan_loai = ? WHERE id = ?',
        [
          ten || products[0].ten,
          mo_ta !== undefined ? mo_ta : products[0].mo_ta,
          newImportPrice,
          computedPrice,
          danh_muc || products[0].danh_muc,
          loai_san_pham !== undefined ? loai_san_pham : products[0].loai_san_pham,
          hinh_anh_url !== undefined ? hinh_anh_url : products[0].hinh_anh_url,
          has_3d !== undefined ? (has_3d ? 1 : 0) : products[0].has_3d,
          mo_hinh_url !== undefined ? mo_hinh_url : products[0].mo_hinh_url,
          ios_mo_hinh_url !== undefined ? ios_mo_hinh_url : products[0].ios_mo_hinh_url,
          newTonKho,
          bao_hanh !== undefined ? bao_hanh : (products[0].bao_hanh !== undefined ? products[0].bao_hanh : 0),
          dsHinhAnhStr,
          dsKichThuocStr,
          dsMauSacStr,
          dsChatLieuStr,
          dsPhanLoaiStr,
          id
        ]
      );

      // Nếu giá bán HOẶC giá nhập thay đổi, ghi log
      if (oldPrice !== newPrice || oldImportPrice !== newImportPrice) {
        await execute(
          'INSERT INTO LichSuGia (san_pham_id, gia_nhap_cu, gia_nhap_moi, gia_ban_cu, gia_ban_moi, nguoi_doi) VALUES (?, ?, ?, ?, ?, ?)',
          [id, oldImportPrice, newImportPrice, oldPrice, newPrice, req.user.username || 'admin']
        );
      }

      await execute('COMMIT');
      res.json({ message: 'Cập nhật sản phẩm thành công' });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }
  } catch (error) {
    console.error('Lỗi cập nhật sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/products/:id (Admin Only)
export const deleteProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    
    const products = await query('SELECT * FROM SanPham WHERE id = ?', [id]);
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    await execute('DELETE FROM SanPham WHERE id = ?', [id]);
    res.json({ message: 'Xoá sản phẩm thành công' });
  } catch (error) {
    console.error('Lỗi xoá sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/products/:id/price-history
export const getProductPriceHistory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    const history = await query('SELECT * FROM LichSuGia WHERE san_pham_id = ? ORDER BY thoi_gian DESC', [id]);
    
    res.json(history);
  } catch (error) {
    console.error('Lỗi lấy lịch sử giá:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/products/:id/price
export const updateProductPrice = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    const { gia_nhap, gia, phan_loai_ten } = req.body;

    const products = await query('SELECT gia_nhap, gia, ds_phan_loai FROM SanPham WHERE id = ?', [id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    let dsPhanLoai = [];
    try {
      dsPhanLoai = products[0].ds_phan_loai ? JSON.parse(products[0].ds_phan_loai) : [];
    } catch (e) {
      dsPhanLoai = [];
    }

    let oldPrice = 0;
    let oldImportPrice = 0;
    
    // Tìm cấu hình (nếu có truyền phan_loai_ten)
    if (phan_loai_ten) {
      const optionIndex = findOptionIndex(dsPhanLoai, phan_loai_ten);

      if (optionIndex === -1) {
        return res.status(400).json({ message: 'Không tìm thấy cấu hình này' });
      }

      oldPrice = dsPhanLoai[optionIndex].gia !== undefined ? dsPhanLoai[optionIndex].gia : 0;
      oldImportPrice = dsPhanLoai[optionIndex].gia_nhap !== undefined ? dsPhanLoai[optionIndex].gia_nhap : 0;
    } else {
      oldPrice = products[0].gia;
      oldImportPrice = products[0].gia_nhap !== undefined ? products[0].gia_nhap : 0;
    }
    
    let newPrice = oldPrice;
    let newImportPrice = oldImportPrice;

    if (gia !== undefined) newPrice = parseInt(gia, 10);
    if (gia_nhap !== undefined) newImportPrice = parseInt(gia_nhap, 10);

    if (oldPrice === newPrice && oldImportPrice === newImportPrice) {
      return res.status(400).json({ message: 'Giá không có gì thay đổi' });
    }

    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      if (phan_loai_ten) {
        const optionIndex = findOptionIndex(dsPhanLoai, phan_loai_ten);
        if (optionIndex !== -1) {
          dsPhanLoai[optionIndex].gia = newPrice;
          dsPhanLoai[optionIndex].gia_nhap = newImportPrice;
          const positivePrices = dsPhanLoai.map(pl => Number(pl.gia) || 0).filter(p => p > 0);
          if (positivePrices.length > 0) {
            const minPrice = Math.min(...positivePrices);
            await execute('UPDATE SanPham SET ds_phan_loai = ?, gia = ? WHERE id = ?', [JSON.stringify(dsPhanLoai), minPrice, id]);
          } else {
            await execute('UPDATE SanPham SET ds_phan_loai = ? WHERE id = ?', [JSON.stringify(dsPhanLoai), id]);
          }
        }
      } else {
        await execute('UPDATE SanPham SET gia_nhap = ?, gia = ? WHERE id = ?', [newImportPrice, newPrice, id]);
      }
      
      await execute(
        'INSERT INTO LichSuGia (san_pham_id, gia_nhap_cu, gia_nhap_moi, gia_ban_cu, gia_ban_moi, nguoi_doi, phan_loai_ten) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, oldImportPrice, newImportPrice, oldPrice, newPrice, req.user.username || 'admin', phan_loai_ten || '']
      );
      await execute('COMMIT');
      res.json({ message: 'Cập nhật giá thành công' });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }

  } catch (error) {
    console.error('Lỗi cập nhật nhanh giá sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/products/:id/stock-history
export const getProductStockHistory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const history = await query('SELECT * FROM LichSuNhapHang WHERE san_pham_id = ? ORDER BY thoi_gian DESC', [id]);
    res.json(history);
  } catch (error) {
    console.error('Lỗi lấy lịch sử nhập hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/products/:id/add-stock
export const addProductStock = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    const { phan_loai_ten, so_luong, gia_nhap } = req.body;
    
    if (!so_luong || isNaN(so_luong) || parseInt(so_luong, 10) <= 0) {
      return res.status(400).json({ message: 'Số lượng nhập không hợp lệ' });
    }
    
    let parsedGiaNhap = 0;
    if (gia_nhap) {
      parsedGiaNhap = parseInt(gia_nhap, 10);
      if (isNaN(parsedGiaNhap) || parsedGiaNhap < 0) {
        return res.status(400).json({ message: 'Giá nhập không hợp lệ' });
      }
    }

    const qty = parseInt(so_luong, 10);
    const products = await query('SELECT ton_kho, ds_phan_loai FROM SanPham WHERE id = ?', [id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    let dsPhanLoai = [];
    try {
      dsPhanLoai = products[0].ds_phan_loai ? JSON.parse(products[0].ds_phan_loai) : [];
    } catch (e) {
      dsPhanLoai = [];
    }
    
    let baseStock = products[0].ton_kho || 0;

    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      if (phan_loai_ten) {
        const optionIndex = findOptionIndex(dsPhanLoai, phan_loai_ten);
        
        if (optionIndex !== -1) {
          const oldOptionStock = dsPhanLoai[optionIndex].ton_kho ? parseInt(dsPhanLoai[optionIndex].ton_kho, 10) : 0;
          dsPhanLoai[optionIndex].ton_kho = oldOptionStock + qty;
          if (parsedGiaNhap > 0) {
            dsPhanLoai[optionIndex].gia_nhap = parsedGiaNhap;
          }
        }
      }
      
      baseStock += qty;

      if (parsedGiaNhap > 0) {
        await execute('UPDATE SanPham SET ds_phan_loai = ?, ton_kho = ?, gia_nhap = ? WHERE id = ?', [JSON.stringify(dsPhanLoai), baseStock, parsedGiaNhap, id]);
      } else {
        await execute('UPDATE SanPham SET ds_phan_loai = ?, ton_kho = ? WHERE id = ?', [JSON.stringify(dsPhanLoai), baseStock, id]);
      }
      
      const insertResult = await execute(
        'INSERT INTO LichSuNhapHang (san_pham_id, phan_loai_ten, so_luong_nhap, so_luong_con_lai, gia_nhap, nguoi_nhap) VALUES (?, ?, ?, ?, ?, ?)',
        [id, phan_loai_ten || '', qty, qty, parsedGiaNhap, req.user.username || 'admin']
      );
      const lichSuNhapId = insertResult.lastID;

      // Create N serial items in sanphamcuthe
      const timestamp = new Date().getTime();
      for (let i = 0; i < qty; i++) {
        // e.g. SP000001-1720000000-001
        const maCaThe = `${id}-${timestamp}-${(i + 1).toString().padStart(3, '0')}`;
        await execute(
          'INSERT INTO sanphamcuthe (ma, san_pham_id) VALUES (?, ?)',
          [maCaThe, id]
        );
      }

      await execute('COMMIT');
      res.json({ message: 'Nhập hàng thành công' });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }

  } catch (error) {
    console.error('Lỗi thêm tồn kho:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/products/:id/stock-history/:historyId
export const deleteProductStockHistory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id, historyId } = req.params;
    
    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      const histories = await query('SELECT * FROM LichSuNhapHang WHERE id = ? AND san_pham_id = ?', [historyId, id]);
      if (histories.length === 0) {
        await execute('ROLLBACK');
        return res.status(404).json({ message: 'Không tìm thấy lịch sử nhập hàng' });
      }

      const history = histories[0];
      const deductQty = parseInt(history.so_luong_con_lai, 10);

      if (deductQty > 0) {
        const products = await query('SELECT ton_kho, ds_phan_loai FROM SanPham WHERE id = ?', [id]);
        if (products.length > 0) {
          let dsPhanLoai = [];
          try {
            dsPhanLoai = products[0].ds_phan_loai ? JSON.parse(products[0].ds_phan_loai) : [];
          } catch (e) {}

          let baseStock = products[0].ton_kho || 0;

          if (history.phan_loai_ten) {
            const optionIndex = dsPhanLoai.findIndex(pl => {
              const label = [
                ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => `Size: ${k.ten || k}`) : []),
                ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => `Màu: ${m.ten || m}`) : []),
                ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => `Chất liệu: ${c.ten || c}`) : [])
              ].join(' - ');
              return label === history.phan_loai_ten;
            });
            
            if (optionIndex !== -1) {
              const oldOptionStock = dsPhanLoai[optionIndex].ton_kho ? parseInt(dsPhanLoai[optionIndex].ton_kho, 10) : 0;
              dsPhanLoai[optionIndex].ton_kho = Math.max(0, oldOptionStock - deductQty);
            }
          }
          
          baseStock = Math.max(0, baseStock - deductQty);
          await execute('UPDATE SanPham SET ds_phan_loai = ?, ton_kho = ? WHERE id = ?', [JSON.stringify(dsPhanLoai), baseStock, id]);
        }
      }

      await execute('DELETE FROM LichSuNhapHang WHERE id = ?', [historyId]);
      await execute('COMMIT');
      res.json({ message: 'Xóa lịch sử thành công' });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }
  } catch (error) {
    console.error('Lỗi xóa lịch sử nhập hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
