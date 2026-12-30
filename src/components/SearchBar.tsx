import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Store, Tag, ShoppingBag } from 'lucide-react';
import { getSuggestions, type SearchSuggestion } from '../services/search';

interface Props {
  initialQuery?: string;
  size?: 'large' | 'normal';
  placeholder?: string;
  onSearch?: (query: string) => void;
  autoFocus?: boolean;
}

export function SearchBar({
  initialQuery = '',
  size = 'normal',
  placeholder = 'Que recherchez-vous aujourd\'hui ?',
  onSearch,
  autoFocus,
}: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);

  const suggestions = useMemo(() => getSuggestions(query, 6), [query]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const submit = (value?: string) => {
    const q = (value ?? query).trim();
    setOpen(false);
    if (onSearch) {
      onSearch(q);
      return;
    }
    if (q) navigate(`/produits?q=${encodeURIComponent(q)}`);
    else navigate('/produits');
  };

  const goSuggestion = (s: SearchSuggestion) => {
    setOpen(false);
    if (s.type === 'query') {
      if (onSearch) onSearch(s.label);
      else navigate(s.to);
    } else {
      navigate(s.to);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) {
      if (e.key === 'Enter') submit();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) goSuggestion(suggestions[activeIndex]);
      else submit();
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const iconFor = (type: SearchSuggestion['type']) => {
    switch (type) {
      case 'product': return <ShoppingBag className="h-4 w-4 text-bissap" />;
      case 'category': return <Tag className="h-4 w-4 text-plantain-700" />;
      case 'shop': return <Store className="h-4 w-4 text-leaf" />;
      default: return <Search className="h-4 w-4 text-leaf/60" />;
    }
  };

  const isLarge = size === 'large';

  return (
    <div ref={rootRef} className="relative w-full">
      <div className={`flex items-center gap-2 rounded-full border bg-white shadow-soft transition-all focus-within:border-plantain focus-within:ring-4 focus-within:ring-plantain/15 ${isLarge ? 'p-2 pl-5' : 'p-1.5 pl-4'} border-leaf/10`}>
        <Search className={`${isLarge ? 'h-5 w-5' : 'h-4 w-4'} text-leaf/45 flex-shrink-0`} />
        <input
          type="search"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActiveIndex(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={`w-full bg-transparent font-body text-ink placeholder:text-leaf/40 focus:outline-none ${isLarge ? 'py-3 text-base' : 'py-2 text-sm'}`}
          aria-label="Rechercher un produit ou une boutique"
          aria-expanded={open}
          aria-autocomplete="list"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); onSearch?.(''); setOpen(false); }}
            className="rounded-full px-2 py-1 text-xs font-medium text-leaf/50 hover:text-leaf"
            aria-label="Effacer la recherche"
          >
            Effacer
          </button>
        )}
        <button
          type="button"
          onClick={() => submit()}
          className={`inline-flex items-center gap-2 rounded-full bg-bissap font-semibold text-white transition-colors hover:bg-bissap-600 ${isLarge ? 'px-6 py-3 text-sm' : 'px-4 py-2 text-sm'}`}
        >
          <span className="hidden sm:inline">Rechercher</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-leaf/10 bg-white shadow-lifted">
          <ul className="py-2" role="listbox">
            {suggestions.map((s, idx) => (
              <li key={`${s.type}-${s.label}-${s.to}`}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => goSuggestion(s)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${idx === activeIndex ? 'bg-plantain/10' : 'hover:bg-sand'}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand">
                    {iconFor(s.type)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink truncate">{s.label}</span>
                    {s.sublabel && <span className="block text-xs text-leaf/50">{s.sublabel}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-leaf/5 bg-sand/60 px-4 py-2 text-[11px] text-leaf/50">
            Astuce : essayez « bâton de manioc », « bobolo » ou « plantain ».
          </div>
        </div>
      )}
    </div>
  );
}
