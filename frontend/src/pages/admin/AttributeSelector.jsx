import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { API_URL } from '../../config';

export default function AttributeSelector({ loai, label, selectedValues, onChange, loai_san_pham }) {
  const [options, setOptions] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTen, setNewTen] = useState('');
  const [newGiaTri, setNewGiaTri] = useState('');
  
  useEffect(() => {
    fetchAttributes();
  }, [loai_san_pham]);

  const fetchAttributes = async () => {
    try {
      const url = new URL(`${API_URL}/api/attributes`);
      url.searchParams.append('loai', loai);
      if (loai_san_pham) {
        url.searchParams.append('loai_sp_ten', loai_san_pham);
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setOptions(data);
      }
    } catch (e) {
      console.error('Error fetching attributes', e);
    }
  };

  const handleAddAttribute = async () => {
    if (!newTen.trim()) return alert('Vui lòng nhập tên');
    try {
      const token = localStorage.getItem('token');
      const payload = { loai, ten: newTen, gia_tri: newGiaTri };
      if (loai_san_pham) payload.loai_sp_ten = loai_san_pham;

      const res = await fetch(`${API_URL}/api/attributes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        const newAttr = { id: data.id, loai, ten: newTen, gia_tri: newGiaTri, loai_sp_ten: loai_san_pham || '' };
        setOptions([...options, newAttr]);
        handleSelect(newAttr);
        setIsAdding(false);
        setNewTen('');
        setNewGiaTri('');
      } else {
        alert('Lỗi thêm thuộc tính');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelect = (attr) => {
    if (!selectedValues.find(x => x.id === attr.id)) {
      onChange([...selectedValues, attr]);
    }
  };

  const handleRemove = (attrId) => {
    onChange(selectedValues.filter(x => x.id !== attrId));
  };

  return (
    <div className="flex flex-col gap-2 p-4 border border-slate-200 rounded-lg bg-white">
      <div className="flex justify-between items-center">
        <label className="text-sm font-bold text-slate-700">{label}</label>
        <button 
          type="button" 
          onClick={() => setIsAdding(true)}
          className="text-xs font-bold text-[#1e3a8a] hover:text-blue-800 bg-blue-50 px-2 py-1 rounded"
        >
          + Thêm mới
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-2">
        {selectedValues.map(v => (
          <div key={v.id} className="flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-full text-sm text-slate-800">
            <span>{v.ten} {v.gia_tri && `(${v.gia_tri})`}</span>
            <button type="button" onClick={() => handleRemove(v.id)} className="text-red-500 hover:text-red-700 ml-1 font-bold">×</button>
          </div>
        ))}
        {selectedValues.length === 0 && <span className="text-xs text-slate-400 italic">Chưa chọn {label.toLowerCase()} nào</span>}
      </div>

      <select 
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-slate-500"
        value=""
        onChange={(e) => {
          if (e.target.value) {
            const attr = options.find(o => o.id === parseInt(e.target.value));
            if (attr) handleSelect(attr);
          }
        }}
      >
        <option value="">-- Chọn {label.toLowerCase()} từ thư viện --</option>
        {options.map(o => (
          <option key={o.id} value={o.id} disabled={selectedValues.some(x => x.id === o.id)}>
            {o.ten} {o.gia_tri && `(${o.gia_tri})`}
          </option>
        ))}
      </select>

      {isAdding && createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 flex flex-col gap-4">
            <h3 className="font-bold text-lg text-slate-800">Thêm {label} mới</h3>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Tên hiển thị</label>
              <input type="text" value={newTen} onChange={e => setNewTen(e.target.value)} placeholder={`VD: ${loai === 'kich_thuoc' ? 'Size L' : loai === 'mau_sac' ? 'Đỏ' : 'Gỗ sồi'}`} className="border px-3 py-2 rounded-lg text-sm" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Giá trị (không bắt buộc)</label>
              <input type="text" value={newGiaTri} onChange={e => setNewGiaTri(e.target.value)} placeholder={`VD: ${loai === 'kich_thuoc' ? '200x100 cm' : loai === 'mau_sac' ? '#ff0000' : 'Gỗ sồi nhập khẩu'}`} className="border px-3 py-2 rounded-lg text-sm" />
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 bg-slate-100 rounded-lg text-sm font-medium">Hủy</button>
              <button type="button" onClick={handleAddAttribute} className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg text-sm font-medium">Thêm</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
