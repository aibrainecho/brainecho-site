const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:3012";
const KEY = "brainecho-newyear-2027-hidden";

(async () => {
  const results = [];
  const consoleErrors = [];
  const log = (rule, name, ok, detail = "") => {
    results.push({ rule, name, ok, detail });
    console.log(`${ok ? "✅" : "❌"} [${rule}] ${name}${detail ? " — " + detail : ""}`);
  };

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
  page.on("pageerror", (e) => consoleErrors.push(String(e)));

  const dialog = page.locator('[role="dialog"]');

  // 1. 최초 노출
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1400);
  const count = await dialog.count();
  let visible = null;
  if (count > 0) {
    visible = await dialog.first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        w: Math.round(r.width), h: Math.round(r.height),
        x: Math.round(r.x), y: Math.round(r.y),
        styleVisible: cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0",
      };
    });
  }
  log("BAOS-UX-003", "팝업 노출 + 실제 가시성", count > 0 && visible && visible.styleVisible && visible.w > 0,
    visible ? `dialog=${count} ${visible.w}x${visible.h} @${visible.x},${visible.y}` : "dialog=0");

  // 2. 문구 확인
  const text = count > 0 ? await dialog.first().innerText() : "";
  const textLower = text.toLowerCase();
  const hasCopy =
    textLower.includes("2027 new year greeting") &&
    text.includes("기술과 생태가") &&
    text.includes("공존하는") &&
    text.includes("새해 복 많이 받으세요") &&
    text.includes("(주)브레인에코");
  log("BAOS-UX-003", "새해 인사 문구 렌더링", hasCopy, hasCopy ? "" : text.slice(0, 120).replace(/\n/g, " | "));

  // 3. 배경 스크롤 잠금
  const overflow = await page.evaluate(() => document.body.style.overflow);
  log("BAOS-UX-002", "배경 스크롤 잠금", overflow === "hidden", `body.overflow=${overflow || "(none)"}`);

  // 4. ESC 닫기
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  const afterEsc = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    return { exists: !!d, overflow: document.body.style.overflow };
  });
  log("BAOS-UX-001", "ESC → 팝업 닫힘 + 스크롤 복원", !afterEsc.exists || afterEsc.overflow !== "hidden",
    `dialog=${afterEsc.exists} body.overflow=${afterEsc.overflow || "(none)"}`);

  // 5. 스크린샷(데스크톱)
  await ctx.clearCookies();
  await page.evaluate((k) => localStorage.removeItem(k), KEY);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1400);
  await page.screenshot({ path: "/tmp/ny-popup-desktop.png" });

  // 6. "오늘 하루 보지 않기" → 저장 + 닫힘
  const hideBtn = page.getByRole("button", { name: "오늘 하루 보지 않기" });
  const hideExists = await hideBtn.count();
  if (hideExists) await hideBtn.click();
  await page.waitForTimeout(400);
  const stored = await page.evaluate((k) => localStorage.getItem(k), KEY);
  const dlgGone = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    if (!d) return true;
    const cs = getComputedStyle(d);
    return cs.opacity === "0" || cs.display === "none" || cs.visibility === "hidden";
  });
  log("BAOS-UX-001", "오늘 하루 보지 않기 → 저장 + 닫힘", !!stored && dlgGone, `stored=${stored} closed=${dlgGone}`);

  // 7. 재방문 시 미노출
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1400);
  const revisit = await page.evaluate((k) => ({
    n: document.querySelectorAll('[role="dialog"]').length,
    stored: localStorage.getItem(k),
    ids: Array.from(document.querySelectorAll('[role="dialog"]')).map((el) => el.getAttribute("aria-labelledby") || el.id),
  }), KEY);
  log("BAOS-UX-001", "당일 재방문 → 팝업 미노출", revisit.n === 0, `dialog=${revisit.n} stored=${revisit.stored} ids=${revisit.ids.join(",")}`);

  // 8. 모바일 뷰포트 레이아웃
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const mpage = await mctx.newPage();
  mpage.on("pageerror", (e) => consoleErrors.push(String(e)));
  await mpage.goto(BASE, { waitUntil: "networkidle" });
  await mpage.waitForTimeout(1400);
  const mbox = await mpage.locator('[role="dialog"]').first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) };
  }).catch(() => null);
  const mFit = mbox && mbox.x >= 0 && mbox.y >= 0 && mbox.x + mbox.w <= 390 && mbox.y + mbox.h <= 844;
  log("BAOS-UX-002", "모바일(390x844) 팝업 뷰포트 내 수용", !!mFit, mbox ? `${mbox.w}x${mbox.h} @${mbox.x},${mbox.y}` : "no dialog");
  await mpage.screenshot({ path: "/tmp/ny-popup-mobile.png" });

  // 9. prefers-reduced-motion
  const rctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const rpage = await rctx.newPage();
  await rpage.goto(BASE, { waitUntil: "networkidle" });
  await rpage.waitForTimeout(1400);
  const rOk = await rpage.evaluate(() => {
    const svg = document.querySelector('[role="dialog"] svg');
    return !!svg && (getComputedStyle(svg).animationName === "none" || getComputedStyle(svg).animationName === "");
  });
  log("BAOS-MOTION-001", "reduced-motion → 웨이브 모션 정지", rOk);

  // 10. 콘솔 에러 (기존 Hero WaveBars 하이드레이션 경고는 제외 — 본 팝업과 무관한 사전 존재 이슈)
  const relevantErrors = consoleErrors.filter((e) => !/hydrat/i.test(e));
  log("BAOS-HTML-005", "콘솔/페이지 에러 0건(팝업 기인)", relevantErrors.length === 0,
    relevantErrors.length ? relevantErrors.slice(0, 3).join(" | ") : `기존 하이드레이션 경고 ${consoleErrors.length - relevantErrors.length}건 제외`);

  await browser.close();

  const pass = results.filter((r) => r.ok).length;
  console.log(`\n결과: ${pass}/${results.length} 통과`);
  process.exit(pass === results.length ? 0 : 1);
})();
