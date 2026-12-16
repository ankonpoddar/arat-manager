import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const customers = sqliteTable('customers', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en'),
  phone: text('phone').notNull(),
  totalBilled: integer('total_billed').default(0),
  totalPaid: integer('total_paid').default(0),
  due: integer('due').default(0),
});

export const products = sqliteTable('products', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en'),
  categoryBn: text('category_bn'),
  categoryEn: text('category_en'),
  stock: integer('stock').default(0),
  rate: integer('rate').notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  memoNo: integer('memo_no'),
  type: text('type').notNull(),
  date: text('date'),
  customerId: text('customer_id'),
  productId: text('product_id'),
  qty: integer('qty'),
  rate: integer('rate'),
  total: integer('total'),
  paid: integer('paid'),
  due: integer('due'),
  cumDue: integer('cum_due'),
});
