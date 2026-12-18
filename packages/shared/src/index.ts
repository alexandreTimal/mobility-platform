/**
 * Mention obligatoire affichée sur chaque écran du web et du mobile (AD-10) :
 * les universités sont réelles, les partenariats sont fictifs.
 */
export const FICTIONAL_PARTNERSHIPS_NOTICE = 'Projet pédagogique : partenariats fictifs';

export {
  CEFR_LEVEL_VALUES,
  type CefrLevel,
  CONTINENT_VALUES,
  type Continent,
  type CostOfLiving,
  cefrLevelSchema,
  continentSchema,
  costOfLivingSchema,
  type DestinationDetail,
  type DestinationFilters,
  type DestinationListResponse,
  type DestinationSources,
  type DestinationSummary,
  destinationDetailSchema,
  destinationFiltersSchema,
  destinationListResponseSchema,
  destinationSourcesSchema,
  destinationSummarySchema,
  type Ranking,
  rankingSchema,
} from './api/destinations';
export { buildOpenApiDocument } from './api/openapi';
export {
  type ReplaceWishesCommand,
  type ReplaceWishesInput,
  replaceWishesCommandSchema,
  replaceWishesSchema,
  type WishesResponse,
  type WishItem,
  wishesResponseSchema,
  wishItemSchema,
} from './api/wishes';
export { type ApiError, apiError, apiErrorSchema, ERROR_CODES, type ErrorCode, errorCodeSchema } from './errors';
export { type MeResponse, meResponseSchema } from './me';
export { type RequiredRole, ROLES, type Role, roleSchema } from './roles';
