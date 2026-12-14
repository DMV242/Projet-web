export const paths = {
  home: '/',
  login: '/connexion',
  twoFactor: '/connexion/verification',
  register: '/inscription',
  emailSent: '/inscription/confirmation',
  forgotPassword: '/mot-de-passe-oublie',
  // Sent by email: the backend builds the same addresses.
  verifyEmail: '/valider-email',
  resetPassword: '/nouveau-mot-de-passe',
  profile: '/compte',
  security: '/compte/securite',
  twoFactorSetup: '/compte/securite/activation',
  chat: '/chat',
  documents: '/documents',
  trash: '/corbeille',
  members: '/membres',
  credits: '/credits',
  invoices: '/factures',
  activity: '/journal',
  settings: '/parametres',
  organizations: '/entreprises',
  statistics: '/statistiques',
} as const

export const getConversationPath = (id: string) => `${paths.chat}/${id}`
