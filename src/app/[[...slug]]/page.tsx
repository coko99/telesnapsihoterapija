import { LocalePage, metadataFor, staticParams } from "@/components/site/locale-page";

export function generateStaticParams() {
  return staticParams("sr");
}

export function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }) {
  return metadataFor("sr", params);
}

export default function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <LocalePage locale="sr" params={params} />;
}
