# Decisiones del Sprint 01

- Mantener JavaScript y los controles de la rama feature/Estabilizacion. La migración de tipos queda para la fase 2.
- Conservar WebGPU con alternativa WebGL y tope de 24 inferencias por segundo. Esperar la inferencia previa evita solapamientos.
- Conservar 0° y tratar la geometría inválida como null. Usar una pierna si la otra falla. Exigir confianza mayor a 0,5 por articulación.
- Priorizar evitar falsos positivos. Una pérdida breve de ambas piernas puede cancelar una repetición válida. Evaluar tolerancia temporal con videos en la fase 4.
- Desmontar la sesión oculta para liberar cámara y detector. Conservar el total en memoria.

## Corrección de seguimiento
El reinicio inmediato del Sprint 01 descartaba ciclos durante oclusiones. Ahora se conserva la fase hasta 750 ms desde la última lectura válida sin estimar ángulos. La advertencia espera 500 ms desde el primer fotograma perdido. Son parámetros experimentales en src/config/pose.ts.
