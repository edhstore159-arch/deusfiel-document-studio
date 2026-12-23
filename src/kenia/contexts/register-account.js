export function authErrorMessage(error) {
  const code = String(error?.code || "").toLowerCase();
  const message = String(error?.message || "").toLowerCase();
  if (code === "email_not_confirmed") return "Confirme seu e-mail antes de entrar. Verifique também a pasta de spam.";
  if (code === "invalid_credentials") return "E-mail ou senha incorretos. Se ainda não tem conta, clique em Criar conta.";
  if (code === "user_already_exists") return "Não foi possível criar a conta. Tente entrar ou recuperar sua senha.";
  if (code === "weak_password") return "Escolha uma senha mais forte, com pelo menos 8 caracteres.";
  if (message.includes("rate") || message.includes("limit")) return "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.";
  if (message.includes("fetch") || message.includes("network")) return "Não foi possível conectar. Verifique sua internet e tente novamente.";
  return "Não foi possível concluir. Confira os dados e tente novamente.";
}

export async function registerAccount(auth, payload, origin) {
  const email = String(payload.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Informe um e-mail válido.");
  if (String(payload.password || "").length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres.");
  const { data, error } = await auth.signUp({
    email,
    password: payload.password,
    options: {
      emailRedirectTo: origin,
      data: { name: String(payload.name || "").trim(), oab: String(payload.oab || "").trim() },
    },
  });
  if (error) throw new Error(authErrorMessage(error));
  if (!data?.user) throw new Error("Não foi possível concluir o cadastro. Tente novamente.");
  return { email, confirmationRequired: !data.session, user: data.session?.user || null };
}