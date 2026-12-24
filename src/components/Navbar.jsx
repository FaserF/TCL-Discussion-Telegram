import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Menu, X, Monitor, Search as SearchIcon, Command, Sun, Moon, Contrast } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Search from './Search';

const nextThemeLabel = (theme, resolvedTheme) => {
    if (theme === 'light') return 'Dark';
    if (theme === 'dark') return 'OLED';
    if (theme === 'oled') return 'Light';
    return resolvedTheme === 'dark' ? 'Light' : 'Dark';
};

const ThemeIcon = ({ theme, resolvedTheme, size = 20 }) => {
    if (theme === 'oled') return <Contrast size={size} />;
    if (resolvedTheme === 'dark') return <Sun size={size} />;
    return <Moon size={size} />;
};

const Navbar = ({ theme, resolvedTheme, cycleTheme }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        const handleKeyDown = (e) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setIsSearchOpen(true);
            }
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Encyclopedia', path: '/guides' },
        { name: 'FAQ', path: '/faq' },
        { name: 'Contribute', path: '/contribute' },
    ];

    const switchLabel = `Switch to ${nextThemeLabel(theme, resolvedTheme)} Mode`;

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'py-3' : 'py-5'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className={`glass rounded-2xl px-4 sm:px-6 transition-all duration-300 ${scrolled ? 'border-tcl-red/30 bg-surface/90' : 'border-border bg-surface/60'}`}>
                    <div className="flex items-center justify-between h-16">
                        <Link to="/" className="flex items-center gap-3 group min-w-0">
                            <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-tcl-red to-tcl-accent flex items-center justify-center glow group-hover:-rotate-12 transition-transform shadow-lg">
                                <Monitor className="text-white w-6 h-6" />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="text-text font-black text-lg sm:text-xl leading-none truncate">
                                    <span className="sm:hidden">TCL <span className="text-accent-text italic">Hub</span></span>
                                    <span className="hidden sm:inline">Community <span className="text-accent-text italic">Resource</span></span>
                                </span>
                                <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5 truncate">TCL Firmware Hub</span>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <div className="hidden md:flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setIsSearchOpen(true)}
                                aria-label="Quick Search"
                                className="flex items-center gap-6 px-4 py-2 rounded-xl text-sm font-medium text-text-muted hover:text-text hover:bg-surface-2 transition-all mr-4 border border-transparent hover:border-border"
                            >
                                <div className="flex items-center gap-2">
                                    <SearchIcon size={16} />
                                    <span>Quick Search...</span>
                                </div>
                                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-2 border border-border text-[10px] font-bold">
                                    <Command size={10} /> K
                                </div>
                            </button>

                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.path}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold tracking-tight transition-all hover:bg-surface-2 ${location.pathname === link.path ? 'text-accent-text' : 'text-text-muted hover:text-text'}`}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <div className="w-px h-6 bg-border mx-3" />

                            <button
                                type="button"
                                onClick={cycleTheme}
                                className="p-2.5 rounded-xl text-text-muted hover:text-text hover:bg-surface-2 transition-all mr-2 border border-transparent hover:border-border"
                                title={switchLabel}
                                aria-label={switchLabel}
                            >
                                <ThemeIcon theme={theme} resolvedTheme={resolvedTheme} size={20} />
                            </button>

                            <a
                                href="https://t.me/tclupdates_discussion"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-5 py-2.5 rounded-xl bg-tcl-red text-white text-sm font-black hover:scale-105 active:scale-95 transition-all shadow-lg glow flex items-center gap-2 whitespace-nowrap"
                            >
                                <MessageSquare className="w-4 h-4" />
                                <span>Join Group</span>
                            </a>
                        </div>

                        {/* Mobile Buttons */}
                        <div className="md:hidden flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={cycleTheme}
                                aria-label={switchLabel}
                                className="p-2 rounded-xl glass border-border text-text-muted hover:text-text transition-colors"
                            >
                                <ThemeIcon theme={theme} resolvedTheme={resolvedTheme} size={20} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsSearchOpen(true)}
                                aria-label="Open Search"
                                className="p-2 rounded-xl glass border-border text-text-muted hover:text-text transition-colors"
                            >
                                <SearchIcon className="w-5 h-5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(!isOpen)}
                                aria-label={isOpen ? 'Close Menu' : 'Open Menu'}
                                className="p-2 rounded-xl glass border-border text-text-muted hover:text-text transition-colors"
                            >
                                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed inset-x-0 top-[92px] z-40 p-4 md:hidden"
                    >
                        <div className="glass p-6 rounded-[2rem] border-border-strong shadow-2xl flex flex-col gap-4 bg-surface/95">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.path}
                                    onClick={() => setIsOpen(false)}
                                    className={`text-2xl font-black px-2 py-1 rounded-xl ${location.pathname === link.path ? 'text-accent-text' : 'text-text'}`}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <div className="h-px bg-border w-full my-1" />
                            <a
                                href="https://t.me/tclupdates_discussion"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-4 rounded-2xl bg-tcl-red text-white text-center font-black text-lg shadow-lg"
                            >
                                Support Group
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Search Modal */}
            <Search isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        </nav>
    );
};

export default Navbar;
