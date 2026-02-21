'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import {
    Plus,
    Search,
    Package,
    AlertTriangle,
    Edit3,
    Trash2,
    Loader2,
    Filter,
    ArrowUpRight,
    Tag,
    Box
} from 'lucide-react';
import ProductModal from '@/components/ProductModal';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchToolbar } from '@/components/ui/SearchToolbar';
import { DataLoading, EmptyState } from '@/components/ui/DataState';
import { Pagination } from '@/components/ui/Pagination';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { useRole } from '@/hooks/useRole';

interface ProductBatch {
    id: number;
    batch_number: string;
    stock_level: number;
    expiry_date: string | null;
}

interface Product {
    id: number;
    name: string;
    sku: string;
    category: string;
    price: number;
    stock_level: number;
    low_stock_threshold: number;
    gst_rate: number;
    batches?: ProductBatch[];
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalProducts, setTotalProducts] = useState(0);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/products?page=${currentPage}&limit=${itemsPerPage}&search=${searchTerm}`);
            setProducts(response.data.data || response.data);
            setTotalProducts(response.data.total || response.data.length || 0);
        } catch (error) {
            toast.error('Inventory fetch failed');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchProducts();
        }, 300);
        return () => clearTimeout(delaySearch);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage, itemsPerPage, searchTerm]);

    const handleSave = async (formData: any) => {
        try {
            if (editingProduct) {
                await api.put(`/products/${editingProduct.id}`, formData);
                toast.success('Product updated');
            } else {
                await api.post('/products', formData);
                toast.success('Product added to inventory');
            }
            fetchProducts();
        } catch (error) {
            toast.error('Validation Error');
            throw error;
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Permanently remove this item from inventory?')) {
            try {
                await api.delete(`/products/${id}`);
                setProducts(products.filter(p => p.id !== id));
                toast.success('Item removed');
            } catch (error) {
                toast.error('Internal deletion error');
            }
        }
    };

    const openAddModal = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const totalPages = Math.ceil(totalProducts / itemsPerPage);
    const { canWrite } = useRole();

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <PageHeader
                    icon={Box}
                    badgeText="Warehouse Control"
                    title="Product Inventory"
                    description="Real-time stock monitoring and price management."
                >
                    {canWrite && (
                        <Button onClick={openAddModal} className="rounded-xl h-11 px-6 group font-black uppercase tracking-widest text-[10px]">
                            <Plus className="w-4 h-4 mr-2 transition-transform group-hover:rotate-90" />
                            NEW SKU
                        </Button>
                    )}
                </PageHeader>

                <SearchToolbar
                    value={searchTerm}
                    onChange={(val) => {
                        setSearchTerm(val);
                        setCurrentPage(1);
                    }}
                    placeholder="Search products by asset name, SKU or tag..."
                >
                    <Button variant="outline" className="rounded-xl h-11 px-5 border-border/50 text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                        <Filter className="w-4 h-4 mr-2" />
                        Advanced Filters
                    </Button>
                </SearchToolbar>

                {/* Products Grid */}
                {loading ? (
                    <DataLoading icon={Box} message="Auditing Stock Levels..." />
                ) : (
                    <Card className="border-none shadow-xl shadow-slate-200/40 mt-6 bg-white overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[800px]">
                                <thead className="bg-secondary/30 border-b border-border/10">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-12"></th>
                                        <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Product Details</th>
                                        <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">SKU / Category</th>
                                        <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Pricing</th>
                                        <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-center">Stocks</th>
                                        <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/10">
                                    {products.map((product) => {
                                        const isLowStock = product.stock_level <= product.low_stock_threshold;
                                        return (
                                            <motion.tr
                                                layout
                                                key={product.id}
                                                className="hover:bg-secondary/20 transition-all duration-300 group"
                                            >
                                                <td className="px-6 py-4 text-center">
                                                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center font-bold text-[11px] text-muted-foreground border border-border/50 relative">
                                                        <Package className="w-5 h-5" />
                                                        {isLowStock && (
                                                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full border-2 border-white animate-pulse"></span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="font-bold text-foreground text-sm group-hover:text-primary transition-colors">{product.name}</p>
                                                    {isLowStock && (
                                                        <p className="text-[10px] font-bold text-destructive mt-1 flex items-center gap-1">
                                                            <AlertTriangle className="w-3 h-3" /> Critical Stock
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 space-y-1">
                                                    <p className="text-xs font-semibold text-muted-foreground">{product.sku}</p>
                                                    <p className="text-[10px] font-medium text-muted-foreground/50 uppercase tracking-widest">{product.category}</p>
                                                </td>
                                                <td className="px-6 py-4 space-y-1">
                                                    <div className="flex items-baseline gap-1">
                                                        <p className="font-bold text-foreground">₹{parseFloat(product.price.toString()).toLocaleString()}</p>
                                                        <span className="text-[10px] text-muted-foreground">/unit</span>
                                                    </div>
                                                    <p className="text-[10px] font-medium text-muted-foreground/50 uppercase tracking-widest">GST: {product.gst_rate}%</p>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <Badge variant={isLowStock ? 'danger' : 'secondary'} className={cn(
                                                        "uppercase text-[10px] font-black tracking-widest px-3 py-1 shadow-sm",
                                                        isLowStock ? "bg-destructive text-white border-destructive" : "bg-primary text-white border-primary"
                                                    )}>
                                                        {product.stock_level} Stocks
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {canWrite && (
                                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => openEditModal(product)}
                                                                className="p-2 bg-secondary rounded-lg text-muted-foreground hover:bg-primary hover:text-white transition-all shadow-sm"
                                                            >
                                                                <Edit3 className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(product.id)}
                                                                className="p-2 bg-secondary rounded-lg text-muted-foreground hover:bg-destructive hover:text-white transition-all shadow-sm"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination Controls */}
                        {totalProducts > 0 && (
                            <Pagination
                                currentPage={currentPage}
                                itemsPerPage={itemsPerPage}
                                totalItems={totalProducts}
                                onPageChange={setCurrentPage}
                                onItemsPerPageChange={(size) => {
                                    setItemsPerPage(size);
                                    setCurrentPage(1);
                                }}
                            />
                        )}
                    </Card>
                )}

                {!loading && products.length === 0 && (
                    <Card className="py-24 border-dashed border-border/50 bg-transparent mt-6">
                        <EmptyState icon={Box} message="No assets found">
                            <Button variant="ghost" onClick={openAddModal} className="text-primary font-bold uppercase text-[10px] tracking-widest hover:bg-primary/10">
                                <Plus className="w-4 h-4 mr-2" /> Add First Item
                            </Button>
                        </EmptyState>
                    </Card>
                )}

                <ProductModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                    product={editingProduct}
                />
            </div>
        </DashboardLayout>

    );
}

