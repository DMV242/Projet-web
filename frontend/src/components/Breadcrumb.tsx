import { Link } from 'react-router'

interface BreadcrumbProps {
  // The list that the page comes from.
  parent: string
  to: string
  current: string
}

export function Breadcrumb({ parent, to, current }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Fil d’Ariane"
      className="break-words text-[13px] text-muted-foreground"
    >
      <Link to={to} className="hover:underline">
        {parent}
      </Link>
      <span aria-hidden="true"> › </span>
      <span aria-current="page" className="text-foreground">
        {current}
      </span>
    </nav>
  )
}
