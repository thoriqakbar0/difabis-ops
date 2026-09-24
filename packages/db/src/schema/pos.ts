import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

import { user } from "./auth";

/** Sellable products and their current stock-on-hand. */
export const products = sqliteTable(
  "products",
  {
    id: text("id").primaryKey(),
    sku: text("sku").notNull().unique(),
    name: text("name").notNull(),
    unitPriceMinor: integer("unit_price_minor").notNull(),
    stockOnHand: integer("stock_on_hand").notNull().default(0),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    check("products_price_nonnegative", sql`${table.unitPriceMinor} >= 0`),
    check("products_stock_nonnegative", sql`${table.stockOnHand} >= 0`),
    index("products_active_name_idx").on(table.active, table.name),
  ],
);

/** Completed sale headers with retry-safe idempotency keys. */
export const sales = sqliteTable(
  "sales",
  {
    id: text("id").primaryKey(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    completedBy: text("completed_by")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    totalMinor: integer("total_minor").notNull(),
    completedAt: integer("completed_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [check("sales_total_nonnegative", sql`${table.totalMinor} >= 0`)],
);

/** Immutable product snapshots belonging to completed sales. */
export const saleItems = sqliteTable(
  "sale_items",
  {
    saleId: text("sale_id")
      .notNull()
      .references(() => sales.id, { onDelete: "restrict" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    sku: text("sku").notNull(),
    productName: text("product_name").notNull(),
    unitPriceMinor: integer("unit_price_minor").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [
    uniqueIndex("sale_items_sale_product_uidx").on(
      table.saleId,
      table.productId,
    ),
    check("sale_items_price_nonnegative", sql`${table.unitPriceMinor} >= 0`),
    check("sale_items_quantity_positive", sql`${table.quantity} > 0`),
  ],
);
