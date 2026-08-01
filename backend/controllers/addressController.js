import { execute, query } from '../config/db.js';
import crypto from 'crypto';

export const getAddresses = async (req, res) => {
  try {
    const userId = req.user.id;
    const addresses = await query(
      `SELECT MAX(id) as id, nguoi_dung_id, nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh, MAX(la_mac_dinh) as la_mac_dinh 
       FROM DiaChi 
       WHERE nguoi_dung_id = ? AND is_hidden = 0 
       GROUP BY nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh
       ORDER BY la_mac_dinh DESC, id DESC`,
      [userId]
    );
    res.json(addresses);
  } catch (err) {
    console.error('Lỗi khi lấy danh sách địa chỉ:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const createAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh, la_mac_dinh } = req.body;

    const existing = await query('SELECT id FROM DiaChi WHERE nguoi_dung_id = ? AND is_hidden = 0', [userId]);
    const isFirst = existing.length === 0;
    
    const isDefault = (isFirst || la_mac_dinh) ? 1 : 0;

    await execute('BEGIN TRANSACTION');

    if (isDefault) {
      await execute('UPDATE DiaChi SET la_mac_dinh = 0 WHERE nguoi_dung_id = ?', [userId]);
    }

    const newId = crypto.randomUUID();
    await execute(`
      INSERT INTO DiaChi (id, nguoi_dung_id, nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh, la_mac_dinh)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [newId, userId, nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh, isDefault]);

    await execute('COMMIT');

    const created = await query('SELECT * FROM DiaChi WHERE id = ?', [newId]);
    res.status(201).json(created[0]);
  } catch (err) {
    await execute('ROLLBACK');
    console.error('Lỗi khi tạo địa chỉ:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const addressId = req.params.id;
    const { nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh } = req.body;

    const existing = await query('SELECT id FROM DiaChi WHERE id = ? AND nguoi_dung_id = ?', [addressId, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy địa chỉ' });
    }

    await execute(`
      UPDATE DiaChi 
      SET nguoi_nhan = ?, so_dien_thoai = ?, so_nha_ten_duong = ?, phuong_xa = ?, quan_huyen = ?, tinh_thanh = ?
      WHERE id = ? AND nguoi_dung_id = ?
    `, [nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh, addressId, userId]);

    const updated = await query('SELECT * FROM DiaChi WHERE id = ?', [addressId]);
    res.json(updated[0]);
  } catch (err) {
    console.error('Lỗi khi cập nhật địa chỉ:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const addressId = req.params.id;

    const existing = await query('SELECT id, la_mac_dinh FROM DiaChi WHERE id = ? AND nguoi_dung_id = ? AND is_hidden = 0', [addressId, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy địa chỉ' });
    }

    await execute('BEGIN TRANSACTION');

    await execute('UPDATE DiaChi SET is_hidden = 1, la_mac_dinh = 0 WHERE id = ? AND nguoi_dung_id = ?', [addressId, userId]);

    if (existing[0].la_mac_dinh) {
      const others = await query('SELECT id FROM DiaChi WHERE nguoi_dung_id = ? AND is_hidden = 0 LIMIT 1', [userId]);
      if (others.length > 0) {
        await execute('UPDATE DiaChi SET la_mac_dinh = 1 WHERE id = ?', [others[0].id]);
      }
    }

    await execute('COMMIT');
    res.json({ message: 'Xóa địa chỉ thành công' });
  } catch (err) {
    await execute('ROLLBACK');
    console.error('Lỗi khi xóa địa chỉ:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const setDefaultAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const addressId = req.params.id;

    const existing = await query('SELECT id FROM DiaChi WHERE id = ? AND nguoi_dung_id = ? AND is_hidden = 0', [addressId, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy địa chỉ' });
    }

    await execute('BEGIN TRANSACTION');
    await execute('UPDATE DiaChi SET la_mac_dinh = 0 WHERE nguoi_dung_id = ?', [userId]);
    await execute('UPDATE DiaChi SET la_mac_dinh = 1 WHERE id = ?', [addressId]);
    await execute('COMMIT');

    res.json({ message: 'Đã đặt làm địa chỉ mặc định' });
  } catch (err) {
    await execute('ROLLBACK');
    console.error('Lỗi khi đặt địa chỉ mặc định:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
