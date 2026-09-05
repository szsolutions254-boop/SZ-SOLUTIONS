import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Define the 'users' table.
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'google_docs_history' table.
export const googleDocsHistory = pgTable('google_docs_history', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  docId: text('doc_id').notNull().unique(),
  title: text('title').notNull(),
  content: text('content'),
  leadName: text('lead_name'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'gmail_history' table.
export const gmailHistory = pgTable('gmail_history', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  messageId: text('message_id'),
  toEmail: text('to_email').notNull(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'google_keep_notes' table.
export const googleKeepNotes = pgTable('google_keep_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  noteId: text('note_id'),
  title: text('title'),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'google_sheets_history' table.
export const googleSheetsHistory = pgTable('google_sheets_history', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  spreadsheetId: text('spreadsheet_id').notNull().unique(),
  title: text('title').notNull(),
  leadName: text('lead_name'),
  rowDataCount: integer('row_data_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  googleDocs: many(googleDocsHistory),
  gmailHistory: many(gmailHistory),
  keepNotes: many(googleKeepNotes),
  googleSheets: many(googleSheetsHistory),
}));

export const googleDocsHistoryRelations = relations(googleDocsHistory, ({ one }) => ({
  user: one(users, {
    fields: [googleDocsHistory.userId],
    references: [users.id],
  }),
}));

export const gmailHistoryRelations = relations(gmailHistory, ({ one }) => ({
  user: one(users, {
    fields: [gmailHistory.userId],
    references: [users.id],
  }),
}));

export const googleKeepNotesRelations = relations(googleKeepNotes, ({ one }) => ({
  user: one(users, {
    fields: [googleKeepNotes.userId],
    references: [users.id],
  }),
}));

export const googleSheetsHistoryRelations = relations(googleSheetsHistory, ({ one }) => ({
  user: one(users, {
    fields: [googleSheetsHistory.userId],
    references: [users.id],
  }),
}));
