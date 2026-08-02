import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, '../database.db');
const db = new sqlite3.Database(dbPath);

console.log("Starting DB URL cleanup...");

// Helper to run query
const runQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

const getQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

const cleanUrl = (str) => {
    if (!str) return str;
    // Replace any "http://<IP>:5000/uploads" with "/uploads"
    return str.replace(/http:\/\/[0-9a-zA-Z\.\-]+:5000\/uploads/g, '/uploads');
};

async function clean() {
    try {
        // SanPham
        const products = await getQuery("SELECT id, hinh_anh_url, ds_hinh_anh FROM SanPham");
        for (const p of products) {
            const newHinhAnh = cleanUrl(p.hinh_anh_url);
            const newDsHinhAnh = cleanUrl(p.ds_hinh_anh);
            if (newHinhAnh !== p.hinh_anh_url || newDsHinhAnh !== p.ds_hinh_anh) {
                await runQuery("UPDATE SanPham SET hinh_anh_url = ?, ds_hinh_anh = ? WHERE id = ?", [newHinhAnh, newDsHinhAnh, p.id]);
            }
        }
        console.log("Cleaned SanPham");

        // LoaiSanPham
        const productTypes = await getQuery("SELECT id, hinh_anh_url FROM LoaiSanPham");
        for (const pt of productTypes) {
            const newUrl = cleanUrl(pt.hinh_anh_url);
            if (newUrl !== pt.hinh_anh_url) {
                await runQuery("UPDATE LoaiSanPham SET hinh_anh_url = ? WHERE id = ?", [newUrl, pt.id]);
            }
        }
        console.log("Cleaned LoaiSanPham");

        // DanhMucSanPham
        const categories = await getQuery("SELECT id, hinh_anh_url FROM DanhMucSanPham");
        for (const c of categories) {
            const newUrl = cleanUrl(c.hinh_anh_url);
            if (newUrl !== c.hinh_anh_url) {
                await runQuery("UPDATE DanhMucSanPham SET hinh_anh_url = ? WHERE id = ?", [newUrl, c.id]);
            }
        }
        console.log("Cleaned DanhMucSanPham");

        // BaiViet
        const posts = await getQuery("SELECT id, hinh_anh_url, ds_hinh_anh, noi_dung FROM BaiViet");
        for (const p of posts) {
            const newHinhAnh = cleanUrl(p.hinh_anh_url);
            const newDsHinhAnh = cleanUrl(p.ds_hinh_anh);
            const newNoiDung = cleanUrl(p.noi_dung);
            if (newHinhAnh !== p.hinh_anh_url || newDsHinhAnh !== p.ds_hinh_anh || newNoiDung !== p.noi_dung) {
                await runQuery("UPDATE BaiViet SET hinh_anh_url = ?, ds_hinh_anh = ?, noi_dung = ? WHERE id = ?", [newHinhAnh, newDsHinhAnh, newNoiDung, p.id]);
            }
        }
        console.log("Cleaned BaiViet");

        // KhuyenMai
        const promos = await getQuery("SELECT id, hinh_anh_url FROM KhuyenMai");
        for (const p of promos) {
            const newUrl = cleanUrl(p.hinh_anh_url);
            if (newUrl !== p.hinh_anh_url) {
                await runQuery("UPDATE KhuyenMai SET hinh_anh_url = ? WHERE id = ?", [newUrl, p.id]);
            }
        }
        console.log("Cleaned KhuyenMai");

        // CaiDat (Settings)
        const settings = await getQuery("SELECT key, value FROM CaiDat WHERE key IN ('home_slider_data', 'home_slider_history', 'home_slider_sets')");
        for (const s of settings) {
            if (s.value) {
                const newValue = cleanUrl(s.value);
                if (newValue !== s.value) {
                    await runQuery("UPDATE CaiDat SET value = ? WHERE key = ?", [newValue, s.key]);
                }
            }
        }
        console.log("Cleaned CaiDat");

        console.log("Cleanup complete!");
    } catch (e) {
        console.error("Error during cleanup:", e);
    } finally {
        db.close();
    }
}

clean();
