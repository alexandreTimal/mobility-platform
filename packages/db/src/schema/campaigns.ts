// Campagne de vœux et son cycle de vie (AD-16) : draft → open → closed → published, sans retour.
// Une seule campagne active à la fois (index unique partiel).
import { sql } from 'drizzle-orm';
import { boolean, pgEnum, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';

export const campaignStateEnum = pgEnum('campaign_state', ['draft', 'open', 'closed', 'published']);

export const campaigns = pgTable(
  'campaigns',
  {
    id: id(),
    name: text().notNull(),
    state: campaignStateEnum().notNull().default('draft'),
    isActive: boolean().notNull().default(true),
    ...timestamps(),
  },
  (t) => [uniqueIndex('campaigns_single_active').on(t.isActive).where(sql`${t.isActive}`)],
).enableRLS();
