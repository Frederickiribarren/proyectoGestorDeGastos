package com.example.proyectspring.service.impl;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.proyectspring.entity.IngresoMonetario;
import com.example.proyectspring.entity.Usuario;
import com.example.proyectspring.repository.IngresoMonetarioRepository;
import com.example.proyectspring.service.IngresoMonetarioService;
import com.example.proyectspring.service.NotificacionService;

@Service
public class IngresoMonetarioServiceImpl implements IngresoMonetarioService {
    
    @Autowired
    private IngresoMonetarioRepository ingresoMonetarioRepository;
    
    @Autowired
    private NotificacionService notificacionService;
    
    @Override
    public IngresoMonetario guardarIngreso(IngresoMonetario ingreso) {
        java.util.Objects.requireNonNull(ingreso, "ingreso no puede ser null");
        IngresoMonetario saved = ingresoMonetarioRepository.save(ingreso);
        
        // Enviar notificación si está habilitada
        notificacionService.enviarNotificacionTransaccion(
            ingreso.getUsuario(), 
            "Ingreso", 
            ingreso.getMonto(), 
            ingreso.getDescripcion()
        );
        
        return saved;
    }
    
    @Override
    public Optional<IngresoMonetario> obtenerIngresoPorId(Long id) {
        if (id == null) {
            return Optional.empty();
        }
        return ingresoMonetarioRepository.findById(id);
    }
    
    @Override
    public List<IngresoMonetario> obtenerIngresosPorUsuario(Usuario usuario) {
        return ingresoMonetarioRepository.findByUsuarioOrderByFechaDesc(usuario);
    }
    
    @Override
    public List<IngresoMonetario> obtenerIngresosPorTipo(Usuario usuario, String tipoIngreso) {
        return ingresoMonetarioRepository.findByUsuarioAndTipoIngresoOrderByFechaDesc(usuario, tipoIngreso);
    }
    
    @Override
    public List<IngresoMonetario> obtenerIngresosPorPeriodo(Usuario usuario, LocalDate fechaInicio, LocalDate fechaFin) {
        return ingresoMonetarioRepository.findByUsuarioAndFechaBetweenOrderByFechaDesc(usuario, fechaInicio, fechaFin);
    }
    
    @Override
    public void eliminarIngreso(Long id) {
        java.util.Objects.requireNonNull(id, "id no puede ser null");
        ingresoMonetarioRepository.deleteById(id);
    }
    
    @Override
    public Double calcularTotalIngresosMes(Usuario usuario, int mes, int anio) {
        LocalDate fechaInicio = LocalDate.of(anio, mes, 1);
        LocalDate fechaFin = fechaInicio.plusMonths(1).minusDays(1);
        
        List<IngresoMonetario> ingresos = obtenerIngresosPorPeriodo(usuario, fechaInicio, fechaFin);
        
        return ingresos.stream()
                .mapToDouble(IngresoMonetario::getMonto)
                .sum();
    }
}
