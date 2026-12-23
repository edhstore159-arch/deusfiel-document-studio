import { describe, it, expect } from "vitest";
import { normalizeBaileysUrl, isBaileysRequest } from "./baileys-connection";

describe("Endereço do serviço WhatsApp", () => {
  it("recusa o painel administrativo enviado pelo usuário", () => {
    expect(() => normalizeBaileysUrl("https://railway.com/project/914bc3bb-b8ce-4bab-a46b-efc1e84578dc/service/f4b90fe5-1936-4c2e-9e94-f99123a85f27?environmentId=1e7a1b18-c14c-4605-a26d-9e0f5530e633")).toThrow("painel");
  });
  it("aceita o domínio público da Railway", () => {
    expect(normalizeBaileysUrl(" https://baileys-whatsapp-production-a91ccddd.up.railway.app/ ")).toBe("https://baileys-whatsapp-production-a91ccddd.up.railway.app");
  });
  it("remove a rota da API para não duplicá-la nas requisições", () => {
    expect(normalizeBaileysUrl("https://example.com/api/whatsapp/baileys/status")).toBe("https://example.com");
  });
  it("recusa endereço inválido e credenciais na URL", () => {
    expect(() => normalizeBaileysUrl("não é um endereço")).toThrow();
    expect(() => normalizeBaileysUrl("https://user:password@example.com")).toThrow();
  });
  it("diferencia a autorização do WhatsApp do login do app", () => {
    expect(isBaileysRequest("/whatsapp/baileys/status?instance=central")).toBe(true);
    expect(isBaileysRequest("/whatsapp/config")).toBe(false);
  });
});