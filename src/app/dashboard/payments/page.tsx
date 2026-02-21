'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import {
    Plus,
    Search,
    CreditCard,
    Clock,
    CheckCircle2,
    Loader2,
    Filter,
    ArrowUpRight,
    Zap,
    Download,
    Calendar,
    Wallet
} from 'lucide-react';
import { format } from 'date-fns';
import PaymentModal from '@/components/PaymentModal';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchToolbar } from '@/components/ui/SearchToolbar';
import { DataLoading, EmptyState } from '@/components/ui/DataState';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { useRole } from '@/hooks/useRole';

interface Payment {
    id: number;
    farmer: { name: string };
    invoice?: { invoice_no: string };
    amount: number;
    payment_method: string;
    payment_date: string;
    notes: string;
}

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchPayments = async () => {
        try {
            const response = await api.get('/payments');
            setPayments(response.data);
        } catch (error) {
            toast.error('Sync failed: Transaction service offline');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, []);

    const filteredPayments = payments.filter(p =>
        p.farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.invoice?.invoice_no?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const { canWrite } = useRole();

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader
                    icon={Wallet}
                    badgeText="Revenue Operations"
                    title="Payment Ledger"
                    description="Real-time tracking of all incoming capital and credit settlements."
                >
                    {canWrite && (
                        <Button onClick={() => setIsModalOpen(true)} className="rounded-xl h-11 px-6 group font-black uppercase tracking-widest text-[10px]">
                            <Plus className="w-4 h-4 mr-2 transition-transform group-hover:rotate-180" />
                            RECORD DEPOSIT
                        </Button>
                    )}
                </PageHeader>

                <SearchToolbar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search entries by TRX ID, farmer name or receipt..."
                >
                    <Button variant="outline" className="rounded-xl h-11 px-5 border-border/50 text-muted-foreground uppercase text-[10px] font-black tracking-widest">
                        <Download className="w-4 h-4 mr-2" />
                        Export Data
                    </Button>
                </SearchToolbar>

                {/* Payments Table */}
                <Card className="border-none shadow-xl shadow-slate-200/40">
                    <CardContent className="p-0">
                        {loading ? (
                            <DataLoading icon={Loader2} message="Scanning Block-Transactions..." />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left min-w-[800px]">
                                    <thead className="bg-secondary/30 border-b border-border/50">
                                        <tr>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Log Entry</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Entity</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Timestamp</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Mechanism</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right">Value (₹)</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right">Verification</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/20">
                                        <AnimatePresence>
                                            {filteredPayments.map((p) => (
                                                <motion.tr
                                                    layout
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    key={p.id}
                                                    className="hover:bg-secondary/20 transition-colors group"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center rounded-lg font-black text-[10px] shadow-inner">
                                                                TRX
                                                            </div>
                                                            <div>
                                                                <p className="font-extrabold text-sm text-foreground tracking-tight">#{p.id.toString().padStart(5, '0')}</p>
                                                                <p className="text-[9px] font-black text-muted-foreground/50 uppercase tracking-widest">
                                                                    {p.invoice ? p.invoice.invoice_no : 'ACCOUNT SETTLEMENT'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs font-bold text-foreground/80">
                                                        {p.farmer.name}
                                                    </td>
                                                    <td className="px-6 py-4 text-[10px] font-bold text-muted-foreground tracking-tight uppercase">
                                                        <div className="flex items-center gap-1.5 italic">
                                                            <Calendar className="w-3 h-3" />
                                                            {format(new Date(p.payment_date), 'dd MMM yyyy')}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <Badge className="bg-secondary text-muted-foreground border-transparent px-1.5 py-0 rounded-md text-[9px] font-black tracking-widest uppercase">
                                                            {p.payment_method}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <p className="text-lg font-black text-foreground tracking-tight">₹{parseFloat(p.amount.toString()).toLocaleString()}</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Badge
                                                            variant="success"
                                                            className="rounded-full px-3 font-black uppercase text-[8px] tracking-widest py-0.5 border-none shadow-sm bg-emerald-500/10 text-emerald-600"
                                                        >
                                                            <CheckCircle2 className="w-3 h-3 mr-1" />
                                                            CLEARED
                                                        </Badge>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                        {filteredPayments.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-24 text-center">
                                                    <EmptyState icon={Wallet} message="No logs detected" />
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <PaymentModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={fetchPayments}
                />
            </div>
        </DashboardLayout>
    );
}


