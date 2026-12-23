import { describe, expect, it, vi } from "vitest";
import { registerAccount } from "./register-account";

const payload = { email: "  Pessoa@Example.com ", password: "SenhaTeste123", name: "Pessoa", oab: "" };
describe("real account registration", () => {
  it("waits for email confirmation without attempting login", async () => {
    const auth = { signUp: vi.fn().mockResolvedValue({ data: { user: { id: "real" }, session: null }, error: null }), signInWithPassword: vi.fn() };
    const result = await registerAccount(auth, payload, "https://app.example.com");
    expect(result).toEqual({ email: "pessoa@example.com", confirmationRequired: true, user: null });
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
    expect(auth.signUp.mock.calls[0][0].options.emailRedirectTo).toBe("https://app.example.com");
  });
  it("accepts a real authenticated session when returned", async () => {
    const user = { id: "real" };
    const auth = { signUp: vi.fn().mockResolvedValue({ data: { user, session: { user } }, error: null }) };
    expect(await registerAccount(auth, payload, "https://app.example.com")).toMatchObject({ confirmationRequired: false, user });
  });
  it("reports service failure instead of creating a local account", async () => {
    const auth = { signUp: vi.fn().mockResolvedValue({ data: null, error: { code: "weak_password" } }) };
    await expect(registerAccount(auth, payload, "https://app.example.com")).rejects.toThrow("senha mais forte");
  });
  it("rejects invalid email and short password before submitting", async () => {
    const auth = { signUp: vi.fn() };
    await expect(registerAccount(auth, { ...payload, email: "inválido" }, "https://app.example.com")).rejects.toThrow("e-mail válido");
    await expect(registerAccount(auth, { ...payload, password: "123" }, "https://app.example.com")).rejects.toThrow("8 caracteres");
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});