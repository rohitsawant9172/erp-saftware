'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import {
    BarChart3,
    TrendingUp,
    Package,
    Calendar,
    Download,
    Loader2,
    FileText,
    PieChart,
    Activity,
    CheckCircle2,
    AlertTriangle,
    ArrowUpRight
} from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface SalesReport {
    date: string;
    total_sales: number;
    total_invoices: number;
}

interface StockReport {
    id: number;
    name: string;
    stock_level: number;
    low_stock_threshold: number;
}

export default function ReportsPage() {
    const [salesReport, setSalesReport] = useState<SalesReport[]>([]);
    const [stockReport, setStockReport] = useState<StockReport[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const [salesRes, stockRes] = await Promise.all([
                    api.get('/reports/sales'),
                    api.get('/reports/stock')
                ]);
                setSalesReport(salesRes.data);
                setStockReport(stockRes.data);
            } catch (error) {
                toast.error('Performance sync failed. Metrics may be stale.');
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                                <Activity className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Business Intelligence</span>
                        </div>
                        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Intelligence Terminal</h1>
                        <p className="text-muted-foreground text-xs font-medium mt-0.5">Advanced metrics and inventory health diagnostics.</p>
                    </div>
                    <Button variant="outline" className="rounded-xl h-11 px-6 border-border/50 text-muted-foreground uppercase text-[10px] font-black tracking-widest bg-white shadow-sm">
                        <Download className="w-4 h-4 mr-2" />
                        Export Full Report
                    </Button>
                </header>

                {loading ? (
                    <div className="py-24 flex flex-col items-center justify-center gap-4">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                        >
                            <Loader2 className="w-10 h-10 text-primary opacity-20" />
                        </motion.div>
                        <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest animate-pulse">Scanning Data Clusters...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Sales performance */}
                        <Card className="border-none shadow-xl shadow-slate-200/40 overflow-hidden">
                            <CardHeader className="p-5 border-b border-border/20 flex flex-row items-center justify-between bg-primary/5">
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4 text-primary" />
                                        <h3 className="text-lg font-black text-foreground">Revenue Dynamics</h3>
                                    </div>
                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">TRANSACTIONAL ANALYTICS</p>
                                </div>
                                <div className="p-2 bg-white rounded-lg shadow-sm">
                                    <Calendar className="w-4 h-4 text-muted-foreground" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-5">
                                {salesReport.length > 0 ? (
                                    <div className="space-y-4">
                                        {salesReport.map((row, i) => (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.1 }}
                                                key={i}
                                                className="flex items-center justify-between p-4 bg-secondary/20 rounded-2xl group hover:bg-secondary/40 transition-all border border-transparent hover:border-primary/10"
                                            >
                                                <div className="space-y-0.5">
                                                    <p className="text-sm font-black text-foreground">{format(new Date(row.date), 'dd MMM yyyy')}</p>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="bg-white border-none py-0 px-1.5 text-[8px] font-black h-4">{row.total_invoices} UNITS</Badge>
                                                        <span className="text-[9px] font-bold text-muted-foreground italic">Committed</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="flex items-center gap-1 justify-end text-primary mb-0.5">
                                                        <ArrowUpRight className="w-3 h-3" />
                                                        <span className="text-[8px] font-black uppercase">Growth</span>
                                                    </div>
                                                    <p className="text-xl font-black text-foreground">₹{parseFloat(row.total_sales.toString()).toLocaleString()}</p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-20 text-center">
                                        <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-3">
                                            <BarChart3 className="w-6 h-6 text-muted-foreground/30" />
                                        </div>
                                        <p className="text-muted-foreground text-[9px] font-black uppercase tracking-widest">No data detected</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Inventory Health */}
                        <Card className="border-none shadow-xl shadow-slate-200/40 overflow-hidden">
                            <CardHeader className="p-5 border-b border-border/20 flex flex-row items-center justify-between bg-amber-500/[0.03]">
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                        <Package className="w-4 h-4 text-amber-500" />
                                        <h3 className="text-lg font-black text-foreground">Inventory Integrity</h3>
                                    </div>
                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">CRITICAL STOCK MONITOR</p>
                                </div>
                                <Badge className="bg-amber-100 text-amber-600 border-none px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase">
                                    {stockReport.length} ANOMALIES
                                </Badge>
                            </CardHeader>
                            <CardContent className="p-5">
                                {stockReport.length > 0 ? (
                                    <div className="space-y-4">
                                        {stockReport.map((p, i) => (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.1 }}
                                                key={p.id}
                                                className="p-4 bg-amber-50/30 border border-amber-100/50 rounded-2xl group hover:bg-amber-50/60 transition-all"
                                            >
                                                <div className="flex items-center justify-between mb-3">
                                                    <div>
                                                        <p className="text-sm font-black text-foreground mb-0.5">{p.name}</p>
                                                        <p className="text-[9px] font-black text-amber-600 uppercase tracking-widest italic opacity-70">Violation: {p.low_stock_threshold} Units</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-2xl font-black text-amber-600">{p.stock_level}</p>
                                                        <p className="text-[8px] text-muted-foreground uppercase font-black tracking-widest">Units Left</p>
                                                    </div>
                                                </div>
                                                <div className="h-2 w-full bg-amber-100 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${Math.min(100, (p.stock_level / p.low_stock_threshold) * 50)}%` }}
                                                        className="h-full bg-amber-500"
                                                    />
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-20 text-center">
                                        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                                        </div>
                                        <h4 className="text-lg font-black text-foreground mb-1">Systems Optimized</h4>
                                        <p className="text-muted-foreground text-[9px] font-black uppercase tracking-widest italic">All stock levels exceed operational thresholds</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}


