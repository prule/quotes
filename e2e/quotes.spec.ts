import { Ensure, equals, isPresent, not } from "@serenity-js/assertions";
import { Wait } from "@serenity-js/core";
import { AccessibilityViolations } from "./screenplay/accessibility";
import {
  CurrentStoryTitle,
  DismissInspirationPanel,
  DisplayedQuote,
  ExpandSuccessStory,
  InspirationDialog,
  OpenHomePage,
  OpenInspirationPanel,
  RequestAnotherQuote,
  VersionEndpoint,
  ViewNextSuccessStory,
} from "./screenplay/quotes";
import { describe, it } from "./screenplay/serenity";

describe("Daily Motivation Quotes", () => {
  it("displays a quote and passes accessibility checks on load", async ({
    actor,
  }) => {
    await actor.attemptsTo(
      OpenHomePage(),
      Wait.until(DisplayedQuote(), not(equals("Loading quote..."))),
      Ensure.that(DisplayedQuote(), not(equals(""))),
      Ensure.that(AccessibilityViolations, equals([])),
    );
  });

  it("lets a visitor request a new quote, browse success stories, and dismiss inspiration with Escape", async ({
    actor,
  }) => {
    await actor.attemptsTo(
      OpenHomePage(),
      Wait.until(DisplayedQuote(), not(equals("Loading quote..."))),
      RequestAnotherQuote(),
      ExpandSuccessStory(),
      Wait.until(CurrentStoryTitle(), not(equals("Loading..."))),
      Ensure.that(AccessibilityViolations, equals([])),
      ViewNextSuccessStory(),
      OpenInspirationPanel(),
      Wait.until(InspirationDialog, isPresent()),
      DismissInspirationPanel(),
      Ensure.that(AccessibilityViolations, equals([])),
    );
  });

  it("exposes /version.json with no-cache headers", async ({ actor }) => {
    await actor.attemptsTo(
      OpenHomePage(),
      Ensure.that(
        VersionEndpoint,
        equals({
          status: 200,
          cacheControl: "no-cache",
          hasVersionFields: true,
        }),
      ),
    );
  });
});
