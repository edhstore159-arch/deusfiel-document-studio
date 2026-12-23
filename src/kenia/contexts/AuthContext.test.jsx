import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "./AuthContext";
import { useAuth } from "./auth-context-state";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  onAuthStateChange: vi.fn(),
  unsubscribe: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: mocks },
}));
vi.mock("@/kenia/lib/api", () => ({ api: {} }));

function Consumer() {
  const { user, loading } = useAuth();
  return <p>{loading ? "Carregando" : user?.name || "Sem sessão"}</p>;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
});

describe("shared authentication context", () => {
  it("provides authentication to consumers before and after provider rerenders", async () => {
    let authChanged;
    mocks.onAuthStateChange.mockImplementation((callback) => {
      authChanged = callback;
      return { data: { subscription: { unsubscribe: mocks.unsubscribe } } };
    });
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });

    const view = render(<AuthProvider><Consumer /></AuthProvider>);
    expect(await screen.findByText("Sem sessão")).toBeInTheDocument();
    act(() => authChanged("SIGNED_IN", {
      user: { id: "test-user", email: "test@example.com", user_metadata: { name: "Teste" } },
    }));
    expect(screen.getByText("Teste")).toBeInTheDocument();
    view.rerender(<AuthProvider><Consumer /></AuthProvider>);
    expect(screen.getByText("Teste")).toBeInTheDocument();
    act(() => authChanged("SIGNED_OUT", null));
    expect(screen.getByText("Sem sessão")).toBeInTheDocument();
  });
});