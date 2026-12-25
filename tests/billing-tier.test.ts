import assert from "node:assert/strict";
import { test } from "node:test";
import { tierOfVariant, variantFor } from "@/lib/billing/lemonsqueezy";

const variant = (id: string, interval: "month" | "year", price: number) => ({
  id,
  attributes: { name: "Default", is_subscription: true, interval, price, status: "published", product_id: 1 },
});

function mockVariants(list: ReturnType<typeof variant>[]) {
  const real = globalThis.fetch;
  globalThis.fetch = (async () => new Response(JSON.stringify({ data: list }), { status: 200 })) as typeof fetch;
  return () => (globalThis.fetch = real);
}

test("tier comes from a Max variant id or 'Max' in the product name", () => {
  process.env.LEMONSQUEEZY_VARIANT_MAX_MONTHLY = "777";
  assert.equal(tierOfVariant(777, ["Monster", "Aylık"]), "max");
  assert.equal(tierOfVariant(1, ["Monster Max", "Aylık"]), "max");
  assert.equal(tierOfVariant(1, ["Monster Pro", "Yıllık"]), "pro");
  assert.equal(tierOfVariant(1, ["Maximum Pro"]), "pro");
  delete process.env.LEMONSQUEEZY_VARIANT_MAX_MONTHLY;
});

test("Max discovery picks the dearest variant and refuses Pro-priced ones", async () => {
  for (const k of ["LEMONSQUEEZY_VARIANT_PRO_MONTHLY", "LEMONSQUEEZY_VARIANT_PRO_YEARLY", "LEMONSQUEEZY_VARIANT_MAX_MONTHLY", "LEMONSQUEEZY_VARIANT_MAX_YEARLY"]) delete process.env[k];
  process.env.LEMONSQUEEZY_API_KEY = "test";
  let restore = mockVariants([variant("pro-m", "month", 2900), variant("max-m", "month", 5900), variant("pro-y", "year", 29000)]);
  // the cache is keyed by time, so the first call fills it with this list
  assert.equal(await variantFor("monthly", "pro"), "pro-m");
  assert.equal(await variantFor("monthly", "max"), "max-m");
  assert.equal(await variantFor("yearly", "max"), undefined); // only a Pro-priced yearly variant exists
  restore();
  process.env.LEMONSQUEEZY_VARIANT_MAX_YEARLY = "env-max-y";
  restore = mockVariants([]);
  assert.equal(await variantFor("yearly", "max"), "env-max-y");
  restore();
});
