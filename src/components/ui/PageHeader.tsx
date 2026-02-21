import React from 'react';

interface PageHeaderProps {
    icon: React.ElementType;
    badgeText: string;
    title: string;
    description: string;
    children?: React.ReactNode;
}

export function PageHeader({ icon: Icon, badgeText, title, description, children }: PageHeaderProps) {
    return (
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                        <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">{badgeText}</span>
                </div>
                <h1 className="text-2xl font-extrabold text-foreground tracking-tight">{title}</h1>
                <p className="text-muted-foreground text-xs font-medium mt-0.5">{description}</p>
            </div>
            {children}
        </header>
    );
}
