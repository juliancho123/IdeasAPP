export function formatearFecha(fechaTexto) {
  const fecha = fechaTexto
    ? new Date(fechaTexto.replace(' ', 'T') + 'Z')
    : new Date();

  if (Number.isNaN(fecha.getTime())) return fechaTexto || '';

  return fecha.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}
