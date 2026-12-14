interface TableEmptyProps {
  children: string
}

/** Under the header of a table without any line. */
export function TableEmpty({ children }: TableEmptyProps) {
  return (
    <p className="animate-appear px-3 py-8 text-center text-[13px] text-muted-foreground">
      {children}
    </p>
  )
}
