/**
 * TESTES DE INTEGRAÇÃO - Fluxos de tela completos
 *
 * TESTE DE INTEGRAÇÃO 1: Fluxo de cadastro (SignUp page)
 * TESTE DE INTEGRAÇÃO 2: Bug de localStorage - saveUser/getUser usam chaves diferentes
 *
 * BUG capturado no Teste de Integração 2:
 * - saveUser() salva com a chave "user"
 * - getUser() lê com a chave "sqa_social_user" (USER_KEY)
 * - Resultado: após login, getUser() sempre retorna null → usuário nunca persiste a sessão
 */

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { saveUser, getUser, removeUser } from "@/lib/localStorage";

// ---- Mocks Next.js ----
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

// ---- Mock AuthContext ----
const mockLogin = jest.fn();
const mockAuthContext = {
  user: null as { id: number; email: string } | null,
  isAuthenticated: false,
  isLoading: false,
  login: mockLogin,
  logout: jest.fn(),
};
jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => mockAuthContext,
}));

// ---- Mock authService ----
jest.mock("@/service/auth/auth", () => ({
  authService: {
    signUp: jest.fn(),
    signIn: jest.fn(),
    resetPassword: jest.fn(),
  },
}));

import { authService } from "@/service/auth/auth";
import SignUp from "@/app/signup/page";
import ResetPassword from "@/app/reset-password/page";
import { AxiosError } from "axios";

// ==========================================================
// TESTE DE INTEGRAÇÃO 1 - Fluxo de Cadastro (SignUp)
// ==========================================================
describe("SignUp - Integração", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthContext.isAuthenticated = false;
    mockAuthContext.user = null;
  });

  it("deve exibir erros de validação ao submeter formulário vazio", async () => {
    render(<SignUp />);

    const submitButton = screen.getByRole("button", { name: /criar conta/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Email é obrigatório")).toBeInTheDocument();
    });
  });

  it("deve chamar authService.signUp e redirecionar para / após cadastro bem-sucedido", async () => {
    (authService.signUp as jest.Mock).mockResolvedValue({
      id: 1,
      email: "novo@email.com",
    });

    render(<SignUp />);

    fireEvent.change(screen.getByPlaceholderText("seu@email.com"), {
      target: { value: "novo@email.com" },
    });

    const senhaInputs = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(senhaInputs[0], { target: { value: "Senha@1234" } });
    fireEvent.change(senhaInputs[1], { target: { value: "Senha@1234" } });

    fireEvent.click(screen.getByRole("button", { name: /criar conta/i }));

    await waitFor(() => {
      expect(authService.signUp).toHaveBeenCalledWith({
        email: "novo@email.com",
        password: "Senha@1234",
      });
      expect(mockLogin).toHaveBeenCalledWith({ id: 1, email: "novo@email.com" });
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });

  it('deve exibir erro "E-mail já cadastrado" quando API retorna 409', async () => {
    const axiosError = new AxiosError("Conflict");
    axiosError.response = {
      data: { message: "E-mail já cadastrado" },
      status: 409,
      statusText: "Conflict",
      headers: {},
      config: {} as never,
    };
    (authService.signUp as jest.Mock).mockRejectedValue(axiosError);

    render(<SignUp />);

    fireEvent.change(screen.getByPlaceholderText("seu@email.com"), {
      target: { value: "existente@email.com" },
    });

    const senhaInputs = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(senhaInputs[0], { target: { value: "Senha@1234" } });
    fireEvent.change(senhaInputs[1], { target: { value: "Senha@1234" } });

    fireEvent.click(screen.getByRole("button", { name: /criar conta/i }));

    await waitFor(() => {
      // NOTA: A API retorna "E-mail já está em uso" (bug no backend),
      // mas o frontend exibe o que a API enviar.
      // Este teste valida que o frontend exibe o que vem da API.
      expect(screen.getByText("E-mail já cadastrado")).toBeInTheDocument();
    });
  });
});

// ==========================================================
// TESTE DE INTEGRAÇÃO 2 - Bug de localStorage
// ==========================================================
describe("localStorage - Integração saveUser/getUser", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("deve salvar e recuperar o usuário corretamente", () => {
    const user = { id: 42, email: "teste@email.com" };
    saveUser(user);

    const recovered = getUser();

    // BUG: saveUser() salva com a chave "user"
    //      getUser() lê com a chave "sqa_social_user"
    // Resultado: getUser() sempre retorna null após saveUser()!
    // Este teste DEVE FALHAR enquanto o bug existir.
    expect(recovered).not.toBeNull();
    expect(recovered?.id).toBe(42);
    expect(recovered?.email).toBe("teste@email.com");
  });

  it("deve retornar null após removeUser()", () => {
    const user = { id: 1, email: "a@b.com" };
    saveUser(user);
    removeUser();
    // removeUser usa USER_KEY também, então mesmo com o bug de saveUser,
    // removeUser não remove a chave correta "user"
    // mas getUser() já retornava null pelo bug, então este teste pode passar
    expect(getUser()).toBeNull();
  });

  it("deve manter sessão ao recarregar a página (getUser retorna o usuário salvo)", () => {
    const user = { id: 5, email: "persistente@email.com" };

    // Simula o login salvando o usuário
    saveUser(user);

    // Simula uma "recarga" tentando recuperar o usuário
    const sessionUser = getUser();

    // Este é o comportamento esperado: usuário deve persistir na sessão
    // BUG: saveUser usa chave "user", getUser usa "sqa_social_user" → null
    expect(sessionUser).toEqual(user);
  });
});

// ==========================================================
// TESTE DE INTEGRAÇÃO - Fluxo de Reset de Senha
// ==========================================================
describe("ResetPassword - Integração", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deve exibir mensagem de sucesso após redefinição com e-mail cadastrado", async () => {
    (authService.resetPassword as jest.Mock).mockResolvedValue(undefined);

    render(<ResetPassword />);

    fireEvent.change(screen.getByPlaceholderText("seu@email.com"), {
      target: { value: "usuario@email.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: /enviar email/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/email enviado com sucesso/i)
      ).toBeInTheDocument();
    });
  });

  it('deve exibir erro "Usuário não encontrado" quando e-mail não está cadastrado', async () => {
    const axiosError = new AxiosError("Not Found");
    axiosError.response = {
      data: { message: "Usuário não encontrado" },
      status: 404,
      statusText: "Not Found",
      headers: {},
      config: {} as never,
    };
    (authService.resetPassword as jest.Mock).mockRejectedValue(axiosError);

    render(<ResetPassword />);

    fireEvent.change(screen.getByPlaceholderText("seu@email.com"), {
      target: { value: "naoexiste@email.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: /enviar email/i }));

    await waitFor(() => {
      expect(screen.getByText("Usuário não encontrado")).toBeInTheDocument();
    });
  });
});
