import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, token, isLoading } = useAuth();

  // Đang gọi API lấy thông tin user thì hiển thị loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Chưa đăng nhập (không có token/user) => đá về trang Login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Đã đăng nhập nhưng không có quyền truy cập (vd: user vào trang admin) => đá về trang chủ
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // Đủ điều kiện => Render Component con
  return <Outlet />;
}
