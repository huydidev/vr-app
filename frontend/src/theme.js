const colors = {
  primary: "amber",
  neutral: "slate",
};

export const btn = {
  primary:
    "bg-amber-700 hover:bg-amber-600 active:bg-amber-800 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors duration-150 shadow-sm",

  secondary:
    "bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-medium px-5 py-2.5 rounded-xl border border-slate-200 transition-colors duration-150",

  ghost:
    "bg-transparent hover:bg-slate-100 active:bg-slate-200 text-slate-600 font-medium px-4 py-2 rounded-xl transition-colors duration-150",

  danger:
    "bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors duration-150 shadow-sm",

  icon: "p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 transition-colors duration-150",
};

export const input = {
  base: `w-full px-4 py-2.5 rounded-xl border border-${colors.neutral}-200 bg-white text-${colors.neutral}-800 text-sm placeholder:text-${colors.neutral}-400 focus:outline-none focus:ring-2 focus:ring-${colors.primary}-300 focus:border-${colors.primary}-400 transition duration-150`,
  error: `w-full px-4 py-2.5 rounded-xl border border-red-300 bg-red-50 text-${colors.neutral}-800 text-sm placeholder:text-${colors.neutral}-400 focus:outline-none focus:ring-2 focus:ring-red-200 transition duration-150`,
  label: `block text-sm font-medium text-${colors.neutral}-700 mb-1`,
  hint: `text-xe text-${colors.neutral}-400 mt-1`,
  errorMsg: `text-xs text-red-500 mt-1`,
};

export const card = {
  base: `bg-white rounded-2xl border border-${colors.neutral}-100 shadow-sm`,
  hover: `bg-white rounded-2xl border border-${colors.neutral}-100 shadow-sm hover:shadow-md hover:border-${colors.neutral}-200 transition-all duration-200 cursor-pointer`,
  muted: `bg-${colors.neutral}-50 rounded-2xl border border-${colors.neutral}-100`,
};

export const badge = {
  primary: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${colors.primary}-100 text-${colors.primary}-800`,
  neutral: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${colors.neutral}-100 text-${colors.neutral}-700`,
  success: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700`,
  danger: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700`,
  warning: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700`,
};

export const nav = {
  link: `text-sm font-medium text-${colors.neutral}-600 hover:text-${colors.primary}-700 transition-colors duration-150`,
  linkActive: `text-sm font-medium text-${colors.primary}-700`,
  sidebarItem: `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-${colors.neutral}-700 hover:bg-${colors.neutral}-100 transition-colors duration-150 w-full`,
  sidebarItemActive: `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium bg-${colors.neutral}-950 text-white shadow-sm w-full`,
};

export const layout = {
  page: `min-h-screen flex flex-col bg-white text-${colors.neutral}-800`,
  section: `w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6`,
  divider: `border-t border-${colors.neutral}-100`,
};

export const text = {
  h1: "text-3xl font-bold text-slate-900",
  h2: "text-2xl font-bold text-slate-900",
  h3: "text-lg font-semibold text-slate-800",
  body: "text-sm text-slate-600 leading-relaxed",
  caption: "text-xs text-slate-400",
  accent: "text-amber-700 font-medium",
  price: "text-2xl font-bold text-amber-900",
};

export const table = {
  wrapper: `rounded-xl border border-${colors.neutral}-100 overflow-hidden`,
  rowEven: `flex text-sm px-4 py-3 bg-${colors.neutral}-50`,
  rowOdd: `flex text-sm px-4 py-3 bg-white`,
  cell: `text-${colors.neutral}-500 flex-shrink-0`,
  value: `text-${colors.neutral}-800 font-medium`,
};
