import { createPortal } from "react-dom";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { API_URL } from "../../config";
import PriceHistoryModal from "./PriceHistoryModal";
import AddStockModal from "./AddStockModal";
import StockHistoryModal from "./StockHistoryModal";

export default function ProductViewModal({ isOpen, onClose, product, onEdit, onRefresh }) {
  const { token } = useAuth();
  const [currentProduct, setCurrentProduct] = useState(product);
  const [priceModalData, setPriceModalData] = useState(null);
  const [addStockData, setAddStockData] = useState(null);
  const [isStockHistoryOpen, setIsStockHistoryOpen] = useState(false);
  const [savingStock, setSavingStock] = useState(false);

  useEffect(() => {
    setCurrentProduct(product);
    if (isOpen && product?.id) {
      fetchProductDetails();
    }
  }, [product, isOpen]);

  const fetchProductDetails = async () => {
    if (!product?.id) return;
    try {
      const res = await fetch(`${API_URL}/api/products/${product.id}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentProduct(data);
        if (onRefresh) onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveStock = async (qty, giaNhap, selectedOptionLabel) => {
    if (!addStockData || !currentProduct) return;
    const labelToUse = selectedOptionLabel !== undefined ? selectedOptionLabel : addStockData.label;

    setSavingStock(true);
    try {
      const res = await fetch(`${API_URL}/api/products/${currentProduct.id}/add-stock`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ phan_loai_ten: labelToUse, so_luong: qty, gia_nhap: giaNhap })
      });

      if (res.ok) {
        alert(`Đã nhập kho thành công ${qty} sản phẩm!`);
        setAddStockData(null);
        fetchProductDetails();
      } else {
        const err = await res.json();
        alert(`Lỗi: ${err.message}`);
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi hệ thống khi thêm tồn kho");
    } finally {
      setSavingStock(false);
    }
  };

  if (!isOpen || !currentProduct) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-[#1e3a8a] uppercase tracking-wide">Chi tiết Sản phẩm</h2>
            <p className="text-slate-500 text-sm mt-1">Mã SP: <span className="font-mono text-slate-700">{currentProduct.id}</span></p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm transition-colors hover:bg-slate-100 border border-slate-200"
            title="Đóng"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 flex flex-col md:flex-row gap-8 bg-white flex-1">
          {/* Cột trái: Ảnh */}
          <div className="w-full md:w-1/3 flex flex-col gap-4">
            <div className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
              <img
                src={currentProduct.hinh_anh_url || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="%23e2e8f0"/></svg>'}
                alt={currentProduct.ten}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="%23e2e8f0"/></svg>'; }}
              />
            </div>
          </div>

          {/* Cột phải: Thông tin */}
          <div className="w-full md:w-2/3 flex flex-col gap-6">
            <div>
              <h3 className="text-2xl font-black text-[#1e3a8a] mb-3">{currentProduct.ten}</h3>
              <div className="flex gap-2 mb-4">
                <span className="px-3 py-1 bg-blue-50 text-[#1e3a8a] rounded-full text-xs font-bold uppercase tracking-wide border border-blue-100">
                  {currentProduct.danh_muc}
                </span>
                {currentProduct.has_3d === 1 && (
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wide border border-emerald-100">
                    Hỗ trợ 3D/AR
                  </span>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsStockHistoryOpen(true)}
                  className="bg-slate-700 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  Lịch sử nhập hàng
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {currentProduct.ds_phan_loai && currentProduct.ds_phan_loai.length > 0 ? (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3">Tồn kho & Bảng giá theo tùy chọn (Options)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentProduct.ds_phan_loai.map((pl, idx) => {
                      const label = [
                        ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
                        ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
                        ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
                      ].join(' - ') || `Cấu hình ${idx + 1}`;

                      return (
                        <div key={idx} className="flex flex-col gap-2 bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-base font-bold text-[#1e3a8a] break-words">{label}</span>
                            <span className="text-sm text-slate-600">Kho: <span className="font-bold text-slate-900">{pl.ton_kho || '0'}</span></span>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            <div className="flex gap-4">
                              <div>
                                <span className="text-slate-400 uppercase block font-medium">Giá vốn:</span>
                                <span className="text-slate-700 font-bold">{pl.gia_nhap ? parseInt(pl.gia_nhap, 10).toLocaleString('vi-VN') + ' đ' : 'Chưa có'}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 uppercase block font-medium">Giá bán:</span>
                                <span className="text-red-600 font-bold">{pl.gia ? parseInt(pl.gia, 10).toLocaleString('vi-VN') + ' đ' : 'Chưa có'}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setPriceModalData({ isOpen: true, optionLabel: label });
                                }}
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded text-xs font-bold transition-colors"
                              >
                                Chỉnh giá
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const allOptions = (currentProduct.ds_phan_loai || []).map(p => [
                                    ...(Array.isArray(p.kich_thuoc) ? p.kich_thuoc.map(k => k.ten || k) : []),
                                    ...(Array.isArray(p.mau_sac) ? p.mau_sac.map(m => m.ten || m) : []),
                                    ...(Array.isArray(p.chat_lieu) ? p.chat_lieu.map(c => c.ten || c) : [])
                                  ].join(' - ')).filter(Boolean);
                                  setAddStockData({ isOpen: true, optionsList: allOptions, label: label });
                                }}
                                className="bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] border border-blue-200 px-2.5 py-1 rounded text-xs font-bold transition-colors"
                              >
                                Nhập hàng
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase mb-1">Tồn kho hiện tại</p>
                      <p className="text-lg font-bold text-slate-800">{currentProduct.ton_kho} <span className="text-sm font-normal text-slate-500">sản phẩm</span></p>
                    </div>
                    <div className="flex gap-6">
                      <div>
                        <span className="text-slate-400 text-xs uppercase block font-medium">Giá vốn:</span>
                        <span className="text-slate-700 text-sm font-bold">{currentProduct.gia_nhap ? parseInt(currentProduct.gia_nhap, 10).toLocaleString('vi-VN') + ' đ' : 'Chưa có'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-xs uppercase block font-medium">Giá bán:</span>
                        <span className="text-red-600 text-sm font-bold">{currentProduct.gia ? parseInt(currentProduct.gia, 10).toLocaleString('vi-VN') + ' đ' : 'Chưa có'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        setPriceModalData({ isOpen: true, optionLabel: "Mặc định" });
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm"
                    >
                      Chỉnh giá
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddStockData({ isOpen: true, optionsList: ["Mặc định"], label: "Mặc định" });
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm"
                    >
                      Nhập hàng
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-6 mt-2 flex-1">
              <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase">Mô tả chi tiết</h4>
              {currentProduct.mo_ta ? (
                <div
                  className="prose prose-sm prose-slate max-w-none text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 h-auto max-h-64 overflow-y-auto"
                  dangerouslySetInnerHTML={{ __html: currentProduct.mo_ta.replace(/src="([^"]*?)\/uploads\//g, `src="${API_URL}/uploads/`) }}
                />
              ) : (
                <p className="text-slate-400 italic text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">Chưa có mô tả chi tiết.</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0 rounded-b-2xl">
          <button
            onClick={() => onEdit(currentProduct.id)}
            className="px-6 py-2.5 bg-[#1e3a8a] text-white font-bold rounded-lg hover:bg-blue-800 transition-colors shadow-sm uppercase tracking-wide text-sm"
          >
            Chỉnh sửa sản phẩm
          </button>
        </div>

        <PriceHistoryModal
          isOpen={priceModalData?.isOpen}
          onClose={() => setPriceModalData(null)}
          product={{
            id: currentProduct.id,
            ten: currentProduct.ten,
            gia: parseInt(currentProduct.gia, 10),
            gia_nhap: currentProduct.gia_nhap ? parseInt(currentProduct.gia_nhap, 10) : 0,
            ds_phan_loai: currentProduct.ds_phan_loai
          }}
          initialOption={priceModalData?.optionLabel || ""}
          onSuccess={() => {
            fetchProductDetails();
          }}
        />

        <AddStockModal
          isOpen={addStockData?.isOpen}
          onClose={() => setAddStockData(null)}
          optionName={addStockData?.label}
          optionsList={addStockData?.optionsList || []}
          onSave={handleSaveStock}
          isSaving={savingStock}
        />

        <StockHistoryModal
          isOpen={isStockHistoryOpen}
          onClose={() => {
            setIsStockHistoryOpen(false);
            fetchProductDetails();
          }}
          productId={currentProduct.id}
          productName={currentProduct.ten}
        />
      </div>
    </div>,
    document.body
  );
}
