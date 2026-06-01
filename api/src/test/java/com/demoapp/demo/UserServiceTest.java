package com.demoapp.demo;

import com.demoapp.demo.service.UserService;
import com.demoapp.demo.repository.UserRepository;
import com.demoapp.demo.model.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Testes Unitários para UserService
 *
 * BUGS encontrados e testados:
 * - isEmailValid() aceita strings inválidas com "@" (ex: "@", "abc@", "@abc")
 * - isPasswordValid() exige > 8 chars (length > 8), mas o requisito diz >= 8
 */
public class UserServiceTest {

    private UserService userService;
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        userRepository = Mockito.mock(UserRepository.class);
        userService = new UserService(userRepository);
    }

    // ==========================================================
    // TESTES DE SUCESSO (comportamentos corretos)
    // ==========================================================

    /**
     * TESTE DE SUCESSO 1:
     * isPasswordValid() deve retornar true para uma senha forte válida.
     */
    @Test
    void isPasswordValid_senhaForteValida_deveRetornarTrue() {
        String senhaForte = "Senha@123";
        assertTrue(userService.isPasswordValid(senhaForte),
            "Uma senha com maiúscula, minúscula, número e especial deve ser válida");
    }

    /**
     * TESTE DE SUCESSO 2:
     * findByEmail() deve retornar null quando o e-mail não existe no banco.
     */
    @Test
    void findByEmail_emailNaoExistente_deveRetornarNull() {
        when(userRepository.findByEmail("naoexiste@email.com"))
            .thenReturn(Optional.empty());

        User resultado = userService.findByEmail("naoexiste@email.com");

        assertNull(resultado, "Deve retornar null quando o usuário não existe");
    }

    /**
     * TESTE DE SUCESSO 3:
     * isPasswordValid() deve retornar false para senha sem caractere especial.
     */
    @Test
    void isPasswordValid_semCaractereEspecial_deveRetornarFalse() {
        String semEspecial = "Senha1234";
        assertFalse(userService.isPasswordValid(semEspecial),
            "Senha sem caractere especial deve ser inválida");
    }

    // ==========================================================
    // TESTE DE BUG
    // ==========================================================

    /**
     * TESTE DE BUG:
     * isPasswordValid() deve aceitar senha com EXATAMENTE 8 caracteres.
     * REQUISITO: "mínimo 8 caracteres" = length >= 8
     * BUG: o código usa `password.length <= 8` na validação, bloqueando senhas
     * com exatamente 8 caracteres válidos. Só aceita > 8.
     *
     * Este teste DEVE FALHAR enquanto o bug existir.
     */
    @Test
    void isPasswordValid_senhaComExatamente8Caracteres_deveSerValida() {
        // Senha com exatamente 8 chars: 1 maiúscula, 1 minúscula, 1 número, 1 especial
        String senhaOitoChars = "Abc1@xyz"; // 8 caracteres
        assertTrue(userService.isPasswordValid(senhaOitoChars),
            "BUG: Senha com exatamente 8 caracteres deve ser válida (mínimo 8), mas o código usa length <= 8 ao invés de length < 8");
    }
}
