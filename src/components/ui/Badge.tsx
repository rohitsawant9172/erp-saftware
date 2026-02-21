import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'success' | 'warning' | 'danger' | 'info' | 'outline' | 'secondary';
}

export function Badge({ className, variant = 'info', children, ...props }: BadgeProps) {
    const variants = {
        success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        warning: 'bg-amber-50 text-amber-700 border-amber-200',
        danger: 'bg-red-50 text-red-700 border-red-200',
        info: 'bg-blue-50 text-blue-700 border-blue-200',
        outline: 'bg-transparent text-muted-foreground border-border/50 hover:border-primary/30 transition-colors',
        secondary: 'bg-secondary/50 text-muted-foreground border-transparent uppercase tracking-widest',
    };

    return (
        <div
            className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider',
                variants[variant],
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

