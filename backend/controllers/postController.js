import { query } from '../config/db.js';

// GET /api/posts
export const getAllPosts = async (req, res) => {
  try {
    const posts = await query('SELECT * FROM BaiViet ORDER BY thoi_gian_tao DESC');
    const formattedPosts = posts.map(p => ({
      ...p,
      ds_hinh_anh: p.ds_hinh_anh ? JSON.parse(p.ds_hinh_anh) : []
    }));
    res.json(formattedPosts);
  } catch (error) {
    console.error('Lỗi lấy bài viết:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/posts/:id
export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const posts = await query('SELECT * FROM BaiViet WHERE id = ?', [id]);
    if (posts.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }
    const post = posts[0];
    post.ds_hinh_anh = post.ds_hinh_anh ? JSON.parse(post.ds_hinh_anh) : [];
    res.json(post);
  } catch (error) {
    console.error('Lỗi lấy chi tiết bài viết:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/posts (Admin only)
export const createPost = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { tieu_de, noi_dung, danh_muc, hinh_anh_url, tom_tat } = req.body;
    const thoi_gian_tao = new Date().toISOString();
    
    // Tạo ID tự động kiểu BV + timestamp ngắn
    const id = 'BV' + Date.now().toString().slice(-6);

    await query(
      'INSERT INTO BaiViet (id, tieu_de, noi_dung, danh_muc, hinh_anh_url, tom_tat, thoi_gian_tao) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, tieu_de, noi_dung, danh_muc, hinh_anh_url, tom_tat, thoi_gian_tao]
    );

    res.status(201).json({ message: 'Tạo bài viết thành công', id });
  } catch (error) {
    console.error('Lỗi tạo bài viết:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/posts/:id (Admin only)
export const updatePost = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { tieu_de, noi_dung, danh_muc, hinh_anh_url, tom_tat } = req.body;

    const posts = await query('SELECT * FROM BaiViet WHERE id = ?', [id]);
    if (posts.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    await query(
      'UPDATE BaiViet SET tieu_de = ?, noi_dung = ?, danh_muc = ?, hinh_anh_url = ?, tom_tat = ? WHERE id = ?',
      [tieu_de, noi_dung, danh_muc, hinh_anh_url, tom_tat, id]
    );

    res.json({ message: 'Cập nhật bài viết thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật bài viết:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/posts/:id (Admin only)
export const deletePost = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    
    await query('DELETE FROM BaiViet WHERE id = ?', [id]);
    res.json({ message: 'Đã xóa bài viết' });
  } catch (error) {
    console.error('Lỗi xóa bài viết:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PATCH /api/posts/:id/toggle-home (Admin only)
export const toggleHomeDisplay = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { hien_thi_home } = req.body;

    await query(
      'UPDATE BaiViet SET hien_thi_home = ? WHERE id = ?',
      [hien_thi_home, id]
    );

    res.json({ message: 'Cập nhật hiển thị thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật hiển thị bài viết:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
