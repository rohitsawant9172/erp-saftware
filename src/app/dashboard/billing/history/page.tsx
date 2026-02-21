'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import {
    FileText,
    Search,
    Download,
    Printer,
    Eye,
    Loader2,
    Plus,
    Filter,
    Calendar,
    ArrowRight,
    CloudUpload
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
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
import InvoiceDetailsModal from '@/components/modals/InvoiceDetailsModal';

interface Invoice {
    id: number;
    invoice_no: string;
    farmer: { name: string };
    total_amount: number;
    payment_status: string;
    created_at: string;
}

export default function InvoicesListPage() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    useEffect(() => {
        const fetchInvoices = async () => {
            try {
                const response = await api.get('/invoices');
                setInvoices(response.data);
            } catch (error) {
                toast.error('Failed to query ledger');
            } finally {
                setLoading(false);
            }
        };
        fetchInvoices();
    }, []);

    const downloadTally = async (id: number, no: string) => {
        const toastId = toast.loading('Exporting to Tally XML...');
        try {
            const response = await api.get(`/invoices/${id}/tally`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `tally_invoice_${no}.xml`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('Ready for import', { id: toastId });
        } catch (error) {
            toast.error('Export service unavailable', { id: toastId });
        }
    };

    const syncTally = async (id: number) => {
        const toastId = toast.loading('Syncing with Tally API...');
        try {
            const response = await api.post(`/invoices/${id}/tally/sync`);
            if (response.data.status === 'success') {
                toast.success('Successfully Synced to Tally', { id: toastId });
            } else {
                toast.error(response.data.message || 'Sync failed', { id: toastId });
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Tally API not reachable on port 9000', { id: toastId });
        }
    };

    const filteredInvoices = invoices.filter(inv =>
        inv.invoice_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.farmer.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const { canWrite } = useRole();

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader
                    icon={FileText}
                    badgeText="Audit Trail"
                    title="Billing History"
                    description="Review finalized invoices and outbound shipments."
                >
                    {canWrite && (
                        <Link href="/dashboard/billing">
                            <Button className="rounded-xl h-11 px-6 group font-black uppercase tracking-widest text-[10px]">
                                <Plus className="w-4 h-4 mr-2 transition-transform group-hover:scale-110" />
                                NEW TRANSACTION
                            </Button>
                        </Link>
                    )}
                </PageHeader>

                <SearchToolbar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search receipts..."
                >
                    <Button variant="outline" className="rounded-xl h-11 px-5 border-border/50 text-muted-foreground uppercase text-[10px] font-black tracking-widest">
                        <Calendar className="w-4 h-4 mr-2" />
                        Range
                    </Button>
                </SearchToolbar>

                {/* Table */}
                <Card className="border-none shadow-xl shadow-slate-200/40">
                    <CardContent className="p-0">
                        {loading ? (
                            <DataLoading icon={Loader2} message="Syncing Ledger..." />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left min-w-[800px]">
                                    <thead className="bg-secondary/30 border-b border-border/50">
                                        <tr>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">TRX ID</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Beneficiary</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Settlement Date</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right">Value (₹)</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-center">Status</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right">Settings</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/20">
                                        <AnimatePresence>
                                            {filteredInvoices.map((inv) => (
                                                <motion.tr
                                                    layout
                                                    key={inv.id}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="hover:bg-secondary/20 transition-colors group"
                                                >
                                                    <td className="px-6 py-3.5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center rounded-lg font-black text-[10px] shadow-inner">
                                                                #{inv.id}
                                                            </div>
                                                            <p className="font-extrabold text-sm text-foreground tracking-tight">{inv.invoice_no}</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-[9px] font-black text-slate-500">
                                                                {inv.farmer.name.charAt(0)}
                                                            </div>
                                                            <p className="font-bold text-xs text-foreground/80">{inv.farmer.name}</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
                                                            <Calendar className="w-3 h-3" />
                                                            {format(new Date(inv.created_at), 'dd MMM yyyy')}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <p className="text-base font-black text-foreground">₹{inv.total_amount.toLocaleString()}</p>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-center">
                                                        <Badge
                                                            variant={inv.payment_status === 'paid' ? 'success' : inv.payment_status === 'partial' ? 'warning' : 'danger'}
                                                            className="rounded-full px-3 font-black uppercase text-[8px] tracking-widest py-0.5 border-none shadow-sm"
                                                        >
                                                            {inv.payment_status}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <div className="flex justify-end gap-1.5">
                                                            <button
                                                                onClick={() => syncTally(inv.id)}
                                                                className="flex items-center gap-1.5 h-8 px-3 bg-secondary/50 rounded-lg text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm font-black text-[9px] uppercase tracking-widest"
                                                            >
                                                                <CloudUpload className="w-3 h-3" /> SYNC
                                                            </button>
                                                            <button
                                                                onClick={() => downloadTally(inv.id, inv.invoice_no)}
                                                                className="flex items-center gap-1.5 h-8 px-3 bg-secondary/50 rounded-lg text-primary hover:bg-primary hover:text-white transition-all shadow-sm font-black text-[9px] uppercase tracking-widest"
                                                            >
                                                                <Download className="w-3 h-3" /> TALLY
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedInvoiceId(inv.id);
                                                                    setIsDetailsOpen(true);
                                                                }}
                                                                className="w-8 h-8 flex items-center justify-center bg-secondary/50 rounded-lg text-muted-foreground hover:bg-slate-200 transition-all shadow-sm"
                                                            >
                                                                <Eye className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                        {filteredInvoices.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-24 text-center">
                                                    <EmptyState icon={FileText} message="No matching transactions" />
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <InvoiceDetailsModal
                    isOpen={isDetailsOpen}
                    onClose={() => setIsDetailsOpen(false)}
                    invoiceId={selectedInvoiceId}
                />
            </div>
        </DashboardLayout>
    );
}


