/**
 * TESTES UNITÁRIOS DE COMPONENTES (Jest + Testing Library)
 * Testa Header e PostCard de forma isolada.
 */

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

// ---- Mocks necessários para componentes Next.js ----
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

// ---- Mock do AuthContext ----
const mockAuthContext = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  login: jest.fn(),
  logout: jest.fn(),
};

jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => mockAuthContext,
}));

import Header from "@/components/Header";
import PostCard from "@/components/PostCard";

// ==========================================================
// TESTE UNITÁRIO DE COMPONENTE 1 - Header
// ==========================================================
describe("Header - usuário deslogado", () => {
  beforeEach(() => {
    mockAuthContext.isAuthenticated = false;
    mockAuthContext.user = null;
  });

  it('deve exibir os botões "Entrar" e "Criar Conta" quando deslogado', () => {
    render(<Header />);
    expect(screen.getByText("Entrar")).toBeInTheDocument();
    expect(screen.getByText("Criar Conta")).toBeInTheDocument();
  });

  it('deve exibir o título "SQA Social Media"', () => {
    render(<Header />);
    expect(screen.getByText("SQA Social Media")).toBeInTheDocument();
  });

  it("deve redirecionar para / ao clicar no título", () => {
    render(<Header />);
    fireEvent.click(screen.getByText("SQA Social Media"));
    expect(mockPush).toHaveBeenCalledWith("/");
  });

  it('deve redirecionar para /signin ao clicar em "Entrar"', () => {
    render(<Header />);
    fireEvent.click(screen.getByText("Entrar"));
    expect(mockPush).toHaveBeenCalledWith("/signin");
  });
});

describe("Header - usuário logado", () => {
  beforeEach(() => {
    mockAuthContext.isAuthenticated = true;
    mockAuthContext.user = { id: 1, email: "user@test.com" };
  });

  it('deve exibir "Posts Curtidos" e "Sair" quando logado', () => {
    render(<Header />);
    expect(screen.getByText("Posts Curtidos")).toBeInTheDocument();
    expect(screen.getByText("Sair")).toBeInTheDocument();
  });

  it('NÃO deve exibir "Entrar" ou "Criar Conta" quando logado', () => {
    render(<Header />);
    expect(screen.queryByText("Entrar")).not.toBeInTheDocument();
    expect(screen.queryByText("Criar Conta")).not.toBeInTheDocument();
  });

  it('deve redirecionar para /auth/liked ao clicar em "Posts Curtidos"', () => {
    render(<Header />);
    fireEvent.click(screen.getByText("Posts Curtidos"));
    expect(mockPush).toHaveBeenCalledWith("/auth/liked");
  });
});

// ==========================================================
// TESTE UNITÁRIO DE COMPONENTE 2 - PostCard
// ==========================================================
describe("PostCard", () => {
  const mockPost = {
    id: 1,
    title: "Post de Teste",
    body: "Corpo do post de teste",
    liked: false,
  };

  it("deve renderizar título e corpo do post", () => {
    render(
      <PostCard
        post={mockPost}
        isAuthenticated={false}
        onLike={jest.fn()}
      />
    );
    expect(screen.getByText("Post de Teste")).toBeInTheDocument();
    expect(screen.getByText("Corpo do post de teste")).toBeInTheDocument();
  });

  it('deve exibir o botão "Curtir"', () => {
    render(
      <PostCard
        post={mockPost}
        isAuthenticated={false}
        onLike={jest.fn()}
      />
    );
    expect(screen.getByText("Curtir")).toBeInTheDocument();
  });

  it("deve exibir alert ao clicar em Curtir sem estar autenticado", () => {
    const alertMock = jest.spyOn(window, "alert").mockImplementation(() => {});
    render(
      <PostCard
        post={mockPost}
        isAuthenticated={false}
        onLike={jest.fn()}
      />
    );
    fireEvent.click(screen.getByText("Curtir"));
    expect(alertMock).toHaveBeenCalledWith(
      "Você precisa estar autenticado para curtir posts!"
    );
    alertMock.mockRestore();
  });

  it("deve chamar onLike quando autenticado e clicar em Curtir", async () => {
    const onLikeMock = jest.fn().mockResolvedValue(undefined);
    render(
      <PostCard
        post={mockPost}
        isAuthenticated={true}
        onLike={onLikeMock}
      />
    );
    fireEvent.click(screen.getByText("Curtir"));
    expect(onLikeMock).toHaveBeenCalledWith(1);
  });

  it("deve exibir coração preenchido quando post já foi curtido", () => {
    const postLiked = { ...mockPost, liked: true };
    render(
      <PostCard
        post={postLiked}
        isAuthenticated={true}
        onLike={jest.fn()}
      />
    );
    expect(screen.getByText("Curtido")).toBeInTheDocument();
    expect(screen.getByText("❤️")).toBeInTheDocument();
  });
});
