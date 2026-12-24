import React from 'react';
import { motion } from 'motion/react';
import { Terminal, GitPullRequest, Zap, ArrowRight, Heart, Code, Layers } from 'lucide-react';
import { fmtNumber } from '@faserf/ui-core';

const Github = ({ size = 20, className = '' }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
);

const Contribute = () => {
    const steps = [
        {
            icon: <Terminal className="text-accent-text" size={24} />,
            title: 'Clone the Repository',
            desc: "Use Git to download the code to your local machine. If you don't have Git, download the ZIP from GitHub.",
            code: 'git clone https://github.com/FaserF/TCL-Discussion-Telegram',
        },
        {
            icon: <Zap className="text-accent-text" size={24} />,
            title: 'Run the Dev Script',
            desc: "We made it simple. Just right-click 'dev.ps1' and 'Run with PowerShell'. It installs everything and opens the site.",
            code: './dev.ps1',
        },
        {
            icon: <Code className="text-accent-text" size={24} />,
            title: 'Make Your Changes',
            desc: "Open the project in VS Code. All documentation is in 'src/pages'. Edit the text and see live updates in your browser.",
        },
        {
            icon: <GitPullRequest className="text-accent-text" size={24} />,
            title: 'Submit a PR',
            desc: 'Push your changes to your fork and create a Pull Request. Our automated checks will verify everything is perfect.',
        },
    ];

    return (
        <div className="relative min-h-screen">
            <div className="bg-mesh opacity-40" />

            <div className="pt-28 sm:pt-36 pb-20 relative z-10 max-w-5xl mx-auto px-4">
                <header className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-soft border border-tcl-red/25 text-accent-text text-[10px] font-black uppercase tracking-[0.2em] mb-6"
                    >
                        <Heart className="w-3 h-3 fill-tcl-red" />
                        Join the Mission
                    </motion.div>
                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-black mb-6 tracking-tight text-text">
                        How to <span className="text-gradient">Contribute</span>
                    </h1>
                    <p className="text-base sm:text-xl text-text-muted max-w-2xl mx-auto leading-relaxed">
                        You don't need to be a software engineer to help. Whether it's fixing a typo,
                        adding a new chipset, or updating an FAQ, every contribution matters.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-6 sm:gap-8 mb-24 sm:mb-32">
                    {steps.map((step, i) => (
                        <motion.div
                            key={step.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="glass p-6 sm:p-10 rounded-[2.5rem] border-border flex flex-col md:flex-row gap-6 sm:gap-8 items-start hover:border-tcl-red/30 transition-all group"
                        >
                            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-surface-2 flex items-center justify-center shrink-0 group-hover:bg-accent-soft transition-all">
                                {step.icon}
                            </div>
                            <div className="flex-1 min-w-0 w-full">
                                <h3 className="text-xl sm:text-2xl font-bold text-text mb-3 flex items-center gap-3">
                                    <span className="text-accent-text opacity-35 text-3xl sm:text-4xl font-black tabular-nums">
                                        {fmtNumber(i + 1, { minimumIntegerDigits: 2 })}
                                    </span>
                                    <span>{step.title}</span>
                                </h3>
                                <p className="text-text-muted leading-relaxed mb-4 sm:mb-6">{step.desc}</p>
                                {step.code && (
                                    <div className="bg-surface-2 rounded-xl p-4 border border-border font-mono text-xs sm:text-sm text-accent-text flex justify-between items-center gap-3 overflow-x-auto">
                                        <code className="break-all sm:break-normal">{step.code}</code>
                                        <Layers size={14} className="opacity-50 shrink-0" />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Advanced Info */}
                <section className="mb-24 sm:mb-32 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="glass p-8 sm:p-10 rounded-[2.5rem] border-border">
                        <div className="flex items-center gap-3 text-accent-text font-black text-xs uppercase tracking-widest mb-6">
                            <Github size={16} /> Repository Structure
                        </div>
                        <ul className="space-y-4 text-sm font-medium">
                            <li className="flex items-center gap-3 text-text-muted">
                                <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-tcl-red" />
                                <span><code className="font-mono text-text">src/pages/FAQ.jsx</code> — All troubleshooting content</span>
                            </li>
                            <li className="flex items-center gap-3 text-text-muted">
                                <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-tcl-red" />
                                <span><code className="font-mono text-text">src/pages/FlashingGuide.jsx</code> — Chipset technical info</span>
                            </li>
                            <li className="flex items-center gap-3 text-text-muted">
                                <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-tcl-red" />
                                <span><code className="font-mono text-text">src/data/searchData.js</code> — Global search index</span>
                            </li>
                        </ul>
                    </div>

                    <div className="glass p-8 sm:p-10 rounded-[2.5rem] border-border">
                        <div className="flex items-center gap-3 text-info font-black text-xs uppercase tracking-widest mb-6">
                            <Zap size={16} /> Code Standards
                        </div>
                        <p className="text-sm text-text-muted leading-relaxed mb-6">
                            We use Tailwind CSS v4 with <code className="font-mono text-text">@faserf/tokens</code> v10 and Motion for animations.
                            If you add a new chipset, please also update the search index in <code className="font-mono text-text">searchData.js</code>.
                        </p>
                        <div className="p-4 rounded-xl bg-info-soft border border-info/25 text-xs text-info italic text-center">
                            "Perfect is the enemy of good. Just submit your edit and we'll polish it together!"
                        </div>
                    </div>
                </section>

                <div className="text-center">
                    <a
                        href="https://github.com/FaserF/TCL-Discussion-Telegram"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-8 sm:px-10 py-4 sm:py-5 rounded-2xl bg-text text-bg font-black text-base sm:text-lg hover:scale-105 transition-all shadow-xl inline-flex items-center justify-center gap-2"
                    >
                        <Github /> Open GitHub Repository <ArrowRight />
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Contribute;
