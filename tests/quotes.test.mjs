import { describe, expect, it } from "vitest";
import quotesModule from "../docs/quotes.js";

const {
  createPostElement,
  fetchJson,
  getPost,
  getQuote,
  getYouTubeEmbedUrl,
  isSafeHttpUrl,
  pickRandom,
  shuffleItems,
} = quotesModule;

describe("getYouTubeEmbedUrl", () => {
  it("converts_youtube_shorts_url_to_nocookie_embed", () => {
    expect(getYouTubeEmbedUrl("https://youtube.com/shorts/czRfkUrOwMQ")).toBe(
      "https://www.youtube-nocookie.com/embed/czRfkUrOwMQ?autoplay=1",
    );
  });

  it("converts_standard_watch_url_to_nocookie_embed", () => {
    expect(
      getYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    ).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1");
  });

  it("converts_youtu_be_short_link_to_nocookie_embed", () => {
    expect(getYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    );
  });

  it("returns_null_for_non_youtube_url", () => {
    expect(
      getYouTubeEmbedUrl("https://www.instagram.com/p/DVKPnRGEYbf/"),
    ).toBeNull();
  });

  it("rejects_javascript_and_invalid_urls", () => {
    expect(getYouTubeEmbedUrl("javascript:alert(1)")).toBeNull();
    expect(getYouTubeEmbedUrl("not-a-url")).toBeNull();
  });
});

describe("isSafeHttpUrl", () => {
  it("accepts_http_and_https_urls_and_rejects_others", () => {
    expect(isSafeHttpUrl("https://example.com/a")).toBe(true);
    expect(isSafeHttpUrl("http://example.com/a")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);
  });
});

describe("createPostElement", () => {
  it("creates_iframe_dom_node_for_youtube_post", () => {
    const el = createPostElement(
      { url: "https://www.youtube.com/shorts/czRfkUrOwMQ" },
      document,
    );
    expect(el.tagName).toBe("IFRAME");
    expect(el.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/czRfkUrOwMQ?autoplay=1",
    );
    expect(el.getAttribute("title")).toBe("YouTube video player");
  });

  it("creates_safe_instagram_blockquote_without_html_injection", () => {
    const trickyUrl = 'https://www.instagram.com/p/abc"onload="alert(1)/';
    const el = createPostElement({ url: trickyUrl }, document);
    expect(el.tagName).toBe("BLOCKQUOTE");
    const link = el.querySelector("a");
    expect(link).not.toBeNull();
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(el.querySelectorAll("script").length).toBe(0);
  });

  it("renders_fallback_status_for_invalid_or_missing_post", () => {
    const el = createPostElement({ url: "javascript:alert(1)" }, document);
    expect(el.tagName).toBe("P");
    expect(el.textContent).toContain("No inspiration post available");
  });
});

describe("fetchJson", () => {
  it("returns_parsed_json_on_ok_response", async () => {
    const fakeFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => [{ quote: "Keep going", author: "Test" }],
    });
    const data = await fetchJson("quotes.json", fakeFetch);
    expect(data).toEqual([{ quote: "Keep going", author: "Test" }]);
  });

  it("throws_descriptive_error_on_non_2xx_response", async () => {
    const fakeFetch = async () => ({ ok: false, status: 503 });
    await expect(fetchJson("quotes.json", fakeFetch)).rejects.toThrow(
      "Failed to fetch quotes.json: received HTTP 503, expected 2xx",
    );
  });
});

describe("pickRandom_and_shuffleItems", () => {
  it("returns_null_when_array_is_empty", () => {
    expect(pickRandom([])).toBeNull();
  });

  it("picks_deterministic_entry_using_injected_random", () => {
    expect(pickRandom(["a", "b", "c"], () => 0.5)).toBe("b");
  });

  it("shuffles_without_mutating_input_array", () => {
    const input = [1, 2, 3, 4];
    const shuffled = shuffleItems(input, () => 0);
    expect(input).toEqual([1, 2, 3, 4]);
    expect(shuffled).toHaveLength(4);
    expect([...shuffled].sort()).toEqual([1, 2, 3, 4]);
  });
});

describe("getQuote_and_getPost", () => {
  it("fetches_and_selects_a_quote", async () => {
    const fakeFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => [{ quote: "Start now", author: "Author" }],
    });
    const quote = await getQuote(fakeFetch, () => 0);
    expect(quote).toEqual({ quote: "Start now", author: "Author" });
  });

  it("fetches_and_selects_a_post", async () => {
    const fakeFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => [{ url: "https://youtube.com/shorts/czRfkUrOwMQ" }],
    });
    const post = await getPost(fakeFetch, () => 0);
    expect(post).toEqual({ url: "https://youtube.com/shorts/czRfkUrOwMQ" });
  });
});
