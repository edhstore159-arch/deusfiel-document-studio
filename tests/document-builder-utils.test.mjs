import test from "node:test";
import assert from "node:assert/strict";
import { buildDocumentPreviewHtml, getDocumentText } from "../src/kenia/lib/document-builder-utils.mjs";

test("visualiza o arquivo HTML ativo mesmo com nome diferente", () => {
  const documents = { "peticao-inicial.html": "<h1>Petição de teste</h1>" };
  const preview = buildDocumentPreviewHtml(documents, "peticao-inicial.html");
  assert.match(preview, /Petição de teste/);
  assert.match(preview, /<!DOCTYPE html>/);
});

test("combina o CSS separado ao HTML ativo", () => {
  const documents = {
    "contrato.html": "<p>Cláusula primeira</p>",
    "estilos.css": "p { color: rgb(10, 10, 10); }",
  };
  const preview = buildDocumentPreviewHtml(documents, "contrato.html");
  assert.match(preview, /Cláusula primeira/);
  assert.match(preview, /rgb\(10, 10, 10\)/);
});

test("visualiza texto do arquivo ativo e escapa HTML digitado", () => {
  const documents = { "resumo.txt": "Texto <seguro> & legível" };
  const preview = buildDocumentPreviewHtml(documents, "resumo.txt");
  assert.match(preview, /Texto &lt;seguro&gt; &amp; legível/);
  assert.doesNotMatch(preview, /Texto <seguro>/);
});

test("copia o conteúdo ativo sem depender de nomes fixos", () => {
  const documents = { "parecer.html": "<p>Parecer ativo</p>", "documento.txt": "Outro texto" };
  assert.equal(getDocumentText(documents, "parecer.html"), "<p>Parecer ativo</p>");
});

test("retorna vazio quando não existe documento", () => {
  assert.equal(buildDocumentPreviewHtml({}, ""), "");
  assert.equal(getDocumentText({}, ""), "");
});
