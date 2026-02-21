import { Button } from './Button';
import React from 'react';

interface PaginationProps {
    currentPage: number;
    itemsPerPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange?: (size: number) => void;
    pageSizeOptions?: number[];
}

export function Pagination({
    currentPage,
    itemsPerPage,
    totalItems,
    onPageChange,
    onItemsPerPageChange,
    pageSizeOptions = [5, 10, 50, 100]
}: PaginationProps) {
    if (totalItems <= 0) return null;

    const totalPages = Math.ceil(totalItems / itemsPerPage);

    return (
        <div className="p-4 border-t border-border/10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-secondary/5">
            {onItemsPerPageChange ? (
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Rows per page:</span>
                    <select
                        value={itemsPerPage}
                        onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                        className="bg-white border border-border/50 text-xs font-bold rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-primary/20"
                    >
                        {pageSizeOptions.map((size) => (
                            <option key={size} value={size}>{size}</option>
                        ))}
                    </select>
                </div>
            ) : <div />}

            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-center">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
            </span>

            <div className="flex items-center gap-1">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage <= 1}
                    className="h-8 rounded-lg text-[10px] font-bold uppercase tracking-widest"
                >
                    Prev
                </Button>
                <div className="px-3 py-1 flex items-center justify-center min-w-[32px] font-bold text-xs bg-primary/10 text-primary rounded-lg">
                    {currentPage}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage >= totalPages}
                    className="h-8 rounded-lg text-[10px] font-bold uppercase tracking-widest"
                >
                    Next
                </Button>
            </div>
        </div>
    );
}
