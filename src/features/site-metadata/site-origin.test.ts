import { describe, expect, it } from "vite-plus/test";
import { SITE_HOME_URL } from "./site-origin.ts";

describe("the production site's address", () => {
  it("should name the home page on the production host over HTTPS when a crawler reads the address as written", () => {
    expect(SITE_HOME_URL).toBe("https://uranai.imaim.ai/");
  });
});
