package com.example.proyectspring.controllers;

import com.example.proyectspring.entity.Ingresos;
import com.example.proyectspring.entity.IngresoMonetario;
import com.example.proyectspring.entity.Usuario;
import com.example.proyectspring.service.IngresoMonetarioService;
import com.example.proyectspring.service.IngresosService;
import com.example.proyectspring.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;
import java.util.Comparator;

@Controller
@RequestMapping("/reportes")
public class ReportesController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private IngresosService ingresosService;

    @Autowired
    private IngresoMonetarioService ingresoMonetarioService;

    @GetMapping
    public String reportes(Authentication auth, Model model) {
        if (auth == null) {
            return "redirect:/login";
        }

        String email = auth.getName();
        Optional<Usuario> usuarioOpt = usuarioService.findByEmail(email);

        if (usuarioOpt.isEmpty()) {
            return "redirect:/login";
        }

        model.addAttribute("usuario", usuarioOpt.get());
        return "reportes/reportes";
    }

    @GetMapping("/datos-mensuales")
    @ResponseBody
    public Map<String, Object> getDatosMensuales(Authentication auth) {
        String email = auth.getName();
        Optional<Usuario> usuarioOpt = usuarioService.findByEmail(email);
        
        if (usuarioOpt.isEmpty()) {
            return new HashMap<>();
        }
        
        Usuario usuario = usuarioOpt.get();

        // Obtener todos los gastos e ingresos del usuario
        List<Ingresos> todosGastos = ingresosService.obtenerIngresosPorUsuario(usuario);
        List<IngresoMonetario> todosIngresos = ingresoMonetarioService.obtenerIngresosPorUsuario(usuario);

        // Obtener todos los meses con datos (gastos o ingresos)
        Set<YearMonth> mesesConDatos = new TreeSet<>();
        
        for (Ingresos gasto : todosGastos) {
            mesesConDatos.add(YearMonth.from(gasto.getFecha()));
        }
        
        for (IngresoMonetario ingreso : todosIngresos) {
            mesesConDatos.add(YearMonth.from(ingreso.getFecha()));
        }
        
        // Obtener los últimos 6 meses con datos (ordenados)
        List<YearMonth> ultimos6MesesConDatos = mesesConDatos.stream()
            .sorted((m1, m2) -> m2.compareTo(m1)) // Orden descendente
            .limit(6)
            .sorted() // Reordenar ascendente para el gráfico
            .collect(Collectors.toList());

        List<String> meses = new ArrayList<>();
        List<Double> gastosData = new ArrayList<>();
        List<Double> ingresosData = new ArrayList<>();
        
        for (YearMonth mes : ultimos6MesesConDatos) {
            // Formatear etiqueta del mes (ej: "Nov 2025")
            String mesLabel = mes.getMonth().getDisplayName(TextStyle.SHORT, new Locale("es", "ES")) 
                            + " " + mes.getYear();
            meses.add(mesLabel);

            LocalDate inicioMes = mes.atDay(1);
            LocalDate finMes = mes.atEndOfMonth();

            // Calcular gastos del mes
            double totalGastos = todosGastos.stream()
                .filter(g -> !g.getFecha().isBefore(inicioMes) && !g.getFecha().isAfter(finMes))
                .mapToDouble(Ingresos::getMonto)
                .sum();

            // Calcular ingresos del mes
            double totalIngresos = todosIngresos.stream()
                .filter(i -> !i.getFecha().isBefore(inicioMes) && !i.getFecha().isAfter(finMes))
                .mapToDouble(IngresoMonetario::getMonto)
                .sum();

            gastosData.add(totalGastos);
            ingresosData.add(totalIngresos);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("meses", meses);
        response.put("gastos", gastosData);
        response.put("ingresos", ingresosData);

        return response;
    }

    @GetMapping("/categorias-gastos")
    @ResponseBody
    public Map<String, Object> getCategoriasGastos(Authentication auth,
                                                     @RequestParam(required = false) Integer mes,
                                                     @RequestParam(required = false) Integer anio) {
        String email = auth.getName();
        Optional<Usuario> usuarioOpt = usuarioService.findByEmail(email);
        
        if (usuarioOpt.isEmpty()) {
            return new HashMap<>();
        }
        
        Usuario usuario = usuarioOpt.get();
        YearMonth mesConsulta = obtenerMesConsulta(mes, anio);

        Map<String, Double> categorias = ingresosService.obtenerIngresosPorUsuario(usuario).stream()
                .filter(gasto -> {
                    LocalDate fecha = gasto.getFecha();
                    return YearMonth.from(fecha).equals(mesConsulta);
                })
                .collect(Collectors.groupingBy(
                        Ingresos::getCategoria,
                        Collectors.summingDouble(Ingresos::getMonto)
                ));

        List<String> labels = new ArrayList<>(categorias.keySet());
        List<Double> data = new ArrayList<>(categorias.values());

        Map<String, Object> response = new HashMap<>();
        response.put("labels", labels);
        response.put("data", data);

        return response;
    }

    @GetMapping("/metodos-pago")
    @ResponseBody
    public Map<String, Object> getMetodosPago(Authentication auth,
                                               @RequestParam(required = false) Integer mes,
                                               @RequestParam(required = false) Integer anio) {
        String email = auth.getName();
        Optional<Usuario> usuarioOpt = usuarioService.findByEmail(email);
        
        if (usuarioOpt.isEmpty()) {
            return new HashMap<>();
        }
        
        Usuario usuario = usuarioOpt.get();
        YearMonth mesConsulta = obtenerMesConsulta(mes, anio);

        Map<String, Double> metodos = ingresosService.obtenerIngresosPorUsuario(usuario).stream()
                .filter(gasto -> {
                    LocalDate fecha = gasto.getFecha();
                    return YearMonth.from(fecha).equals(mesConsulta);
                })
                .collect(Collectors.groupingBy(
                        Ingresos::getMetodoPago,
                        Collectors.summingDouble(Ingresos::getMonto)
                ));

        List<String> labels = new ArrayList<>(metodos.keySet());
        List<Double> data = new ArrayList<>(metodos.values());

        Map<String, Object> response = new HashMap<>();
        response.put("labels", labels);
        response.put("data", data);

        return response;
    }

    @GetMapping("/tipos-ingreso")
    @ResponseBody
    public Map<String, Object> getTiposIngreso(Authentication auth,
                                                @RequestParam(required = false) Integer mes,
                                                @RequestParam(required = false) Integer anio) {
        String email = auth.getName();
        Optional<Usuario> usuarioOpt = usuarioService.findByEmail(email);
        
        if (usuarioOpt.isEmpty()) {
            return new HashMap<>();
        }
        
        Usuario usuario = usuarioOpt.get();
        YearMonth mesConsulta = obtenerMesConsulta(mes, anio);

        Map<String, Double> tipos = ingresoMonetarioService.obtenerIngresosPorUsuario(usuario).stream()
                .filter(ingreso -> {
                    LocalDate fecha = ingreso.getFecha();
                    return YearMonth.from(fecha).equals(mesConsulta);
                })
                .collect(Collectors.groupingBy(
                        IngresoMonetario::getTipoIngreso,
                        Collectors.summingDouble(IngresoMonetario::getMonto)
                ));

        List<String> labels = new ArrayList<>(tipos.keySet());
        List<Double> data = new ArrayList<>(tipos.values());

        Map<String, Object> response = new HashMap<>();
        response.put("labels", labels);
        response.put("data", data);

        return response;
    }

    @GetMapping("/estadisticas-mes")
    @ResponseBody
    public Map<String, Object> getEstadisticasMes(Authentication auth,
                                                    @RequestParam(required = false) Integer mes,
                                                    @RequestParam(required = false) Integer anio) {
        String email = auth.getName();
        Optional<Usuario> usuarioOpt = usuarioService.findByEmail(email);
        
        if (usuarioOpt.isEmpty()) {
            return new HashMap<>();
        }
        
        Usuario usuario = usuarioOpt.get();
        YearMonth mesActual = obtenerMesConsulta(mes, anio);

        // Total gastos del mes
        double totalGastos = ingresosService.obtenerIngresosPorUsuario(usuario).stream()
                .filter(gasto -> {
                    LocalDate fecha = gasto.getFecha();
                    return YearMonth.from(fecha).equals(mesActual);
                })
                .mapToDouble(Ingresos::getMonto)
                .sum();

        // Total ingresos del mes
        double totalIngresos = ingresoMonetarioService.obtenerIngresosPorUsuario(usuario).stream()
                .filter(ingreso -> {
                    LocalDate fecha = ingreso.getFecha();
                    return YearMonth.from(fecha).equals(mesActual);
                })
                .mapToDouble(IngresoMonetario::getMonto)
                .sum();

        // Conteo de transacciones
        long cantidadGastos = ingresosService.obtenerIngresosPorUsuario(usuario).stream()
                .filter(gasto -> {
                    LocalDate fecha = gasto.getFecha();
                    return YearMonth.from(fecha).equals(mesActual);
                })
                .count();

        long cantidadIngresos = ingresoMonetarioService.obtenerIngresosPorUsuario(usuario).stream()
                .filter(ingreso -> {
                    LocalDate fecha = ingreso.getFecha();
                    return YearMonth.from(fecha).equals(mesActual);
                })
                .count();

        // Promedio diario
        int diasDelMes = mesActual.lengthOfMonth();
        double promedioGastosDiario = totalGastos / diasDelMes;
        double promedioIngresosDiario = totalIngresos / diasDelMes;

        Map<String, Object> response = new HashMap<>();
        response.put("totalGastos", totalGastos);
        response.put("totalIngresos", totalIngresos);
        response.put("ahorro", totalIngresos - totalGastos);
        response.put("cantidadGastos", cantidadGastos);
        response.put("cantidadIngresos", cantidadIngresos);
        response.put("promedioGastosDiario", promedioGastosDiario);
        response.put("promedioIngresosDiario", promedioIngresosDiario);

        return response;
    }

    @GetMapping("/meses-con-datos")
    @ResponseBody
    public Map<String, Object> getMesesConDatos(Authentication auth) {
        String email = auth.getName();
        Optional<Usuario> usuarioOpt = usuarioService.findByEmail(email);
        
        if (usuarioOpt.isEmpty()) {
            return new HashMap<>();
        }
        
        Usuario usuario = usuarioOpt.get();
        
        // Obtener todos los meses con gastos
        Set<YearMonth> mesesConGastos = ingresosService.obtenerIngresosPorUsuario(usuario).stream()
                .map(gasto -> YearMonth.from(gasto.getFecha()))
                .collect(Collectors.toSet());
        
        // Obtener todos los meses con ingresos
        Set<YearMonth> mesesConIngresos = ingresoMonetarioService.obtenerIngresosPorUsuario(usuario).stream()
                .map(ingreso -> YearMonth.from(ingreso.getFecha()))
                .collect(Collectors.toSet());
        
        // Unir ambos conjuntos
        Set<YearMonth> todosMeses = new HashSet<>();
        todosMeses.addAll(mesesConGastos);
        todosMeses.addAll(mesesConIngresos);
        
        // Obtener años únicos
        Set<Integer> anios = todosMeses.stream()
                .map(YearMonth::getYear)
                .collect(Collectors.toSet());
        
        // Convertir a lista ordenada
        List<Integer> aniosOrdenados = anios.stream()
                .sorted(Comparator.reverseOrder())
                .collect(Collectors.toList());
        
        // Agrupar meses por año
        Map<Integer, List<Map<String, Object>>> mesesPorAnio = new LinkedHashMap<>();
        
        for (Integer anio : aniosOrdenados) {
            List<Map<String, Object>> mesesDelAnio = todosMeses.stream()
                    .filter(ym -> ym.getYear() == anio)
                    .sorted(Comparator.reverseOrder())
                    .map(ym -> {
                        Map<String, Object> mesData = new HashMap<>();
                        mesData.put("mes", ym.getMonthValue());
                        mesData.put("anio", ym.getYear());
                        mesData.put("nombre", ym.getMonth().toString());
                        return mesData;
                    })
                    .collect(Collectors.toList());
            
            mesesPorAnio.put(anio, mesesDelAnio);
        }
        
        Map<String, Object> response = new HashMap<>();
        response.put("anios", aniosOrdenados);
        response.put("mesesPorAnio", mesesPorAnio);
        
        return response;
    }
    
    // Método helper para obtener el mes de consulta
    private YearMonth obtenerMesConsulta(Integer mes, Integer anio) {
        if (mes != null && anio != null) {
            return YearMonth.of(anio, mes);
        }
        return YearMonth.now();
    }
}
