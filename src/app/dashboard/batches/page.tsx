'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import { Layers, Plus, Trash2, Edit3, Package, Calendar, DollarSign } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchToolbar } from '@/components/ui/SearchToolbar';
import { DataLoading, EmptyState } from '@/components/ui/DataState';
import { Pagination } from '@/components/ui/Pagination';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface Batch {
    id: number;
    batch_number: string;
    product: { id: number; name: string; sku: string };
    mfg_date: string | null;
    expiry_date: string | null;
    cost_price: number | null;
    mrp: number | null;
    sale_price: number;
    stock_level: number;
}

interface Product { id: number; name: string; sku: string }

function BatchModal({ isOpen, onClose, onSave, batch, products }: any) {
    const [form, setForm] = useState({
        product_id: '', batch_number: '', mfg_date: '', expiry_date: '',
        cost_price: '', mrp: '', sale_price: '', stock_level: ''
    });

    useEffect(() => {
        if (batch) {
            setForm({
                product_id: batch.product?.id?.toString() || '',
                batch_number: batch.batch_number || '',
                mfg_date: batch.mfg_date || '',
                expiry_date: batch.expiry_date || '',
                cost_price: batch.cost_price?.toString() || '',
                mrp: batch.mrp?.toString() || '',
                sale_price: batch.sale_price?.toString() || '',
                stock_level: batch.stock_level?.toString() || '',
            });
        } else {
            setForm({ product_id: '', batch_number: '', mfg_date: '', expiry_date: '', cost_price: '', mrp: '', sale_price: '', stock_level: '' });
        }
    }, [batch, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        await onSave(form);
    };

    const field = (label: string, key: string, type = 'text', required = false) => (
        <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</label>
            <input
                type={type}
                value={(form as any)[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                required={required}
                className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white"
            />
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="p-6 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
                    <h2 className="text-lg font-bold">{batch ? 'Edit Batch' : 'Add Batch'}</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Product *</label>
                        <select required value={form.product_id} onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))}
                            className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white">
                            <option value="">Select product...</option>
                            {products.map((p: Product) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                        </select>
                    </div>
                    {field('Batch Number *', 'batch_number', 'text', true)}
                    <div className="grid grid-cols-2 gap-3">
                        {field('Mfg Date', 'mfg_date', 'date')}
                        {field('Expiry Date', 'expiry_date', 'date')}
                        {field('Cost Price (₹)', 'cost_price', 'number')}
                        {field('MRP (₹)', 'mrp', 'number')}
                        {field('Sale Price (₹) *', 'sale_price', 'number', true)}
                        {field('Stock Level *', 'stock_level', 'number', true)}
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit">{batch ? 'Update' : 'Add Batch'}</Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}

export default function BatchInventoryPage() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(20);
    const [total, setTotal] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [editing, setEditing] = useState<Batch | null>(null);

    const fetch = async () => {
        setLoading(true);
        try {
            const [bRes, pRes] = await Promise.all([
                api.get(`/batches?page=${page}&limit=${perPage}&search=${search}`),
                api.get('/products?limit=500'),
            ]);
            setBatches(bRes.data.data || bRes.data);
            setTotal(bRes.data.total || 0);
            setProducts(pRes.data.data || pRes.data);
        } catch { toast.error('Failed to load batches'); }
        finally { setLoading(false); }
    };

    useEffect(() => { const t = setTimeout(fetch, 300); return () => clearTimeout(t); }, [page, perPage, search]);

    const handleSave = async (form: any) => {
        try {
            if (editing) await api.put(`/batches/${editing.id}`, form);
            else await api.post('/batches', form);
            toast.success(editing ? 'Batch updated' : 'Batch added');
            setIsOpen(false); setEditing(null); fetch();
        } catch { toast.error('Validation failed'); throw new Error(); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this batch?')) return;
        try { await api.delete(`/batches/${id}`); toast.success('Removed'); fetch(); }
        catch { toast.error('Delete failed'); }
    };

    const isExpired = (d: string | null) => d && new Date(d) < new Date();

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader icon={Layers} badgeText="Stock Control" title="Batch Inventory" description="Manage product batches, expiry dates, and stock levels.">
                    <Button onClick={() => { setEditing(null); setIsOpen(true); }} className="rounded-xl h-11 px-6 font-black uppercase tracking-widest text-[10px]">
                        <Plus className="w-4 h-4 mr-2" /> ADD BATCH
                    </Button>
                </PageHeader>

                <SearchToolbar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search by batch number or product name..." />

                {loading ? <DataLoading icon={Layers} message="Loading batches..." /> : (
                    <Card className="border-none shadow-xl shadow-slate-200/40 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[900px]">
                                <thead className="bg-secondary/30 border-b border-border/10">
                                    <tr>
                                        {['Product', 'Batch #', 'Mfg Date', 'Expiry', 'Cost', 'MRP', 'Sale Price', 'Stock', 'Actions'].map(h => (
                                            <th key={h} className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/10">
                                    <AnimatePresence>
                                        {batches.map(b => (
                                            <motion.tr layout key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                                className="hover:bg-secondary/10 transition-colors group">
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center"><Package className="w-4 h-4 text-primary" /></div>
                                                        <div>
                                                            <p className="font-bold text-sm text-foreground">{b.product?.name}</p>
                                                            <p className="text-[9px] text-muted-foreground uppercase tracking-widest">{b.product?.sku}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5"><span className="font-black text-xs bg-secondary px-2 py-1 rounded-lg">{b.batch_number}</span></td>
                                                <td className="px-5 py-3.5 text-xs text-muted-foreground">{b.mfg_date ? new Date(b.mfg_date).toLocaleDateString('en-GB') : '—'}</td>
                                                <td className="px-5 py-3.5">
                                                    {b.expiry_date ? (
                                                        <span className={cn('text-[10px] font-black px-2 py-0.5 rounded-full', isExpired(b.expiry_date) ? 'bg-destructive/10 text-destructive' : 'bg-emerald-50 text-emerald-700')}>
                                                            {new Date(b.expiry_date).toLocaleDateString('en-GB')}
                                                        </span>
                                                    ) : '—'}
                                                </td>
                                                <td className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">{b.cost_price ? `₹${Number(b.cost_price).toLocaleString()}` : '—'}</td>
                                                <td className="px-5 py-3.5 text-xs font-semibold">{b.mrp ? `₹${Number(b.mrp).toLocaleString()}` : '—'}</td>
                                                <td className="px-5 py-3.5 text-sm font-black text-primary">₹{Number(b.sale_price).toLocaleString()}</td>
                                                <td className="px-5 py-3.5">
                                                    <Badge variant={b.stock_level <= 0 ? 'danger' : 'success'} className="font-black text-[10px] uppercase tracking-wide">
                                                        {b.stock_level} U
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="flex gap-1.5">
                                                        <button onClick={() => { setEditing(b); setIsOpen(true); }} className="p-2 bg-secondary rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"><Edit3 className="w-3.5 h-3.5" /></button>
                                                        <button onClick={() => handleDelete(b.id)} className="p-2 bg-secondary rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                    {batches.length === 0 && (
                                        <tr><td colSpan={9} className="py-16 text-center"><EmptyState icon={Layers} message="No batches found" /></td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination currentPage={page} itemsPerPage={perPage} totalItems={total} onPageChange={setPage} onItemsPerPageChange={s => { setPerPage(s); setPage(1); }} />
                    </Card>
                )}
            </div>

            <BatchModal isOpen={isOpen} onClose={() => { setIsOpen(false); setEditing(null); }} onSave={handleSave} batch={editing} products={products} />
        </DashboardLayout>
    );
}
