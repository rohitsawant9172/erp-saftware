'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, CreditCard, User, IndianRupee, Calendar, CheckCircle2, Zap } from 'lucide-react';
import api from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => Promise<void>;
}

export default function PaymentModal({ isOpen, onClose, onSave }: PaymentModalProps) {
    const [farmers, setFarmers] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        farmer_id: '',
        amount: '',
        payment_method: 'Cash',
        payment_date: new Date().toISOString().split('T')[0],
        notes: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const fetchFarmers = async () => {
                try {
                    const res = await api.get('/farmers');
                    setFarmers(res.data);
                } catch (error) {
                    toast.error('Failed to sync registry');
                }
            };
            fetchFarmers();
        }
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const loader = toast.loading('Authorizing settlement...');
        setIsSubmitting(true);
        try {
            await api.post('/payments', formData);
            toast.success('Funds cleared & recorded', { id: loader });
            await onSave();
            onClose();
            setFormData({
                farmer_id: '',
                amount: '',
                payment_method: 'Cash',
                payment_date: new Date().toISOString().split('T')[0],
                notes: '',
            });
        } catch (error) {
            toast.error('Transaction rejected: Verification failure', { id: loader });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden border border-white/20"
                    >
                        {/* Header Section */}
                        <div className="bg-slate-900 p-6 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 pointer-events-none">
                                <CreditCard className="w-24 h-24" />
                            </div>

                            <div className="relative z-10">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="p-2 bg-primary/20 rounded-lg border border-primary/30">
                                        <Zap className="w-4 h-4 text-primary" />
                                    </div>
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-primary/80">Secure Terminal</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-black tracking-tight">Post Settlement</h2>
                                        <p className="text-white/40 text-[9px] font-black uppercase tracking-widest mt-0.5 italic">Internal Ledger</p>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 group"
                                    >
                                        <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2 space-y-1.5">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest ml-1">Asset Contributor (Farmer)</p>
                                    <div className="relative group">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <User className="w-4 h-4" />
                                        </div>
                                        <select
                                            required
                                            value={formData.farmer_id}
                                            onChange={(e) => setFormData({ ...formData, farmer_id: e.target.value })}
                                            className="w-full pl-12 pr-6 py-3 bg-secondary/30 border border-border/10 rounded-xl focus:ring-4 focus:ring-primary/10 transition-all outline-none font-bold text-sm text-foreground appearance-none shadow-sm"
                                        >
                                            <option value="" className="text-xs">Select beneficiary...</option>
                                            {farmers.map(f => (
                                                <option key={f.id} value={f.id}>{f.name} — BAL ₹{f.current_usage}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest ml-1">Settlement Value</p>
                                    <div className="relative group">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-primary">
                                            <IndianRupee className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="number"
                                            required
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            className="w-full pl-12 pr-6 py-3 bg-secondary/30 border border-border/10 rounded-xl focus:ring-4 focus:ring-primary/10 transition-all outline-none font-black text-foreground text-lg shadow-sm"
                                            placeholder="0,000"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest ml-1">Mechanism</p>
                                    <select
                                        value={formData.payment_method}
                                        onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                                        className="w-full px-5 py-3 bg-secondary/30 border border-border/10 rounded-xl focus:ring-4 focus:ring-primary/10 transition-all outline-none font-bold text-sm text-foreground shadow-sm appearance-none"
                                    >
                                        <option value="Cash">Liquid Assets (Cash)</option>
                                        <option value="UPI">Digital: UPI / PhonePe</option>
                                        <option value="Bank Transfer">Wire Transfers</option>
                                        <option value="Cheque">Instrument: Cheque</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2 space-y-1.5">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest ml-1">Effective Date</p>
                                    <div className="relative group">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Calendar className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="date"
                                            required
                                            value={formData.payment_date}
                                            onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                                            className="w-full pl-12 pr-6 py-3 bg-secondary/30 border border-border/10 rounded-xl focus:ring-4 focus:ring-primary/10 transition-all outline-none font-bold text-sm text-foreground shadow-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full h-14 bg-primary hover:bg-emerald-400 text-slate-900 font-black uppercase tracking-[0.2em] text-[10px] rounded-xl shadow-2xl shadow-primary/30 transition-all group"
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <CheckCircle2 className="w-5 h-5" />
                                            CONFIRM SETTLEMENT
                                        </div>
                                    )}
                                </Button>
                                <p className="mt-4 text-center text-muted-foreground text-[8px] font-black uppercase tracking-widest opacity-60 italic">
                                    Funds are committed to the operational ledger upon authorization.
                                </p>
                            </div>
                        </form>
                    </motion.div>

                </div>
            )}
        </AnimatePresence>
    );
}

