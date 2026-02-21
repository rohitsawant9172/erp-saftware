'use client';

import { useAuth } from '@/context/AuthContext';
import {
    LayoutDashboard, Users, Package, BarChart3, LogOut,
    Leaf, Menu, X, ChevronRight, Receipt, ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Toaster } from 'react-hot-toast';

const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { name: 'Products', icon: Package, href: '/dashboard/products' },
    { name: 'Sales (GST)', icon: Receipt, href: '/dashboard/billing/history' },
    { name: 'Farmers', icon: Users, href: '/dashboard/farmers' },
    { name: 'Reports', icon: BarChart3, href: '/dashboard/reports' },
    { name: 'Users & Roles', icon: ShieldCheck, href: '/dashboard/users', adminOnly: true },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    // isMobile tracks screen size; sidebarOpen tracks visibility
    const [isMobile, setIsMobile] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true); // desktop default: open
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        const check = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            // On mobile default closed; on desktop default open
            if (mobile) setSidebarOpen(false);
            else setSidebarOpen(true);
        };
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    const closeSidebar = () => setSidebarOpen(false);
    const toggleSidebar = () => setSidebarOpen(v => !v);

    const filteredNav = navItems.filter(item => !item.adminOnly || user?.role === 'admin');

    return (
        <div className="min-h-screen bg-background flex font-sans selection:bg-primary/20 selection:text-primary">
            <Toaster position="top-right" />

            {/* ── Mobile Backdrop ── */}
            <AnimatePresence>
                {isMobile && sidebarOpen && (
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={closeSidebar}
                        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* ── Sidebar ── */}
            {/* Mobile: slide-over overlay */}
            {/* Desktop: collapsible sidebar (expands/collapses width) */}
            <AnimatePresence initial={false}>
                {/* MOBILE sidebar */}
                {isMobile && sidebarOpen && (
                    <motion.aside
                        key="mobile-sidebar"
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        exit={{ x: -280 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                        className="fixed top-0 left-0 h-full w-[72vw] max-w-[280px] bg-white border-r border-border/50 flex flex-col z-50 shadow-2xl"
                    >
                        <SidebarContent
                            user={user}
                            filteredNav={filteredNav}
                            pathname={pathname}
                            sidebarOpen={true}
                            onNavClick={closeSidebar}
                            onLogout={logout}
                        />
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* DESKTOP sidebar (always mounted, just width changes) */}
            {!isMobile && (
                <motion.aside
                    animate={{ width: (sidebarOpen || isHovered) ? 260 : 72 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    className="hidden md:flex flex-col bg-white border-r border-border/50 h-screen sticky top-0 z-30 shrink-0 overflow-hidden shadow-sm"
                >
                    <SidebarContent
                        user={user}
                        filteredNav={filteredNav}
                        pathname={pathname}
                        sidebarOpen={sidebarOpen || isHovered}
                        onNavClick={() => { }}
                        onLogout={logout}
                    />
                </motion.aside>
            )}

            {/* ── Main Content ── */}
            <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
                {/* Top Header */}
                <header className="h-16 bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 md:px-6 border-b border-border/50 shadow-sm">
                    <div className="flex items-center gap-3">
                        {/* Hamburger */}
                        <button
                            onClick={toggleSidebar}
                            aria-label="Toggle sidebar"
                            className="w-9 h-9 flex items-center justify-center hover:bg-secondary rounded-xl text-muted-foreground transition-colors"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                {sidebarOpen && !isMobile ? (
                                    <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                        <X className="w-[18px] h-[18px]" />
                                    </motion.span>
                                ) : (
                                    <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                        <Menu className="w-[18px] h-[18px]" />
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>

                        {/* Mobile logo */}
                        {isMobile && (
                            <span className="text-base font-bold tracking-tight text-foreground">
                                FertiBill<span className="text-primary">.</span>
                            </span>
                        )}
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 p-4 md:p-6 pb-12 max-w-[1440px] mx-auto w-full">
                    {children}
                </main>
            </div>
        </div>
    );
}

/* ── Shared sidebar inner content ── */
function SidebarContent({
    user, filteredNav, pathname, sidebarOpen, onNavClick, onLogout
}: {
    user: any;
    filteredNav: typeof navItems;
    pathname: string;
    sidebarOpen: boolean;
    onNavClick: () => void;
    onLogout: () => void;
}) {
    return (
        <>
            {/* Logo row */}
            <div className="h-16 flex items-center px-5 shrink-0">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-9 h-9 agri-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30 shrink-0">
                        <Leaf className="w-4 h-4" />
                    </div>
                    <AnimatePresence initial={false}>
                        {sidebarOpen && (
                            <motion.span
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: 'auto' }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.15 }}
                                className="text-lg font-bold tracking-tight text-foreground whitespace-nowrap overflow-hidden"
                            >
                                FertiBill<span className="text-primary">.</span>
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Nav items */}
            <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
                {filteredNav.map(item => {
                    const isActive = item.href === '/dashboard'
                        ? pathname === '/dashboard'
                        : pathname === item.href || pathname.startsWith(item.href + '/');
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavClick}
                            title={!sidebarOpen ? item.name : undefined}
                            className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative overflow-hidden',
                                isActive
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                            )}
                        >
                            <item.icon className={cn('w-4 h-4 shrink-0 transition-transform group-hover:scale-110', isActive ? 'text-white' : '')} />
                            <AnimatePresence initial={false}>
                                {sidebarOpen && (
                                    <motion.span
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={{ opacity: 0, width: 0 }}
                                        transition={{ duration: 0.12 }}
                                        className="font-semibold text-[13px] whitespace-nowrap overflow-hidden flex-1"
                                    >
                                        {item.name}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                            {isActive && sidebarOpen && (
                                <ChevronRight className="w-3 h-3 text-white/70 shrink-0 ml-auto" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* User + Logout */}
            <div className="p-3 border-t border-border/50 shrink-0">
                {sidebarOpen && (
                    <div className="flex items-center gap-2.5 px-2 py-2 mb-1">
                        <div className="w-7 h-7 agri-gradient p-[1.5px] rounded-lg shrink-0">
                            <div className="w-full h-full bg-white rounded-[5px] flex items-center justify-center font-bold text-primary text-[10px]">
                                {user?.name?.charAt(0)}
                            </div>
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-[11px] font-bold text-foreground truncate leading-none mb-0.5">{user?.name}</p>
                            <p className="text-[9px] font-bold text-primary uppercase tracking-widest truncate">{user?.role}</p>
                        </div>
                    </div>
                )}
                <button
                    onClick={onLogout}
                    title="Sign Out"
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all font-semibold text-[13px]"
                >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <AnimatePresence initial={false}>
                        {sidebarOpen && (
                            <motion.span
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: 'auto' }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.12 }}
                                className="whitespace-nowrap overflow-hidden"
                            >
                                Sign Out
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>
        </>
    );
}
