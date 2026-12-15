import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/blog/data";
import { SITE_URL } from "@/lib/blog/types";
import { paths, languages, absolute } from "@/lib/seo";
import { treatments } from "@/lib/spa-data";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  return [
    ...[...paths, ...treatments.map((t) => "/treatments/" + t.id)].flatMap(
      (path) =>
        ["en", "th"].map((locale) => ({
          url: absolute(locale, path),
          alternates: { languages: languages(path) },
        })),
    ),
    { url: SITE_URL + "/blog" },
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}` })),
  ];
}
