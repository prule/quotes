let stories = [];
let currentStoryIndex = 0;
let lastFocusedBeforePost = null;

async function fetchJson(url, fetchImpl = fetch) {
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${url}: received HTTP ${response.status}, expected 2xx`,
    );
  }
  return response.json();
}

function pickRandom(items, random = Math.random) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }
  const index = Math.floor(random() * items.length);
  return items[index] ?? null;
}

function shuffleItems(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string") {
    return false;
  }
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function getYouTubeEmbedUrl(url) {
  if (!isSafeHttpUrl(url)) {
    return null;
  }

  let videoId = "";
  const urlObj = new URL(url);

  if (
    urlObj.hostname === "youtube.com" ||
    urlObj.hostname.endsWith(".youtube.com")
  ) {
    if (urlObj.pathname.includes("/shorts/")) {
      const afterShorts = urlObj.pathname.split("/shorts/")[1] ?? "";
      videoId = afterShorts.split("/")[0] ?? "";
    } else {
      videoId = urlObj.searchParams.get("v") ?? "";
    }
  } else if (urlObj.hostname === "youtu.be") {
    videoId = urlObj.pathname.slice(1).split("/")[0] ?? "";
  }

  if (!/^[A-Za-z0-9_-]{6,}$/.test(videoId)) {
    return null;
  }

  // Use youtube-nocookie.com for better privacy and Safari compatibility
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
}

function createPostElement(post, doc = document) {
  if (!post || !isSafeHttpUrl(post.url)) {
    const errorMsg = doc.createElement("p");
    errorMsg.className = "post-status";
    errorMsg.textContent = "No inspiration post available right now.";
    return errorMsg;
  }

  const embedUrl = getYouTubeEmbedUrl(post.url);
  if (embedUrl) {
    const iframe = doc.createElement("iframe");
    iframe.width = "100%";
    iframe.height = "580";
    iframe.src = embedUrl;
    iframe.title = "YouTube video player";
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.className = "post-embed-frame";
    return iframe;
  }

  const blockquote = doc.createElement("blockquote");
  blockquote.className = "instagram-media";
  blockquote.dataset.instgrmPermalink = post.url;
  blockquote.dataset.instgrmVersion = "14";

  const link = doc.createElement("a");
  link.href = post.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "View on Instagram";
  blockquote.appendChild(link);
  return blockquote;
}

async function getQuote(fetchImpl = fetch, random = Math.random) {
  const quotes = await fetchJson("quotes.json", fetchImpl);
  return pickRandom(quotes, random);
}

async function getPost(fetchImpl = fetch, random = Math.random) {
  const posts = await fetchJson("posts.json", fetchImpl);
  return pickRandom(posts, random);
}

function updateStoryUI() {
  const storyTitle = document.getElementById("story-title");
  const storyLink = document.getElementById("story-link");
  const nextBtn = document.getElementById("next-story-btn");
  if (!storyTitle || !storyLink) {
    return;
  }

  if (stories.length > 0) {
    const story = stories[currentStoryIndex];
    storyTitle.textContent = story.title;
    storyLink.href = story.url;
    storyLink.hidden = false;
    if (nextBtn) {
      nextBtn.disabled = stories.length < 2;
    }
  } else {
    storyTitle.textContent = "No stories available right now.";
    storyLink.hidden = true;
    if (nextBtn) {
      nextBtn.disabled = true;
    }
  }
}

async function loadStories(fetchImpl = fetch, random = Math.random) {
  const storyTitle = document.getElementById("story-title");
  const storyLink = document.getElementById("story-link");
  try {
    const data = await fetchJson("stories.json", fetchImpl);
    stories = Array.isArray(data) ? shuffleItems(data, random) : [];
    currentStoryIndex = 0;
    updateStoryUI();
  } catch {
    stories = [];
    if (storyTitle) {
      storyTitle.textContent = "Unable to load stories right now.";
    }
    if (storyLink) {
      storyLink.hidden = true;
    }
  }
}

function nextStory(event) {
  if (event) {
    event.stopPropagation();
  }
  if (stories.length === 0) {
    return;
  }
  currentStoryIndex = (currentStoryIndex + 1) % stories.length;
  updateStoryUI();
}

function setStoryPillExpanded(expanded) {
  const pill = document.getElementById("story-pill");
  const toggleBtn = document.getElementById("story-toggle-btn");
  if (!pill || !toggleBtn) {
    return;
  }
  pill.classList.toggle("expanded", expanded);
  toggleBtn.setAttribute("aria-expanded", String(expanded));
}

function updateQuote(quote, errorMessage = "") {
  const quoteContainer = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  if (!quoteContainer || !quoteAuthor) {
    return;
  }

  if (quote) {
    quoteContainer.textContent = quote.quote;
    quoteAuthor.textContent = quote.author;
  } else {
    quoteContainer.textContent =
      errorMessage || "No quotes available right now.";
    quoteAuthor.textContent = "";
  }
}

async function newQuote(fetchImpl = fetch, random = Math.random) {
  const quoteElement = document.querySelector(".quote-text");
  const authorElement = document.querySelector(".quote-author");
  if (!quoteElement || !authorElement) {
    return;
  }

  quoteElement.classList.add("loading");
  authorElement.classList.add("loading");

  try {
    const randomQuote = await getQuote(fetchImpl, random);
    updateQuote(randomQuote);
    quoteElement.classList.remove("loading");
    authorElement.classList.remove("loading");
  } catch {
    quoteElement.classList.remove("loading");
    authorElement.classList.remove("loading");
    updateQuote(null, "Unable to load a quote right now. Please try again.");
  }
}

function getFocusableElements(container) {
  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])',
    ),
  );
}

function handlePostKeydown(event) {
  const postContainer = document.getElementById("post-container");
  if (!postContainer || !postContainer.classList.contains("open")) {
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    hidePost();
    return;
  }

  if (event.key === "Tab") {
    const focusable = getFocusableElements(postContainer);
    if (focusable.length === 0) {
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

async function showPost(fetchImpl = fetch, random = Math.random) {
  const postContent = document.getElementById("post-content");
  const postContainer = document.getElementById("post-container");
  const mainContainer = document.querySelector(".container");
  const closeBtn = document.getElementById("close-post-btn");
  if (!postContent || !postContainer || !mainContainer) {
    return;
  }

  lastFocusedBeforePost = document.activeElement;
  const loadingMsg = document.createElement("p");
  loadingMsg.className = "post-status";
  loadingMsg.textContent = "Loading inspiration...";
  postContent.replaceChildren(loadingMsg);

  postContainer.removeAttribute("inert");
  postContainer.setAttribute("aria-hidden", "false");
  postContainer.classList.add("open");
  mainContainer.classList.add("shifted");
  if (closeBtn) {
    closeBtn.focus();
  }

  try {
    const post = await getPost(fetchImpl, random);
    const element = createPostElement(post, document);
    postContent.replaceChildren(element);
    if (!getYouTubeEmbedUrl(post?.url) && window.instgrm) {
      window.instgrm.Embeds.process();
    }
  } catch {
    const errorMsg = document.createElement("p");
    errorMsg.className = "post-status";
    errorMsg.textContent =
      "Unable to load inspiration right now. Please try again.";
    postContent.replaceChildren(errorMsg);
  }
}

function hidePost() {
  const postContainer = document.getElementById("post-container");
  const mainContainer = document.querySelector(".container");
  const postContent = document.getElementById("post-content");
  if (!postContainer || !mainContainer || !postContent) {
    return;
  }

  postContainer.classList.remove("open");
  postContainer.setAttribute("aria-hidden", "true");
  postContainer.setAttribute("inert", "");
  mainContainer.classList.remove("shifted");

  setTimeout(() => {
    postContent.replaceChildren();
  }, 300);

  if (
    lastFocusedBeforePost &&
    typeof lastFocusedBeforePost.focus === "function"
  ) {
    lastFocusedBeforePost.focus();
  }
}

function initPromo() {
  const promoBanner = document.getElementById("promo-banner");
  const closePromoBtn = document.getElementById("close-promo-btn");

  if (promoBanner && closePromoBtn) {
    closePromoBtn.addEventListener("click", () => {
      promoBanner.style.display = "none";
    });
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    newQuote();
    initPromo();
    loadStories();

    document
      .getElementById("new-quote-btn")
      ?.addEventListener("click", () => newQuote());
    document
      .getElementById("show-post-btn")
      ?.addEventListener("click", () => showPost());
    document
      .getElementById("close-post-btn")
      ?.addEventListener("click", hidePost);
    document.addEventListener("keydown", handlePostKeydown);

    document
      .getElementById("story-toggle-btn")
      ?.addEventListener("click", () => {
        setStoryPillExpanded(true);
        document.getElementById("story-link")?.focus();
      });
    document
      .getElementById("story-collapse-btn")
      ?.addEventListener("click", () => {
        setStoryPillExpanded(false);
        document.getElementById("story-toggle-btn")?.focus();
      });
    document
      .getElementById("next-story-btn")
      ?.addEventListener("click", nextStory);
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    fetchJson,
    pickRandom,
    shuffleItems,
    isSafeHttpUrl,
    getYouTubeEmbedUrl,
    createPostElement,
    getQuote,
    getPost,
  };
}
