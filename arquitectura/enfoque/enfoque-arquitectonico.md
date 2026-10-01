# Enfoque arquitectónico: Clean Architecture

## 1. Patrón / enfoque arquitectónico

El enfoque arquitectónico seleccionado es **Clean Architecture
(Arquitectura Limpia)**.

Este enfoque permite organizar las responsabilidades del sistema en capas
y controlar las dependencias entre ellas, manteniendo las reglas del
negocio independientes de los detalles tecnológicos.

## 2. Objetivo

El objetivo de aplicar Clean Architecture es separar las reglas del
negocio de los elementos externos como frameworks, bases de datos,
interfaces de usuario y servicios tecnológicos.

De esta manera, los cambios en las tecnologías utilizadas no deben afectar
innecesariamente las reglas principales del sistema.

## 3. Aplicación al sistema de incidencias

Clean Architecture se aplicará internamente en los microservicios,
especialmente en:

- MS-Usuarios.
- MS-Incidencias.

Cada microservicio puede organizar sus responsabilidades en las siguientes
capas:

```text
Presentación
     ↓
Aplicación
     ↓
Dominio
     ↑
Infraestructura