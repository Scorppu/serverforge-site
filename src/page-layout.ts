export const DOT_FIELD_MARKUP =
  '<canvas class="dot-field" aria-hidden="true"></canvas>';

function withDotPageClass(attrs: string): string {
  const classMatch = attrs.match(/\bclass\s*=\s*(["'])([^"']*)\1/);
  if (!classMatch) {
    return `${attrs} class="dot-page"`;
  }

  const quote = classMatch[1];
  const classes = classMatch[2]
    .split(/\s+/)
    .filter((name) => name && name !== "textured");
  if (!classes.includes("dot-page")) classes.push("dot-page");
  return attrs.replace(classMatch[0], `class=${quote}${classes.join(" ")}${quote}`);
}

export function injectDotPageLayout(html: string): string {
  return html.replace(
    /<main\b([^>]*)>(\s*)/i,
    (match, attrs: string, whitespace: string, offset: number, source: string) => {
      const nextAttrs = withDotPageClass(attrs);
      const after = source.slice(offset + match.length);
      const hasCanvas = /^\s*<canvas\b[^>]*\bdot-field\b/i.test(after);
      if (hasCanvas) {
        return `<main${nextAttrs}>${whitespace}`;
      }
      const newline = whitespace.includes("\r\n") ? "\r\n" : "\n";
      const indent = whitespace.replace(/^\r?\n/, "") || "      ";
      return `<main${nextAttrs}>${whitespace}${DOT_FIELD_MARKUP}${newline}${indent}`;
    },
  );
}

export function applyDotPageLayout(): void {
  const main = document.querySelector("main");
  if (!main) return;

  main.classList.remove("textured");
  main.classList.add("dot-page");

  if (main.querySelector("canvas.dot-field")) return;

  const canvas = document.createElement("canvas");
  canvas.className = "dot-field";
  canvas.setAttribute("aria-hidden", "true");
  main.prepend(canvas);
}
