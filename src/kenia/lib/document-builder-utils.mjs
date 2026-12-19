const DOCUMENT_STYLES = `
  body { font-family: 'Times New Roman', Times, serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.8; color: #1a1a1a; font-size: 14px; }
  h1, h2, h3 { font-family: 'Times New Roman', Times, serif; text-align: center; margin-bottom: 1em; }
  h1 { font-size: 18px; text-transform: uppercase; letter-spacing: 1px; }
  p { text-indent: 2em; margin-bottom: 0.8em; text-align: justify; }
  .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 1em; margin-bottom: 2em; }
  .clause { margin-bottom: 1.5em; }
  .clause-title { font-weight: bold; text-transform: uppercase; margin-bottom: 0.5em; }
  .signature { margin-top: 3em; text-align: center; }
  .signature-line { border-top: 1px solid #333; width: 300px; margin: 2em auto 0.5em; }
`;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function documentShell(body, css = "") {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>${DOCUMENT_STYLES}\n${css}</style>
</head>
<body>
${body}
</body>
</html>`;
}

export function getDocumentText(documents, activeDocument = "") {
  if (!documents || typeof documents !== "object") return "";
  if (activeDocument && typeof documents[activeDocument] === "string") {
    return documents[activeDocument];
  }
  const firstHtml = Object.keys(documents).find((path) => path.toLowerCase().endsWith(".html"));
  if (firstHtml && typeof documents[firstHtml] === "string") return documents[firstHtml];
  const firstFile = Object.keys(documents)[0];
  return firstFile && typeof documents[firstFile] === "string" ? documents[firstFile] : "";
}

export function buildDocumentPreviewHtml(documents, activeDocument = "") {
  try {
    if (!documents || typeof documents !== "object") return "";
    const activeContent = activeDocument && typeof documents[activeDocument] === "string"
      ? documents[activeDocument]
      : "";
    const activeIsHtml = activeDocument.toLowerCase().endsWith(".html");
    const html = activeIsHtml ? activeContent : documents["documento.html"] || "";
    const css = documents["estilos.css"] || "";

    if (!html) {
      const txt = activeDocument.toLowerCase().endsWith(".txt")
        ? activeContent
        : documents["documento.txt"] || "";
      if (!txt) return "";
      return documentShell(`<pre style="white-space: pre-wrap; font-family: inherit; text-indent: 0;">${escapeHtml(txt)}</pre>`);
    }

    if (/<head[\s>]/i.test(html) && /<body[\s>]/i.test(html)) {
      if (!css || /<style[\s>]/i.test(html)) return html;
      return html.replace(/<\/head>/i, `<style>\n${css}\n</style>\n</head>`);
    }

    const body = html
      .replace(/<!DOCTYPE[\s\S]*?<body[^>]*>/i, "")
      .replace(/<\/body>[\s\S]*/i, "") || html;
    return documentShell(body, css);
  } catch {
    return "";
  }
}

export async function getFunctionErrorMessage(error) {
  let message = error?.message || String(error);
  const response = error?.context;
  if (response && typeof response.clone === "function") {
    try {
      const data = await response.clone().json();
      if (data?.error) message = String(data.error);
      if (data?.details) message += `: ${String(data.details)}`;
    } catch {
      // Mantém a mensagem original quando a resposta não contém JSON.
    }
  }
  return message;
}
