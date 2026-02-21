'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import { ShoppingCart, Plus, Trash2, Edit3, Package, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchToolbar } from '@/components/ui/SearchToolbar';
import { DataLoading, EmptyState } from '@/components/ui/DataState';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

interface Purchase {
    id: number;
    batch_number: string;
    product: { id: number; name: string; sku: string };
    mfg_date: string | null;
    expiry_date: string | null;
    cost_price: number | null;
    mrp: number | null;
    sale_price: number;
    stock_level: number;
    created_at: string;
}

interface Product { id: number; name: string; sku: string }

function PurchaseModal({ isOpen, onClose, onSave, products }: any) {
    const [form, setForm] = useState({
        product_id: '', batch_number: '', mfg_date: '', expiry_date: '',
        cost_price: '', mrp: '', sale_price: '', stock_level: ''
    });

    useEffect(() => {
        if (isOpen) setForm({ product_id: '', batch_number: `PO-${Date.now()}`, mfg_date: '', expiry_date: '', cost_price: '', mrp: '', sale_price: '', stock_level: '' });
    }, [isOpen]);

    if (!isOpen) return null;

    const field = (label: string, key: string, type = 'text', required = false) => (
        <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</label>
            <input type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} required={required}
                className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white" />
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="p-6 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold">New Purchase Entry</h2>
                        <p className="text-xs text-muted-foreground">Stock-in via batch purchase order</p>
                    </div>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
                </div>
                <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="p-6 space-y-4">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Product *</label>
                        <select required value={form.product_id} onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))}
                            className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white">
                            <option value="">Select product...</option>
                            {products.map((p: Product) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                        </select>
                    </div>
                    {field('Purchase Order / Batch # *', 'batch_number', 'text', true)}
                    <div className="grid grid-cols-2 gap-3">
                        {field('Mfg Date', 'mfg_date', 'date')}
                        {field('Expiry Date', 'expiry_date', 'date')}
                        {field('Cost Price (₹) *', 'cost_price', 'number', true)}
                        {field('MRP (₹)', 'mrp', 'number')}
                        {field('Sale Price (₹) *', 'sale_price', 'number', true)}
                        {field('Quantity Purchased *', 'stock_level', 'number', true)}
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit"><ShoppingCart className="w-4 h-4 mr-2" /> Record Purchase</Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}

export default function PurchasePage() {
    const [batches, setBatches] = useState<Purchase[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [bRes, pRes] = await Promise.all([
                api.get(`/batches?limit=100&search=${search}`),
                api.get('/products?limit=500'),
            ]);
            setBatches(bRes.data.data || bRes.data);
            setProducts(pRes.data.data || pRes.data);
        } catch { toast.error('Failed to load purchase data'); }
        finally { setLoading(false); }
    };

    useEffect(() => { const t = setTimeout(fetchData, 300); return () => clearTimeout(t); }, [search]);

    const handleSave = async (form: any) => {
        try {
            await api.post('/batches', form);
            toast.success('Purchase recorded successfully!');
            setIsOpen(false); fetchData();
        } catch { toast.error('Failed to save purchase'); throw new Error(); }
    };

    // Compute total stock value
    const totalValue = batches.reduce((sum, b) => sum + (Number(b.cost_price || 0) * b.stock_level), 0);
    const totalUnits = batches.reduce((sum, b) => sum + b.stock_level, 0);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader icon={ShoppingCart} badgeText="Procurement" title="Purchase Register" description="Record incoming stock and manage supplier purchase orders.">
                    <Button onClick={() => setIsOpen(true)} className="rounded-xl h-11 px-6 font-black uppercase tracking-widest text-[10px]">
                        <Plus className="w-4 h-4 mr-2" /> NEW PURCHASE
                    </Button>
                </PageHeader>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { label: 'Total Batches', value: batches.length, color: 'text-primary', bg: 'bg-primary/10' },
                        { label: 'Total Units', value: `${totalUnits.toLocaleString()} U`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'Stock Value', value: `₹${totalValue.toLocaleString()}`, color: 'text-amber-600', bg: 'bg-amber-50' },
                    ].map(s => (
                        <div key={s.label} className={cn("agri-card p-5 flex items-center gap-4")}>
                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", s.bg)}>
                                <TrendingDown className={cn("w-5 h-5", s.color)} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{s.label}</p>
                                <p className={cn("text-2xl font-black tracking-tight", s.color)}>{s.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <SearchToolbar value={search} onChange={setSearch} placeholder="Search by product or batch number..." />

                {loading ? <DataLoading icon={ShoppingCart} message="Loading purchase data..." /> : (
                    <Card className="border-none shadow-xl shadow-slate-200/40 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[800px]">
                                <thead className="bg-secondary/30 border-b border-border/10">
                                    <tr>
                                        {['Product', 'Batch / PO #', 'Expiry', 'Cost Price', 'MRP', 'Sale Price', 'Units In', 'Total Cost'].map(h => (
                                            <th key={h} className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/10">
                                    <AnimatePresence>
                                        {batches.map(b => (
                                            <motion.tr layout key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-secondary/10 transition-colors">
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center"><Package className="w-4 h-4 text-primary" /></div>
                                                        <div>
                                                            <p className="font-bold text-sm">{b.product?.name}</p>
                                                            <p className="text-[9px] text-muted-foreground uppercase">{b.product?.sku}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5"><span className="font-black text-xs bg-secondary px-2 py-1 rounded-lg">{b.batch_number}</span></td>
                                                <td className="px-5 py-3.5 text-xs text-muted-foreground">{b.expiry_date ? new Date(b.expiry_date).toLocaleDateString('en-GB') : '—'}</td>
                                                <td className="px-5 py-3.5 text-sm font-bold">{b.cost_price ? `₹${Number(b.cost_price).toLocaleString()}` : '—'}</td>
                                                <td className="px-5 py-3.5 text-xs text-muted-foreground">{b.mrp ? `₹${Number(b.mrp).toLocaleString()}` : '—'}</td>
                                                <td className="px-5 py-3.5 text-sm font-black text-primary">₹{Number(b.sale_price).toLocaleString()}</td>
                                                <td className="px-5 py-3.5"><Badge variant={b.stock_level > 0 ? 'success' : 'danger'} className="font-black text-[10px]">{b.stock_level} U</Badge></td>
                                                <td className="px-5 py-3.5 text-sm font-black">₹{(Number(b.cost_price || 0) * b.stock_level).toLocaleString()}</td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                    {batches.length === 0 && <tr><td colSpan={8} className="py-16 text-center"><EmptyState icon={ShoppingCart} message="No purchase records found" /></td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>
            <PurchaseModal isOpen={isOpen} onClose={() => setIsOpen(false)} onSave={handleSave} products={products} />
        </DashboardLayout>
    );
}
