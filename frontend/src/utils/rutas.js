// Pantalla de inicio según el rol
export const rutaInicio = (rol) => ({ administrador: '/admin', voluntario: '/voluntario' }[rol] || '/');

// Redimensiona la foto de perfil en el navegador antes de enviarla
export const redimensionarImagen = (archivo, maximo = 160) =>
  new Promise((resolver, rechazar) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, maximo / Math.max(img.width, img.height));
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.round(img.width * escala);
      lienzo.height = Math.round(img.height * escala);
      lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
      URL.revokeObjectURL(url);
      resolver(lienzo.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => rechazar(new Error('No se pudo leer la imagen'));
    img.src = url;
  });
