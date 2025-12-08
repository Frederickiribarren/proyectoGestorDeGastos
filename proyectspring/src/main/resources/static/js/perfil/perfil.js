document.addEventListener("DOMContentLoaded", () => {
    const perfilForm = document.getElementById("perfilForm");
    const btnEditar = document.getElementById("btnEditar");
    const btnCancelar = document.getElementById("btnCancelar");
    const botonesEdicion = document.getElementById("botonesEdicion");

    // Campos del formulario (excepto email que siempre está readonly)
    const camposEditables = [
        document.getElementById("nombre"),
        document.getElementById("apellido"),
        document.getElementById("telefono"),
        document.getElementById("fechaNacimiento"),
        document.getElementById("pais"),
        document.getElementById("biografia")
    ];

    // Guardar valores originales
    let valoresOriginales = {};

    function guardarValoresOriginales() {
        camposEditables.forEach(campo => {
            if(campo) {
                valoresOriginales[campo.id] = campo.value;
            }
        });
    }

    function restaurarValoresOriginales() {
        camposEditables.forEach(campo => {
            if(campo && valoresOriginales[campo.id] !== undefined) {
                campo.value = valoresOriginales[campo.id];
            }
        });
    }

    function habilitarEdicion() {
        // Guardar valores actuales
        guardarValoresOriginales();

        // Habilitar campos
        camposEditables.forEach(campo => {
            if(campo) {
                campo.removeAttribute("readonly");
                campo.classList.add("border-primary");
            }
        });

        // Mostrar/ocultar botones
        btnEditar.style.display = "none";
        botonesEdicion.style.display = "block";
    }

    function deshabilitarEdicion() {
        // Deshabilitar campos
        camposEditables.forEach(campo => {
            if(campo) {
                campo.setAttribute("readonly", true);
                campo.classList.remove("border-primary");
            }
        });

        // Mostrar/ocultar botones
        btnEditar.style.display = "block";
        botonesEdicion.style.display = "none";
    }

    // Event Listeners
    if(btnEditar) {
        btnEditar.addEventListener("click", habilitarEdicion);
    }

    if(btnCancelar) {
        btnCancelar.addEventListener("click", () => {
            restaurarValoresOriginales();
            deshabilitarEdicion();
        });
    }

    // Guardar valores iniciales al cargar la página
    guardarValoresOriginales();

    // ============================================
    // TOGGLE EDICIÓN: CAMBIAR CONTRASEÑA
    // ============================================
    const btnEditarPassword = document.getElementById("btnEditarPassword");
    const btnCancelarPassword = document.getElementById("btnCancelarPassword");
    const botonesPassword = document.getElementById("botonesPassword");
    const camposPassword = [
        document.getElementById("passwordActual"),
        document.getElementById("nuevaPassword"),
        document.getElementById("confirmarPassword")
    ];

    let valoresOriginalesPassword = {};

    function guardarValoresPassword() {
        camposPassword.forEach(campo => {
            if (campo) {
                valoresOriginalesPassword[campo.id] = campo.value;
            }
        });
    }

    function habilitarEdicionPassword() {
        guardarValoresPassword();
        camposPassword.forEach(campo => {
            if (campo) {
                campo.removeAttribute("readonly");
                campo.classList.add("border-warning");
            }
        });
        btnEditarPassword.style.display = "none";
        botonesPassword.style.display = "block";
    }

    function deshabilitarEdicionPassword() {
        camposPassword.forEach(campo => {
            if (campo) {
                campo.setAttribute("readonly", true);
                campo.classList.remove("border-warning");
            }
        });
        btnEditarPassword.style.display = "block";
        botonesPassword.style.display = "none";
    }

    function restaurarValoresPassword() {
        camposPassword.forEach(campo => {
            if (campo && valoresOriginalesPassword[campo.id] !== undefined) {
                campo.value = valoresOriginalesPassword[campo.id];
            }
        });
    }

    if (btnEditarPassword) {
        btnEditarPassword.addEventListener("click", habilitarEdicionPassword);
    }

    if (btnCancelarPassword) {
        btnCancelarPassword.addEventListener("click", () => {
            restaurarValoresPassword();
            deshabilitarEdicionPassword();
        });
    }

    // ============================================
    // TOGGLE EDICIÓN: PALABRA DE SEGURIDAD
    // ============================================
    const btnEditarPalabraSeguridad = document.getElementById("btnEditarPalabraSeguridad");
    const btnCancelarPalabraSeguridad = document.getElementById("btnCancelarPalabraSeguridad");
    const botonesPalabraSeguridad = document.getElementById("botonesPalabraSeguridad");
    const campoPalabraSeguridad = document.getElementById("palabraSeguridad");

    let valorOriginalPalabraSeguridad = "";

    function guardarValorPalabraSeguridad() {
        if (campoPalabraSeguridad) {
            valorOriginalPalabraSeguridad = campoPalabraSeguridad.value;
        }
    }

    function habilitarEdicionPalabraSeguridad() {
        guardarValorPalabraSeguridad();
        if (campoPalabraSeguridad) {
            campoPalabraSeguridad.removeAttribute("readonly");
            campoPalabraSeguridad.classList.add("border-success");
        }
        btnEditarPalabraSeguridad.style.display = "none";
        botonesPalabraSeguridad.style.display = "block";
    }

    function deshabilitarEdicionPalabraSeguridad() {
        if (campoPalabraSeguridad) {
            campoPalabraSeguridad.setAttribute("readonly", true);
            campoPalabraSeguridad.classList.remove("border-success");
        }
        btnEditarPalabraSeguridad.style.display = "block";
        botonesPalabraSeguridad.style.display = "none";
    }

    function restaurarValorPalabraSeguridad() {
        if (campoPalabraSeguridad) {
            campoPalabraSeguridad.value = valorOriginalPalabraSeguridad;
        }
    }

    if (btnEditarPalabraSeguridad) {
        btnEditarPalabraSeguridad.addEventListener("click", habilitarEdicionPalabraSeguridad);
    }

    if (btnCancelarPalabraSeguridad) {
        btnCancelarPalabraSeguridad.addEventListener("click", () => {
            restaurarValorPalabraSeguridad();
            deshabilitarEdicionPalabraSeguridad();
        });
    }

    // ============================================
    // VALIDACIÓN MODAL ELIMINAR CUENTA
    // ============================================
    const deleteAccountModal = document.getElementById("deleteAccountModal");
    if (deleteAccountModal) {
        const confirmDeleteInput = document.getElementById("confirmDelete");
        const confirmCheckbox = document.getElementById("confirmarEliminacion");
        const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
        const deleteAccountForm = document.getElementById("deleteAccountForm");

        function validarFormularioEliminar() {
            const textoEsValido = confirmDeleteInput.value === "ELIMINAR";
            const checkboxMarcado = confirmCheckbox.checked;
            
            if (textoEsValido && checkboxMarcado) {
                confirmDeleteBtn.disabled = false;
                confirmDeleteBtn.classList.remove("btn-secondary");
                confirmDeleteBtn.classList.add("btn-danger");
            } else {
                confirmDeleteBtn.disabled = true;
                confirmDeleteBtn.classList.remove("btn-danger");
                confirmDeleteBtn.classList.add("btn-secondary");
            }
        }

        confirmDeleteInput.addEventListener("input", validarFormularioEliminar);
        confirmCheckbox.addEventListener("change", validarFormularioEliminar);

        // Prevenir envío del formulario si no cumple validaciones
        if (deleteAccountForm) {
            deleteAccountForm.addEventListener("submit", function(e) {
                const textoEsValido = confirmDeleteInput.value === "ELIMINAR";
                const checkboxMarcado = confirmCheckbox.checked;
                
                if (!textoEsValido || !checkboxMarcado) {
                    e.preventDefault();
                    alert("Debes escribir ELIMINAR y confirmar la eliminación");
                    return false;
                }
            });
        }

        // Resetear el formulario cuando se cierra el modal
        deleteAccountModal.addEventListener("hidden.bs.modal", function () {
            confirmDeleteInput.value = "";
            confirmCheckbox.checked = false;
            validarFormularioEliminar();
        });
    }

    // ============================================
    // TOGGLE MOSTRAR/OCULTAR CONTRASEÑAS
    // ============================================
    
    // Contraseñas del formulario de cambio de contraseña
    const togglePasswordActual = document.getElementById('togglePasswordActual');
    const toggleNuevaPassword = document.getElementById('toggleNuevaPassword');
    const toggleConfirmarPassword = document.getElementById('toggleConfirmarPassword');
    
    if (togglePasswordActual && camposPassword[0]) {
        togglePasswordActual.addEventListener('click', function() {
            const type = camposPassword[0].getAttribute('type') === 'password' ? 'text' : 'password';
            camposPassword[0].setAttribute('type', type);
            this.classList.toggle('bi-eye');
            this.classList.toggle('bi-eye-slash');
        });
    }

    if (toggleNuevaPassword && camposPassword[1]) {
        toggleNuevaPassword.addEventListener('click', function() {
            const type = camposPassword[1].getAttribute('type') === 'password' ? 'text' : 'password';
            camposPassword[1].setAttribute('type', type);
            this.classList.toggle('bi-eye');
            this.classList.toggle('bi-eye-slash');
        });
    }

    if (toggleConfirmarPassword && camposPassword[2]) {
        toggleConfirmarPassword.addEventListener('click', function() {
            const type = camposPassword[2].getAttribute('type') === 'password' ? 'text' : 'password';
            camposPassword[2].setAttribute('type', type);
            this.classList.toggle('bi-eye');
            this.classList.toggle('bi-eye-slash');
        });
    }

    // Contraseña del modal de eliminar cuenta
    const togglePasswordModal = document.getElementById('togglePasswordModal');
    const passwordModalInput = document.getElementById('password');

    if (togglePasswordModal && passwordModalInput) {
        togglePasswordModal.addEventListener('click', function() {
            const type = passwordModalInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordModalInput.setAttribute('type', type);
            this.classList.toggle('bi-eye');
            this.classList.toggle('bi-eye-slash');
        });
    }

    // ====================
    // FOTO DE PERFIL CON CANVAS NATIVO
    // ====================
    
    const btnChangeAvatar = document.getElementById('btnChangeAvatar');
    const avatarFileInput = document.getElementById('avatarFileInput');
    const cropImageModal = new bootstrap.Modal(document.getElementById('cropImageModal'));
    const imageCanvas = document.getElementById('imageCanvas');
    const ctx = imageCanvas ? imageCanvas.getContext('2d') : null;
    const zoomRange = document.getElementById('zoomRange');
    const btnApplyCrop = document.getElementById('btnApplyCrop');
    const profileAvatarImg = document.getElementById('profileAvatarImg');
    const profileAvatarIcon = document.getElementById('profileAvatarIcon');
    
    let currentImage = null;
    let imageScale = 1;
    let imageX = 0;
    let imageY = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    // Al hacer clic en el botón de cámara, abrir selector de archivos
    if (btnChangeAvatar && avatarFileInput) {
        btnChangeAvatar.addEventListener('click', (e) => {
            e.preventDefault();
            avatarFileInput.click();
        });
    }

    // Cuando se selecciona una imagen
    if (avatarFileInput && imageCanvas) {
        avatarFileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                
                reader.onload = function(event) {
                    currentImage = new Image();
                    currentImage.onload = function() {
                        // Configurar canvas
                        imageCanvas.width = 400;
                        imageCanvas.height = 400;
                        
                        // Resetear valores
                        imageScale = 1;
                        zoomRange.value = 1;
                        
                        // Centrar la imagen
                        const scale = Math.max(400 / currentImage.width, 400 / currentImage.height);
                        imageScale = scale;
                        imageX = (400 - currentImage.width * scale) / 2;
                        imageY = (400 - currentImage.height * scale) / 2;
                        
                        // Dibujar
                        drawCanvas();
                        
                        // Mostrar modal
                        cropImageModal.show();
                    };
                    currentImage.src = event.target.result;
                };
                
                reader.readAsDataURL(file);
            } else {
                alert('Por favor selecciona un archivo de imagen válido.');
            }
            
            avatarFileInput.value = '';
        });
    }

    // Función para dibujar en el canvas
    function drawCanvas() {
        if (!currentImage || !ctx) return;
        
        // Limpiar canvas
        ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
        
        // Fondo negro
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, imageCanvas.width, imageCanvas.height);
        
        // Dibujar imagen escalada y posicionada
        ctx.drawImage(
            currentImage,
            imageX,
            imageY,
            currentImage.width * imageScale,
            currentImage.height * imageScale
        );
        
        // Dibujar overlay oscuro
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, imageCanvas.width, imageCanvas.height);
        
        // Crear círculo de recorte (área clara)
        const centerX = imageCanvas.width / 2;
        const centerY = imageCanvas.height / 2;
        const radius = 160;
        
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Redibujar la imagen solo en el círculo
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.clip();
        
        ctx.drawImage(
            currentImage,
            imageX,
            imageY,
            currentImage.width * imageScale,
            currentImage.height * imageScale
        );
        ctx.restore();
        
        // Dibujar borde del círculo
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Control de zoom
    if (zoomRange) {
        zoomRange.addEventListener('input', function() {
            if (!currentImage) return;
            
            const newScale = parseFloat(this.value);
            const scaleDiff = newScale - imageScale;
            
            // Ajustar posición para zoom centrado
            imageX -= (currentImage.width * scaleDiff) / 2;
            imageY -= (currentImage.height * scaleDiff) / 2;
            
            imageScale = newScale;
            drawCanvas();
        });
    }

    // Arrastrar imagen con el mouse
    if (imageCanvas) {
        imageCanvas.addEventListener('mousedown', function(e) {
            isDragging = true;
            const rect = imageCanvas.getBoundingClientRect();
            lastX = e.clientX - rect.left;
            lastY = e.clientY - rect.top;
            imageCanvas.style.cursor = 'grabbing';
        });

        imageCanvas.addEventListener('mousemove', function(e) {
            if (!isDragging) return;
            
            const rect = imageCanvas.getBoundingClientRect();
            const currentX = e.clientX - rect.left;
            const currentY = e.clientY - rect.top;
            
            const deltaX = currentX - lastX;
            const deltaY = currentY - lastY;
            
            imageX += deltaX;
            imageY += deltaY;
            
            lastX = currentX;
            lastY = currentY;
            
            drawCanvas();
        });

        imageCanvas.addEventListener('mouseup', function() {
            isDragging = false;
            imageCanvas.style.cursor = 'grab';
        });

        imageCanvas.addEventListener('mouseleave', function() {
            isDragging = false;
            imageCanvas.style.cursor = 'grab';
        });
        
        // Soporte táctil para móviles
        imageCanvas.addEventListener('touchstart', function(e) {
            e.preventDefault();
            isDragging = true;
            const rect = imageCanvas.getBoundingClientRect();
            const touch = e.touches[0];
            lastX = touch.clientX - rect.left;
            lastY = touch.clientY - rect.top;
        });

        imageCanvas.addEventListener('touchmove', function(e) {
            e.preventDefault();
            if (!isDragging) return;
            
            const rect = imageCanvas.getBoundingClientRect();
            const touch = e.touches[0];
            const currentX = touch.clientX - rect.left;
            const currentY = touch.clientY - rect.top;
            
            const deltaX = currentX - lastX;
            const deltaY = currentY - lastY;
            
            imageX += deltaX;
            imageY += deltaY;
            
            lastX = currentX;
            lastY = currentY;
            
            drawCanvas();
        });

        imageCanvas.addEventListener('touchend', function() {
            isDragging = false;
        });
    }

    // Aplicar la imagen recortada
    if (btnApplyCrop) {
        btnApplyCrop.addEventListener('click', function() {
            if (!currentImage || !ctx) return;
            
            // Crear canvas temporal para la imagen final circular
            const finalCanvas = document.createElement('canvas');
            finalCanvas.width = 120;
            finalCanvas.height = 120;
            const finalCtx = finalCanvas.getContext('2d');
            
            // Calcular el área del círculo en el canvas original
            const centerX = imageCanvas.width / 2;
            const centerY = imageCanvas.height / 2;
            const radius = 160;
            
            // Escala para el canvas final
            const scale = 120 / (radius * 2);
            
            // Crear clipping circular
            finalCtx.beginPath();
            finalCtx.arc(60, 60, 60, 0, Math.PI * 2);
            finalCtx.clip();
            
            // Dibujar la imagen recortada y escalada
            finalCtx.drawImage(
                currentImage,
                (imageX - (centerX - radius)) * scale,
                (imageY - (centerY - radius)) * scale,
                currentImage.width * imageScale * scale,
                currentImage.height * imageScale * scale
            );
            
            // Convertir a data URL
            const croppedImageDataURL = finalCanvas.toDataURL('image/png');
            
            // Aplicar al perfil
            profileAvatarImg.src = croppedImageDataURL;
            profileAvatarImg.style.display = 'block';
            profileAvatarIcon.style.display = 'none';
            
            // Actualizar avatares en navbar y sidebar
            actualizarAvatares(croppedImageDataURL);
            
            // Guardar en el servidor
            guardarFotoPerfilEnServidor(croppedImageDataURL);
            
            // Cerrar modal
            cropImageModal.hide();
            
            // Limpiar
            currentImage = null;
            ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
        });
    }
    
    // Función para actualizar todos los avatares de la página
    function actualizarAvatares(fotoDataURL) {
        // Navbar toggle avatar
        const navbarAvatarWrapper = document.querySelector('.navbar-avatar-wrapper');
        if (navbarAvatarWrapper) {
            const existingImg = navbarAvatarWrapper.querySelector('.navbar-avatar');
            const existingIcon = navbarAvatarWrapper.querySelector('.bi-person-circle');
            
            if (existingImg) {
                existingImg.src = fotoDataURL;
            } else {
                // Crear nuevo img y ocultar icono
                if (existingIcon) {
                    existingIcon.style.display = 'none';
                }
                const newImg = document.createElement('img');
                newImg.src = fotoDataURL;
                newImg.alt = 'Avatar';
                newImg.className = 'navbar-avatar';
                navbarAvatarWrapper.appendChild(newImg);
            }
        }
        
        // Navbar dropdown avatar
        const dropdownAvatarWrapper = document.querySelector('.navbar-dropdown-avatar-wrapper');
        if (dropdownAvatarWrapper) {
            const existingImg = dropdownAvatarWrapper.querySelector('.navbar-dropdown-avatar');
            const existingIcon = dropdownAvatarWrapper.querySelector('.bi-person-circle');
            
            if (existingImg) {
                existingImg.src = fotoDataURL;
            } else {
                if (existingIcon) {
                    existingIcon.style.display = 'none';
                }
                const newImg = document.createElement('img');
                newImg.src = fotoDataURL;
                newImg.alt = 'Avatar';
                newImg.className = 'navbar-dropdown-avatar';
                dropdownAvatarWrapper.appendChild(newImg);
            }
        }
        
        // Sidebar avatar
        const sidebarUserAvatar = document.querySelector('.user-avatar');
        if (sidebarUserAvatar) {
            const existingImg = sidebarUserAvatar.querySelector('.sidebar-avatar');
            const existingIcon = sidebarUserAvatar.querySelector('.bi-person-circle');
            
            if (existingImg) {
                existingImg.src = fotoDataURL;
            } else {
                if (existingIcon) {
                    existingIcon.style.display = 'none';
                }
                const newImg = document.createElement('img');
                newImg.src = fotoDataURL;
                newImg.alt = 'Avatar';
                newImg.className = 'sidebar-avatar';
                sidebarUserAvatar.appendChild(newImg);
            }
        }
    }

    // Limpiar al cerrar el modal
    document.getElementById('cropImageModal').addEventListener('hidden.bs.modal', function() {
        currentImage = null;
        if (ctx) {
            ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
        }
    });

    // ====================
    // GUARDAR Y CARGAR FOTO DE PERFIL
    // ====================

    // Función para guardar la foto en el servidor
    function guardarFotoPerfilEnServidor(fotoBase64) {
        // Obtener el token CSRF
        const csrfToken = document.querySelector('meta[name="_csrf"]')?.getAttribute('content');
        const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.getAttribute('content');
        
        const headers = {
            'Content-Type': 'application/json',
        };
        
        // Agregar CSRF token si existe
        if (csrfToken && csrfHeader) {
            headers[csrfHeader] = csrfToken;
        }
        
        fetch('/api/perfil/guardar-foto', {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({
                fotoBase64: fotoBase64
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('Foto guardada correctamente');
                // Opcional: mostrar mensaje de éxito
                // mostrarNotificacion('Foto de perfil actualizada', 'success');
            } else {
                console.error('Error al guardar foto:', data.message);
                alert('Error al guardar la foto: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Error en la petición:', error);
            alert('Error al guardar la foto de perfil');
        });
    }

    // Cargar la foto de perfil si existe (al cargar la página)
    function cargarFotoPerfilDesdeServidor() {
        // La foto ya viene en el atributo data del HTML
        const fotoPerfilData = profileAvatarImg.getAttribute('data-foto');
        
        if (fotoPerfilData && fotoPerfilData.trim() !== '') {
            profileAvatarImg.src = fotoPerfilData;
            profileAvatarImg.style.display = 'block';
            profileAvatarIcon.style.display = 'none';
        }
    }

    // Cargar foto al iniciar la página
    cargarFotoPerfilDesdeServidor();
});
