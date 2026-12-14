import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client';

const CATEGORY_ICONS = {
  '': 'local_mall',
  'Audio & Tech': 'headphones',
  Workspace: 'keyboard',
  'Kitchen & Brew': 'coffee_maker',
  'Everyday Carry': 'watch',
};

export default function CategoryRibbon() {
  const [categories, setCategories] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const selectedCategory = location.pathname === '/' ? searchParams.get('category') || '' : null;

  useEffect(() => {
    let cancelled = false;
    apiRequest('/categories')
      .then((data) => {
        if (!cancelled) setCategories(data.categories || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  const totalCount = categories.reduce((sum, c) => sum + c.count, 0);

  const selectCategory = (catName) => {
    if (location.pathname !== '/') {
      navigate(catName ? `/?category=${encodeURIComponent(catName)}` : '/');
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (catName) {
      next.set('category', catName);
    } else {
      next.delete('category');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  };

  const items = [
    { name: '', label: 'All Objects', count: totalCount || 12 },
    ...categories.map((c) => ({ name: c.name, label: c.name, count: c.count })),
  ];

  return (
    <div className="w-full bg-white/58 dark:bg-[#09101D]/62 backdrop-blur-xl border-b border-azure-rich/25 dark:border-dark-outline-variant/80">
      <div className="max-w-7xl mx-auto px-gutter-lg py-2.5 flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar">
        {items.map((item) => {
          const active = selectedCategory === item.name;
          const iconName = CATEGORY_ICONS[item.name] || 'category';
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => selectCategory(item.name)}
              className={`group relative flex flex-col items-center gap-1.5 px-3 py-1.5 rounded-md shrink-0 transition-all duration-150 hover:-translate-y-0.5 active:scale-95 ${
                active
                  ? 'text-[#041E30] dark:text-cyan-glass'
                  : 'text-[#1E293B] dark:text-[#CBD5E1] hover:text-[#041E30] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <span
                className={`w-11 h-11 rounded-md flex items-center justify-center transition-all duration-200 ${
                  active
                    ? 'skeuo-btn-cobalt bg-gradient-to-br from-cobalt-ribbon to-azure-rich text-frost-white-pure border border-white/50 shadow-md scale-105'
                    : 'skeuo-well bg-white/75 dark:bg-[#141F33]/75 text-azure-rich dark:text-cyan-glass border border-azure-rich/25 dark:border-dark-outline-variant group-hover:bg-white/95 dark:group-hover:bg-[#1C2B45]'
                }`}
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  {iconName}
                </span>
              </span>

              <span className="flex items-center gap-1 font-label text-body-sm font-bold whitespace-nowrap">
                <span>{item.label}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                    active
                      ? 'bg-cobalt-ribbon/15 text-[#041E30] dark:bg-cyan-glass/20 dark:text-cyan-glass'
                      : 'bg-azure-rich/10 text-[#334155] dark:bg-white/10 dark:text-[#94A3B8]'
                  }`}
                >
                  {item.count}
                </span>
              </span>

              {active && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-cobalt-ribbon dark:bg-cyan-glass" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
