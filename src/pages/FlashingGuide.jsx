import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Usb, Info,
    Cpu, AlertCircle, ChevronDown, ChevronUp,
    Monitor, Smartphone, Terminal, ShieldCheck, Globe, Link2, Download, ArrowRight,
} from 'lucide-react';
import { AsyncView } from '@faserf/addon-ui';
import { fmtDate, fmtNumber } from '@faserf/ui-core';
import chipsets from '../data/chipsets.json';
import { CN_KNOWN_MODELS, parseFirmwareUrl } from '../utils/firmwareUrl';

const FlashingGuide = () => {
    const [activeChipset, setActiveChipset] = useState(null);
    const [regionFilter, setRegionFilter] = useState('ALL');
    const [manualUrl, setManualUrl] = useState('');

    const filteredChipsets = chipsets.filter((c) => {
        if (regionFilter === 'ALL') return true;
        if (regionFilter === 'CN') return c.name.includes('(CN)') || c.name.includes('T653T11');
        if (regionFilter === 'NA') return c.name.includes('(NA');
        return !c.name.includes('(CN)') && !c.name.includes('(NA');
    });

    const parsedManual = manualUrl.trim() ? parseFirmwareUrl(manualUrl) : null;

    return (
        <div className="relative min-h-screen">
            <div className="bg-mesh opacity-50" />

            <div className="pt-28 sm:pt-36 pb-20 relative z-10 max-w-6xl mx-auto px-4">
                <header className="mb-12 sm:mb-20 text-center md:text-left font-black tracking-tight px-2">
                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-black mb-6 text-text">
                        Technical <span className="text-gradient">Encyclopedia</span>
                    </h1>
                </header>

                {/* Comparison Matrix */}
                <section className="mb-24 sm:mb-32">
                    <h2 className="text-xl sm:text-2xl font-bold mb-8 sm:mb-10 flex items-center gap-3 px-2 text-text">
                        <Monitor className="text-accent-text" />
                        Comparison: OTA vs IMG
                    </h2>
                    <div className="overflow-x-auto rounded-3xl border border-border glass">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="border-b border-border bg-surface-2/80">
                                    <th className="p-4 sm:p-6 text-[10px] sm:text-sm font-bold uppercase tracking-wider text-text-muted">Feature</th>
                                    <th className="p-4 sm:p-6 text-[10px] sm:text-sm font-bold uppercase tracking-wider text-accent-text">OTA (Local Update)</th>
                                    <th className="p-4 sm:p-6 text-[10px] sm:text-sm font-bold uppercase tracking-wider text-warn">IMG / PKG (Flash)</th>
                                </tr>
                            </thead>
                            <tbody className="text-text-muted text-sm sm:text-base">
                                <tr className="border-b border-border">
                                    <td className="p-4 sm:p-6 font-bold text-text">Data Safety</td>
                                    <td className="p-4 sm:p-6"><span className="text-ok bg-ok-soft border border-ok/25 px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold">Safe - Keeps Data</span></td>
                                    <td className="p-4 sm:p-6"><span className="text-err bg-err-soft border border-err/25 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase">Wipe - Factory Reset</span></td>
                                </tr>
                                <tr className="border-b border-border">
                                    <td className="p-4 sm:p-6 font-bold text-text">File Formats</td>
                                    <td className="p-4 sm:p-6">One single .zip file</td>
                                    <td className="p-4 sm:p-6">Unzipped .img, .pkg, or .bin</td>
                                </tr>
                                <tr className="border-b border-border">
                                    <td className="p-4 sm:p-6 font-bold text-text">Trigger Method</td>
                                    <td className="p-4 sm:p-6">TV Menu → Update → Local</td>
                                    <td className="p-4 sm:p-6">Power Button / Manual Trigger</td>
                                </tr>
                                <tr>
                                    <td className="p-4 sm:p-6 font-bold text-text">Use Case</td>
                                    <td className="p-4 sm:p-6">Normal Upgrade</td>
                                    <td className="p-4 sm:p-6">Downgrade / Recovery</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Chipset Explorer */}
                <section className="mb-24 sm:mb-32">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 sm:mb-10 px-2 gap-4">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold mb-2 flex items-center gap-3 text-text">
                                <Cpu className="text-info" />
                                Technical Chipset Directory
                            </h2>
                            <p className="text-sm text-text-muted max-w-lg mb-2">
                                Identified by firmware strings like V8-T615T03. Showing <span className="tabular-nums font-semibold text-text">{fmtNumber(filteredChipsets.length)}</span> of <span className="tabular-nums font-semibold text-text">{fmtNumber(chipsets.length)}</span> community-sourced platforms.
                            </p>
                            <div className="flex items-center gap-2 text-[10px] bg-info-soft text-info border border-info/25 px-3 py-1 rounded-full w-fit font-bold uppercase tracking-wider">
                                <Info size={12} /> Always verify your SN with the bot
                            </div>
                        </div>
                        <a href="https://t.me/FirmwareTCLbot" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-info font-bold hover:underline text-sm">
                            Check via Bot <ArrowRight size={14} />
                        </a>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6 px-2">
                        {['ALL', 'EU', 'NA', 'CN'].map((reg) => (
                            <button
                                key={reg}
                                type="button"
                                onClick={() => {
                                    setRegionFilter(reg);
                                    setActiveChipset(null);
                                }}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${regionFilter === reg
                                    ? 'bg-tcl-red text-white border-tcl-red'
                                    : 'border-border bg-surface text-text-muted hover:text-text hover:border-border-strong'
                                    }`}
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <Globe size={12} /> {reg === 'ALL' ? 'All Regions' : reg}
                                </span>
                            </button>
                        ))}
                    </div>

                    <AsyncView
                        state={{ loading: false, error: null, data: filteredChipsets }}
                        emptyHeading={`No chipsets match region ${regionFilter}`}
                        emptyDescription="Switch back to All Regions to browse the full directory."
                        emptyActionLabel="Show All Regions"
                        onEmptyAction={() => setRegionFilter('ALL')}
                    >
                        {(items) => (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                                {items.map((c, i) => (
                                    <motion.button
                                        type="button"
                                        key={c.name}
                                        whileHover={{ scale: 1.01 }}
                                        onClick={() => setActiveChipset(activeChipset === i ? null : i)}
                                        aria-expanded={activeChipset === i}
                                        className="w-full text-left glass p-5 sm:p-6 rounded-2xl border-border cursor-pointer transition-all hover:border-border-strong"
                                    >
                                        <div className="flex justify-between items-center gap-4">
                                            <div className="min-w-0">
                                                <h4 className="text-base sm:text-lg font-extrabold text-text">{c.name}</h4>
                                                <p className="text-[10px] sm:text-sm text-accent-text font-medium uppercase tracking-widest">{c.type}</p>
                                            </div>
                                            {activeChipset === i ? <ChevronUp className="text-text-muted shrink-0" /> : <ChevronDown className="text-text-muted shrink-0" />}
                                        </div>
                                        <AnimatePresence>
                                            {activeChipset === i && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="pt-4 mt-4 border-t border-border">
                                                        <div className="text-[10px] text-text-subtle mb-2 uppercase font-bold tracking-widest">Typical Models</div>
                                                        <div className="text-sm sm:text-base text-text font-bold">{c.models}</div>
                                                        <div className="mt-4 p-3 rounded-xl bg-info-soft border border-info/25 text-[10px] sm:text-xs text-info font-medium">
                                                            Recommended: Always check your 'Software Version' in About menu. V8-T615T03... corresponds to MT9615.
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.button>
                                ))}
                            </div>
                        )}
                    </AsyncView>
                </section>

                {/* CN Region & Manual Official Firmware URL Inspector */}
                <section className="mb-24 sm:mb-32">
                    <div className="glass p-6 sm:p-8 rounded-3xl border border-border space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-3 text-text">
                                    <Link2 className="text-accent-text" />
                                    CN Region & Manual Firmware URL Validator
                                </h2>
                                <p className="text-sm text-text-muted mt-1">
                                    Verify official CN (<code className="font-mono text-text">file-fota-tv.api.leiniao.com</code>) or Global (<code className="font-mono text-text">cedock.com</code>) firmware URLs before downloading.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            {CN_KNOWN_MODELS.map((item) => (
                                <button
                                    key={item.platform}
                                    type="button"
                                    onClick={() => setManualUrl(item.downloadUrl)}
                                    className="text-left px-4 py-3 rounded-2xl bg-surface-2 hover:bg-accent-soft border border-border hover:border-tcl-red/30 transition-all text-xs"
                                >
                                    <div className="font-bold text-text">{item.model}</div>
                                    <div className="text-text-muted tabular-nums">Platform {item.platform} · Project ID {item.projectId} · {item.latestVersion}</div>
                                </button>
                            ))}
                        </div>

                        <input
                            type="url"
                            value={manualUrl}
                            onChange={(e) => setManualUrl(e.target.value)}
                            aria-label="Official firmware URL"
                            placeholder="Paste an official firmware URL (e.g. file-fota-tv.api.leiniao.com/2026/.../V8-T653T11-LF1V751.zip)"
                            className="w-full px-4 py-3 rounded-xl bg-surface-2 border border-border text-sm text-text placeholder:text-text-subtle focus:border-tcl-red focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)]"
                        />

                        {manualUrl.trim() && (
                            parsedManual ? (
                                <div className="p-4 rounded-2xl bg-ok-soft border border-ok/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
                                    <div className="space-y-1">
                                        <div className="font-bold text-ok">
                                            Verified Official {parsedManual.region} Package · {parsedManual.version}
                                        </div>
                                        <div className="text-text-muted text-xs tabular-nums">
                                            Platform: <code className="font-mono text-text">{parsedManual.platform}</code> · Type: {parsedManual.releaseType} · Date: {parsedManual.releaseDate !== '—' ? fmtDate(parsedManual.releaseDate) : '—'}
                                        </div>
                                    </div>
                                    <a
                                        href={parsedManual.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 rounded-xl bg-tcl-red text-white font-bold text-xs inline-flex items-center gap-2 shrink-0"
                                    >
                                        <Download size={14} /> Download Package
                                    </a>
                                </div>
                            ) : (
                                <div className="p-4 rounded-2xl bg-err-soft border border-err/30 text-xs text-err">
                                    Invalid or untrusted firmware URL. Only official <code className="font-mono">*.api.leiniao.com</code>, <code className="font-mono">*.cedock.com</code>, and <code className="font-mono">celesw.tcl.com</code> URLs are accepted.
                                </div>
                            )
                        )}
                    </div>
                </section>

                {/* Detailed Flashing Steps with Visuals */}
                <section className="space-y-16 sm:space-y-20">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 items-center">
                        <div>
                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-accent-soft flex items-center justify-center text-accent-text mb-6">
                                <Usb size={32} />
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-bold mb-6 text-text">Phase 1: USB Media Prep</h2>
                            <div className="space-y-6">
                                <StepItem icon={<ShieldCheck className="text-ok" />} title="Filesystem: FAT32" desc="TVs will NOT recognize NTFS or exFAT. Use a Windows machine to format. Manual formatting via CMD is safer for larger drives." />
                                <StepItem icon={<Terminal className="text-accent-text" />} title="Root Directory Only" desc="Do NOT place files inside folders. The TV bootloader looks specifically at the root index of the drive." />
                                <StepItem icon={<Smartphone className="text-warn" />} title="The 2.0 Priority" desc="Even on 4K TVs, the USB 2.0 (Black) port is often more stable for bootloader flashing than the USB 3.0 (Blue) port." />
                            </div>
                        </div>
                        <div className="glass aspect-square rounded-[2.5rem] sm:rounded-[3rem] border-border p-8 sm:p-10 flex flex-col items-center justify-center text-center">
                            <div className="w-28 h-36 sm:w-32 sm:h-40 bg-surface-3 rounded-lg border-2 border-tcl-red/40 relative overflow-hidden flex flex-col p-2 gap-2">
                                <div className="w-full h-4 bg-surface-2 rounded" />
                                <div className="w-full h-2 bg-tcl-red/50 rounded" />
                                <div className="w-full h-16 bg-surface rounded border border-border flex items-center justify-center px-1">
                                    <div className="text-[7px] sm:text-[8px] text-text-muted font-mono italic break-all">V8-T615T03-LF1V555.zip</div>
                                </div>
                            </div>
                            <div className="mt-8 text-xs sm:text-sm text-text-muted font-bold uppercase tracking-widest">Correct OTA File Placement</div>
                        </div>
                    </div>
                </section>

                {/* Global Reminder */}
                <div className="mt-24 sm:mt-40 p-8 sm:p-10 rounded-[2.5rem] bg-accent-soft border border-tcl-red/25 text-center">
                    <AlertCircle className="mx-auto text-accent-text mb-6" size={48} />
                    <h3 className="text-xl sm:text-2xl font-bold mb-4 text-text">Did the update fail?</h3>
                    <div className="text-text-muted max-w-2xl mx-auto leading-relaxed space-y-4 text-sm sm:text-base px-4">
                        <p>
                            <span className="tabular-nums font-semibold text-text">90%</span> of failures are due to poor USB drives or incorrect formatting.
                        </p>
                        <p>
                            <strong className="text-text">Pro Tip:</strong> If your screen is upside down or has weird colors after an IMG flash, you have likely flashed a version with a different Panel ID mapping.
                            Try a different 'LF1Vxxx' revision specifically for your TV size.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StepItem = ({ icon, title, desc }) => (
    <div className="flex gap-4">
        <div className="mt-1 shrink-0">{icon}</div>
        <div>
            <h4 className="font-bold text-text mb-1">{title}</h4>
            <p className="text-sm text-text-muted leading-relaxed">{desc}</p>
        </div>
    </div>
);

export default FlashingGuide;
