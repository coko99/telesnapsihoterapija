import { LocalePage, metadataFor, staticParams } from "@/components/site/locale-page";

export function generateStaticParams() {
  return staticParams("en");
}

export function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }) {
  return metadataFor("en", params);
}

export default function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <LocalePage locale="en" params={params} />;
}
