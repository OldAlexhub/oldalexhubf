import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { twMerge } from 'tailwind-merge'
import type { ComponentProps } from 'react'
const variants = cva(
  'btn inline-flex items-center justify-center transition-colors disabled:opacity-50',
  {
    variants: { variant: { primary: 'primary', outline: 'outlineBtn' } },
    defaultVariants: { variant: 'primary' },
  },
)
export function Button({
  asChild,
  variant,
  className,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof variants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button'
  return <Component className={twMerge(variants({ variant }), className)} {...props} />
}
