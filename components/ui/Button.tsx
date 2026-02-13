import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
    size?: 'sm' | 'md' | 'lg'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
        const variants = {
            primary: "bg-gradient-purple text-white shadow-purple hover:shadow-purple-xl hover:scale-[1.02] active:scale-[0.98]",
            secondary: "bg-surface text-white border border-white/10 hover:bg-surface-hover",
            ghost: "bg-transparent text-gray-400 hover:text-white hover:bg-white/5",
            outline: "bg-transparent border border-primary text-primary hover:bg-primary/10",
            danger: "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20",
        }

        const sizes = {
            sm: "px-3 py-1.5 text-xs",
            md: "px-6 py-2.5 text-sm",
            lg: "px-8 py-3.5 text-base",
        }

        return (
            <button
                className={cn(
                    "inline-flex items-center justify-center rounded-xl font-medium transition-standard focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed",
                    variants[variant],
                    sizes[size],
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button }
