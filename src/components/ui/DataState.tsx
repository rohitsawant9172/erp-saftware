import { motion } from 'framer-motion';
import React from 'react';

export function DataLoading({ icon: Icon, message }: { icon: React.ElementType, message: string }) {
    return (
        <div className="py-24 flex flex-col items-center justify-center gap-4">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
            >
                <Icon className="w-10 h-10 text-primary opacity-20" />
            </motion.div>
            <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest animate-pulse">
                {message}
            </p>
        </div>
    );
}

export function EmptyState({ icon: Icon, message, children }: { icon: React.ElementType, message: string, children?: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-3 text-muted-foreground/40 py-16">
            <Icon className="w-12 h-12" />
            <p className="font-black text-[10px] uppercase tracking-widest">{message}</p>
            {children && <div className="mt-2">{children}</div>}
        </div>
    );
}
