import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search as SearchIcon, X, ArrowRight, CornerDownLeft, Command, FileText, Cpu, AlertTriangle, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AsyncView } from '@faserf/addon-ui';
import { searchData } from '../data/searchData';

const Search = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const results = useMemo(() => {
        if (!query.trim()) return [];
        const q = query.toLowerCase();
        return searchData.filter((item) =>
            item.title.toLowerCase().includes(q) ||
            item.content.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        ).slice(0, 6);
    }, [query]);

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown' && results.length > 0) {
            e.preventDefault();
            setSelectedIndex((prev) => (prev + 1) % results.length);
        } else if (e.key === 'ArrowUp' && results.length > 0) {
            e.preventDefault();
            setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
        } else if (e.key === 'Enter' && results.length > 0) {
            handleSelect(results[selectedIndex]);
        } else if (e.key === 'Escape') {
            onClose();
        }
    };

    const handleSelect = (item) => {
        navigate(item.link);
        onClose();
        setQuery('');
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Chipset': return <Cpu className="w-4 h-4" />;
            case 'Error': return <AlertTriangle className="w-4 h-4" />;
            case 'Guide': return <FileText className="w-4 h-4" />;
            case 'FAQ': return <MessageCircle className="w-4 h-4" />;
            default: return <FileText className="w-4 h-4" />;
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-overlay backdrop-blur-sm z-[100]"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-[101] px-4"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Quick Search"
                    >
                        <div className="glass rounded-[2rem] border-border-strong shadow-2xl overflow-hidden bg-surface">
                            <div className="p-5 sm:p-6 border-b border-border flex items-center gap-4 bg-surface">
                                <SearchIcon className="text-accent-text w-6 h-6 shrink-0" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Search chipsets, guides, errors..."
                                    className="bg-transparent border-none text-text text-lg sm:text-xl w-full placeholder:text-text-subtle font-medium rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)]"
                                    value={query}
                                    onChange={(e) => {
                                        setQuery(e.target.value);
                                        setSelectedIndex(0);
                                    }}
                                    onKeyDown={handleKeyDown}
                                />
                                <div className="flex items-center gap-2 shrink-0">
                                    <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded bg-surface-2 border border-border text-[10px] text-text-muted font-bold">
                                        <Command size={10} /> K
                                    </div>
                                    <button type="button" onClick={onClose} aria-label="Close Search" className="p-2 hover:bg-surface-2 rounded-xl transition-colors text-text-muted hover:text-text">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="max-h-[400px] overflow-y-auto p-4">
                                {query.trim() ? (
                                    <AsyncView
                                        state={{ loading: false, error: null, data: results }}
                                        emptyHeading={`No results for "${query}"`}
                                        emptyDescription="Try searching for MT9615, RT51, OTA, or USB Prep."
                                        emptyActionLabel="Clear Search"
                                        onEmptyAction={() => setQuery('')}
                                    >
                                        {(items) => (
                                            <div className="space-y-2">
                                                {items.map((item, index) => (
                                                    <button
                                                        type="button"
                                                        key={item.id}
                                                        onMouseEnter={() => setSelectedIndex(index)}
                                                        onClick={() => handleSelect(item)}
                                                        className={`w-full text-left p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all border ${selectedIndex === index ? 'bg-accent-soft border-tcl-red/30 ring-1 ring-tcl-red/30' : 'border-transparent hover:bg-surface-2'}`}
                                                    >
                                                        <div className="flex items-center gap-4 min-w-0">
                                                            <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${selectedIndex === index ? 'bg-tcl-red text-white' : 'bg-surface-2 text-text-muted'}`}>
                                                                {getCategoryIcon(item.category)}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="text-text font-bold truncate">{item.title}</span>
                                                                    <span className="text-[10px] uppercase font-black tracking-widest text-accent-text shrink-0">{item.category}</span>
                                                                </div>
                                                                <p className="text-sm text-text-muted line-clamp-1">{item.content}</p>
                                                            </div>
                                                        </div>
                                                        {selectedIndex === index && (
                                                            <div className="flex items-center gap-2 text-accent-text font-bold text-xs uppercase tracking-widest shrink-0 ml-2">
                                                                Go <CornerDownLeft size={14} />
                                                            </div>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </AsyncView>
                                ) : (
                                    <div className="py-6 px-2">
                                        <div className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-4">Popular Searches</div>
                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            {['MT9615', 'RT51', 'USB Prep', 'Verification Failed'].map((pop) => (
                                                <button
                                                    type="button"
                                                    key={pop}
                                                    onClick={() => setQuery(pop)}
                                                    className="p-3 rounded-xl border border-border hover:border-tcl-red/40 hover:bg-surface-2 text-left text-text-muted hover:text-text transition-all font-medium"
                                                >
                                                    {pop}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="p-4 border-t border-border bg-surface-2/70 flex items-center justify-between">
                                <div className="flex gap-6">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1 rounded bg-surface border border-border text-[10px] text-text-muted">
                                            <ArrowRight className="w-2.5 h-2.5 rotate-90" />
                                        </div>
                                        <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Navigate</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="px-1.5 py-0.5 rounded bg-surface border border-border text-[10px] text-text-muted">
                                            Enter
                                        </div>
                                        <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Select</span>
                                    </div>
                                </div>
                                <div className="text-[10px] text-accent-text font-black uppercase tracking-widest">TCL Hub Search</div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default Search;
