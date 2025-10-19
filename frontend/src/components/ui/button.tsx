import * as React from "react"
import { cn } from "../../lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const variantStyles = {
      default: "bg-primary text-white border-2 border-primary hover:bg-primary/90 hover:border-primary/90 shadow-sm",
      destructive: "bg-destructive text-white border-2 border-destructive hover:bg-destructive/90 hover:border-destructive/90 shadow-sm",
      outline: "border-2 border-border bg-card text-foreground hover:bg-accent hover:border-primary shadow-sm",
      secondary: "bg-accent text-foreground border-2 border-border hover:bg-accent/80 hover:border-border shadow-sm",
      ghost: "border-2 border-transparent hover:bg-accent hover:border-border text-foreground",
      link: "text-primary underline-offset-4 hover:underline border-2 border-transparent",
    }

    const sizeStyles = {
      default: "h-10 px-4 py-2",
      sm: "h-9 rounded-md px-3",
      lg: "h-11 rounded-md px-8",
      icon: "h-10 w-10",
    }

    return (
      <button
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          variantStyles[variant],
          sizeStyles[size],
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

