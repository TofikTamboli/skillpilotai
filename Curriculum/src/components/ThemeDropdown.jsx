import React, { useEffect, useRef } from "react";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { motion } from "motion/react";

export function ThemeDropdown({ activeTheme, onSelectTheme, onClose }) {
  const dropdownRef = useRef(null);

  // Close the dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  // Handle escape key to close
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const items = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <motion.div
      ref={dropdownRef}
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="absolute right-0 mt-2 w-36 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-1.5 shadow-xl shadow-black/10 dark:shadow-black/50 z-50 overflow-hidden"
    >
      <ul className="space-y-0.5" role="menu">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTheme === item.value;

          return (
            <li key={item.value} role="none">
              <button
                onClick={() => {
                  onSelectTheme(item.value);
                  onClose();
                }}
                role="menuitem"
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-sans font-medium cursor-pointer transition-all ${
                  isActive
                    ? "bg-gray-100 dark:bg-gray-900 text-purple-600 dark:text-purple-300 font-semibold"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900/40"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-purple-500 dark:text-purple-300" : "text-gray-400 dark:text-gray-500"}`} />
                <span className="flex-1">{item.label}</span>
                {isActive && (
                  <Check className="w-3.5 h-3.5 text-purple-500 dark:text-purple-300 flex-shrink-0" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}
