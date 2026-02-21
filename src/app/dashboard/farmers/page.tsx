'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import {
    Search,
    UserPlus,
    Phone,
    MapPin,
    Loader2,
    Edit3,
    Trash2,
    Filter,
    Users as UsersIcon,
    History
} from 'lucide-react';
import FarmerModal from '@/components/FarmerModal';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchToolbar } from '@/components/ui/SearchToolbar';
import { DataLoading, EmptyState } from '@/components/ui/DataState';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { useRole } from '@/hooks/useRole';

interface Farmer {
    id: number;
    name: string;
    phone: string;
    address: string;
    land_size: number;
    crops_grown: string;
    credit_limit: number;
    current_usage: number;
}

export default function FarmersPage() {
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFarmer, setEditingFarmer] = useState<Farmer | null>(null);

    const fetchFarmers = async () => {
        try {
            const response = await api.get('/farmers');
            setFarmers(response.data);
        } catch (error) {
            toast.error('Failed to load farmers list');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFarmers();
    }, []);

    const handleSave = async (formData: any) => {
        try {
            if (editingFarmer) {
                await api.put(`/farmers/${editingFarmer.id}`, formData);
                toast.success('Farmer profile updated successfully');
            } else {
                await api.post('/farmers', formData);
                toast.success('New farmer added to database');
            }
            fetchFarmers();
        } catch (error) {
            toast.error('Operation failed. Please check inputs.');
            throw error;
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Delete this farmer record? This cannot be undone.')) {
            try {
                await api.delete(`/farmers/${id}`);
                setFarmers(farmers.filter(f => f.id !== id));
                toast.success('Record deleted');
            } catch (error) {
                toast.error('Delete failed');
            }
        }
    };

    const openAddModal = () => {
        setEditingFarmer(null);
        setIsModalOpen(true);
    };

    const openEditModal = (farmer: Farmer) => {
        setEditingFarmer(farmer);
        setIsModalOpen(true);
    };

    const filteredFarmers = farmers.filter(f =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.phone.includes(searchTerm)
    );
    const { canWrite } = useRole();

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader
                    icon={UsersIcon}
                    badgeText="Relationship Management"
                    title="Farmers Directory"
                    description="Manage profiles, credit history, and land details."
                >
                    {canWrite && (
                        <Button onClick={openAddModal} className="rounded-xl h-11 px-6 group text-xs font-black uppercase tracking-widest">
                            <UserPlus className="w-4 h-4 mr-2 transition-transform group-hover:scale-110" />
                            Add New Farmer
                        </Button>
                    )}
                </PageHeader>

                <SearchToolbar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search directory by name, phone or ID..."
                >
                    <Button variant="outline" className="rounded-xl h-11 px-5 border-border/50 text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                        <Filter className="w-4 h-4 mr-2" />
                        Advanced Filters
                    </Button>
                </SearchToolbar>

                {/* List */}
                <Card className="border-none shadow-xl shadow-slate-200/40">
                    {loading ? (
                        <DataLoading icon={Loader2} message="Scanning Database..." />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[800px]">
                                <thead className="bg-secondary/30 border-b border-border/10">
                                    <tr>
                                        <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Farmer</th>
                                        <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Contact</th>
                                        <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Financial Health</th>
                                        <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Land Info</th>
                                        <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right">Settings</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/10">
                                    {filteredFarmers.map((farmer) => {
                                        const usagePercent = Math.min(((farmer.current_usage || 0) / (farmer.credit_limit || 1)) * 100, 100);
                                        const isOverLimit = (farmer.current_usage || 0) > (farmer.credit_limit || 0);

                                        return (
                                            <motion.tr
                                                layout
                                                key={farmer.id}
                                                className="hover:bg-secondary/10 transition-colors group"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-primary/10 text-primary flex items-center justify-center rounded-xl font-black text-base shadow-inner">
                                                            {farmer.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-extrabold text-sm text-foreground">{farmer.name}</p>
                                                            <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest opacity-40">UID: FB-{farmer.id.toString().padStart(4, '0')}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
                                                            <Phone className="w-3.5 h-3.5 text-primary/60" /> {farmer.phone}
                                                        </div>
                                                        {farmer.address && (
                                                            <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground line-clamp-1 max-w-[180px]">
                                                                <MapPin className="w-3 h-3 shrink-0" /> {farmer.address}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 min-w-[200px]">
                                                    <div className="space-y-2">
                                                        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-tight">
                                                            <span className="text-muted-foreground text-[8px]">DUE: ₹{farmer.current_usage?.toLocaleString() || 0}</span>
                                                            <span className={isOverLimit ? 'text-destructive' : 'text-primary'}>₹{farmer.credit_limit?.toLocaleString() || 0} MAX</span>
                                                        </div>
                                                        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden shadow-inner">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${usagePercent}%` }}
                                                                className={cn(
                                                                    "h-full rounded-full transition-colors",
                                                                    isOverLimit ? 'bg-destructive' : 'agri-gradient'
                                                                )}
                                                            ></motion.div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-0.5">
                                                        <p className="text-xs font-black text-foreground">{farmer.land_size || 0} <span className="text-[9px] uppercase font-bold text-muted-foreground ml-0.5">Acres</span></p>
                                                        <p className="text-[10px] font-bold text-muted-foreground italic line-clamp-1">{farmer.crops_grown || 'Field Crops'}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {canWrite && (
                                                        <div className="flex justify-end gap-1.5">
                                                            <button
                                                                onClick={() => openEditModal(farmer)}
                                                                className="p-2 bg-secondary/50 rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all shadow-sm"
                                                            >
                                                                <Edit3 className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(farmer.id)}
                                                                className="p-2 bg-secondary/50 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all shadow-sm"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                    {filteredFarmers.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-24 text-center">
                                                <EmptyState icon={UsersIcon} message="No matching records found" />
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
                <FarmerModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                    farmer={editingFarmer}
                />
            </div>
        </DashboardLayout>
    );
}
