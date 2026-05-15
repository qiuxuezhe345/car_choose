import { date, integer, jsonb, numeric, pgTable, uniqueIndex, index, uuid, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const evModels = pgTable(
  "ev_models",
  {
    id: uuid().defaultRandom().primaryKey(),
    brand: text().notNull(),
    model: text().notNull(),
    variant: text(),
    bodyType: text("body_type").notNull(),
    releaseDate: date("release_date", { mode: "date" }),
    priceMin: numeric("price_min", { precision: 10, scale: 2 }),
    priceMax: numeric("price_max", { precision: 10, scale: 2 }),
    marketPosition: text("market_position"),
    powerType: text("power_type").notNull(),
    rangeKm: integer("range_km"),
    batteryCapacityKwh: numeric("battery_capacity_kwh", { precision: 6, scale: 2 }),
    autonomousLevel: text("autonomous_level"),
    driverAssistFeatures: jsonb("driver_assist_features"),
    source: text(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    image: text(),
  },
  (table) => [
    uniqueIndex("uq_brand_model_variant").on(table.brand, table.model, table.variant),
    index("idx_ev_models_brand").on(table.brand),
    index("idx_ev_models_body_type").on(table.bodyType),
    index("idx_ev_models_power_type").on(table.powerType),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: uuid("user_id").notNull(),
    brand: text().notNull(),
    model: text().notNull(),
    reason: text(),
    id: uuid().notNull(),
  },
  (table) => [
    primaryKey({ name: "favorites_pkey", columns: [table.brand, table.model, table.id] }),
  ],
);
