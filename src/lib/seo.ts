export const SITE_NAME = "mhmdazkanfl";

export const PUBLIC_PAGES = [
  {
    href: "/",
    label: "About me",
    title: "Muhammad Azka Naufal - Software engineer",
    description:
      "I'm Muhammad Azka Naufal, a software engineer working across frontend, backend, Android, DevOps, and infrastructure."
  },
  {
    href: "/education",
    label: "Education",
    title: "Education - Muhammad Azka Naufal",
    description:
      "I graduated cum laude in Informatics Engineering at Lampung University and earned distinction and a top 50 capstone award at Bangkit Academy."
  },
  {
    href: "/experience",
    label: "Experience",
    title: "Experience - Muhammad Azka Naufal",
    description:
      "My software development experience at PT. Prima Kurnia Darma and the Academic Support Unit (UPA) Center for Career and Entrepreneurship Development."
  },
  {
    href: "/project",
    label: "Project",
    title: "Projects - Muhammad Azka Naufal",
    description:
      "Explore my work on Nakersolution.id, a student talent assessment platform, and Mindcraft, an Android app for AI-generated quizzes."
  }
] as const satisfies readonly Readonly<{ href: `/${string}`; label: string; title: string; description: string }>[];

export const NAV_ITEMS = PUBLIC_PAGES.map(({ href, label }) => ({ href, label }));

export function parseSiteOrigin(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  const message =
    "Set PUBLIC_SITE_URL to your production HTTPS origin without credentials, a path, query, or fragment.";
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(message);
  }
  if (
    !/^https:\/\/[^/?#\\@]+\/?$/i.test(value.trim()) ||
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    value.includes("?") ||
    value.includes("#") ||
    url.hostname === "localhost" ||
    url.hostname.endsWith(".localhost") ||
    url.hostname.startsWith("127.") ||
    url.hostname === "[::1]" ||
    url.hostname === "0.0.0.0"
  )
    throw new Error(message);
  return url.origin;
}

type Metadata = Readonly<{
  title: string;
  description: string;
  robots: "index, follow" | "noindex, nofollow";
}> &
  (Readonly<{ kind: "public"; canonical: string; image: string }> | Readonly<{ kind: "local" | "error" }>);

export function metadataFor(
  input: Readonly<{ pathname: string; status: number; failed: boolean; origin: string | null }>
): Metadata {
  const pathname = input.pathname === "/" ? "/" : input.pathname.replace(/\/$/, "");
  const entry = PUBLIC_PAGES.find(({ href }) => href === pathname);
  if (input.failed || input.status < 200 || input.status >= 300 || !entry) {
    return {
      kind: "error",
      title: `${SITE_NAME} - Page unavailable`,
      description: "This page is unavailable. Please return to my portfolio navigation.",
      robots: "noindex, nofollow"
    };
  }
  const content = { title: entry.title, description: entry.description };
  if (!input.origin) return { ...content, kind: "local", robots: "noindex, nofollow" };
  return {
    ...content,
    kind: "public",
    robots: "index, follow",
    canonical: new URL(entry.href, input.origin).href,
    image: new URL("/android-chrome-512x512.png", input.origin).href
  };
}

export function sitemapXml(origin: string | null): string | null {
  if (!origin) return null;
  const urls = PUBLIC_PAGES.map(({ href }) => {
    const location = new URL(href, origin).href.replace(/[<>&"']/g, (character) => {
      return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[character]!;
    });
    return `<url><loc>${location}</loc></url>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
}

export function robotsText(origin: string | null): string {
  return origin
    ? `User-agent: *\nDisallow:\nSitemap: ${new URL("/sitemap.xml", origin).href}\n`
    : "User-agent: *\nDisallow: /\n";
}
