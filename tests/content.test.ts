import assert from "node:assert/strict";
import test from "node:test";
import { findServiceBySlug, services } from "../src/lib/content";
import { locales } from "../src/lib/i18n";

test("commercial slugs are unique inside each locale", () => {
  for (const locale of locales) {
    const slugs = services.map((service) => service.slug[locale]);
    assert.equal(new Set(slugs).size, slugs.length);
  }
});

test("every commercial page has complete localized essentials", () => {
  for (const service of services) {
    for (const locale of locales) {
      assert.ok(service.title[locale].length > 20);
      assert.ok(service.description[locale].length > 40);
      assert.ok(service.outcomes[locale].length >= 3);
      assert.ok(service.faq[locale].length >= 2);
      assert.equal(findServiceBySlug(locale, service.slug[locale])?.id, service.id);
    }
  }
});
