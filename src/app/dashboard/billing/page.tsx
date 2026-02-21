'use client';

import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import {
    Plus, Trash2, FileText, Printer, Loader2, CheckCircle2,
    User, ShoppingCart, Calculator, ChevronRight, Search,
    CreditCard, CalendarDays, StickyNote, Tag, Building2,
    BadgePercent, Percent
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useRole } from '@/hooks/useRole';

interface Product {
    id: number;
    name: string;
    sku: string;
    price: number;
    gst_rate: number;
    stock_level: number;
}

interface Farmer {
    id: number;
    name: string;
    phone: string;
    address: string;
    credit_limit: number;
    current_usage: number;
}

interface LineItem {
    product_id: string;
    quantity: number;
    discount_pct: number; // per-line discount %
}

const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Credit'];
const PAYMENT_STATUSES = [
    { value: 'paid', label: 'Paid', color: 'text-emerald-600 bg-emerald-50' },
    { value: 'partial', label: 'Partial', color: 'text-amber-600 bg-amber-50' },
    { value: 'unpaid', label: 'Unpaid', color: 'text-destructive bg-destructive/10' },
];

export default function BillingPage() {
    const router = useRouter();
    const { canWrite } = useRole();

    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedFarmerId, setSelectedFarmerId] = useState('');
    const [items, setItems] = useState<LineItem[]>([{ product_id: '', quantity: 1, discount_pct: 0 }]);
    const [paymentStatus, setPaymentStatus] = useState('unpaid');
    const [paymentMethod, setPaymentMethod] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [globalDiscount, setGlobalDiscount] = useState(0);
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [farmerSearch, setFarmerSearch] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [fRes, pRes] = await Promise.all([
                    api.get('/farmers'),
                    api.get('/products?limit=1000'),
                ]);
                setFarmers(fRes.data);
                setProducts(pRes.data.data || pRes.data);
            } catch {
                toast.error('Failed to load data');
            }
        };
        fetchData();
    }, []);

    const addItem = () => setItems(prev => [...prev, { product_id: '', quantity: 1, discount_pct: 0 }]);
    const removeItem = (i: number) => {
        if (items.length > 1) setItems(prev => prev.filter((_, idx) => idx !== i));
        else toast.error('At least one item required');
    };
    const updateItem = (i: number, field: string, value: any) =>
        setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item));

    // --- Computed totals ---
    const lineData = items.map(item => {
        const product = products.find(p => p.id === parseInt(item.product_id));
        if (!product) return { subtotal: 0, lineDis: 0, gst: 0, total: 0, product: null };
        const base = product.price * item.quantity;
        const lineDis = base * (item.discount_pct / 100);
        const taxable = base - lineDis;
        const gst = taxable * (product.gst_rate / 100);
        return { subtotal: base, lineDis, gst, total: taxable + gst, product };
    });

    const subtotal = lineData.reduce((s, l) => s + l.subtotal, 0);
    const totalLineDis = lineData.reduce((s, l) => s + l.lineDis, 0);
    const totalGST = lineData.reduce((s, l) => s + l.gst, 0);
    const afterLineDis = subtotal - totalLineDis;
    const grandTotal = afterLineDis + totalGST - globalDiscount;

    const selectedFarmer = farmers.find(f => f.id === parseInt(selectedFarmerId));
    const filteredFarmers = farmers.filter(f =>
        f.name.toLowerCase().includes(farmerSearch.toLowerCase()) ||
        f.phone.includes(farmerSearch)
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFarmerId) { toast.error('Please select a farmer'); return; }
        if (items.some(i => !i.product_id)) { toast.error('All line items need a product'); return; }

        const loader = toast.loading('Generating receipt...');
        setIsSubmitting(true);
        try {
            const res = await api.post('/invoices', {
                farmer_id: selectedFarmerId,
                items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
                discount_amount: globalDiscount + totalLineDis,
                payment_status: paymentStatus,
                payment_method: paymentMethod || null,
                due_date: dueDate || null,
                notes: notes || null,
            });
            toast.success('Receipt generated successfully!', { id: loader });
            router.push('/dashboard/billing/history');
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to generate receipt';
            toast.error(msg, { id: loader });
        } finally {
            setIsSubmitting(false);
        }
    };

    const SectionTitle = ({ icon: Icon, label }: { icon: any; label: string }) => (
        <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="w-3.5 h-3.5 text-primary" />
            </div>
            <h2 className="text-xs font-black uppercase tracking-widest text-foreground/70">{label}</h2>
        </div>
    );

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto space-y-6 pb-12">
                {/* Header */}
                <header className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1.5">
                            <div className="p-1.5 bg-primary/10 rounded-lg"><FileText className="w-3.5 h-3.5 text-primary" /></div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Sales (GST)</span>
                        </div>
                        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Generate Receipt</h1>
                        <p className="text-xs text-muted-foreground mt-0.5 font-medium">Create a GST-compliant invoice for farmer transactions.</p>
                    </div>
                    <Button variant="outline" onClick={() => router.push('/dashboard/billing/history')}
                        className="rounded-xl h-10 px-5 text-[10px] font-black uppercase tracking-widest border-border/50">
                        View History
                    </Button>
                </header>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* ── 1. Farmer Selection ── */}
                    <Card className="border-none shadow-xl shadow-slate-200/40 overflow-hidden">
                        <CardContent className="p-6">
                            <SectionTitle icon={User} label="Farmer / Customer" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1.5 block">Search & Select *</label>
                                    <div className="relative">
                                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <input
                                            value={farmerSearch}
                                            onChange={e => setFarmerSearch(e.target.value)}
                                            placeholder="Search by name or phone..."
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white mb-2"
                                        />
                                    </div>
                                    <select
                                        required
                                        value={selectedFarmerId}
                                        onChange={e => setSelectedFarmerId(e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border/60 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20 bg-white appearance-none"
                                    >
                                        <option value="">-- Select Farmer --</option>
                                        {filteredFarmers.map(f => (
                                            <option key={f.id} value={f.id}>
                                                {f.name} • {f.phone}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Farmer Info Card */}
                                <AnimatePresence>
                                    {selectedFarmer && (
                                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                            className="bg-secondary/30 rounded-2xl p-4 border border-border/30 space-y-2">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-black text-base">
                                                    {selectedFarmer.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-extrabold text-sm text-foreground">{selectedFarmer.name}</p>
                                                    <p className="text-[10px] text-muted-foreground">{selectedFarmer.phone}</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 pt-1">
                                                <div className="bg-white rounded-xl p-2.5">
                                                    <p className="text-[9px] uppercase font-black tracking-widest text-muted-foreground">Credit Limit</p>
                                                    <p className="font-black text-sm text-foreground">₹{Number(selectedFarmer.credit_limit || 0).toLocaleString()}</p>
                                                </div>
                                                <div className="bg-white rounded-xl p-2.5">
                                                    <p className="text-[9px] uppercase font-black tracking-widest text-muted-foreground">Outstanding</p>
                                                    <p className={cn("font-black text-sm", Number(selectedFarmer.current_usage) > 0 ? "text-destructive" : "text-foreground")}>
                                                        ₹{Number(selectedFarmer.current_usage || 0).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </CardContent>
                    </Card>

                    {/* ── 2. Line Items ── */}
                    <Card className="border-none shadow-xl shadow-slate-200/40 overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <SectionTitle icon={ShoppingCart} label="Products / Items" />
                                <Button type="button" variant="outline" onClick={addItem}
                                    className="h-9 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest text-primary border-primary/30 hover:bg-primary/5">
                                    <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Item
                                </Button>
                            </div>

                            {/* Column headers */}
                            <div className="hidden md:grid grid-cols-12 gap-3 mb-2 px-1">
                                {['Product', 'Qty', 'Rate', 'Dis%', 'GST', 'Total', ''].map((h, i) => (
                                    <div key={i} className={cn("text-[9px] font-black uppercase tracking-widest text-muted-foreground",
                                        i === 0 ? 'col-span-4' : i === 6 ? 'col-span-1' : 'col-span-1 text-right')}>{h}</div>
                                ))}
                            </div>

                            <div className="space-y-3">
                                <AnimatePresence initial={false}>
                                    {items.map((item, idx) => {
                                        const p = products.find(p => p.id === parseInt(item.product_id));
                                        const base = p ? p.price * item.quantity : 0;
                                        const lineDis = base * (item.discount_pct / 100);
                                        const taxable = base - lineDis;
                                        const gst = p ? taxable * (p.gst_rate / 100) : 0;
                                        const lineTotal = taxable + gst;

                                        return (
                                            <motion.div key={idx} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                                                <div className="grid grid-cols-12 gap-2 items-center bg-secondary/20 rounded-2xl p-3 border border-border/20 hover:border-primary/20 transition-colors">
                                                    {/* Product */}
                                                    <div className="col-span-12 md:col-span-4">
                                                        <select required value={item.product_id}
                                                            onChange={e => updateItem(idx, 'product_id', e.target.value)}
                                                            className="w-full px-3 py-2 rounded-xl border border-border/60 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20 bg-white appearance-none">
                                                            <option value="">-- Select Product --</option>
                                                            {products.map(p => (
                                                                <option key={p.id} value={p.id} disabled={p.stock_level <= 0}>
                                                                    {p.name} {p.stock_level <= 0 ? '(Out)' : `(${p.stock_level})`}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    {/* Qty */}
                                                    <div className="col-span-4 md:col-span-1">
                                                        <input type="number" min="1" max={p?.stock_level || 9999} value={item.quantity}
                                                            onChange={e => updateItem(idx, 'quantity', parseInt(e.target.value) || 1)}
                                                            className="w-full px-2 py-2 rounded-xl border border-border/60 text-xs font-black outline-none focus:ring-2 focus:ring-primary/20 bg-white text-center" />
                                                    </div>
                                                    {/* Rate */}
                                                    <div className="col-span-4 md:col-span-2 text-right">
                                                        <div className="px-2 py-2 rounded-xl bg-white border border-border/40 text-xs font-bold text-muted-foreground text-right">
                                                            {p ? `₹${p.price}` : '—'}
                                                        </div>
                                                    </div>
                                                    {/* Discount % */}
                                                    <div className="col-span-4 md:col-span-1">
                                                        <div className="relative">
                                                            <input type="number" min="0" max="100" value={item.discount_pct}
                                                                onChange={e => updateItem(idx, 'discount_pct', parseFloat(e.target.value) || 0)}
                                                                className="w-full px-2 py-2 pr-5 rounded-xl border border-border/60 text-xs font-black outline-none focus:ring-2 focus:ring-primary/20 bg-white text-center" />
                                                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-muted-foreground font-bold">%</span>
                                                        </div>
                                                    </div>
                                                    {/* GST */}
                                                    <div className="col-span-4 md:col-span-1 text-right hidden md:block">
                                                        <div className="px-2 py-2 rounded-xl bg-white border border-border/40 text-xs font-bold text-muted-foreground text-right">
                                                            {p ? `${p.gst_rate}%` : '—'}
                                                        </div>
                                                    </div>
                                                    {/* Line Total */}
                                                    <div className="col-span-4 md:col-span-2 text-right">
                                                        <div className="px-2 py-2 rounded-xl bg-primary/5 border border-primary/20 text-xs font-black text-primary text-right">
                                                            ₹{lineTotal.toFixed(2)}
                                                        </div>
                                                    </div>
                                                    {/* Remove */}
                                                    <div className="col-span-4 md:col-span-1 flex justify-end">
                                                        <button type="button" onClick={() => removeItem(idx)}
                                                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-destructive/5 text-destructive hover:bg-destructive hover:text-white transition-all">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        </CardContent>
                    </Card>

                    {/* ── 3. Payment & Settings ── */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Payment Details */}
                        <Card className="border-none shadow-xl shadow-slate-200/40">
                            <CardContent className="p-6 space-y-4">
                                <SectionTitle icon={CreditCard} label="Payment Details" />

                                {/* Payment Status */}
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">Payment Status *</label>
                                    <div className="flex gap-2">
                                        {PAYMENT_STATUSES.map(s => (
                                            <button key={s.value} type="button" onClick={() => setPaymentStatus(s.value)}
                                                className={cn("flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                                                    paymentStatus === s.value
                                                        ? s.color + ' border-current shadow-sm'
                                                        : 'bg-secondary text-muted-foreground border-transparent hover:border-border/50')}>
                                                {s.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">Payment Method</label>
                                    <div className="flex flex-wrap gap-2">
                                        {PAYMENT_METHODS.map(m => (
                                            <button key={m} type="button" onClick={() => setPaymentMethod(pm => pm === m ? '' : m)}
                                                className={cn("px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                                                    paymentMethod === m
                                                        ? 'bg-primary text-white border-primary'
                                                        : 'bg-secondary text-muted-foreground border-transparent hover:border-border/50')}>
                                                {m}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Due Date */}
                                {paymentStatus !== 'paid' && (
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1.5 block">Due Date</label>
                                        <div className="relative">
                                            <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
                                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Discounts & Notes */}
                        <Card className="border-none shadow-xl shadow-slate-200/40">
                            <CardContent className="p-6 space-y-4">
                                <SectionTitle icon={BadgePercent} label="Discount & Notes" />

                                {/* Global Discount */}
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1.5 block">Invoice-level Discount (₹)</label>
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground">₹</span>
                                        <input type="number" min="0" value={globalDiscount}
                                            onChange={e => setGlobalDiscount(parseFloat(e.target.value) || 0)}
                                            className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-border/60 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20 bg-white" />
                                    </div>
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1.5 block">Notes / Remarks</label>
                                    <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4}
                                        placeholder="Any special instructions or remarks..."
                                        className="w-full px-4 py-3 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white resize-none" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* ── 4. Summary & Submit ── */}
                    <Card className="bg-slate-900 border-none shadow-2xl shadow-primary/20 rounded-3xl overflow-hidden relative">
                        <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/20 rounded-full blur-[80px]" />
                        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-primary/10 rounded-full blur-[80px]" />
                        <CardContent className="p-8 relative z-10">
                            <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
                                {/* Totals breakdown */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full lg:w-auto">
                                    {[
                                        { label: 'Subtotal', value: `₹${subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, dim: true },
                                        { label: 'Discount', value: `-₹${(totalLineDis + globalDiscount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, dim: true },
                                        { label: 'GST', value: `₹${totalGST.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, dim: true },
                                        { label: 'Grand Total', value: `₹${Math.max(0, grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, dim: false },
                                    ].map(s => (
                                        <div key={s.label} className="space-y-0.5">
                                            <p className={cn("text-[9px] font-black uppercase tracking-widest", s.dim ? 'text-white/40' : 'text-primary animate-pulse')}>{s.label}</p>
                                            <p className={cn("font-black tracking-tight", s.dim ? 'text-white/70 text-lg' : 'text-white text-3xl')}>{s.value}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Submit */}
                                <Button type="submit"
                                    disabled={isSubmitting || !selectedFarmerId || items.some(i => !i.product_id) || !canWrite}
                                    className="w-full lg:w-auto h-14 px-10 rounded-2xl font-black text-sm bg-primary hover:bg-emerald-400 text-slate-900 shadow-2xl shadow-primary/30 transition-all disabled:opacity-50">
                                    {isSubmitting ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <Printer className="w-5 h-5" />
                                            <span className="uppercase tracking-widest text-[11px]">Generate Receipt</span>
                                        </div>
                                    )}
                                </Button>
                            </div>

                            <p className="mt-6 text-center text-white/30 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                                GST-compliant invoice • FEFO batch allocation • Stock auto-deducted on submit
                            </p>
                        </CardContent>
                    </Card>

                </form>
            </div>
        </DashboardLayout>
    );
}
