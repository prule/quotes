import { Question, Task } from "@serenity-js/core";
import {
  BrowseTheWebWithPlaywright,
  type PlaywrightPage,
} from "@serenity-js/playwright";
import {
  By,
  Click,
  Key,
  Navigate,
  PageElement,
  Press,
  Text,
  isVisible,
} from "@serenity-js/web";

export const QuoteBlock = PageElement.located(By.id("quote-text")).describedAs(
  "the displayed quote",
);

export const NewQuoteButton = PageElement.located(
  By.role("button", { name: "New Quote" }),
).describedAs("the New Quote button");

export const InspirationButton = PageElement.located(
  By.role("button", { name: "Inspiration" }),
).describedAs("the Inspiration button");

export const InspirationDialog = PageElement.located(
  By.role("dialog", { name: "Inspiration" }),
).describedAs("the Inspiration dialog");

export const SuccessStoryToggle = PageElement.located(
  By.role("button", { name: /Success Story/ }),
).describedAs("the Success Story toggle button");

export const NextStoryButton = PageElement.located(
  By.role("button", { name: "Next story" }),
).describedAs("the Next story button");

export const StoryHeading = PageElement.located(
  By.id("story-title"),
).describedAs("the current success story heading");

export const OpenHomePage = () =>
  Task.where("#actor opens the home page", Navigate.to("/"));

export const RequestAnotherQuote = () =>
  Task.where("#actor requests another quote", Click.on(NewQuoteButton));

export const ExpandSuccessStory = () =>
  Task.where(
    "#actor expands the success story panel",
    Click.on(SuccessStoryToggle),
  );

export const ViewNextSuccessStory = () =>
  Task.where(
    "#actor advances to the next success story",
    Click.on(NextStoryButton),
  );

export const OpenInspirationPanel = () =>
  Task.where("#actor opens the inspiration panel", Click.on(InspirationButton));

export const DismissInspirationPanel = () =>
  Task.where(
    "#actor dismisses the inspiration panel with Escape",
    Press.the(Key.Escape),
  );

export const DisplayedQuote = () => Text.of(QuoteBlock);

export const CurrentStoryTitle = () => Text.of(StoryHeading);

export const InspirationPanelVisible = () => isVisible();

export const VersionEndpoint = Question.about(
  "the /version.json response",
  async (actor) => {
    const current = (await BrowseTheWebWithPlaywright.as(
      actor,
    ).currentPage()) as PlaywrightPage;
    const page = await current.nativePage();
    const response = await page.request.get("/version.json");
    const body = await response.json();
    return {
      status: response.status(),
      cacheControl: response.headers()["cache-control"] ?? "",
      hasVersionFields:
        typeof body.version === "string" &&
        typeof body.commit === "string" &&
        typeof body.builtAt === "string",
    };
  },
);
