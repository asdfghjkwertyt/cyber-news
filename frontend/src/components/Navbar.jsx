import { FaMoon, FaSun } from 'react-icons/fa';

const categories = ['all', 'tech', 'cybersecurity'];

export default function Navbar({ activeCategory, onCategoryChange, darkMode, onToggleDarkMode }) {
  return (
    <nav className="w-full bg-white dark:bg-slate-900 shadow-sm border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between flex-wrap gap-4">
        <div className="text-2xl font-bold text-slate-900 dark:text-white">News Dashboard</div>
        <div className="flex items-center gap-2 flex-wrap">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                activeCategory === category
                  ? 'bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {category}
            </button>
          ))}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-md text-slate-600 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>
        </div>
      </div>
    </nav>
  );
}
