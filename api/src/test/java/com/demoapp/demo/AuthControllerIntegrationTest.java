package com.demoapp.demo;

import com.demoapp.demo.dto.UserDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * BUG encontrado e testado:
 * - Ao tentar cadastrar com e-mail já existente, a API retorna
 *   "E-mail já está em uso" 
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
public class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

   
    /**
     * TESTE 1:
     * Signup com dados válidos deve retornar HTTP 200 e o usuário criado.
     */
    @Test
    void signup_dadosValidos_deveRetornar200() throws Exception {
        UserDTO userDTO = new UserDTO();
        userDTO.setEmail("novo@email.com");
        userDTO.setPassword("Senha@123456");

        mockMvc.perform(post("/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(userDTO)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("novo@email.com"));
    }

    /**
     Teste 2:
     * Signin com credenciais incorretas deve retornar HTTP 401
     * com a mensagem "Credenciais inválidas".
     */
    @Test
    void signin_credenciaisIncorretas_deveRetornar401ComMensagemCorreta() throws Exception {
        UserDTO userDTO = new UserDTO();
        userDTO.setEmail("inexistente@email.com");
        userDTO.setPassword("Senha@123456");

        mockMvc.perform(post("/auth/signin")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(userDTO)))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("Credenciais inválidas"));
    }

    // ==========================================================
    // TESTE DE BUG
    // ==========================================================

    
    @Test
    void signup_emailJaCadastrado_deveMostrarMensagemCorreta() throws Exception {
        UserDTO userDTO = new UserDTO();
        userDTO.setEmail("duplicado@email.com");
        userDTO.setPassword("Senha@123456");

        mockMvc.perform(post("/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(userDTO)))
            .andExpect(status().isOk());

        mockMvc.perform(post("/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(userDTO)))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.message").value("E-mail já cadastrado"));
            // BUG: a mensagem real é "E-mail já está em uso"
    }
}
