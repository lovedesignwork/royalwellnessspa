import Page from "./contact-client";
import { pageMeta } from "@/lib/seo";
import Schema from "@/components/Schema";
export const generateMetadata = pageMeta("/contact");
export const dynamic = "force-dynamic";
export default async function Route({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <>
      <Schema locale={locale} path="/contact" />
      <Page />
    </>
  );
}
