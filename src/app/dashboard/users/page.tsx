'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import { ShieldCheck, Plus, Trash2, Edit3, UserCog, Mail, Phone } from 'lucide-react';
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

interface AppUser {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    created_at: string;
}

const ROLE_COLORS: Record<string, string> = {
    admin: 'bg-primary/10 text-primary',
    staff: 'bg-emerald-50 text-emerald-700',
    viewer: 'bg-secondary text-muted-foreground',
};

function UserModal({ isOpen, onClose, onSave, user }: any) {
    const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'staff', password: '' });

    useEffect(() => {
        setForm({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', role: user?.role || 'staff', password: '' });
    }, [user, isOpen]);

    if (!isOpen) return null;

    const field = (label: string, key: string, type = 'text', required = false, placeholder = '') => (
        <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</label>
            <input type={type} value={(form as any)[key]} placeholder={placeholder}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} required={required}
                className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white" />
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="p-6 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
                    <h2 className="text-lg font-bold">{user ? 'Edit User' : 'New User'}</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
                </div>
                <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="p-6 space-y-4">
                    {field('Name *', 'name', 'text', true)}
                    {!user && field('Email *', 'email', 'email', true)}
                    {field('Phone', 'phone')}
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Role *</label>
                        <select required value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                            className="px-3 py-2.5 rounded-xl border border-border/60 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 bg-white">
                            <option value="admin">Admin — Full Access</option>
                            <option value="staff">Staff — Operational Access</option>
                            <option value="viewer">Viewer — Read Only</option>
                        </select>
                    </div>
                    {field(user ? 'New Password (leave blank to keep)' : 'Password *', 'password', 'password', !user)}
                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit"><UserCog className="w-4 h-4 mr-2" /> {user ? 'Update' : 'Create User'}</Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}

export default function UsersPage() {
    const [users, setUsers] = useState<AppUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [editing, setEditing] = useState<AppUser | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/users');
            setUsers(res.data);
        } catch { toast.error('Failed to load users'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);
    const { canManageUsers } = useRole();

    const filtered = users.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    const handleSave = async (form: any) => {
        try {
            const payload = { ...form };
            if (!payload.password) delete payload.password;
            if (editing) await api.put(`/users/${editing.id}`, payload);
            else await api.post('/users', payload);
            toast.success(editing ? 'User updated' : 'User created');
            setIsOpen(false); setEditing(null); fetchData();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Operation failed'); throw err;
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Remove this user?')) return;
        try { await api.delete(`/users/${id}`); toast.success('User removed'); fetchData(); }
        catch (err: any) { toast.error(err.response?.data?.error || 'Delete failed'); }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader icon={ShieldCheck} badgeText="Access Control" title="Users & Roles" description="Manage team members and their access permissions.">
                    {canManageUsers && (
                        <Button onClick={() => { setEditing(null); setIsOpen(true); }} className="rounded-xl h-11 px-6 font-black uppercase tracking-widest text-[10px]">
                            <Plus className="w-4 h-4 mr-2" /> ADD USER
                        </Button>
                    )}
                </PageHeader>

                <SearchToolbar value={search} onChange={setSearch} placeholder="Search users by name or email..." />

                {loading ? <DataLoading icon={ShieldCheck} message="Loading users..." /> : (
                    <Card className="border-none shadow-xl shadow-slate-200/40 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[700px]">
                                <thead className="bg-secondary/30 border-b border-border/10">
                                    <tr>
                                        {['User', 'Contact', 'Role', 'Joined', 'Actions'].map(h => (
                                            <th key={h} className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/10">
                                    <AnimatePresence>
                                        {filtered.map(u => (
                                            <motion.tr layout key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-secondary/10 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-primary/10 text-primary flex items-center justify-center rounded-xl font-black text-base">
                                                            {u.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-extrabold text-sm text-foreground">{u.name}</p>
                                                            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">ID: {u.id.toString().padStart(4, '0')}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2 text-xs font-bold text-foreground/80"><Mail className="w-3.5 h-3.5 text-primary/60" />{u.email}</div>
                                                        {u.phone && <div className="flex items-center gap-2 text-[10px] text-muted-foreground"><Phone className="w-3 h-3" />{u.phone}</div>}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={cn('px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest', ROLE_COLORS[u.role] || ROLE_COLORS.viewer)}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-muted-foreground font-medium">
                                                    {new Date(u.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {canManageUsers && (
                                                        <div className="flex gap-1.5">
                                                            <button onClick={() => { setEditing(u); setIsOpen(true); }} className="p-2 bg-secondary rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"><Edit3 className="w-3.5 h-3.5" /></button>
                                                            <button onClick={() => handleDelete(u.id)} className="p-2 bg-secondary rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                                                        </div>
                                                    )}
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                    {filtered.length === 0 && <tr><td colSpan={5} className="py-16 text-center"><EmptyState icon={ShieldCheck} message="No users found" /></td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>
            <UserModal isOpen={isOpen} onClose={() => { setIsOpen(false); setEditing(null); }} onSave={handleSave} user={editing} />
        </DashboardLayout>
    );
}
