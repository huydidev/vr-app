import { query } from '../config/db.js';

// GET /api/posts
export const getAllPosts = async (req, res) => {
  try {
    const posts = await query('SELECT * FROM BaiViet ORDER BY thoi_gian_tao DESC');
    res.json(posts);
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
    res.json(posts[0]);
  } catch (error) {
    console.error('Lỗi lấy chi tiết bài viết:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
