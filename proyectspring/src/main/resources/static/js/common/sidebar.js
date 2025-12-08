// Activar el enlace del sidebar según la página actual
document.addEventListener('DOMContentLoaded', function() {
    const currentPath = window.location.pathname;
    const sidebarLinks = document.querySelectorAll('.sidebar .nav-link');
    
    sidebarLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname;
        
        // Remover clase active de todos los links
        link.classList.remove('active');
        
        // Agregar clase active al link que coincida con la ruta actual
        if (currentPath === linkPath || 
            (linkPath !== '/dashboard' && currentPath.startsWith(linkPath))) {
            link.classList.add('active');
        }
    });
});
