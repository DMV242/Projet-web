import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    // "!": it pulses even where a page animates its direct children.
    <div
      data-slot="skeleton"
      className={cn("animate-pulse! rounded-md bg-zinc-200/70 motion-reduce:animate-none!", className)}
      {...props}
    />
  )
}

export { Skeleton }
