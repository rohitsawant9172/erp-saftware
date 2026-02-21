'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import { Warehouse, Plus, Trash2, Edit3, ToggleLeft, ToggleRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchToolbar } from '@/components/ui/SearchToolbar';
import { DataLoading, EmptyState } from '@/components/ui/DataState';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { useRole } from '@/hooks/useRole';

interface Godown {
    id: number;
    name: string;
    location: string | null;
    is_active: boolean;
    created_at: string;
}

function GodownModal({ isOpen, onClose, onSave, godown }: any) {
    const [form, setForm] = useState({ name: '', location: '', is_active: true });

    useEffect(() => {
        setForm({ name: godown?.name || '', location: godown?.location || '', is_active: godown?.is_active ?? true });
    }, [godown, isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="p-6 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
                    <h2 className="text-lg font-bold">{godown ? 'Edit Godown' : 'New Godown'}</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
                </div>
                <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="p-6 space-y-4">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Name *</label>
                        <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                            className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Location / Address</label>
                        <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                            className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white" />
                    </div>
                    <div className="flex items-center gap-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Active</label>
                        <button type="button" onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))} className="text-primary">
                            {form.is_active ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7 text-muted-foreground" />}
                        </button>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit">{godown ? 'Update' : 'Create'}</Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}

export default function GodownPage() {
    const [godowns, setGodowns] = useState<Godown[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [editing, setEditing] = useState<Godown | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/godowns');
            setGodowns(res.data);
        } catch { toast.error('Failed to load godowns'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);
    const { canWrite } = useRole();

    const filtered = godowns.filter(g =>
        g.name.toLowerCase().includes(search.toLowerCase()) ||
        (g.location || '').toLowerCase().includes(search.toLowerCase())
    );

    const handleSave = async (form: any) => {
        try {
            if (editing) await api.put(`/godowns/${editing.id}`, form);
            else await api.post('/godowns', form);
            toast.success(editing ? 'Godown updated' : 'Godown created');
            setIsOpen(false); setEditing(null); fetchData();
        } catch { toast.error('Failed to save'); throw new Error(); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this godown?')) return;
        try { await api.delete(`/godowns/${id}`); toast.success('Deleted'); fetchData(); }
        catch { toast.error('Delete failed'); }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader icon={Warehouse} badgeText="Logistics" title="Godown Management" description="Manage warehouse locations and storage units.">
                    {canWrite && (
                        <Button onClick={() => { setEditing(null); setIsOpen(true); }} className="rounded-xl h-11 px-6 font-black uppercase tracking-widest text-[10px]">
                            <Plus className="w-4 h-4 mr-2" /> ADD GODOWN
                        </Button>
                    )}
                </PageHeader>

                <SearchToolbar value={search} onChange={setSearch} placeholder="Search godowns by name or location..." />

                {loading ? <DataLoading icon={Warehouse} message="Loading godowns..." /> : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        <AnimatePresence>
                            {filtered.map(g => (
                                <motion.div key={g.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                    className="agri-card p-6 group hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                                            <Warehouse className="w-6 h-6 text-primary" />
                                        </div>
                                        <Badge variant={g.is_active ? 'success' : 'danger'} className="uppercase text-[9px] font-black tracking-widest">
                                            {g.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                    <h3 className="text-lg font-bold text-foreground mb-1">{g.name}</h3>
                                    <p className="text-sm text-muted-foreground mb-4">{g.location || 'No location set'}</p>
                                    <div className="flex gap-2 pt-3 border-t border-border/30">
                                        {canWrite ? (
                                            <>
                                                <button onClick={() => { setEditing(g); setIsOpen(true); }}
                                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-secondary rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all">
                                                    <Edit3 className="w-3.5 h-3.5" /> Edit
                                                </button>
                                                <button onClick={() => handleDelete(g.id)}
                                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-secondary rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all">
                                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                                </button>
                                            </>
                                        ) : (
                                            <span className="flex-1 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground py-2">View Only</span>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {filtered.length === 0 && (
                            <div className="col-span-3">
                                <Card className="py-24 border-dashed border-border/50 bg-transparent">
                                    <EmptyState icon={Warehouse} message="No godowns found">
                                        <Button variant="ghost" onClick={() => { setEditing(null); setIsOpen(true); }} className="text-primary font-bold uppercase text-[10px] tracking-widest hover:bg-primary/10">
                                            <Plus className="w-4 h-4 mr-2" /> Add First Godown
                                        </Button>
                                    </EmptyState>
                                </Card>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <GodownModal isOpen={isOpen} onClose={() => { setIsOpen(false); setEditing(null); }} onSave={handleSave} godown={editing} />
        </DashboardLayout>
    );
}
