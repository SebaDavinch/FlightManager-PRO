import { useTheme } from '../contexts/ThemeContext';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'motion/react';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative w-16 h-8 rounded-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-[#1a1f2e] dark:to-[#2a2f3e] border border-gray-300 dark:border-[#2a2f3e] transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
      aria-label="Toggle theme"
    >
      {/* Background gradient that changes */}
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 dark:from-purple-500 dark:to-indigo-600 opacity-0 dark:opacity-100 transition-opacity duration-300"
        initial={false}
      />
      
      {/* Sliding circle */}
      <motion.div
        className="absolute top-1 w-6 h-6 rounded-full bg-white shadow-lg flex items-center justify-center"
        animate={{
          left: theme === 'dark' ? '36px' : '4px',
        }}
        transition={{
          type: 'spring',
          stiffness: 500,
          damping: 30,
        }}
      >
        {theme === 'dark' ? (
          <Moon className="w-4 h-4 text-purple-600" />
        ) : (
          <Sun className="w-4 h-4 text-yellow-500" />
        )}
      </motion.div>

      {/* Icons on the background */}
      <div className="absolute inset-0 flex items-center justify-between px-2">
        <Sun className="w-4 h-4 text-yellow-600 dark:text-gray-500 transition-colors" />
        <Moon className="w-4 h-4 text-gray-400 dark:text-purple-400 transition-colors" />
      </div>
    </button>
  );
}
