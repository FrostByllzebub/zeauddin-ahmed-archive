import { integer,sqliteTable,text,primaryKey } from 'drizzle-orm/sqlite-core';
export const performanceCounts=sqliteTable('performance_counts',{
 day:text('day').notNull(),page:text('page').notNull(),device:text('device').notNull(),metric:text('metric').notNull(),bucket:integer('bucket').notNull(),count:integer('count').notNull().default(0),
},t=>[primaryKey({columns:[t.day,t.page,t.device,t.metric,t.bucket]})]);
