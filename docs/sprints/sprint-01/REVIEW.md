# Revisión independiente del Sprint 01

Se revisaron la conexión entre cámara, hook y contador, la limpieza del detector, los umbrales y el ajuste de video y canvas. La lectura del código confirma que el cambio de cámara remonta la sesión y conserva el total. Una medición inválida de ambas piernas invalida la repetición pendiente.

## Hallazgos en la versión revisada

1. **Continuidad al ocultar la pestaña.** El navegador puede suspender requestAnimationFrame sin enviar una pose vacía. Al ocultar la pestaña durante el descenso y volver de pie, el contador puede aceptar una transición que no observó. Conviene invalidar la posición durante esa pausa y probar el caso.
2. **Mensaje de preparación.** Leer la fase desde una referencia durante el render puede dejar el mensaje anterior hasta el siguiente cambio de estado si dos mediciones a ambos lados de 160° redondean al mismo entero. Conviene que el indicador de preparación tenga estado reactivo.

La revisión fue estática. Quedan por verificar el espejo frontal y trasero, el cambio de orientación y el uso sostenido de memoria en hardware real.
