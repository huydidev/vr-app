const colors = {
  primary: "amber",
  neutral: "slate",
};

export const btn = {
  primary: `bg-${colors.primary}-700 hover:bg-${colors.primary}-600 active:bg-${colors.primary}-800 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors duration-150 shadow-sm`,
  secondary: `bg-white hover:bg-${colors.neutral}-50 active:bg-${colors.neutral}-100 text-${colors.neutral}-700 font-medium px-5 py-2.5 rounded-xl border border-${colors.neutral}-200 transition-colors duration-150`,
  ghost: `bg-transparent hover:bg-${colors.neutral}-100 active:bg-${colors.neutral}-200 text-${colors.neutral}-600 font-medium px-4 py-2 rounded-xl transition-colors duration-150`,
  
};
