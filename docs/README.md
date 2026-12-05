# Documentación del sistema contable

La documentación está ordenada por propósito. Si es la primera vez que entrás, empezá por **Arquitectura**.

| Carpeta | Para qué sirve | Empezar por |
|---|---|---|
| [`arquitectura/`](arquitectura/) | Cómo está construido el sistema: capas, procesos, eventos y reglas permanentes | [Base técnica y pipelines](arquitectura/BASE_TECNICA_Y_PIPELINES.md) |
| [`calidad/`](calidad/) | Cómo se prueba: QA automático, prueba estática del HTML5 y pruebas manuales | [QA práctico](calidad/QA_PRACTICO.md) |
| [`diseno/`](diseno/) | Interfaz: estilos compartidos, visualización BI y reportes financieros | [Visualización BI](diseno/VISUALIZACION_BI.md) |
| [`archivos-js/`](archivos-js/) | Un documento por cada archivo `.js`: instrucciones A–H, documentación técnica y contratos | [Índice por archivo](archivos-js/README.md) |
| [`referencias/`](referencias/) | Fuentes externas aportadas: manual del F07 y manual DTE de normativas, completo y resumido (NIIF y normativa tributaria) | [Manual DTE completo](referencias/MANUAL_DTE_COMPLETO.md) · [resumido](referencias/MANUAL_DTE_RESUMEN.md) · [F07 — manual aportado](referencias/F07_MANUAL_APORTADO.md) |
| [`historial/`](historial/) | Contexto de continuidad, revisiones y verificaciones de cada etapa | [Contexto completo](historial/CONTEXTO_COMPLETO_SISTEMA_ERP.md) |

## Arquitectura
- [Base técnica y pipelines](arquitectura/BASE_TECNICA_Y_PIPELINES.md): tecnología, capas, base de datos, eventos, telemetría, el pipeline de cada lógica de negocio y el de cada archivo.
- [Arquitectura de procesos](arquitectura/ARQUITECTURA_PROCESOS.md): orquestador, contrato, validador e interfaz por proceso; qué va con EDA y principios aplicados.
- [EDA](arquitectura/EDA.md): router de eventos, perfiles por página, resiliencia y conciliación.
- [Algoritmia de 5 fases](arquitectura/ALGORITMIA_5_FASES.md): contrato global de las operaciones que modifican el estado contable.
- [Invariante global](arquitectura/INVARIANTE_GLOBAL.md): reglas que ningún proceso puede romper.
- [Estándares](arquitectura/ESTANDARES.md): convenciones de código y QA.

## Calidad
- [QA práctico](calidad/QA_PRACTICO.md): comandos, criterios de aprobación y qué mostrar.
- [QA estático HTML5](calidad/QA_ESTATICO_HTML5.md): prompt, reglas, métricas ISTQB, diagnósticos y fuentes.
- [Prueba unitaria JS](calidad/PRUEBA_UNITARIA_JS_10_DE_10.md): guía de evaluación de pruebas unitarias.
- [Pruebas manuales](calidad/PRUEBAS_MANUALES.md) y [afinación completa](calidad/PRUEBAS_AFINACION_COMPLETA.md).

## Diseño
- [Estilos compartidos](diseno/ESTILOS_COMPARTIDOS.md): reglas visuales comunes a las ocho vistas.
- [Visualización BI](diseno/VISUALIZACION_BI.md): Inicio, gráficos y el visor de reportes financieros (§9).

## Historial
- [Contexto completo](historial/CONTEXTO_COMPLETO_SISTEMA_ERP.md): documento de continuidad para retomar el proyecto.
- [`revisiones/`](historial/revisiones/) y [`verificaciones/`](historial/verificaciones/): registros por etapa. Sus conteos de pruebas pueden corresponder a versiones anteriores.
