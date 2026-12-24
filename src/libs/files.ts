import { CategoryDb, SiteDb, SubscriptionsDb } from "../model";

export const readFile = (file: File | null): Promise<any> =>
  new Promise((res, rej) => {
    if (!file) {
      return rej("no file");
    }
    const reader = new FileReader();

    reader.addEventListener("loadend", (e) => {
      res(reader.result);
    });

    reader.readAsText(file);
  });

export const parseXml = (xml: string) => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xml, "text/xml");

  return xmlDoc;
};

export const convertOpmlToJson = (doc: Document) => {
  const decodeSite = (outline: Element): SiteDb => {
    const title = outline.getAttribute("title") || "";
    const xmlUrl = outline.getAttribute("xmlurl") || "";
    const htmlUrl = outline.getAttribute("htmlUrl") || "";

    return {
      id: crypto.randomUUID(),
      title,
      xmlUrl,
      htmlUrl,
      errorTimestamps: [],
    };
  };

  const outlines = Array.from(doc.children[0].querySelectorAll("body > outline"));
  const data = outlines.map((outline: Element) => {
    const children = Array.from(outline.querySelectorAll("outline"));

    if (children.length) {
      const name = outline.getAttribute("name") || "";
      const sites = Array.from(outline.querySelectorAll("outline")).map(decodeSite);

      const category: CategoryDb = {
        id: crypto.randomUUID(),
        name,
        sites,
      };
      return category;
    }

    return decodeSite(outline);
  });

  return {
    categories: data.filter(({ sites }: any) => sites),
    sites: data.filter(({ xmlUrl }: any) => xmlUrl),
  };
};

const escapeXml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const siteToOutline = (site: SiteDb): string => {
  const title = escapeXml(site.title);
  const xmlUrl = escapeXml(site.xmlUrl);
  const htmlUrl = escapeXml(site.htmlUrl);
  return `    <outline text="${title}" title="${title}" type="rss" xmlUrl="${xmlUrl}" htmlUrl="${htmlUrl}"/>`;
};

const categoryToOutline = (category: CategoryDb): string => {
  const name = escapeXml(category.name);
  const sites = category.sites.map(siteToOutline).join("\n");
  return `  <outline text="${name}" title="${name}">\n${sites}\n  </outline>`;
};

export const convertSubscriptionsToOpml = (subscriptions: SubscriptionsDb): string => {
  const outlines = subscriptions.categories.map(categoryToOutline).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head>
    <title>Subscription list</title>
  </head>
  <body>
${outlines}
  </body>
</opml>`;
};
