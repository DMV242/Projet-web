import type { ActivityAction } from '../api/generated/schemas/activityAction.zod.ts'

export type ActivityCategory = 'member' | 'organization' | 'security'

export const activityCategoryLabels: Record<ActivityCategory, string> = {
  member: 'Membre',
  organization: 'Entreprise',
  security: 'Sécurité',
}

interface ActivityDescription {
  category: ActivityCategory
  // Follows the name of the author.
  text: string
}

/** Words of each action. The build fails while an action of the API has none. */
export const activityDescriptions: Record<ActivityAction, ActivityDescription> =
  {
    logged_in: { category: 'security', text: 'a ouvert une session' },
    login_failed: { category: 'security', text: 'a échoué à se connecter' },
    logged_out: { category: 'security', text: 'a fermé sa session' },
    account_created: { category: 'member', text: 'a créé son compte' },
    email_verified: { category: 'member', text: 'a validé son adresse' },
    email_changed: { category: 'member', text: "a changé d'adresse e-mail" },
    name_changed: { category: 'member', text: 'a changé de nom' },
    password_changed: {
      category: 'security',
      text: 'a changé son mot de passe',
    },
    password_reset: {
      category: 'security',
      text: 'a réinitialisé son mot de passe',
    },
    two_factor_enabled: {
      category: 'security',
      text: 'a activé sa double authentification',
    },
    two_factor_disabled: {
      category: 'security',
      text: 'a désactivé sa double authentification',
    },
    two_factor_reset: {
      category: 'security',
      text: 'a réinitialisé la double authentification',
    },
    recovery_codes_regenerated: {
      category: 'security',
      text: 'a renouvelé ses codes de secours',
    },
    organization_renamed: {
      category: 'organization',
      text: "a renommé l'entreprise",
    },
    organization_disabled: {
      category: 'organization',
      text: "a désactivé l'entreprise",
    },
    organization_enabled: {
      category: 'organization',
      text: "a réactivé l'entreprise",
    },
    two_factor_imposed: {
      category: 'organization',
      text: 'a imposé la double authentification',
    },
    two_factor_no_longer_imposed: {
      category: 'organization',
      text: "a cessé d'imposer la double authentification",
    },
    account_disabled: { category: 'member', text: 'a désactivé le compte' },
    account_enabled: { category: 'member', text: 'a réactivé le compte' },
    account_deleted: { category: 'member', text: 'a supprimé le compte' },
    role_changed: { category: 'member', text: 'a changé le rôle' },
    permissions_changed: { category: 'member', text: 'a changé les droits' },
    invitation_sent: { category: 'member', text: 'a envoyé une invitation' },
    invitation_cancelled: {
      category: 'member',
      text: 'a annulé une invitation',
    },
    invitation_accepted: {
      category: 'member',
      text: "a rejoint l'entreprise",
    },
    document_uploaded: { category: 'member', text: 'a déposé un document' },
    document_updated: { category: 'member', text: 'a remplacé un document' },
    document_trashed: {
      category: 'member',
      text: 'a mis un document à la corbeille',
    },
    document_restored: { category: 'member', text: 'a restauré un document' },
    document_deleted: {
      category: 'member',
      text: 'a supprimé définitivement un document',
    },
    document_shared: { category: 'member', text: 'a partagé un document' },
    document_unshared: { category: 'member', text: 'a retiré un partage' },
    credits_purchased: {
      category: 'organization',
      text: 'a acheté des crédits',
    },
  }
