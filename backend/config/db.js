import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Đọc .env sớm vì ES Module import chạy trước phần thân của index.js
try {
  process.loadEnvFile(path.resolve(__dirname, '../.env'));
} catch {
  // Bỏ qua nếu chạy trên môi trường cloud (Render tự nạp env)
}

const formatRows = (rows) => {
  return rows?.map(row => {
    if (!row || typeof row !== 'object') return row;
    const newRow = { ...row };
    for (const key in newRow) {
      if (typeof newRow[key] === 'bigint') {
        newRow[key] = Number(newRow[key]);
      } else if (
        typeof newRow[key] === 'string' &&
        /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?$/.test(newRow[key])
      ) {
        newRow[key] = newRow[key].replace(' ', 'T') + 'Z';
      }
    }
    return newRow;
  });
};

const tursoUrl = process.env.TURSO_DATABASE_URL;
const tursoToken = process.env.TURSO_AUTH_TOKEN;
const useTurso = Boolean(tursoUrl);

let db = null;
let turso = null;

if (useTurso) {
  // Dùng @libsql/client/web (thuần JS, không cần native binary .node)
  const { createClient } = await import('@libsql/client/web');
  turso = createClient({
    url: tursoUrl,
    authToken: tursoToken,
  });
  console.log('Đã kết nối tới Turso Cloud SQLite.');
} else {
  const { default: sqlite3 } = await import('sqlite3');
  const dbPath = path.resolve(__dirname, '../../database.db');
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Lỗi kết nối cơ sở dữ liệu SQLite:', err.message);
    } else {
      console.log('Đã kết nối thành công tới SQLite Database (Local).');
    }
  });
}

export const query = async (sql, params = []) => {
  if (useTurso) {
    const rs = await turso.execute({ sql, args: params });
    return formatRows(rs.rows);
  }

  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(formatRows(rows));
      }
    });
  });
};

export const execute = async (sql, params = []) => {
  if (useTurso) {
    // Turso HTTP không hỗ trợ BEGIN/COMMIT/ROLLBACK rời rạc qua nhiều request HTTP
    if (/^\s*(BEGIN|COMMIT|ROLLBACK)\b/i.test(sql)) {
      return { lastID: 0, changes: 0 };
    }
    const rs = await turso.execute({ sql, args: params });
    return {
      lastID: rs.lastInsertRowid !== undefined ? Number(rs.lastInsertRowid) : 0,
      changes: rs.rowsAffected ?? 0,
    };
  }

  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve(this); // this.lastID, this.changes
      }
    });
  });
};

export default db;
