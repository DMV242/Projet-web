import { filter, find, flatMap, map, startsWith } from 'lodash-es'
import {
  Building2,
  ChartColumn,
  CircleDollarSign,
  Clock,
  FileText,
  type LucideIcon,
  MessageCircle,
  ReceiptText,
  SlidersHorizontal,
  Trash2,
  Users,
} from 'lucide-react'
import type { Permission } from './api/generated/schemas/permission.zod.ts'
import type { Role } from './api/generated/schemas/role.zod.ts'
import { paths } from './paths.ts'

interface Account {
  role: Role
  permissions: Permission[]
}

interface NavigationItem {
  label: string
  to: string
  icon: LucideIcon
  // Right needed to see the entry and open its pages.
  permission?: Permission
  // Roles that can have the entry. Default: every role of an organization.
  roles?: Role[]
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

const ORGANIZATION_ROLES: Role[] = ['member', 'org_admin']
const PLATFORM_ROLES: Role[] = ['platform_admin']

const navigation: NavigationGroup[] = [
  {
    label: 'Espace',
    items: [
      {
        label: 'Chat',
        to: paths.chat,
        icon: MessageCircle,
        permission: 'documents.read',
      },
      {
        label: 'Documents',
        to: paths.documents,
        icon: FileText,
        permission: 'documents.read',
      },
      {
        label: 'Corbeille',
        to: paths.trash,
        icon: Trash2,
        permission: 'documents.write',
      },
    ],
  },
  {
    label: 'Entreprise',
    items: [
      {
        label: 'Membres',
        to: paths.members,
        icon: Users,
        permission: 'members.read',
      },
      {
        label: 'Crédits',
        to: paths.credits,
        icon: CircleDollarSign,
        permission: 'billing.read',
      },
      {
        label: 'Factures',
        to: paths.invoices,
        icon: ReceiptText,
        permission: 'billing.read',
      },
      {
        label: 'Journal',
        to: paths.activity,
        icon: Clock,
        permission: 'logs.read',
      },
      {
        label: 'Paramètres',
        to: paths.settings,
        icon: SlidersHorizontal,
        roles: ['org_admin'],
      },
    ],
  },
  {
    label: 'Plateforme',
    items: [
      {
        label: 'Entreprises',
        to: paths.organizations,
        icon: Building2,
        roles: PLATFORM_ROLES,
      },
      {
        label: 'Statistiques',
        to: paths.statistics,
        icon: ChartColumn,
        roles: PLATFORM_ROLES,
      },
    ],
  },
]

export const roleLabels: Record<Role, string> = {
  member: 'Membre',
  org_admin: 'Admin d’entreprise',
  platform_admin: 'Admin de plateforme',
}

const canSee =
  ({ role, permissions }: Account) =>
  ({ permission, roles = ORGANIZATION_ROLES }: NavigationItem) =>
    roles.includes(role) && (!permission || permissions.includes(permission))

/** Entries of the side menu this user can open. */
export function getNavigation(user: Account): NavigationGroup[] {
  const groups = map(navigation, ({ label, items }) => ({
    label,
    items: filter(items, canSee(user)),
  }))

  return filter(groups, ({ items }) => items.length > 0)
}

/**
 * False when the page belongs to an entry this user cannot open.
 * It only picks the screen: the API checks the rights too.
 */
export function canOpen(user: Account, pathname: string) {
  const entry = find(
    flatMap(navigation, ({ items }) => items),
    ({ to }) => pathname === to || startsWith(pathname, `${to}/`),
  )

  return !entry || canSee(user)(entry)
}
