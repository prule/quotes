import AxeBuilder from "@axe-core/playwright";
import { Question } from "@serenity-js/core";
import {
  BrowseTheWebWithPlaywright,
  type PlaywrightPage,
} from "@serenity-js/playwright";

export const AccessibilityViolations = Question.about(
  "the accessibility violations",
  async (actor) => {
    const current = (await BrowseTheWebWithPlaywright.as(
      actor,
    ).currentPage()) as PlaywrightPage;
    const page = await current.nativePage();
    // Text that is still fading in has a blended colour, or is skipped by axe at opacity 0.
    await page.evaluate(() =>
      Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
          .map((a) => a.finished),
      ).then(() => undefined),
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    return violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
  },
);
