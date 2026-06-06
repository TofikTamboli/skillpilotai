import React, { useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ThemeDropdown } from "./ThemeDropdown";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  // Determine which icon to display based on the selected theme
  // We use resolvedTheme (which resolves 'system' to 'dark' or 'light')
  // but we can also check theme value to represent selection exactly.
  const getThemeIcon = () => {
    switch (theme) {
      case "light":
        return <Sun className="w-4.5 h-4.5 text-orange-500" />;
      case "dark":
        return <Moon className="w-4.5 h-4.5 text-purple-400" />;
      case "system":
      default:
        return <Monitor className="w-4.5 h-4.5 text-blue-400" />;
    }
  };

  return (
    <div className="relative inline-block text-left select-none">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileTap={{ scale: 0.95 }}
        aria-label="Toggle theme selection"
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="flex items-center justify-center w-10 h-10 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-500 hover:text-gray-950 dark:hover:text-gray-150 hover:bg-gray-50 dark:hover:bg-gray-900/40 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all shadow-sm"
      >
        {getThemeIcon()}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <ThemeDropdown
            activeTheme={theme}
            onSelectTheme={setTheme}
            onClose={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
