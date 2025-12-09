document.addEventListener('DOMContentLoaded', function() {
    // CARGAR INGRESOS DINÁMICAMENTE
    cargarIngresos();
    
    const form = document.getElementById('formNuevoIngreso');
    const btnGuardar = document.getElementById('btnGuardarIngreso');
    const modal = document.getElementById('modalNuevoIngreso');
    const fechaInput = document.getElementById('fecha');
    const tipoIngresoSelect = document.getElementById('tipoIngreso');
    const divOrigen = document.getElementById('divOrigen');
    
    // Event listeners para filtros
    document.getElementById('buscarIngreso').addEventListener('input', aplicarFiltros);
    document.getElementById('filtroCategoria').addEventListener('change', aplicarFiltros);
    document.getElementById('filtroMes').addEventListener('change', aplicarFiltros);
    document.getElementById('btnLimpiarFiltros').addEventListener('click', limpiarFiltros);
    
    // Establecer fecha actual cada vez que se abre el modal
    const modalNuevoIngreso = document.getElementById('modalNuevoIngreso');
    if (modalNuevoIngreso && fechaInput) {
        modalNuevoIngreso.addEventListener('show.bs.modal', function() {
            const hoy = new Date();
            const fechaLocal = hoy.getFullYear() + '-' + 
                              String(hoy.getMonth() + 1).padStart(2, '0') + '-' + 
                              String(hoy.getDate()).padStart(2, '0');
            fechaInput.value = fechaLocal;
        });
    }
    
    // Mostrar/ocultar campo origen según tipo de ingreso
    tipoIngresoSelect.addEventListener('change', function() {
        const tipo = this.value;
        if (tipo === 'transferencia' || tipo === 'trabajo_extra') {
            divOrigen.style.display = 'block';
        } else {
            divOrigen.style.display = 'none';
            document.getElementById('origen').value = '';
        }
    });
    
    // Modal de eliminación
    const modalEliminar = document.getElementById('modalEliminarIngreso');
    const btnConfirmarEliminar = document.getElementById('btnConfirmarEliminar');
    let ingresoIdAEliminar = null;
    
    if (modalEliminar) {
        modalEliminar.addEventListener('show.bs.modal', function(event) {
            const button = event.relatedTarget;
            ingresoIdAEliminar = button.getAttribute('data-ingreso-id');
            const descripcion = button.getAttribute('data-ingreso-descripcion');
            document.getElementById('ingresoDescripcion').textContent = descripcion;
        });
    }
    
    // Confirmar eliminación
    if (btnConfirmarEliminar) {
        btnConfirmarEliminar.addEventListener('click', async function() {
            if (!ingresoIdAEliminar) return;
            
            btnConfirmarEliminar.disabled = true;
            btnConfirmarEliminar.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Eliminando...';
            
            // Obtener token CSRF
            const csrfToken = document.querySelector('meta[name="_csrf"]').getAttribute('content');
            const csrfHeader = document.querySelector('meta[name="_csrf_header"]').getAttribute('content');
            
            try {
                const response = await fetch(`/ingresos/eliminar/${ingresoIdAEliminar}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        [csrfHeader]: csrfToken
                    }
                });
                
                if (response.ok) {
                    const modalInstance = bootstrap.Modal.getInstance(modalEliminar);
                    modalInstance.hide();
                    mostrarAlerta('Ingreso eliminado correctamente', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                } else {
                    mostrarAlerta('Error al eliminar el ingreso', 'danger');
                }
            } catch (error) {
                console.error('Error:', error);
                mostrarAlerta('Error de conexión al eliminar el ingreso', 'danger');
            } finally {
                btnConfirmarEliminar.disabled = false;
                btnConfirmarEliminar.innerHTML = '<i class="bi bi-trash me-1"></i>Eliminar';
            }
        });
    }
    
    // Guardar ingreso
    if (btnGuardar) {
        btnGuardar.addEventListener('click', async function(e) {
            e.preventDefault();
            
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            btnGuardar.disabled = true;
            btnGuardar.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Guardando...';
            
            const formData = new FormData(form);
            const data = {
                descripcion: formData.get('descripcion'),
                monto: parseFloat(formData.get('monto')),
                fecha: formData.get('fecha'),
                tipoIngreso: formData.get('tipoIngreso'),
                origen: formData.get('origen') || null,
                categoria: formData.get('categoria') || null
            };
            
            // Obtener token CSRF
            const csrfToken = document.querySelector('meta[name="_csrf"]').getAttribute('content');
            const csrfHeader = document.querySelector('meta[name="_csrf_header"]').getAttribute('content');
            
            try {
                const response = await fetch('/ingresos/guardar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        [csrfHeader]: csrfToken
                    },
                    body: JSON.stringify(data)
                });
                
                if (response.ok) {
                    const modalInstance = bootstrap.Modal.getInstance(modal);
                    modalInstance.hide();
                    form.reset();
                    if (fechaInput) {
                        const hoy = new Date();
                        const fechaLocal = hoy.getFullYear() + '-' + 
                                          String(hoy.getMonth() + 1).padStart(2, '0') + '-' + 
                                          String(hoy.getDate()).padStart(2, '0');
                        fechaInput.value = fechaLocal;
                    }
                    mostrarAlerta('Ingreso registrado correctamente', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                } else {
                    const error = await response.text();
                    mostrarAlerta('Error: ' + error, 'danger');
                }
            } catch (error) {
                console.error('Error:', error);
                mostrarAlerta('Error de conexión al guardar el ingreso', 'danger');
            } finally {
                btnGuardar.disabled = false;
                btnGuardar.innerHTML = '<i class="bi bi-save me-1"></i>Guardar Ingreso';
            }
        });
    }
    
    // Función para mostrar alertas
    function mostrarAlerta(mensaje, tipo) {
        const alertaDiv = document.createElement('div');
        alertaDiv.className = `alert alert-${tipo} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
        alertaDiv.style.zIndex = '9999';
        alertaDiv.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        document.body.appendChild(alertaDiv);
        
        setTimeout(() => {
            alertaDiv.remove();
        }, 3000);
    }
    
    // Poblar filtro de meses
    poblarFiltroMeses();
    
    // Calcular estadísticas
    calcularEstadisticas();
    
    // Event listeners para filtros
    document.getElementById('filtroTipo').addEventListener('change', aplicarFiltros);
    document.getElementById('filtroMes').addEventListener('change', aplicarFiltros);
    document.getElementById('btnLimpiarFiltros').addEventListener('click', limpiarFiltros);
});

// FUNCIÓN PARA CARGAR INGRESOS VÍA AJAX
async function cargarIngresos() {
    const tbody = document.getElementById('tbodyIngresos');
    
    try {
        const response = await fetch('/ingresos/listar');
        
        if (!response.ok) {
            throw new Error('Error al cargar los ingresos');
        }
        
        const ingresos = await response.json();
        console.log('Ingresos cargados:', ingresos.length, ingresos);
        
        tbody.innerHTML = '';
        
        if (ingresos.length === 0) {
            tbody.innerHTML = `
                <tr id="emptyState">
                    <td colspan="6" class="text-center py-5 text-muted">
                        <i class="bi bi-inbox fs-1 d-block mb-3"></i>
                        <p class="mb-0">No hay ingresos registrados</p>
                        <small>Comienza agregando tu primer ingreso</small>
                    </td>
                </tr>
            `;
            return;
        }
        
        ingresos.forEach(ingreso => {
            const tr = document.createElement('tr');
            
            // Formatear fecha
            const fecha = ingreso.fecha ? new Date(ingreso.fecha).toLocaleDateString('es-CL') : '-';
            
            // Formatear monto
            const monto = ingreso.monto ? 
                '$' + parseFloat(ingreso.monto).toLocaleString('es-CL', {minimumFractionDigits: 0, maximumFractionDigits: 0}) + ' CLP' : 
                '$0 CLP';
            
            tr.innerHTML = `
                <td>${fecha}</td>
                <td>
                    <div class="fw-medium">${ingreso.descripcion || 'Sin descripción'}</div>
                    ${ingreso.categoria ? `<small class="text-muted">${ingreso.categoria}</small>` : ''}
                </td>
                <td>
                    <span class="badge bg-success-subtle text-success">
                        ${ingreso.tipoIngreso || '-'}
                    </span>
                </td>
                <td>${ingreso.origen || '-'}</td>
                <td class="text-end fw-bold text-success" data-monto="${ingreso.monto || 0}">${monto}</td>
                <td class="text-center">
                    <button type="button" class="btn btn-sm btn-primary btn-action me-1" 
                            onclick="editarIngreso(${ingreso.id})" 
                            title="Editar">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button type="button" class="btn btn-sm btn-danger btn-action" 
                            data-bs-toggle="modal" 
                            data-bs-target="#modalEliminarIngreso"
                            data-ingreso-id="${ingreso.id}"
                            data-ingreso-descripcion="${ingreso.descripcion || 'este ingreso'}"
                            title="Eliminar">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            
            tbody.appendChild(tr);
        });
        
        // Calcular estadísticas y poblar filtros
        poblarFiltroMeses();
        seleccionarMesActual();
        aplicarFiltros();
        
    } catch (error) {
        console.error('Error al cargar ingresos:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-5 text-danger">
                    <i class="bi bi-exclamation-triangle fs-1 d-block mb-3"></i>
                    <p class="mb-0">Error al cargar los ingresos</p>
                    <small>${error.message}</small>
                    <br>
                    <button class="btn btn-primary btn-sm mt-3" onclick="cargarIngresos()">
                        <i class="bi bi-arrow-clockwise me-1"></i>Reintentar
                    </button>
                </td>
            </tr>
        `;
    }
}

// Calcular estadísticas basadas en la tabla
function calcularEstadisticas() {
    const filas = Array.from(document.querySelectorAll('#tbodyIngresos tr:not(#emptyState)'))
        .filter(fila => fila.style.display !== 'none');
    
    if (filas.length === 0) {
        document.getElementById('totalMes').textContent = '$0 CLP';
        const promedioElement = document.getElementById('promedioMensual');
        if (promedioElement) {
            promedioElement.textContent = '$0 CLP';
        }
        return;
    }
    
    let totalMes = 0;
    const mesesSet = new Set();
    
    filas.forEach(fila => {
        // Obtener monto desde el atributo data-monto
        const montoCelda = fila.querySelector('td:nth-child(5)');
        const monto = parseFloat(montoCelda.getAttribute('data-monto') || 0);
        if (!isNaN(monto)) {
            totalMes += monto;
        }
        
        // Obtener mes de la fecha para calcular promedio
        const fechaCelda = fila.querySelector('td:nth-child(1)');
        if (fechaCelda) {
            const fechaText = fechaCelda.textContent.trim();
            if (fechaText && fechaText !== '-') {
                const partes = fechaText.split('-');
                if (partes.length === 3) {
                    mesesSet.add(`${partes[2]}-${partes[1]}`); // año-mes
                }
            }
        }
    });
    
    // Total del mes
    document.getElementById('totalMes').textContent = '$' + Math.round(totalMes).toLocaleString('es-CL') + ' CLP';
    
    // Promedio mensual (total dividido por cantidad de meses con datos, mínimo 1)
    const cantidadMeses = mesesSet.size || 1;
    const promedioMensual = totalMes / cantidadMeses;
    const promedioElement = document.getElementById('promedioMensual');
    if (promedioElement) {
        promedioElement.textContent = '$' + Math.round(promedioMensual).toLocaleString('es-CL') + ' CLP';
    }
}

// Poblar el select de meses con los meses que tienen datos
function poblarFiltroMeses() {
    const filas = document.querySelectorAll('#tbodyIngresos tr:not(#emptyState)');
    const mesesSet = new Set();
    
    filas.forEach(fila => {
        const fechaText = fila.querySelector('td:nth-child(1)').textContent.trim();
        if (fechaText && fechaText !== '-') {
            // Convertir fecha DD-MM-YYYY a YYYY-MM
            const partes = fechaText.split('-');
            if (partes.length === 3) {
                const mes = partes[1];
                const anio = partes[2];
                mesesSet.add(`${anio}-${mes}`);
            }
        }
    });
    
    const selectMes = document.getElementById('filtroMes');
    const opcionActual = selectMes.value;
    
    // Limpiar opciones excepto la primera
    selectMes.innerHTML = '<option value="">Todos los meses</option>';
    
    // Ordenar meses y agregar opciones
    const mesesArray = Array.from(mesesSet).sort().reverse();
    const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                          'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    mesesArray.forEach(mes => {
        const [anio, mesNum] = mes.split('-');
        const nombreMes = nombresMeses[parseInt(mesNum) - 1];
        const option = document.createElement('option');
        option.value = mes;
        option.textContent = `${nombreMes} ${anio}`;
        selectMes.appendChild(option);
    });
}

// Seleccionar el mes actual en el filtro
function seleccionarMesActual() {
    const selectMes = document.getElementById('filtroMes');
    const hoy = new Date();
    const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    
    // Buscar si existe la opción del mes actual
    const opciones = Array.from(selectMes.options);
    const opcionMesActual = opciones.find(opt => opt.value === mesActual);
    
    if (opcionMesActual) {
        selectMes.value = mesActual;
    }
}

// Aplicar filtros
function aplicarFiltros() {
    const busqueda = document.getElementById('buscarIngreso').value.toLowerCase();
    const categoriaFiltro = document.getElementById('filtroCategoria').value;
    const mesFiltro = document.getElementById('filtroMes').value;
    
    const filas = document.querySelectorAll('#tbodyIngresos tr:not(#emptyState)');
    
    filas.forEach(fila => {
        const descripcion = fila.querySelector('td:nth-child(2) .fw-medium').textContent.toLowerCase();
        const categoriaSmall = fila.querySelector('td:nth-child(2) small');
        const categoria = categoriaSmall ? categoriaSmall.textContent.trim() : '';
        const fechaText = fila.querySelector('td:nth-child(1)').textContent.trim();
        
        // Convertir fecha a YYYY-MM
        let mesFila = '';
        if (fechaText && fechaText !== '-') {
            const partes = fechaText.split('-');
            if (partes.length === 3) {
                mesFila = `${partes[2]}-${partes[1]}`;
            }
        }
        
        const cumpleBusqueda = descripcion.includes(busqueda);
        const cumpleCategoria = !categoriaFiltro || categoria === categoriaFiltro;
        const cumpleMes = !mesFiltro || mesFila === mesFiltro;
        
        if (cumpleBusqueda && cumpleCategoria && cumpleMes) {
            fila.style.display = '';
        } else {
            fila.style.display = 'none';
        }
    });
    
    calcularEstadisticas();
}

// Limpiar filtros
function limpiarFiltros() {
    document.getElementById('buscarIngreso').value = '';
    document.getElementById('filtroCategoria').value = '';
    seleccionarMesActual();
    aplicarFiltros();
}

// ============================================
// EDITAR INGRESO
// ============================================

// Función para abrir modal de edición
async function editarIngreso(id) {
    try {
        const response = await fetch(`/ingresos/${id}`);
        const ingreso = await response.json();
        
        // Llenar el formulario con los datos del ingreso
        document.getElementById('editIngresoId').value = ingreso.id;
        document.getElementById('editIngresoDescripcion').value = ingreso.descripcion || '';
        document.getElementById('editIngresoMonto').value = ingreso.monto || '';
        document.getElementById('editIngresoFecha').value = ingreso.fecha || '';
        document.getElementById('editIngresoTipo').value = ingreso.tipoIngreso || '';
        document.getElementById('editIngresoOrigen').value = ingreso.origen || '';
        document.getElementById('editIngresoCategoria').value = ingreso.categoria || '';
        
        // Mostrar/ocultar campo origen según el tipo
        mostrarCampoOrigenEditar();
        
        // Abrir el modal
        const modal = new bootstrap.Modal(document.getElementById('modalEditarIngreso'));
        modal.show();
        
    } catch (error) {
        console.error('Error al cargar ingreso:', error);
        mostrarNotificacion('Error al cargar los datos del ingreso', 'danger');
    }
}

// Mostrar/ocultar campo origen en edición
function mostrarCampoOrigenEditar() {
    const tipoSelect = document.getElementById('editIngresoTipo');
    const divOrigen = document.getElementById('editDivOrigen');
    
    if (tipoSelect && divOrigen) {
        const tiposConOrigen = ['transferencia', 'trabajo_extra', 'bonificacion', 'otro'];
        if (tiposConOrigen.includes(tipoSelect.value)) {
            divOrigen.style.display = 'block';
        } else {
            divOrigen.style.display = 'none';
        }
    }
}

// Event listener para cambio de tipo en edición
const editTipoSelect = document.getElementById('editIngresoTipo');
if (editTipoSelect) {
    editTipoSelect.addEventListener('change', mostrarCampoOrigenEditar);
}

// Actualizar ingreso
const btnActualizarIngreso = document.getElementById('btnActualizarIngreso');
if (btnActualizarIngreso) {
    btnActualizarIngreso.addEventListener('click', async function() {
        const form = document.getElementById('formEditarIngreso');
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const id = document.getElementById('editIngresoId').value;
        const ingresoData = {
            descripcion: document.getElementById('editIngresoDescripcion').value,
            monto: parseFloat(document.getElementById('editIngresoMonto').value),
            fecha: document.getElementById('editIngresoFecha').value,
            tipoIngreso: document.getElementById('editIngresoTipo').value,
            origen: document.getElementById('editIngresoOrigen').value || null,
            categoria: document.getElementById('editIngresoCategoria').value || null
        };
        
        try {
            const headers = { 'Content-Type': 'application/json' };
            if (csrfToken && csrfHeader) {
                headers[csrfHeader] = csrfToken;
            }
            
            const response = await fetch(`/ingresos/${id}`, {
                method: 'PUT',
                headers: headers,
                body: JSON.stringify(ingresoData)
            });
            
            if (response.ok) {
                // Cerrar modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalEditarIngreso'));
                modal.hide();
                
                // Recargar tabla
                await cargarIngresos();
                
                mostrarNotificacion('Ingreso actualizado correctamente', 'success');
            } else {
                throw new Error('Error al actualizar');
            }
            
        } catch (error) {
            console.error('Error al actualizar ingreso:', error);
            mostrarNotificacion('Error al actualizar el ingreso', 'danger');
        }
    });
}

