import { forwardRef } from "react";
import { cn } from "../../lib/utils";
import { motion } from "framer-motion";

const Button = forwardRef(({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
  const baseStyles = "inline-flex items-center justify-center rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:pointer-events-none disabled:opacity-50";
  
  const variants = {
    default: "bg-brand-500 text-white hover:bg-brand-600 shadow-md shadow-brand-500/20",
    outline: "border border-surface-hover bg-transparent hover:bg-surface-hover text-text-main",
    ghost: "hover:bg-surface-hover text-text-main",
    glass: "bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 text-white",
  };
  
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-lg px-3",
    lg: "h-11 rounded-xl px-8 text-base",
    icon: "h-10 w-10",
  };

  const Comp = asChild ? motion.div : motion.button;

  return (
    <Comp
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      ref={ref}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    />
  );
});

Button.displayName = "Button";

export { Button };
