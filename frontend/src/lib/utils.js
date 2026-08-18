import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatVNTime(dateStr, options = {}) {
  if (!dateStr) return '';
  let str = dateStr.toString();
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(str)) {
    str = str.replace(' ', 'T') + 'Z';
  }
  try {
    const d = new Date(str);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour12: false,
      ...options
    });
  } catch (e) {
    return dateStr;
  }
}

export function formatVNPrice(price) {
  if (price === undefined || price === null || isNaN(price)) return '0 đ';
  return Number(price).toLocaleString('vi-VN') + ' đ';
}

