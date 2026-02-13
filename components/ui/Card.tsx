import { cn } from "@/lib/utils"

interface CardProps {
    children?: React.ReactNode
    className?: string
    variant?: 'glass' | 'surface' | 'purple'
}

export function Card({ children, className, variant = 'glass' }: CardProps) {
    const variants = {
        glass: "glass",
        surface: "bg-surface border border-white/10",
        purple: "glass-purple",
    }

    return (
        <div className={cn(
            "rounded-2xl p-6 transition-standard",
            variants[variant],
            className
        )}>
            {children}
        </div>
    )
}
