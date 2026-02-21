'use client';

import { useEffect, useState } from 'react';
import {
    X,
    Calendar,
    User,
    Store,
    Hash,
    Printer,
    FileText,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';

interface InvoiceDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    invoiceId: number | null;
}

export default function InvoiceDetailsModal({ isOpen, onClose, invoiceId }: InvoiceDetailsModalProps) {
    const [invoice, setInvoice] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && invoiceId) {
            const fetchDetails = async () => {
                setLoading(true);
                try {
                    const res = await api.get(`/invoices/${invoiceId}`);
                    setInvoice(res.data);
                } catch (error) {
                    console.error('Failed to fetch invoice details');
                } finally {
                    setLoading(false);
                }
            };
            fetchDetails();
        } else {
            setInvoice(null);
        }
    }, [isOpen, invoiceId]);

    const handlePrint = () => {
        if (invoiceId) {
            const token = localStorage.getItem('token');
            window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/invoices/${invoiceId}/print?token=${token}`, '_blank');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden overflow-y-auto max-h-[90vh]"
                    >
                        <div className="p-6 border-b border-border/10 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
                            <div>
                                <h2 className="text-xl font-bold text-foreground tracking-tight">Invoice Details</h2>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Transaction Summary</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-secondary/50 text-muted-foreground hover:bg-secondary transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-8">
                            {loading ? (
                                <div className="py-20 flex flex-col items-center justify-center gap-4 text-primary">
                                    <Loader2 className="w-10 h-10 animate-spin opacity-20" />
                                    <p className="text-[10px] font-bold uppercase tracking-widest animate-pulse">Loading details...</p>
                                </div>
                            ) : invoice ? (
                                <div className="space-y-8">
                                    {/* Header Info */}
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                                                    <Hash className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Receipt ID</p>
                                                    <p className="font-extrabold text-sm text-foreground">{invoice.invoice_no}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500 border border-emerald-100">
                                                    <Calendar className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Time of Commitment</p>
                                                    <p className="font-extrabold text-sm text-foreground">{format(new Date(invoice.created_at), 'dd MMM yyyy, hh:mm a')}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 border border-slate-200">
                                                    <User className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Farmer</p>
                                                    <p className="font-bold text-sm text-foreground">{invoice.farmer?.name}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 border border-slate-200">
                                                    <Store className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Shop</p>
                                                    <p className="font-bold text-[11px] text-foreground">{invoice.shop?.name}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Asset Table */}
                                    <div className="rounded-2xl border border-border/50 overflow-x-auto">
                                        <table className="w-full text-left text-xs min-w-[500px]">
                                            <thead className="bg-secondary/30">
                                                <tr>
                                                    <th className="px-5 py-3 font-bold uppercase tracking-widest text-[9px] text-muted-foreground">Product Name</th>
                                                    <th className="px-5 py-3 font-bold uppercase tracking-widest text-[9px] text-muted-foreground text-center">Qty</th>
                                                    <th className="px-5 py-3 font-bold uppercase tracking-widest text-[9px] text-muted-foreground text-right">Rate</th>
                                                    <th className="px-5 py-3 font-bold uppercase tracking-widest text-[9px] text-muted-foreground text-right">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border/10 font-bold">
                                                {invoice.items?.map((item: any, idx: number) => (
                                                    <tr key={idx}>
                                                        <td className="px-5 py-3 text-foreground">{item.product_name}</td>
                                                        <td className="px-5 py-3 text-center text-muted-foreground">{item.quantity}</td>
                                                        <td className="px-5 py-3 text-right text-muted-foreground">₹{parseFloat(item.rate).toLocaleString()}</td>
                                                        <td className="px-5 py-3 text-right text-foreground">₹{parseFloat(item.total_amount).toLocaleString()}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot className="bg-slate-50 border-t border-border/20">
                                                <tr className="font-bold">
                                                    <td colSpan={3} className="px-5 py-2 text-right text-[9px] uppercase tracking-widest text-muted-foreground">Sub Total</td>
                                                    <td className="px-5 py-2 text-right text-foreground">₹{parseFloat(invoice.sub_total).toLocaleString()}</td>
                                                </tr>
                                                <tr className="font-bold">
                                                    <td colSpan={3} className="px-5 py-2 text-right text-[9px] uppercase tracking-widest text-muted-foreground">Tax (GST)</td>
                                                    <td className="px-5 py-2 text-right text-foreground">₹{parseFloat(invoice.tax_amount).toLocaleString()}</td>
                                                </tr>
                                                <tr className="font-bold bg-primary/5 text-primary">
                                                    <td colSpan={3} className="px-5 py-4 text-right text-[10px] uppercase tracking-widest">Grand Total</td>
                                                    <td className="px-5 py-4 text-right text-lg tracking-tighter">₹{parseFloat(invoice.total_amount).toLocaleString()}</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-4">
                                        <Button
                                            onClick={handlePrint}
                                            className="flex-1 h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest text-[10px]"
                                        >
                                            <Printer className="w-4 h-4 mr-2" />
                                            GENERATE HARDCOPY
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="flex-1 h-12 rounded-2xl border-border/50 text-muted-foreground font-black uppercase tracking-widest text-[10px]"
                                        >
                                            <FileText className="w-4 h-4 mr-2" />
                                            EXPORT PDF
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-center text-muted-foreground">Dossier not found or unauthorized.</p>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
