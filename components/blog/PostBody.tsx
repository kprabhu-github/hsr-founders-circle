import { Lightbulb } from "lucide-react";
import type { BlogBlock } from "@/lib/blog/types";

function Block({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case "p":
      return <p>{block.text}</p>;
    case "h2":
      return <h2 id={block.id}>{block.text}</h2>;
    case "ul":
      return <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
    case "ol":
      return <ol>{block.items.map((item) => <li key={item}>{item}</li>)}</ol>;
    case "quote":
      return (
        <figure className="blog-quote">
          <blockquote><p>{block.text}</p></blockquote>
          {block.cite && <figcaption>{block.cite}</figcaption>}
        </figure>
      );
    case "callout":
      return (
        <aside className="blog-callout">
          <strong><Lightbulb size={16} aria-hidden="true" />{block.title}</strong>
          <p>{block.text}</p>
        </aside>
      );
  }
}

/** Renders typed article blocks as plain React elements — no HTML strings. */
export default function PostBody({ blocks }: { blocks: BlogBlock[] }) {
  return <div className="blog-body">{blocks.map((b, i) => <Block key={i} block={b} />)}</div>;
}
