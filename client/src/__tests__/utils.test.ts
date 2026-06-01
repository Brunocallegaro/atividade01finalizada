/**
 * TESTES UNITÁRIOS 1 e 2 - Funções Puras (sem renderização de componentes)
 *
 * Testa as funções utilitárias de validação de email e senha.
 *
 * BUG capturado no TESTE 4:
 * isPasswordValid() usa `password.length <= 8` ao invés de `< 8`,
 * então uma senha com exatamente 8 caracteres é incorretamente rejeitada.
 * Requisito: "mínimo 8 caracteres" = deve aceitar length >= 8.
 */

import { isEmailValid, getEmailValidationMessage } from "@/utils/email";
import { isPasswordValid, getPasswordValidationMessage } from "@/utils/password";

// ==========================================================
// TESTE UNITÁRIO 1 - Validação de E-mail (função pura)
// ==========================================================
describe("isEmailValid", () => {
  it("deve retornar true para um e-mail válido", () => {
    expect(isEmailValid("usuario@email.com")).toBe(true);
  });

  it("deve retornar false para e-mail sem @", () => {
    expect(isEmailValid("usuarioemail.com")).toBe(false);
  });

  it("deve retornar false para e-mail vazio", () => {
    expect(isEmailValid("")).toBe(false);
  });

  it("deve retornar false para e-mail sem domínio após o ponto", () => {
    expect(isEmailValid("usuario@email.")).toBe(false);
  });

  it("getEmailValidationMessage deve retornar mensagem de erro para e-mail inválido", () => {
    const msg = getEmailValidationMessage("invalido");
    expect(msg).toBe("Email inválido");
  });

  it("getEmailValidationMessage deve retornar string vazia para e-mail válido", () => {
    const msg = getEmailValidationMessage("valido@email.com");
    expect(msg).toBe("");
  });
});

// ==========================================================
// TESTE UNITÁRIO 2 - Validação de Senha (função pura)
// ==========================================================
describe("isPasswordValid", () => {
  it("deve retornar true para senha forte válida", () => {
    expect(isPasswordValid("Senha@123")).toBe(true);
  });

  it("deve retornar false para senha sem letra maiúscula", () => {
    expect(isPasswordValid("senha@123")).toBe(false);
  });

  it("deve retornar false para senha sem número", () => {
    expect(isPasswordValid("Senha@abc")).toBe(false);
  });

  it("deve retornar false para senha sem caractere especial", () => {
    expect(isPasswordValid("Senha1234")).toBe(false);
  });

  /**
   * TESTE DE BUG - Senha com exatamente 8 caracteres
   *
   * REQUISITO: mínimo 8 caracteres (>= 8)
   * BUG: o código usa `password.length <= 8` (rejeita senhas com 8 chars)
   *
   * Este teste DEVE FALHAR enquanto o bug existir.
   */
  it("[BUG] deve retornar true para senha com exatamente 8 caracteres válidos", () => {
    // "Abc1@xyz" = 8 chars: maiúscula, minúscula, número, especial
    expect(isPasswordValid("Abc1@xyz")).toBe(true);
  });

  it("getPasswordValidationMessage deve retornar mensagem quando falta maiúscula", () => {
    const msg = getPasswordValidationMessage("senha@123");
    expect(msg).toContain("uma letra maiúscula");
  });
});
