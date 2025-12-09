package com.example.proyectspring.controllers;

import java.security.Principal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

import com.example.proyectspring.entity.IngresoMonetario;
import com.example.proyectspring.entity.Usuario;
import com.example.proyectspring.service.IngresoMonetarioService;
import com.example.proyectspring.service.UsuarioService;

@Controller
public class IngresosController {
    
    @Autowired
    private UsuarioService usuarioService;
    
    @Autowired
    private IngresoMonetarioService ingresoMonetarioService;
    
    @GetMapping("/ingresos")
    public String getIngresos(Model model, Principal principal) {
        if (principal == null) {
            return "redirect:/login";
        }
        
        String email = principal.getName();
        Usuario usuario = usuarioService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        
        List<IngresoMonetario> ingresos = ingresoMonetarioService.obtenerIngresosPorUsuario(usuario);
        System.out.println("DEBUG: Número de ingresos encontrados: " + ingresos.size());
        if (!ingresos.isEmpty()) {
            System.out.println("DEBUG: Primer ingreso - " + ingresos.get(0).getDescripcion() + " - $" + ingresos.get(0).getMonto());
        }
        
        // Calcular estadísticas para los widgets de resumen
        java.time.YearMonth mesActual = java.time.YearMonth.now();
        java.time.LocalDate inicioMes = mesActual.atDay(1);
        java.time.LocalDate finMes = mesActual.atEndOfMonth();
        
        double totalIngresosMes = ingresos.stream()
            .filter(i -> i.getFecha() != null && !i.getFecha().isBefore(inicioMes) && !i.getFecha().isAfter(finMes))
            .mapToDouble(i -> i.getMonto() != null ? i.getMonto() : 0.0)
            .sum();
        
        // Calcular promedio mensual de los últimos 6 meses
        java.time.YearMonth hace6Meses = mesActual.minusMonths(5);
        double sumaUltimos6Meses = ingresos.stream()
            .filter(i -> i.getFecha() != null && !java.time.YearMonth.from(i.getFecha()).isBefore(hace6Meses))
            .mapToDouble(i -> i.getMonto() != null ? i.getMonto() : 0.0)
            .sum();
        double promedioMensual = sumaUltimos6Meses / 6.0;
        
        model.addAttribute("usuario", usuario);
        model.addAttribute("ingresos", ingresos);
        model.addAttribute("totalIngresosMes", totalIngresosMes);
        model.addAttribute("promedioMensual", promedioMensual);
        return "ingresos/ingresos";
    }
    
    @GetMapping("/ingresos/listar")
    @ResponseBody
    public ResponseEntity<List<IngresoMonetario>> listarIngresos(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        
        String email = principal.getName();
        Usuario usuario = usuarioService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        
        List<IngresoMonetario> ingresos = ingresoMonetarioService.obtenerIngresosPorUsuario(usuario);
        return ResponseEntity.ok(ingresos);
    }
    
    @GetMapping("/ingresos/{id}")
    @ResponseBody
    public ResponseEntity<?> obtenerIngresoPorId(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("No autenticado");
        }
        
        try {
            IngresoMonetario ingreso = ingresoMonetarioService.obtenerIngresoPorId(id)
                    .orElseThrow(() -> new RuntimeException("Ingreso no encontrado"));
            
            // Verificar que el ingreso pertenece al usuario autenticado
            String email = principal.getName();
            Usuario usuario = usuarioService.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            if (!ingreso.getUsuario().getId().equals(usuario.getId())) {
                return ResponseEntity.status(403).body("No autorizado");
            }
            
            return ResponseEntity.ok(ingreso);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error al obtener el ingreso: " + e.getMessage());
        }
    }
    
    @PostMapping("/ingresos/guardar")
    @ResponseBody
    public ResponseEntity<?> guardarIngreso(@RequestBody IngresoMonetario ingreso, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("No autenticado");
        }
        
        try {
            String email = principal.getName();
            Usuario usuario = usuarioService.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            ingreso.setUsuario(usuario);
            ingresoMonetarioService.guardarIngreso(ingreso);
            return ResponseEntity.ok("Ingreso guardado exitosamente");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error al guardar el ingreso: " + e.getMessage());
        }
    }
    
    @PostMapping("/ingresos/actualizar/{id}")
    @ResponseBody
    public ResponseEntity<?> actualizarIngreso(@PathVariable Long id, @RequestBody IngresoMonetario ingreso, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("No autenticado");
        }
        
        try {
            String email = principal.getName();
            Usuario usuario = usuarioService.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            ingreso.setId(id);
            ingreso.setUsuario(usuario);
            ingresoMonetarioService.guardarIngreso(ingreso);
            return ResponseEntity.ok("Ingreso actualizado exitosamente");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error al actualizar el ingreso: " + e.getMessage());
        }
    }
    
    @PutMapping("/ingresos/{id}")
    @ResponseBody
    public ResponseEntity<?> actualizarIngresoPut(@PathVariable Long id, @RequestBody IngresoMonetario ingreso, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("No autenticado");
        }
        
        try {
            String email = principal.getName();
            Usuario usuario = usuarioService.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            // Verificar que el ingreso existe y pertenece al usuario
            IngresoMonetario ingresoExistente = ingresoMonetarioService.obtenerIngresoPorId(id)
                    .orElseThrow(() -> new RuntimeException("Ingreso no encontrado"));
            
            if (!ingresoExistente.getUsuario().getId().equals(usuario.getId())) {
                return ResponseEntity.status(403).body("No autorizado");
            }
            
            ingreso.setId(id);
            ingreso.setUsuario(usuario);
            ingresoMonetarioService.guardarIngreso(ingreso);
            return ResponseEntity.ok("Ingreso actualizado exitosamente");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error al actualizar el ingreso: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/ingresos/eliminar/{id}")
    @ResponseBody
    public ResponseEntity<?> eliminarIngreso(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("No autenticado");
        }
        
        try {
            ingresoMonetarioService.eliminarIngreso(id);
            return ResponseEntity.ok("Ingreso eliminado exitosamente");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error al eliminar el ingreso: " + e.getMessage());
        }
    }
}
