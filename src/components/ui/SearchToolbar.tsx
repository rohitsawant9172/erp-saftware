import { Search } from 'lucide-react';
import React from 'react';

interface SearchToolbarProps {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    children?: React.ReactNode;
}

export function SearchToolbar({ value, onChange, placeholder = "Search...", children }: SearchToolbarProps) {
    return (
        <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                    type="text"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-border/50 rounded-xl focus:ring-4 focus:ring-primary/10 outline-none shadow-sm text-sm font-medium transition-all"
                />
            </div>
            {children}
        </div>
    );
}
