// @allow-responsive-stacking
import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Globe, Headphones, Heart, ExternalLink, Monitor } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="relative mt-20 border-t border-border bg-surface-2/60 pt-16 sm:pt-20 pb-10 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
                    <div className="md:col-span-5">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-tcl-red to-tcl-accent flex items-center justify-center shadow-lg">
                                <Monitor className="text-white w-5 h-5" />
                            </div>
                            <span className="text-text font-black text-xl">Community <span className="text-accent-text italic">Resource</span></span>
                        </div>
                        <div className="glass p-6 sm:p-8 rounded-2xl border-border space-y-4">
                            <div className="flex gap-3 text-accent-text">
                                <Shield className="shrink-0 w-5 h-5" />
                                <h4 className="font-bold text-[10px] sm:text-xs uppercase tracking-[0.2em]">Legal Notice</h4>
                            </div>
                            <p className="text-xs text-text-muted leading-relaxed">
                                This is a community-driven documentation hub. This website and the associated Telegram groups are <strong className="text-text">NOT official TCL services</strong>.
                                We are enthusiasts helping enthusiasts. All firmware files, documentation, and technical rights mentioned here belong to their respective owners.
                            </p>
                            <div className="pt-4 border-t border-border">
                                <p className="text-[10px] text-accent-text font-black uppercase tracking-widest mb-2">Volunteer Powered</p>
                                <p className="text-[11px] text-text-muted leading-relaxed italic">
                                    A massive <strong className="text-text">thank you</strong> to all administrators and moderators who maintain this community in their free time.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-4">
                        <h4 className="text-text font-black text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
                            <Headphones className="text-accent-text w-4 h-4" />
                            Official TCL Support
                        </h4>
                        <div className="space-y-3">
                            <a
                                href="https://www.tcl.com/support"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface hover:border-tcl-red/40 transition-all group"
                            >
                                <span className="text-sm font-medium text-text-muted group-hover:text-text">TCL Global Support</span>
                                <Globe className="w-4 h-4 text-text-subtle group-hover:text-accent-text transition-colors" />
                            </a>
                            <a
                                href="https://support.tcl.com/us"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface hover:border-tcl-red/40 transition-all group"
                            >
                                <span className="text-sm font-medium text-text-muted group-hover:text-text">TCL USA Help Center</span>
                                <Globe className="w-4 h-4 text-text-subtle group-hover:text-accent-text transition-colors" />
                            </a>
                        </div>
                    </div>

                    <div className="md:col-span-3">
                        <h4 className="text-text font-black text-xs uppercase tracking-widest mb-6 px-1">Navigation</h4>
                        <ul className="space-y-3 text-sm font-bold text-text-muted">
                            <li><Link to="/" className="hover:text-accent-text transition-colors">Home Hub</Link></li>
                            <li><Link to="/guides" className="hover:text-accent-text transition-colors">Encyclopedia</Link></li>
                            <li><Link to="/faq" className="hover:text-accent-text transition-colors">Frequently Asked Questions</Link></li>
                            <li><a href="https://faserf.github.io/smarthome-launcher/" target="_blank" rel="noopener noreferrer" className="hover:text-accent-text transition-colors inline-flex items-center gap-1">Smart Home Launcher <ExternalLink size={12} /></a></li>
                            <li><a href="https://github.com/FaserF/smarthome-launcher" target="_blank" rel="noopener noreferrer" className="hover:text-accent-text transition-colors inline-flex items-center gap-1">Launcher Source (GPL-3.0) <ExternalLink size={12} /></a></li>
                            <li><a href="https://github.com/FaserF/TCL-Discussion-Telegram/issues/new/choose" target="_blank" rel="noopener noreferrer" className="text-accent-text hover:underline transition-colors inline-flex items-center gap-1 font-black">Report a Problem <ExternalLink size={12} /></a></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-border pt-10 flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-[10px] text-text-muted font-bold uppercase tracking-widest text-center">
                            <span className="tabular-nums">© {new Date().getFullYear()} Community Team</span>
                            <div className="hidden sm:block w-1 h-1 rounded-full bg-border-strong" />
                            <span className="flex items-center gap-1">Built with <Heart className="w-3 h-3 text-accent-text fill-tcl-red/30" /> by volunteers</span>
                        </div>
                        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                            <a href="https://fabiseitz.de/impressum" target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-accent-text transition-colors">Imprint (§ 5 DDG)</a>
                            <a href="https://fabiseitz.de/datenschutzerklaerung" target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-accent-text transition-colors">Privacy Policy (DSGVO)</a>
                            <a href="https://t.me/tclupdates" target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-accent-text transition-colors">Channel</a>
                            <a href="https://t.me/tclupdates_discussion" target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-accent-text transition-colors">Group</a>
                            <a href="https://t.me/FirmwareTCLbot" target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-accent-text transition-colors">Bot</a>
                        </div>
                    </div>
                    <p className="text-[11px] text-text-muted text-center md:text-left leading-relaxed">
                        Privacy note: No tracking cookies or external font/icon CDNs are used. Only technically necessary local storage is kept for your light/dark theme preference (§ 25 Abs. 2 Nr. 2 TDDDG). Embedded Telegram post previews load directly from telegram.org.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
