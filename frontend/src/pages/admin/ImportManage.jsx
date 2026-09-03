import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { API_URL } from '../../config';
import { formatVNPrice, formatVNTime } from '../../lib/utils';

export default function ImportManage() {
  const [activeTab, setActiveTab] = useState('history'); // 'history' | 'suppliers'
  
  // --- STATE NHÀ CUNG CẤP ---
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supplierForm, setSupplierForm] = useState({
    ten: '',
    so_dien_thoai: '',
    email: '',
    dia_chi: '',
    ghi_chu: ''
  });

  // --- STATE LỊCH SỬ NHẬP HÀNG ---
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [searchHistory, setSearchHistory] = useState('');
  const [filterSupplier, setFilterSupplier] = useState('');

  // --- STATE POPUP NHẬP LÔ HÀNG LỚN (90% MÀN HÌNH, KHÔNG DÙNG ICON) ---
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [productSearch, setProductSearch] = useState('');
  
  // invoiceItems: danh sách các sản phẩm / tùy chọn được nhân viên chọn theo hóa đơn VAT để nhập
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [submittingBatch, setSubmittingBatch] = useState(false);
  const [importNote, setImportNote] = useState('');

  // --- THÔNG TIN CHI TIẾT PHIẾU NHẬP ---
  const [ticketDetailsModalOpen, setTicketDetailsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketItems, setTicketItems] = useState([]);
  const [loadingTicketItems, setLoadingTicketItems] = useState(false);

  const [selectedSupplierDetail, setSelectedSupplierDetail] = useState(null);

  const token = localStorage.getItem('token');

  // --- FETCH DATA ---
  const fetchSuppliers = async () => {
    setLoadingSuppliers(true);
    try {
      const res = await fetch(`${API_URL}/api/imports/suppliers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSuppliers(data);
      }
    } catch (error) {
      console.error('Lỗi tải danh sách nhà cung cấp:', error);
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch(`${API_URL}/api/imports/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistoryList(data);
      }
    } catch (error) {
      console.error('Lỗi tải lịch sử nhập hàng:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchAllProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch(`${API_URL}/api/products`);
      if (res.ok) {
        const data = await res.json();
        setAllProducts(data);
      }
    } catch (error) {
      console.error('Lỗi tải danh sách sản phẩm:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    fetchHistory();
  }, []);

  // --- HÀNH ĐỘNG NHÀ CUNG CẤP ---
  const openSupplierModal = (sup = null) => {
    if (sup) {
      setEditingSupplier(sup);
      setSupplierForm({
        ten: sup.ten || '',
        so_dien_thoai: sup.so_dien_thoai || '',
        email: sup.email || '',
        dia_chi: sup.dia_chi || '',
        ghi_chu: sup.ghi_chu || ''
      });
    } else {
      setEditingSupplier(null);
      setSupplierForm({ ten: '', so_dien_thoai: '', email: '', dia_chi: '', ghi_chu: '' });
    }
    setSupplierModalOpen(true);
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    if (!supplierForm.ten.trim()) {
      alert('Vui lòng nhập tên nhà cung cấp!');
      return;
    }
    try {
      const url = editingSupplier 
        ? `${API_URL}/api/imports/suppliers/${editingSupplier.id}`
        : `${API_URL}/api/imports/suppliers`;
      const method = editingSupplier ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(supplierForm)
      });

      if (res.ok) {
        setSupplierModalOpen(false);
        fetchSuppliers();
      } else {
        const errData = await res.json();
        alert(errData.message || 'Có lỗi xảy ra!');
      }
    } catch (error) {
      console.error('Lỗi lưu nhà cung cấp:', error);
      alert('Lỗi kết nối máy chủ!');
    }
  };

  const handleDeleteSupplier = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa nhà cung cấp này?')) return;
    try {
      const res = await fetch(`${API_URL}/api/imports/suppliers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchSuppliers();
      } else {
        alert('Không thể xóa nhà cung cấp!');
      }
    } catch (error) {
      console.error('Lỗi xóa nhà cung cấp:', error);
    }
  };

  // --- XỬ LÝ NHẬP LÔ HÀNG MỚI (POPUP 90%) ---
  const handleOpenBatchModal = () => {
    setSelectedSupplierId(suppliers.length > 0 ? String(suppliers[0].id) : '');
    setInvoiceItems([]);
    setProductSearch('');
    setImportNote('');
    setBatchModalOpen(true);
    fetchAllProducts();
  };

  const getOptionLabel = (opt, idx = 0) => {
    if (!opt) return '';
    if (typeof opt === 'string') return opt;
    const parts = [
      ...(Array.isArray(opt.kich_thuoc) ? opt.kich_thuoc.map(k => k.ten || k) : []),
      ...(Array.isArray(opt.mau_sac) ? opt.mau_sac.map(m => m.ten || m) : []),
      ...(Array.isArray(opt.chat_lieu) ? opt.chat_lieu.map(c => c.ten || c) : [])
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(' - ');
    return opt.ten || opt.label || opt.phan_loai_ten || `Cấu hình ${idx + 1}`;
  };

  const handleAddProductToInvoice = (prod) => {
    let rawOptions = [];
    try {
      rawOptions = typeof prod.ds_phan_loai === 'string'
        ? JSON.parse(prod.ds_phan_loai)
        : (Array.isArray(prod.ds_phan_loai) ? prod.ds_phan_loai : []);
    } catch (e) {
      rawOptions = [];
    }

    const defaultPrice = Number(prod.gia_nhap) || Number(prod.gia) || 0;

    const availableOptions = rawOptions.map((opt, idx) => ({
      label: getOptionLabel(opt, idx),
      ton_kho: opt.ton_kho || opt.so_luong_kho || prod.so_luong_kho || 0,
      gia_nhap: Number(opt.gia_nhap) || Number(opt.gia) || defaultPrice
    }));

    if (availableOptions.length === 0) {
      availableOptions.push({
        label: '',
        ton_kho: prod.so_luong_kho || 0,
        gia_nhap: defaultPrice
      });
    }

    const firstOpt = availableOptions[0];
    const rowKey = `${prod.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    setInvoiceItems(prev => [
      ...prev,
      {
        key: rowKey,
        san_pham_id: prod.id,
        san_pham_ten: prod.ten,
        hinh_anh_url: prod.hinh_anh_url,
        phan_loai_ten: firstOpt.label,
        so_luong_kho: firstOpt.ton_kho,
        so_luong_nhap: '', // Để trống cho nhân viên tự nhập theo hóa đơn VAT
        gia_nhap: '',      // Để trống cho nhân viên tự nhập theo hóa đơn VAT
        available_options: availableOptions
      }
    ]);

    setProductSearch('');
  };

  const handleOptionChangeInRow = (key, selectedLabel) => {
    setInvoiceItems(prev => prev.map(item => {
      if (item.key === key) {
        const foundOpt = (item.available_options || []).find(o => o.label === selectedLabel);
        if (foundOpt) {
          return {
            ...item,
            phan_loai_ten: foundOpt.label,
            so_luong_kho: foundOpt.ton_kho
          };
        }
        return { ...item, phan_loai_ten: selectedLabel };
      }
      return item;
    }));
  };

  const handleUpdateInvoiceItem = (key, field, value) => {
    setInvoiceItems(prev => prev.map(item => {
      if (item.key === key) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleRemoveInvoiceItem = (key) => {
    setInvoiceItems(prev => prev.filter(item => item.key !== key));
  };

  const handleSubmitBatch = async () => {
    if (invoiceItems.length === 0) {
      alert('Vui lòng thêm ít nhất 1 sản phẩm/tùy chọn vào phiếu nhập hàng!');
      return;
    }

    for (const row of invoiceItems) {
      if (!row.so_luong_nhap || Number(row.so_luong_nhap) <= 0) {
        alert(`Vui lòng nhập số lượng nhập cho: ${row.san_pham_ten} (${row.phan_loai_ten || 'Mặc định'})`);
        return;
      }
      if (row.gia_nhap === '' || row.gia_nhap === undefined || row.gia_nhap === null || Number(row.gia_nhap) < 0) {
        alert(`Vui lòng nhập đơn giá nhập cho: ${row.san_pham_ten} (${row.phan_loai_ten || 'Mặc định'})`);
        return;
      }
    }

    let nccTen = '';
    let nccId = selectedSupplierId ? Number(selectedSupplierId) : null;
    if (nccId) {
      const foundSup = suppliers.find(s => s.id === nccId);
      if (foundSup) nccTen = foundSup.ten;
    }

    const items = invoiceItems.map(row => ({
      san_pham_id: row.san_pham_id,
      phan_loai_ten: row.phan_loai_ten || '',
      so_luong_nhap: Number(row.so_luong_nhap) || 0,
      gia_nhap: Number(row.gia_nhap) || 0
    }));

    setSubmittingBatch(true);
    try {
      const res = await fetch(`${API_URL}/api/imports/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nha_cung_cap_id: nccId,
          nha_cung_cap_ten: nccTen,
          ghi_chu: importNote,
          items
        })
      });

      if (res.ok) {
        alert('Nhập lô hàng mới thành công! Số lượng tồn kho đã được cập nhật.');
        setBatchModalOpen(false);
        fetchHistory();
      } else {
        const errData = await res.json();
        alert(errData.message || 'Có lỗi xảy ra khi nhập hàng!');
      }
    } catch (error) {
      console.error('Lỗi gửi lô nhập hàng:', error);
      alert('Lỗi kết nối máy chủ!');
    } finally {
      setSubmittingBatch(false);
    }
  };

  const openTicketDetails = async (ticket) => {
    setSelectedTicket(ticket);
    setTicketDetailsModalOpen(true);
    setLoadingTicketItems(true);
    try {
      const res = await fetch(`${API_URL}/api/imports/history/${ticket.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setTicketItems(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTicketItems(false);
    }
  };

  // --- FILTER DISPLAY ---
  const filteredHistory = historyList.filter(h => {
    const maLo = `PN${String(h.id).padStart(5, '0')}`;
    const maNCC = h.nha_cung_cap_id ? `NCC${String(h.nha_cung_cap_id).padStart(4, '0')}` : '';
    const matchSearch = searchHistory === '' || 
      String(h.id).includes(searchHistory) ||
      maLo.toLowerCase().includes(searchHistory.toLowerCase()) ||
      maNCC.toLowerCase().includes(searchHistory.toLowerCase()) ||
      (h.ghi_chu && h.ghi_chu.toLowerCase().includes(searchHistory.toLowerCase())) ||
      (h.nha_cung_cap_ten && h.nha_cung_cap_ten.toLowerCase().includes(searchHistory.toLowerCase()));
    const matchSupplier = !filterSupplier || String(h.nha_cung_cap_id) === String(filterSupplier) || h.nha_cung_cap_ten === filterSupplier;
    return matchSearch && matchSupplier;
  });

  const filteredProducts = allProducts.filter(p => {
    if (!productSearch.trim()) return false;
    return p.ten && p.ten.toLowerCase().includes(productSearch.toLowerCase());
  });

  const selectedSupplierObj = suppliers.find(s => String(s.id) === String(selectedSupplierId));

  const totalQuantitySelected = invoiceItems.reduce((sum, item) => {
    return sum + (Number(item.so_luong_nhap) || 0);
  }, 0);

  const totalCostSelected = invoiceItems.reduce((sum, item) => {
    return sum + (Number(item.so_luong_nhap) || 0) * (Number(item.gia_nhap) || 0);
  }, 0);

  return (
    <div className="space-y-6">
      {/* TABS SELECTOR - CỐ ĐỊNH TRÊN CAO SÁT HEADER */}
      <div className="sticky top-0 z-30 bg-slate-50/95 backdrop-blur-md -mt-6 md:-mt-8 -mx-6 md:-mx-8 px-6 md:px-8 pt-1 border-b border-slate-200 mb-6 flex">
        <button
          onClick={() => setActiveTab('history')}
          className={`px-6 py-3 font-medium text-sm transition-colors ${
            activeTab === 'history'
              ? 'border-b-2 border-[#1e3a8a] text-[#1e3a8a]'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Lịch sử nhập hàng
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`px-6 py-3 font-medium text-sm transition-colors ${
            activeTab === 'suppliers'
              ? 'border-b-2 border-[#1e3a8a] text-[#1e3a8a]'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Nhà cung cấp
        </button>
      </div>

      {/* TAB 1: LỊCH SỬ NHẬP HÀNG */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <input
                type="text"
                placeholder="Tìm tên sản phẩm, mã lô, nhà cung cấp..."
                value={searchHistory}
                onChange={(e) => setSearchHistory(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm w-full md:w-72 focus:outline-none focus:border-[#1e3a8a]"
              />
              <select
                value={filterSupplier}
                onChange={(e) => setFilterSupplier(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1e3a8a] bg-white"
              >
                <option value="">Tất cả nhà cung cấp</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.ten}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleOpenBatchModal}
              className="w-full md:w-auto px-5 py-2.5 bg-[#1e3a8a] hover:bg-[#172e6e] text-white font-medium text-sm rounded-lg transition-colors shadow-sm flex items-center justify-center"
            >
              Nhập lô hàng mới
            </button>
          </div>

          {/* BẢNG LỊCH SỬ NHẬP HÀNG - CỐ ĐỊNH HEADER, CHỈ SCROLL DÒNG DATA */}
          <div className="max-h-[calc(100vh-230px)] overflow-y-auto overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 text-xs font-bold uppercase sticky top-0 z-20 shadow-sm">
                  <th className="p-3">Mã phiếu</th>
                  <th className="p-3">Nhà cung cấp</th>
                  <th className="p-3">Ghi chú</th>
                  <th className="p-3">Tổng SL</th>
                  <th className="p-3">Tổng tiền (VNĐ)</th>
                  <th className="p-3">Người nhập</th>
                  <th className="p-3">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm bg-white">
                {loadingHistory ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-slate-500">
                      Đang tải lịch sử nhập hàng...
                    </td>
                  </tr>
                ) : filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-slate-500">
                      Chưa có lịch sử nhập hàng phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item) => {
                    const maLo = `PN${String(item.id).padStart(5, '0')}`;
                    const maNCC = item.nha_cung_cap_id
                      ? `NCC${String(item.nha_cung_cap_id).padStart(4, '0')}`
                      : '---';

                    return (
                      <tr
                        key={item.id}
                        onClick={() => openTicketDetails(item)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="p-3 font-bold text-[#1e3a8a]">{maLo}</td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 rounded-md bg-blue-50 text-[#1e3a8a] text-xs font-bold">
                            {maNCC}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 text-sm max-w-[200px] truncate" title={item.ghi_chu}>
                          {item.ghi_chu || '---'}
                        </td>
                        <td className="p-3 font-semibold text-slate-800">
                          {item.tong_so_luong}
                        </td>
                        <td className="p-3 font-semibold text-slate-800">
                          {formatVNPrice(item.tong_tien)}
                        </td>
                        <td className="p-3 text-slate-600 font-medium">
                          {item.nguoi_nhap || 'Hệ thống'}
                        </td>
                        <td className="p-3 text-slate-500 text-xs">
                          {formatVNTime(item.thoi_gian_tao)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: QUẢN LÝ NHÀ CUNG CẤP */}
      {activeTab === 'suppliers' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">Danh sách Nhà cung cấp</h2>
            <button
              onClick={() => openSupplierModal(null)}
              className="px-5 py-2 bg-[#1e3a8a] hover:bg-[#172e6e] text-white font-medium text-sm rounded-lg transition-colors shadow-sm"
            >
              Thêm nhà cung cấp
            </button>
          </div>

          <div className="max-h-[calc(100vh-230px)] overflow-y-auto overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 text-xs font-bold uppercase sticky top-0 z-20 shadow-sm">
                  <th className="p-3">Mã NCC</th>
                  <th className="p-3">Tên nhà cung cấp</th>
                  <th className="p-3">Số điện thoại</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Địa chỉ</th>
                  <th className="p-3 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm bg-white">
                {loadingSuppliers ? (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-slate-500">
                      Đang tải danh sách...
                    </td>
                  </tr>
                ) : suppliers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-slate-500">
                      Chưa có nhà cung cấp nào. Hãy thêm mới ngay.
                    </td>
                  </tr>
                ) : (
                  suppliers.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedSupplierDetail(s)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="p-3 font-bold text-[#1e3a8a]">
                        NCC{String(s.id).padStart(4, '0')}
                      </td>
                      <td className="p-3 font-bold text-slate-800">{s.ten}</td>
                      <td className="p-3 text-slate-600">{s.so_dien_thoai || '---'}</td>
                      <td className="p-3 text-slate-600">{s.email || '---'}</td>
                      <td className="p-3 text-slate-600">{s.dia_chi || '---'}</td>
                      <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-2">
                          <button
                            onClick={() => openSupplierModal(s)}
                            className="w-14 text-center px-3 py-1 border border-[#1e3a8a] rounded-lg font-medium text-[#1e3a8a] hover:bg-blue-50 text-xs transition-colors"
                          >
                            Sửa
                          </button>
                          <button
                            onClick={() => handleDeleteSupplier(s.id)}
                            className="w-14 text-center px-3 py-1 border border-rose-500 rounded-lg font-medium text-rose-600 hover:bg-rose-50 text-xs transition-colors"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          POPUP NHẬP LÔ HÀNG LỚN - CHIẾM 90% MÀN HÌNH - KHÔNG DÙNG ICON - Z-[999]
          ========================================================================= */}
      {batchModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/60 z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-[90vw] h-[90vh] max-w-[90vw] max-h-[90vh] flex flex-col overflow-hidden">
            
            {/* MODAL HEADER - KHÔNG ICON */}
            <div className="p-5 bg-[#1e3a8a] text-white flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">Nhập lô hàng mới vào kho</h2>
                <p className="text-xs text-blue-100 mt-1">
                  Chọn nhà cung cấp, gõ tìm kiếm sản phẩm và tùy chỉnh đơn giá, số lượng nhập kho
                </p>
              </div>
              <button
                onClick={() => setBatchModalOpen(false)}
                className="px-4 py-1.5 bg-[#172e6e] hover:bg-[#112250] text-white rounded font-medium text-sm transition-colors"
              >
                Đóng
              </button>
            </div>

            {/* MODAL TOPBAR: CHỌN NHÀ CUNG CẤP & TÌM KIẾM SẢN PHẨM */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto">
                <label className="font-semibold text-slate-700 text-sm whitespace-nowrap">
                  Nhà cung cấp:
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#1e3a8a] font-medium min-w-[240px]"
                >
                  <option value="">-- Chọn Nhà cung cấp --</option>
                  {suppliers.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.ten} {sup.so_dien_thoai ? `(${sup.so_dien_thoai})` : ''}
                    </option>
                  ))}
                </select>
                {selectedSupplierObj && (
                  <span className="text-xs text-slate-600 bg-white px-3 py-2 rounded-lg border border-slate-200">
                    Địa chỉ: {selectedSupplierObj.dia_chi || 'Chưa cập nhật'}
                  </span>
                )}
                <input
                  type="text"
                  placeholder="Ghi chú phiếu nhập (tuỳ chọn)"
                  value={importNote}
                  onChange={(e) => setImportNote(e.target.value)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:border-[#1e3a8a]"
                />
              </div>

              {/* KHUNG TÌM KIẾM TÊN SẢN PHẨM THEO HÓA ĐƠN VAT */}
              <div className="w-full md:w-96 relative">
                <input
                  type="text"
                  placeholder="Gõ tên sản phẩm theo hóa đơn VAT để chọn nhập..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1e3a8a] shadow-sm font-medium"
                />

                {/* DROPDOWN GỢI Ý DANH SÁCH SẢN PHẨM KHỚP TÊN */}
                {productSearch.trim() && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-300 rounded-lg shadow-2xl max-h-72 overflow-y-auto z-50 divide-y divide-slate-100">
                    {filteredProducts.length === 0 ? (
                      <div className="p-4 text-center text-slate-500 text-sm font-medium">
                        Không tìm thấy sản phẩm phù hợp
                      </div>
                    ) : (
                      filteredProducts.map((prod) => {
                        const options = Array.isArray(prod.ds_phan_loai) ? prod.ds_phan_loai : [];
                        return (
                          <div
                            key={prod.id}
                            onClick={() => handleAddProductToInvoice(prod)}
                            className="p-3 hover:bg-blue-50 cursor-pointer transition-colors flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3">
                              {prod.hinh_anh_url && (
                                <img
                                  src={prod.hinh_anh_url}
                                  alt={prod.ten}
                                  className="w-10 h-10 object-cover rounded border border-slate-200"
                                />
                              )}
                              <div>
                                <div className="font-semibold text-slate-800 text-sm">
                                  {prod.ten}
                                </div>
                                <div className="text-xs text-slate-500">
                                  Mã SP: #{prod.id} {options.length > 0 ? `| ${options.length} tùy chọn` : ''}
                                </div>
                              </div>
                            </div>
                            <div className="text-xs font-bold text-[#1e3a8a] bg-blue-100 hover:bg-[#1e3a8a] hover:text-white px-2.5 py-1 rounded transition-colors">
                              + Chọn nhập
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* MODAL BODY: DANH SÁCH CÁC TÙY CHỌN SẢN PHẨM TRONG PHIẾU NHẬP (HÓA ĐƠN VAT) */}
            <div className="flex-1 overflow-y-auto p-5">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold uppercase sticky top-0">
                    <th className="p-3 w-16 text-center">STT</th>
                    <th className="p-3">Sản phẩm</th>
                    <th className="p-3 w-64">Tùy chọn (Option) & Tồn kho</th>
                    <th className="p-3 w-40">Số lượng nhập</th>
                    <th className="p-3 w-48">Giá nhập (VNĐ)</th>
                    <th className="p-3 w-44 text-right">Thành tiền</th>
                    <th className="p-3 w-20 text-center">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {invoiceItems.map((item, idx) => {
                    const thanhTien = (Number(item.so_luong_nhap) || 0) * (Number(item.gia_nhap) || 0);

                    return (
                      <tr key={item.key} className="hover:bg-slate-50 transition-colors">
                        {/* STT */}
                        <td className="p-3 text-center font-bold text-slate-500">
                          {idx + 1}
                        </td>

                        {/* TÊN SẢN PHẨM & MÃ SP */}
                        <td className="p-3">
                          <div>
                            <div className="font-semibold text-slate-800 line-clamp-2">
                              {item.san_pham_ten}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Mã SP: #{item.san_pham_id}
                            </div>
                          </div>
                        </td>

                        {/* TÙY CHỌN / PHÂN LOẠI & TỒN HIỆN TẠI */}
                        <td className="p-3">
                          {item.available_options && item.available_options.length > 1 ? (
                            <select
                              value={item.phan_loai_ten || ''}
                              onChange={(e) => handleOptionChangeInRow(item.key, e.target.value)}
                              className="w-full border border-slate-300 rounded-lg p-1.5 text-xs font-bold text-[#1e3a8a] bg-blue-50/50 focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
                            >
                              {item.available_options.map((opt, oIdx) => (
                                <option key={oIdx} value={opt.label || ''}>
                                  {opt.label || 'Mặc định'}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="font-bold text-[#1e3a8a] text-sm">
                              {item.phan_loai_ten || 'Mặc định'}
                            </div>
                          )}
                          <div className="text-xs text-slate-500 mt-1">
                            Tồn kho hiện tại: <span className="font-semibold text-slate-700">{item.so_luong_kho || 0}</span>
                          </div>
                        </td>

                        {/* SỐ LƯỢNG NHẬP */}
                        <td className="p-3">
                          <input
                            type="number"
                            min="1"
                            placeholder="Số lượng..."
                            value={item.so_luong_nhap}
                            onChange={(e) =>
                              handleUpdateInvoiceItem(
                                item.key,
                                'so_luong_nhap',
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-1.5 border border-slate-300 rounded text-sm font-bold text-slate-800 focus:outline-none focus:border-[#1e3a8a]"
                          />
                        </td>

                        {/* GIÁ NHẬP (VNĐ) */}
                        <td className="p-3">
                          <input
                            type="number"
                            step="1000"
                            min="0"
                            placeholder="Đơn giá..."
                            value={item.gia_nhap}
                            onChange={(e) =>
                              handleUpdateInvoiceItem(
                                item.key,
                                'gia_nhap',
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-1.5 border border-slate-300 rounded text-sm font-bold text-slate-800 focus:outline-none focus:border-[#1e3a8a]"
                          />
                        </td>

                        {/* THÀNH TIỀN */}
                        <td className="p-3 text-right font-bold text-[#1e3a8a]">
                          {formatVNPrice(thanhTien)}
                        </td>

                        {/* NÚT XÓA - KHÔNG DÙNG ICON */}
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleRemoveInvoiceItem(item.key)}
                            className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs rounded transition-colors"
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MODAL FOOTER - TỔNG HỢP & SUBMIT BUTTON (KHÔNG ICON, #1E3A8A) */}
            <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-sm font-medium text-slate-700">
                <span>Đã chọn: <strong className="text-[#1e3a8a] text-base">{totalQuantitySelected}</strong> sản phẩm</span>
                <span className="mx-4">|</span>
                <span>Tổng chi phí nhập lô: <strong className="text-[#1e3a8a] text-lg font-bold">{formatVNPrice(totalCostSelected)}</strong></span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setBatchModalOpen(false)}
                  className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg text-sm transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={handleSubmitBatch}
                  disabled={submittingBatch}
                  className="px-6 py-2.5 bg-[#1e3a8a] hover:bg-[#172e6e] text-white font-medium rounded-lg text-sm transition-colors shadow-sm disabled:opacity-50"
                >
                  {submittingBatch ? 'Đang lưu vào kho...' : 'Hoàn tất nhập hàng'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* =========================================================================
          POPUP THÊM / SỬA NHÀ CUNG CẤP (KHÔNG ICON, MÀU #1E3A8A)
          ========================================================================= */}
      {supplierModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/50 z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-5 bg-[#1e3a8a] text-white flex justify-between items-center">
              <h3 className="font-bold text-lg">
                {editingSupplier ? 'Cập nhật Nhà cung cấp' : 'Thêm Nhà cung cấp mới'}
              </h3>
              <button
                onClick={() => setSupplierModalOpen(false)}
                className="text-blue-100 hover:text-white font-medium text-sm"
              >
                Đóng
              </button>
            </div>

            <form onSubmit={handleSaveSupplier} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tên nhà cung cấp *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Công ty TNHH Kính thực tế ảo VN..."
                  value={supplierForm.ten}
                  onChange={(e) => setSupplierForm({ ...supplierForm, ten: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1e3a8a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    placeholder="0912345678"
                    value={supplierForm.so_dien_thoai}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, so_dien_thoai: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1e3a8a]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="partner@example.com"
                    value={supplierForm.email}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, email: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1e3a8a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Địa chỉ
                </label>
                <input
                  type="text"
                  placeholder="Số nhà, đường, quận/huyện, tỉnh/thành phố..."
                  value={supplierForm.dia_chi}
                  onChange={(e) =>
                    setSupplierForm({ ...supplierForm, dia_chi: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1e3a8a]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Ghi chú
                </label>
                <textarea
                  rows="3"
                  placeholder="Ghi chú thêm về nhà cung cấp..."
                  value={supplierForm.ghi_chu}
                  onChange={(e) =>
                    setSupplierForm({ ...supplierForm, ghi_chu: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1e3a8a]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSupplierModalOpen(false)}
                  className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg text-sm transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1e3a8a] hover:bg-[#172e6e] text-white font-medium rounded-lg text-sm transition-colors shadow-sm"
                >
                  Lưu nhà cung cấp
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}



      {/* =========================================================================
          POPUP CHI TIẾT NHÀ CUNG CẤP (KHÔNG ICON, MÀU #1E3A8A, Z-[99999])
          ========================================================================= */}
      {selectedSupplierDetail && createPortal(
        <div className="fixed inset-0 bg-black/60 z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-5 bg-[#1e3a8a] text-white flex justify-between items-center">
              <h3 className="font-bold text-lg">
                Thông tin Nhà cung cấp #NCC{String(selectedSupplierDetail.id).padStart(4, '0')}
              </h3>
              <button
                onClick={() => setSelectedSupplierDetail(null)}
                className="text-blue-100 hover:text-white font-medium text-sm"
              >
                Đóng
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Mã nhà cung cấp:</span>
                <span className="font-bold text-[#1e3a8a]">
                  NCC{String(selectedSupplierDetail.id).padStart(4, '0')}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Tên nhà cung cấp:</span>
                <span className="font-bold text-slate-800">
                  {selectedSupplierDetail.ten}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Người liên hệ:</span>
                <span className="font-semibold text-slate-800">
                  {selectedSupplierDetail.nguoi_lien_he || 'Chưa cập nhật'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Số điện thoại:</span>
                <span className="font-semibold text-slate-800">
                  {selectedSupplierDetail.so_dien_thoai || 'Chưa cập nhật'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Email:</span>
                <span className="font-semibold text-slate-800">
                  {selectedSupplierDetail.email || 'Chưa cập nhật'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Địa chỉ:</span>
                <span className="font-medium text-slate-800 text-right">
                  {selectedSupplierDetail.dia_chi || 'Chưa cập nhật'}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500 font-medium">Ghi chú:</span>
                <span className="text-slate-600">
                  {selectedSupplierDetail.ghi_chu || 'Không có ghi chú'}
                </span>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setSelectedSupplierDetail(null)}
                  className="px-6 py-2 bg-[#1e3a8a] hover:bg-[#172e6e] text-white font-medium rounded-lg text-sm transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* POPUP CHI TIẾT PHIẾU NHẬP HÀNG */}
      {ticketDetailsModalOpen && selectedTicket && createPortal(
        <div className="fixed inset-0 bg-black/60 z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-[90vw] md:w-[800px] max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] text-white flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">Phiếu nhập: PN{String(selectedTicket.id).padStart(5, '0')}</h2>
                <p className="text-sm text-blue-100 mt-1">
                  Người nhập: {selectedTicket.nguoi_nhap || 'Hệ thống'} | Thời gian: {formatVNTime(selectedTicket.thoi_gian_tao)}
                </p>
              </div>
              <button
                onClick={() => setTicketDetailsModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                title="Đóng"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto bg-slate-50">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Nhà cung cấp</div>
                  <div className="font-bold text-slate-800">{selectedTicket.nha_cung_cap_ten || 'Không có'}</div>
                  {selectedTicket.nha_cung_cap_id && <div className="text-xs text-blue-600 mt-1">Mã: NCC{String(selectedTicket.nha_cung_cap_id).padStart(4, '0')}</div>}
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Ghi chú</div>
                  <div className="font-medium text-slate-700 italic">{selectedTicket.ghi_chu || 'Không có ghi chú'}</div>
                </div>
              </div>

              <h3 className="text-sm font-bold text-slate-800 mb-3">Danh sách sản phẩm nhập ({ticketItems.length})</h3>
              
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                      <th className="p-3">Sản phẩm</th>
                      <th className="p-3">Phân loại</th>
                      <th className="p-3 text-right">Đơn giá</th>
                      <th className="p-3 text-center">Số lượng</th>
                      <th className="p-3 text-right">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loadingTicketItems ? (
                      <tr><td colSpan="5" className="p-8 text-center text-slate-500">Đang tải chi tiết sản phẩm...</td></tr>
                    ) : ticketItems.length === 0 ? (
                      <tr><td colSpan="5" className="p-8 text-center text-slate-500">Phiếu nhập này không có sản phẩm nào.</td></tr>
                    ) : (
                      ticketItems.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-semibold text-[#1e3a8a]">{item.san_pham_ten}</td>
                          <td className="p-3 text-sm text-slate-600">
                            {item.phan_loai_ten ? <span className="bg-slate-100 px-2 py-1 rounded text-xs border border-slate-200">{item.phan_loai_ten}</span> : <span className="text-slate-400 italic">Mặc định</span>}
                          </td>
                          <td className="p-3 text-right font-medium text-slate-700">{formatVNPrice(item.gia_nhap)}</td>
                          <td className="p-3 text-center">
                            <span className="font-bold text-slate-800 bg-blue-50 px-3 py-1 rounded-full">{item.so_luong_nhap}</span>
                          </td>
                          <td className="p-3 text-right font-bold text-rose-600">
                            {formatVNPrice((item.gia_nhap || 0) * (item.so_luong_nhap || 0))}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot className="bg-slate-50 border-t border-slate-200">
                    <tr>
                      <td colSpan="3" className="p-4 text-right font-bold text-slate-700">Tổng cộng:</td>
                      <td className="p-4 text-center font-bold text-slate-800 text-lg">{selectedTicket.tong_so_luong}</td>
                      <td className="p-4 text-right font-bold text-rose-600 text-lg">{formatVNPrice(selectedTicket.tong_tien)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
            
            {/* Footer */}
            <div className="p-4 bg-white border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setTicketDetailsModalOpen(false)}
                className="px-6 py-2 bg-[#1e3a8a] hover:bg-[#172e6e] text-white font-medium rounded-lg text-sm transition-colors shadow-sm"
              >
                Đóng chi tiết
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
