package com.example.proyectspring.controllers;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

import com.example.proyectspring.dto.LoginRequest;
import com.example.proyectspring.entity.Usuario;
import com.example.proyectspring.service.UsuarioService;


@Controller
public class GestorUsuariosController {

    @Autowired
    private UsuarioService usuarioService;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping("/gestor-usuarios")
    public String getGestorUsuarios(Model model, Principal principal) {
        if (principal == null) {
            return "redirect:/login";
        }
        
        // Obtener usuario actual para navbar
        String email = principal.getName();
        Usuario usuarioActual = usuarioService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        
        // Obtener todos los usuarios
        List<Usuario> usuarios = usuarioService.findAll();
        
        model.addAttribute("usuario", usuarioActual);
        model.addAttribute("usuarios", usuarios);
        
        return "gestorUsuarios/gestorUsuarios";
    }

    @CrossOrigin(origins = "http://localhost:8100")
    @GetMapping(value ="/json", produces = "application/json")
    @ResponseBody
    public List<Usuario> listarUsuariosApi() {
        return usuarioService.findAll();
    }

    @CrossOrigin(origins = "http://localhost:8100")
    @PostMapping("/api/login")
    @ResponseBody
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        // Validar credenciales con BCryptPasswordEncoder
        Usuario usuario = usuarioService.findByEmail(loginRequest.getEmail())
                .orElse(null);
        
        if (usuario != null && passwordEncoder.matches(loginRequest.getPassword(), usuario.getPassword())) {
            // Generar token JWT o devolver datos del usuario (sin password)
            Map<String, Object> response = new HashMap<>();
            // Crear copia del usuario sin la contraseña para la respuesta
            Usuario usuarioSinPassword = new Usuario();
            usuarioSinPassword.setId(usuario.getId());
            usuarioSinPassword.setNombre(usuario.getNombre());
            usuarioSinPassword.setApellido(usuario.getApellido());
            usuarioSinPassword.setEmail(usuario.getEmail());
            usuarioSinPassword.setRol(usuario.getRol());
            usuarioSinPassword.setTelefono(usuario.getTelefono());
            usuarioSinPassword.setPais(usuario.getPais());
            usuarioSinPassword.setBiografia(usuario.getBiografia());
            usuarioSinPassword.setFechaNacimiento(usuario.getFechaNacimiento());
            usuarioSinPassword.setFotoPerfil(usuario.getFotoPerfil());
            usuarioSinPassword.setActivo(usuario.isActivo());
            usuarioSinPassword.setFechaRegistro(usuario.getFechaRegistro());
            
            response.put("usuario", usuarioSinPassword);
            response.put("success", true);
            response.put("message", "Login exitoso");
            // response.put("token", jwtService.generateToken(usuario)); // Descomentar cuando implementes JWT
            return ResponseEntity.ok(response);
        }
        
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("success", false);
        errorResponse.put("message", "Credenciales inválidas");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
    }
}


