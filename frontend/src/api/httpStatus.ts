export const httpStatus = {
  ok: 200,
  unauthenticated: 401,
  paymentRequired: 402,
  forbidden: 403,
  notFound: 404,
  tooManyRequests: 429,
  serverError: 500,
  badGateway: 502,
} as const
