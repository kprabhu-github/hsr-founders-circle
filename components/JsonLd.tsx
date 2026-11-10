import { serializeJsonLd } from "@/lib/ai-readable/json-ld";

type JsonLdData = Record<string, unknown>;

interface JsonLdProps {
  data: JsonLdData | JsonLdData[] | null;
}

/** schema.org structured data. Renders nothing for null or an empty list. */
export default function JsonLd({ data }: JsonLdProps) {
  if (!data || (Array.isArray(data) && data.length === 0)) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
