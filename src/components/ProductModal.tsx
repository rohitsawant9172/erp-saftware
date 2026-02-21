import { useState, useEffect } from 'react';
import { X, Loader2, Package, Tag, Layers, DollarSign, Percent, Box, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface Product {
    id?: number;
    name: string;
    sku: string;
    category: string;
    price: string | number;
    stock_level: string | number;
    low_stock_threshold: string | number;
    gst_rate: string | number;
}

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (product: Product) => Promise<void>;
    product?: Product | null;
}

export default function ProductModal({ isOpen, onClose, onSave, product }: ProductModalProps) {
    const [formData, setFormData] = useState<Product>({
        name: '',
        sku: '',
        category: '',
        price: '',
        stock_level: '',
        low_stock_threshold: '',
        gst_rate: '18',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (product) {
            setFormData({
                ...product,
            });
        } else {
            setFormData({
                name: '',
                sku: '',
                category: '',
                price: '',
                stock_level: '',
                low_stock_threshold: '',
                gst_rate: '18',
            });
        }
    }, [product, isOpen]);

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
                                <Package className="w-24 h-24 -rotate-12" />
                            </div>

                            <div className="flex items-center justify-between relative z-10">
                                <div className="space-y-0.5">
                                    <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-md mb-1 text-[8px] px-2 py-0 h-4">Inventory Logic</Badge>
                                    <h2 className="text-xl font-black tracking-tight">{product ? 'Update SKU' : 'New Inventory Item'}</h2>
                                    <p className="text-white/70 text-xs font-medium">Define pricing, taxes and stock parameters.</p>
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
                                        <h3 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Product Identification</h3>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Tag className="w-4 h-4 font-black" />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Product Display Name (eg. Urea 46%)"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="relative group">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                                <Layers className="w-4 h-4" />
                                            </div>
                                            <input
                                                type="text"
                                                value={formData.sku}
                                                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                                className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                                placeholder="Internal SKU"
                                            />
                                        </div>
                                        <div className="relative group">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                                <Percent className="w-4 h-4" />
                                            </div>
                                            <select
                                                value={formData.gst_rate}
                                                onChange={(e) => setFormData({ ...formData, gst_rate: e.target.value })}
                                                className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm appearance-none"
                                            >
                                                <option value="0">GST 0%</option>
                                                <option value="5">GST 5%</option>
                                                <option value="12">GST 12%</option>
                                                <option value="18">GST 18%</option>
                                                <option value="28">GST 28%</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Pricing & Category */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="h-3 w-1 bg-accent rounded-full"></div>
                                        <h3 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Market & Type</h3>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <DollarSign className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="number"
                                            required
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-black text-primary text-lg placeholder:text-muted-foreground/50"
                                            placeholder="Unit Price (₹)"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Layers className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="text"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Category (eg. Seed)"
                                        />
                                    </div>
                                </div>

                                {/* Stock Control */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="h-3 w-1 bg-destructive rounded-full"></div>
                                        <h3 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Stock Control</h3>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                                            <Box className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="number"
                                            required
                                            value={formData.stock_level}
                                            onChange={(e) => setFormData({ ...formData, stock_level: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Current Units"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-destructive transition-colors">
                                            <AlertTriangle className="w-4 h-4" />
                                        </div>
                                        <input
                                            type="number"
                                            value={formData.low_stock_threshold}
                                            onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 bg-destructive/5 border border-destructive/10 rounded-xl focus:ring-4 focus:ring-destructive/10 hover:bg-white transition-all outline-none font-bold text-sm placeholder:font-medium placeholder:text-muted-foreground/50"
                                            placeholder="Low Stock Alert Level"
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
                                {product ? 'UPDATE CATALOG' : 'COMMIT ASSET'}
                            </Button>
                        </div>

                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

