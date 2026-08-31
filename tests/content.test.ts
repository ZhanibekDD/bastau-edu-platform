import assert from "node:assert/strict";
import test from "node:test";
import { findServiceBySlug, services } from "../src/lib/content";
import { locales } from "../src/lib/i18n";
import { localizedHref } from "../src/lib/routes";
import { findGrowthBySlug, growthHref, growthPages } from "../src/lib/growth-content";

test("commercial slugs are unique inside each locale", () => {
  for (const locale of locales) {
    const slugs = services.map((service) => service.slug[locale]);
    assert.equal(new Set(slugs).size, slugs.length);
  }
});

test("language switcher keeps the matching localized commercial intent", () => {
  for (const service of services) {
    assert.equal(
      localizedHref(`/ru/${service.slug.ru}`, "kk"),
      `/kk/${service.slug.kk}`
    );
    assert.equal(
      localizedHref(`/kk/${service.slug.kk}`, "ru"),
      `/ru/${service.slug.ru}`
    );
  }
  assert.equal(localizedHref("/ru/diagnostika", "kk"), "/kk/diagnostika");
  assert.equal(localizedHref("/kk/privacy", "ru"), "/ru/privacy");
});

test("growth pages have unique localized URLs and keep intent when switching language", () => {
  for (const locale of locales) {
    const slugs = growthPages.map((page) => page.slug[locale]);
    assert.equal(new Set(slugs).size, slugs.length);
  }

  for (const page of growthPages) {
    assert.equal(localizedHref(growthHref(page, "ru"), "kk"), growthHref(page, "kk"));
    assert.equal(localizedHref(growthHref(page, "kk"), "ru"), growthHref(page, "ru"));
    for (const locale of locales) {
      assert.equal(findGrowthBySlug(locale, page.slug[locale])?.id, page.id);
      assert.ok(page.title[locale].length > 20);
      assert.ok(page.description[locale].length > 50);
      assert.ok(page.checkpoints[locale].length >= 4);
      assert.ok(page.actions[locale].length >= 3);
      assert.ok(page.mistakes[locale].length >= 3);
    }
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
