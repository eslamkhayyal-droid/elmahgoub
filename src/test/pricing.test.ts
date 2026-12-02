import { describe, expect, it } from "vitest";
import { pricesShown } from "@/lib/pricing";

describe("pricesShown", () => {
  it("hides every product's price when the site-wide switch is off", () => {
    expect(pricesShown({ show_prices: false }, { price_hidden: false })).toBe(false);
    expect(pricesShown({ show_prices: false })).toBe(false);
  });

  it("shows prices when the switch is on, except products that hide their own", () => {
    expect(pricesShown({ show_prices: true }, { price_hidden: false })).toBe(true);
    expect(pricesShown({ show_prices: true }, { price_hidden: true })).toBe(false);
  });

  it("keeps prices hidden until the settings have loaded", () => {
    expect(pricesShown(undefined, { price_hidden: false })).toBe(false);
    expect(pricesShown(null, { price_hidden: false })).toBe(false);
  });
});
