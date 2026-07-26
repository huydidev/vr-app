export const btn = {
  primary:
    "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded transition-colors duration-200 shadow-sm",

  secondary:
    "bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-medium px-5 py-2.5 rounded border border-slate-200 transition-colors duration-200 shadow-sm",

  ghost:
    "bg-transparent hover:bg-slate-100 active:bg-slate-200 text-slate-600 font-medium px-4 py-2 rounded transition-colors duration-200",

  danger:
    "bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold px-5 py-2.5 rounded transition-colors duration-200 shadow-sm",

  icon: "p-2 rounded border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors duration-200",
};

export const input = {
  base: "w-full px-4 py-2 border border-gray-300 rounded bg-white text-slate-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors shadow-sm",
  error: "w-full px-4 py-2 border border-red-300 rounded bg-red-50 text-slate-900 text-sm placeholder:text-red-300 focus:outline-none focus:ring-1 focus:ring-red-500 transition-colors shadow-sm",
  label: "block text-sm font-semibold text-slate-700 mb-1",
  hint: "text-xs text-gray-500 mt-1",
  errorMsg: "text-xs font-medium text-red-500 mt-1",
};

export const card = {
  base: "bg-white rounded border border-gray-200 shadow-sm",
  hover: "bg-white rounded border border-gray-200 shadow-sm hover:border-blue-500 hover:shadow transition-all duration-200 cursor-pointer overflow-hidden group",
  muted: "bg-gray-50 rounded border border-gray-200",
};

export const badge = {
  primary: "inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200",
  neutral: "inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200",
  success: "inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200",
  danger: "inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-50 text-red-700 border border-red-200",
  warning: "inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200",
};

export const nav = {
  link: "text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors duration-200",
  linkActive: "text-sm font-bold text-blue-600",
  sidebarItem: "flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors w-full group",
  sidebarItemActive: "flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold bg-slate-900 text-white w-full",
};

export const layout = {
  page: "min-h-screen flex flex-col bg-white text-slate-900",
  section: "w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8",
  divider: "border-t border-gray-200",
};

export const text = {
  h1: "text-3xl md:text-4xl font-bold text-slate-900 tracking-tight",
  h2: "text-2xl md:text-3xl font-bold text-slate-900 tracking-tight",
  h3: "text-lg md:text-xl font-bold text-slate-900",
  body: "text-sm md:text-base text-slate-600",
  caption: "text-xs text-gray-500",
  accent: "text-blue-600 font-semibold tracking-wide",
  price: "text-2xl md:text-3xl font-bold text-red-600 tracking-tight",
};

export const table = {
  wrapper: "rounded border border-gray-200 overflow-hidden shadow-sm bg-white",
  rowEven: "flex text-sm px-6 py-4 bg-gray-50 hover:bg-gray-100 transition-colors",
  rowOdd: "flex text-sm px-6 py-4 bg-white hover:bg-gray-50 transition-colors",
  cell: "text-slate-600 flex-shrink-0 font-medium",
  value: "text-slate-900 font-bold",
};
