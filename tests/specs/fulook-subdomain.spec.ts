import { expect, test } from "@playwright/test";

const MAIN_HOST = "phd.ap.vn";
const FULOOK_HOST = "fulook.phd.ap.vn";

test.describe("MOD-10: Fulook Subdomain Routing (fulook.phd.ap.vn)", () => {
  test("FULOOK_SUB_TC_001: Main host / serves PHD Developer while fulook.phd.ap.vn / serves Fulook with separated canonical & links", async ({
    request,
  }) => {
    // Alternating requests to verify zero host/cache bleed
    const mainRes1 = await request.get("/", {
      headers: { Host: MAIN_HOST },
      maxRedirects: 0,
    });
    expect(mainRes1.status()).toBe(200);
    const mainHtml1 = await mainRes1.text();
    expect(mainHtml1).toContain("PHD Developer");
    expect(mainHtml1).not.toContain(`href="https://${FULOOK_HOST}/"`);

    const subRes1 = await request.get("/", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(subRes1.status()).toBe(200);
    expect(subRes1.headers()["vary"]?.toLowerCase()).toContain("host");
    const subHtml1 = await subRes1.text();
    expect(subHtml1).toContain("Fulook");
    expect(subHtml1).toContain(`href="https://${MAIN_HOST}/"`);
    expect(subHtml1).toContain('href="/privacy-policy"');
    expect(subHtml1).toContain('href="/terms"');
    expect(subHtml1).toContain('href="/studio"');
    expect(subHtml1).not.toContain("/fulook/fulook");
    expect(subHtml1).toMatch(
      new RegExp(`<link rel="canonical" href="https://${FULOOK_HOST}/?"`),
    );

    // Repeat main host request after subdomain request to confirm cache separation
    const mainRes2 = await request.get("/", {
      headers: { Host: MAIN_HOST },
      maxRedirects: 0,
    });
    expect(mainRes2.status()).toBe(200);
    const mainHtml2 = await mainRes2.text();
    expect(mainHtml2).toContain("PHD Developer");
    expect(mainHtml2).not.toMatch(
      new RegExp(`<link rel="canonical" href="https://${FULOOK_HOST}/?"`),
    );
  });

  test("FULOOK_SUB_TC_002: Subdomain /privacy alias, /privacy-policy, /terms, and /app-ads.txt work cleanly", async ({
    request,
  }) => {
    const privacyAlias = await request.get("/privacy?lang=vi&ref=test", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(privacyAlias.status()).toBe(307);
    expect(privacyAlias.headers()["location"]).toMatch(
      new RegExp(`^https?://${FULOOK_HOST.replace(/\./g, "\\.")}/privacy-policy\\?lang=vi&ref=test$`),
    );

    const privacyPage = await request.get("/privacy-policy", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(privacyPage.status()).toBe(200);
    const privacyHtml = await privacyPage.text();
    expect(privacyHtml).toContain("Chính sách Quyền riêng tư");
    expect(privacyHtml).toContain('href="/terms"');
    expect(privacyHtml).toContain(
      `<link rel="canonical" href="https://${FULOOK_HOST}/privacy-policy"`,
    );

    const termsPage = await request.get("/terms", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(termsPage.status()).toBe(200);
    const termsHtml = await termsPage.text();
    expect(termsHtml).toContain("Điều khoản Sử dụng");
    expect(termsHtml).toContain('href="/privacy-policy"');
    expect(termsHtml).toContain(
      `<link rel="canonical" href="https://${FULOOK_HOST}/terms"`,
    );

    const adsRes = await request.get("/app-ads.txt", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(adsRes.status()).toBe(200);
    expect(adsRes.headers()["content-type"]).toContain("text/plain");
    const adsBody = await adsRes.text();
    expect(adsBody).not.toContain("<!DOCTYPE html>");
  });

  test("FULOOK_SUB_TC_003: Subdomain /studio keeps server auth gate and blocks non-Fulook routes/APIs with 404", async ({
    request,
  }) => {
    const studioGate = await request.get("/studio", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(studioGate.status()).toBe(200);
    expect(studioGate.headers()["x-robots-tag"]).toContain("noindex");
    const studioHtml = await studioGate.text();
    expect(studioHtml).toContain("Đăng nhập Fulook Studio");

    // Unauthenticated Fulook Studio APIs must still return 401
    for (const apiPath of [
      "/api/fulook-studio/app",
      "/api/fulook-studio/assets",
    ]) {
      const apiRes = await request.get(apiPath, {
        headers: { Host: FULOOK_HOST },
        maxRedirects: 0,
      });
      expect(apiRes.status()).toBe(401);
    }

    // Public Fulook API works on subdomain
    const seasonalRes = await request.get("/api/fulook/seasonal-icon", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(seasonalRes.status()).toBe(200);

    // Other apps' pages & APIs MUST return 404 on fulook.phd.ap.vn
    for (const forbiddenPath of [
      "/jotlook",
      "/p/stayhub",
      "/p/fulook",
      "/type-studio",
      "/fulook",
      "/unknown-nonexistent-page",
      "/api/jotlook-studio/app",
      "/api/type-studio/motion-90",
      "/api/type-studio/design-guide",
      "/_cf_data/motion-90/meta.json",
    ]) {
      const res = await request.get(forbiddenPath, {
        headers: { Host: FULOOK_HOST },
        maxRedirects: 0,
      });
      expect(res.status(), `Expected 404 for ${forbiddenPath}`).toBe(404);
    }
  });

  test("FULOOK_SUB_TC_004: Fake hosts do not trigger Fulook rules and main host routes remain intact in preview mode", async ({
    request,
  }) => {
    for (const fakeHost of [
      "evil-fulook.phd.ap.vn",
      "fulook.phd.ap.vn.evil.com",
    ]) {
      const res = await request.get("/", {
        headers: { Host: fakeHost },
        maxRedirects: 0,
      });
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain("PHD Developer");
      expect(html).not.toMatch(
        new RegExp(`<link rel="canonical" href="https://${FULOOK_HOST}/?"`),
      );
    }

    // In default preview mode, phd.ap.vn/fulook does NOT redirect
    const legacyFulook = await request.get("/fulook?utm_source=test", {
      headers: { Host: MAIN_HOST },
      maxRedirects: 0,
    });
    expect(legacyFulook.status()).toBe(200);
    const legacyHtml = await legacyFulook.text();
    expect(legacyHtml).toContain("Fulook");
    expect(legacyHtml).toContain(
      `<link rel="canonical" href="https://${MAIN_HOST}/fulook"`,
    );

    // Main host sibling routes unaffected
    for (const mainRoute of [
      "/jotlook",
      "/p/fulook",
      "/p/stayhub",
      "/type-studio",
      "/app-ads.txt",
    ]) {
      const res = await request.get(mainRoute, {
        headers: { Host: MAIN_HOST },
        maxRedirects: 0,
      });
      expect(res.status(), `Expected 200 for ${mainRoute}`).toBe(200);
    }

    // Host-separated robots.txt & sitemap.xml
    const subRobots = await request.get("/robots.txt", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(subRobots.status()).toBe(200);
    expect(await subRobots.text()).toContain("Disallow: /");

    const mainRobots = await request.get("/robots.txt", {
      headers: { Host: MAIN_HOST },
      maxRedirects: 0,
    });
    expect(mainRobots.status()).toBe(200);
    expect(await mainRobots.text()).toContain(`Sitemap: https://${MAIN_HOST}/sitemap.xml`);

    const subSitemap = await request.get("/sitemap.xml", {
      headers: { Host: FULOOK_HOST },
      maxRedirects: 0,
    });
    expect(subSitemap.status()).toBe(200);
    const subSitemapXml = await subSitemap.text();
    expect(subSitemapXml).toContain(`https://${FULOOK_HOST}/`);
    expect(subSitemapXml).toContain(`https://${FULOOK_HOST}/privacy-policy`);
    expect(subSitemapXml).toContain(`https://${FULOOK_HOST}/terms`);
    expect(subSitemapXml).not.toContain("/studio");
    expect(subSitemapXml).not.toContain("jotlook");
  });
});
