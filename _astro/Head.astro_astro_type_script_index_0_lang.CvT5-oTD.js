const MAX_RESULTS = 20;
const base = "/".replace(/\/?$/, "/");
const text = (value) => ({ content: [{ type: "text", text: value }] });
const stripTags = (html) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const importUrl = new Function("url", "return import(url)");
let pagefind;
const loadPagefind = () => pagefind ??= (async () => {
  const pf = await importUrl(`${base}pagefind/pagefind.js`);
  await pf.options({ basePath: `${base}pagefind/` });
  await pf.init();
  return pf;
})();
function markdownUrl(page) {
  const url = new URL(page, location.href);
  if (url.origin !== location.origin) throw new Error(`Only pages on ${location.origin} can be read`);
  url.hash = "";
  url.search = "";
  if (url.pathname.endsWith("/")) url.pathname += "index.html.md";
  else if (url.pathname.endsWith(".html")) url.pathname += ".md";
  else if (!url.pathname.endsWith(".md")) url.pathname += "/index.html.md";
  return url;
}
async function fetchText(url, what) {
  const res = await fetch(url);
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || type.includes("text/html")) throw new Error(`${what} not found (${url})`);
  return res.text();
}
const tools = [
  {
    name: "search_docs",
    title: "Search the documentation",
    description: `Full-text search of this documentation site (${document.title.split("|").pop()?.trim() ?? location.host}). Returns the best-matching pages with an excerpt; read one with get_page.`,
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What to search for, e.g. a feature, API or error message." },
        limit: { type: "integer", minimum: 1, maximum: MAX_RESULTS, default: 5, description: "How many results to return." }
      },
      required: ["query"]
    },
    annotations: { readOnlyHint: true },
    async execute({ query, limit = 5 }) {
      const pf = await loadPagefind().catch((err) => {
        pagefind = void 0;
        throw new Error(`Search isn't available on this page: ${err instanceof Error ? err.message : err}`);
      });
      const { results } = await pf.search(String(query));
      const top = await Promise.all(results.slice(0, Math.min(Math.max(1, limit), MAX_RESULTS)).map((r) => r.data()));
      if (!top.length) return text(`No results for "${query}".`);
      return text(
        top.map((r, i) => {
          const url = new URL(r.url, location.origin).href;
          return `${i + 1}. ${r.meta.title ?? url}
   ${url}
   ${stripTags(r.excerpt)}`;
        }).join("\n\n")
      );
    }
  },
  {
    name: "get_page",
    title: "Read a documentation page",
    description: "Returns a page of this site as Markdown (its content without navigation). Pass a page URL or path; without one, returns the current page.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "The page's URL or path on this site. Default: the current page." }
      }
    },
    annotations: { readOnlyHint: true },
    async execute({ url }) {
      const target = markdownUrl(url || location.pathname);
      return text(await fetchText(target, "Markdown version of the page"));
    }
  },
  {
    name: "list_pages",
    title: "List the documentation pages",
    description: "Returns this site's llms.txt: every page, grouped by section, with a one-line description and the URL of its Markdown version.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    async execute() {
      return text(await fetchText(`${base}llms.txt`, "llms.txt"));
    }
  }
];
const modelContext = document.modelContext ?? navigator.modelContext;
const registered = "__coherentWebMcp";
if (modelContext && !window[registered]) {
  window[registered] = true;
  for (const tool of tools) {
    Promise.resolve().then(() => modelContext.registerTool(tool)).catch((err) => console.warn(`WebMCP: couldn't register ${tool.name}`, err));
  }
}
