import type { ReactNode } from "react";

type MarkdownTextProps = {
  text: string;
  className?: string;
};

type InlineToken = {
  text: string;
  bold: boolean;
};

type Block =
  | { type: "heading"; level: 3 | 4; text: string }
  | { type: "paragraph"; lines: string[] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "code"; code: string };

function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) {
      tokens.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    tokens.push({ text: match[1], bold: true });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    tokens.push({ text: text.slice(lastIndex), bold: false });
  }

  return tokens.length ? tokens : [{ text, bold: false }];
}

function renderInline(text: string) {
  return parseInline(text).map((token, index) =>
    token.bold ? <strong key={`${token.text}-${index}`}>{token.text}</strong> : <span key={`${token.text}-${index}`}>{token.text}</span>,
  );
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let codeLines: string[] | null = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "paragraph", lines: paragraph });
      paragraph = [];
    }
  };

  const flushList = () => {
    if (list) {
      blocks.push({ type: "list", ordered: list.ordered, items: list.items });
      list = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.trim().startsWith("```")) {
      if (codeLines) {
        blocks.push({ type: "code", code: codeLines.join("\n") });
        codeLines = null;
      } else {
        flushParagraph();
        flushList();
        codeLines = [];
      }
      continue;
    }

    if (codeLines) {
      codeLines.push(line);
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line.trim());
    if (headingMatch) {
      flushParagraph();
      flushList();
      blocks.push({ type: "heading", level: headingMatch[1].length <= 2 ? 3 : 4, text: headingMatch[2] });
      continue;
    }

    const unorderedMatch = /^[-*]\s+(.+)$/.exec(line.trim());
    const orderedMatch = /^\d+[.)]\s+(.+)$/.exec(line.trim());
    if (unorderedMatch || orderedMatch) {
      flushParagraph();
      const ordered = Boolean(orderedMatch);
      const item = unorderedMatch?.[1] ?? orderedMatch?.[1] ?? "";
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push(item);
      continue;
    }

    flushList();
    paragraph.push(line.trim());
  }

  if (codeLines) {
    blocks.push({ type: "code", code: codeLines.join("\n") });
  }
  flushParagraph();
  flushList();

  return blocks;
}

function renderBlock(block: Block, index: number): ReactNode {
  if (block.type === "heading") {
    const className = block.level === 3 ? "text-base font-semibold text-current" : "text-sm font-semibold text-current";
    return (
      <h3 key={index} className={className}>
        {renderInline(block.text)}
      </h3>
    );
  }

  if (block.type === "list") {
    const Tag = block.ordered ? "ol" : "ul";
    return (
      <Tag key={index} className={[block.ordered ? "list-decimal" : "list-disc", "space-y-1 pl-5"].join(" ")}>
        {block.items.map((item, itemIndex) => (
          <li key={`${item}-${itemIndex}`}>{renderInline(item)}</li>
        ))}
      </Tag>
    );
  }

  if (block.type === "code") {
    return (
      <pre key={index} className="overflow-x-auto rounded-xl border border-current/10 bg-black/10 p-3 text-xs leading-6">
        <code>{block.code}</code>
      </pre>
    );
  }

  return (
    <p key={index} className="whitespace-pre-line">
      {block.lines.map((line, lineIndex) => (
        <span key={`${line}-${lineIndex}`}>
          {lineIndex > 0 ? <br /> : null}
          {renderInline(line)}
        </span>
      ))}
    </p>
  );
}

export default function MarkdownText({ text, className = "" }: MarkdownTextProps) {
  return <div className={["markdown-text space-y-3", className].join(" ")}>{parseBlocks(text).map(renderBlock)}</div>;
}
