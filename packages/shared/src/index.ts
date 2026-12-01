/**
 * Mention obligatoire affichée sur chaque écran du web et du mobile (AD-10) :
 * les universités sont réelles, les partenariats sont fictifs.
 */
export const FICTIONAL_PARTNERSHIPS_NOTICE = 'Projet pédagogique : partenariats fictifs';

export { type ApiError, apiError, apiErrorSchema, ERROR_CODES, type ErrorCode, errorCodeSchema } from './errors';
export { type MeResponse, meResponseSchema } from './me';
export { type RequiredRole, ROLES, type Role, roleSchema } from './roles';
