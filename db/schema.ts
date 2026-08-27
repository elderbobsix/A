import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const waitlistEntries = sqliteTable(
  'waitlist_entries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    walletAddress: text('wallet_address').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_waitlist_wallet_address').on(table.walletAddress),
  ],
);
