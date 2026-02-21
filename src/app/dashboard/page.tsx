'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import {
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Zap,
    Activity,
    Clock
} from 'lucide-react';
import { CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
};

export default function DashboardPage() {
    const { user } = useAuth();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/dashboard/stats');
                setData(res.data);
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const stats = data ? [
        {
            name: 'Revenue',
            value: `₹${parseFloat((data.stats.total_revenue || 0).toString()).toLocaleString()}`,
            icon: TrendingUp,
            color: 'text-primary',
            bg: 'bg-primary/10',
            trend: 'Live',
            positive: true,
            label: 'Total Realized'
        },
        {
            name: 'Remaining Revenue',
            value: `₹${parseFloat((data.stats.remaining_revenue || 0).toString()).toLocaleString()}`,
            icon: Clock,
            color: 'text-amber-500',
            bg: 'bg-amber-500/10',
            trend: 'Pending',
            positive: false,
            label: 'Total Receivables'
        }
    ] : [];

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                                <Zap className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">System Command</span>
                        </div>
                        <h3 className="text-2xl font-extrabold text-foreground tracking-tight">Executive Overview</h3>
                        <p className="text-muted-foreground text-xs font-medium mt-0.5">Welcome back, {user?.name || 'Administrator'} • {user?.shop?.name || 'FertiBill'}</p>
                    </div>
                </header>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-32 bg-secondary/30 rounded-2xl border border-border/50"></div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Stats Grid */}
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                        >
                            {stats.map((stat) => (
                                <motion.div key={stat.name} variants={item}>
                                    <div className="agri-card relative overflow-hidden group p-0">
                                        <div className={cn("absolute -top-10 -right-10 w-24 h-24 rounded-full blur-[40px] opacity-20 transition-all duration-700 group-hover:opacity-60 group-hover:scale-150", stat.positive ? 'bg-primary' : 'bg-destructive')}></div>
                                        <CardContent className="p-6 relative z-10">
                                            <div className="flex items-start justify-between">
                                                <div className="space-y-1.5">
                                                    <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">{stat.name}</p>
                                                    <h3 className="text-3xl font-black text-foreground tracking-tighter">{stat.value}</h3>
                                                </div>
                                                <div className={cn("p-3 rounded-xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:shadow-lg", stat.bg, stat.color, stat.positive ? 'group-hover:shadow-primary/20' : 'group-hover:shadow-destructive/20')}>
                                                    <stat.icon className="w-5 h-5" />
                                                </div>
                                            </div>
                                            <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4">
                                                <div className={cn(
                                                    "flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase",
                                                    stat.positive ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                                                )}>
                                                    {stat.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                                    {stat.trend}
                                                </div>
                                                <span className="text-muted-foreground/60 text-[9px] font-bold uppercase tracking-widest">{stat.label}</span>
                                            </div>
                                        </CardContent>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Performance Table */}
                            <div className="lg:col-span-12 agri-card overflow-hidden flex flex-col">
                                <CardHeader className="flex flex-row items-center justify-between p-6 border-b border-border/50 bg-secondary/20">
                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <Activity className="w-5 h-5 text-primary" />
                                            <h3 className="text-lg font-bold text-foreground tracking-tight">Recent Transactions</h3>
                                        </div>
                                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Latest billing activity</p>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0 flex-1 overflow-x-auto">
                                    <table className="w-full text-left min-w-[600px]">
                                        <thead className="bg-secondary/30 border-b border-border/50">
                                            <tr>
                                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Entity</th>
                                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Invoice No.</th>
                                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-right">Amount</th>
                                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-center">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/20">
                                            {data.recent_invoices.map((inv: any) => (
                                                <tr key={inv.id} className="hover:bg-secondary/20 transition-all duration-300">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center font-bold text-[11px] text-muted-foreground border border-border/50">
                                                                {inv.farmer?.name?.charAt(0) || 'F'}
                                                            </div>
                                                            <p className="font-bold text-foreground text-sm">{inv.farmer?.name || 'Unknown'}</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="text-xs font-semibold text-muted-foreground">{inv.invoice_no}</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <p className="font-bold text-foreground">₹{parseFloat(inv.total_amount).toLocaleString()}</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Badge variant={inv.payment_status === 'paid' ? 'success' : inv.payment_status === 'partial' ? 'warning' : 'danger'} className="uppercase text-[9px] tracking-widest px-2.5 py-0.5">
                                                            {inv.payment_status}
                                                        </Badge>
                                                    </td>
                                                </tr>
                                            ))}
                                            {data.recent_invoices.length === 0 && (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-16 text-center text-muted-foreground text-sm font-medium">No recent transactions found</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </CardContent>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
