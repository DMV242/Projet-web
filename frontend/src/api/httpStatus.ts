export const httpStatus = {
  ok: 200,
  unauthenticated: 401,
  forbidden: 403,
  tooManyRequests: 429,
  serverError: 500,
  badGateway: 502,
} as const
