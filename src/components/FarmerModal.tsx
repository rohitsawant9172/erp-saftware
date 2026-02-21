import { useState, useEffect } from 'react';
import { X, Loader2, User, Phone, MapPin, Landmark, Wheat, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface Farmer {
    id?: number;
    name: string;
    phone: string;
    address: string;
    land_size: string | number;
    crops_grown: string;
    credit_limit: string | number;
}

interface FarmerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (farmer: Farmer) => Promise<void>;
    farmer?: Farmer | null;
}

export default function FarmerModal({ isOpen, onClose, onSave, farmer }: FarmerModalProps) {
    const [formData, setFormData] = useState<Farmer>({
        name: '',
        phone: '',
        address: '',
        land_size: '',
        crops_grown: '',
        credit_limit: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (farmer) {
            setFormData({
                ...farmer,
                land_size: farmer.land_size || '',
                credit_limit: farmer.credit_limit || '',
            });
        } else {
            setFormData({
                name: '',
                phone: '',
                address: '',
                land_size: '',
                crops_grown: '',
                credit_limit: '',
            });
        }
    }, [farmer, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            // Error handled by parent toast
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden border border-white/20"
                    >
                        {/* Header */}
                        <div className="agri-gradient p-6 text-white relative">
                            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                                <User className="w-24 h-24 -rotate-12" />
                            </div>

                            <div className="flex items-center justify-between relative z-10">
                                <div className="space-y-0.5">
                                    <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-md mb-1 text-[8px] px-2 py-0 h-4">Form Module</Badge>
                                    <h2 className="text-xl font-black tracking-tight">{farmer ? 'Edit Profile' : 'New Farmer'}</h2>
                                    <p className="text-white/70 text-xs font-medium">Record and update agricultural entity details.</p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/20 backdrop-blur-md"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Basic Info */}
                                <div className="space-y-4 md:col-span-2">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="h-3 w-1 bg-primary rounded-full"></div>
                                        <h3 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Personal Information</h3>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <User className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Full Name (eg. Suresh Patil)"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Phone className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="text"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Primary Phone Number"
                                        />
                                    </div>
                                </div>

                                {/* Land & Crops */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                                        <div className="h-3 w-1 bg-accent rounded-full"></div>
                                        <h3 className="text-[9px] font-black uppercase tracking-widest">Farm Details</h3>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Wheat className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.land_size}
                                            onChange={(e) => setFormData({ ...formData, land_size: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Land Size (Acres)"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 mb-2 text-muted-foreground opacity-0 pointer-events-none">
                                        <div className="h-3 w-1 bg-accent rounded-full"></div>
                                        <h3 className="text-[9px] font-black uppercase tracking-widest">Farm Details</h3>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Info className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="text"
                                            value={formData.crops_grown}
                                            onChange={(e) => setFormData({ ...formData, crops_grown: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Common Crops (eg. Wheat)"
                                        />
                                    </div>
                                </div>

                                {/* Credit */}
                                <div className="space-y-4 md:col-span-2">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="h-4 w-1 bg-primary rounded-full"></div>
                                        <h3 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Financial Parameters</h3>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Landmark className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="number"
                                            value={formData.credit_limit}
                                            onChange={(e) => setFormData({ ...formData, credit_limit: e.target.value })}
                                            className="w-full pl-11 pr-4 py-3 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-black text-primary text-lg placeholder:text-muted-foreground/50"
                                            placeholder="Assigned Credit Limit (₹)"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-4 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <MapPin className="w-4 h-4" />
                                        </div>
                                        <textarea
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full pl-11 pr-4 py-3 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50 min-h-[90px]"
                                            placeholder="Permanent Address / Village Location"
                                        />
                                    </div>
                                </div>
                            </div>
                        </form>

                        <div className="p-6 bg-secondary/30 border-t border-border/50 flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="flex-1 rounded-xl h-11 border-border/50 text-muted-foreground font-black text-[10px] uppercase tracking-widest"
                            >
                                DISCARD
                            </Button>
                            <Button
                                type="submit"
                                onClick={handleSubmit}
                                isLoading={isSubmitting}
                                className="flex-1 rounded-xl h-11 font-black shadow-xl shadow-primary/20 text-[10px] uppercase tracking-widest"
                            >
                                {farmer ? 'UPDATE PROFILE' : 'COMMIT RECORD'}
                            </Button>
                        </div>

                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
