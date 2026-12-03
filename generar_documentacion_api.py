
import json
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION

# Rutas del proyecto
BASE = Path(__file__).resolve().parent
CARPETA = BASE / "docs" / "05-documentacion-api"

ARCHIVOS = [
    ("MICROSERVICIO DE USUARIOS", "openapi-usuarios.json"),
    ("MICROSERVICIO DE INCIDENCIAS", "openapi-incidencias.json"),
]

# Crear documento
doc = Document()

# Configuración de página
section = doc.sections[0]
section.top_margin = Inches(0.7)
section.bottom_margin = Inches(0.7)
section.left_margin = Inches(0.8)
section.right_margin = Inches(0.8)

# Estilos
styles = doc.styles
styles["Normal"].font.name = "Arial"
styles["Normal"].font.size = Pt(10)

for style_name in ["Heading 1", "Heading 2", "Heading 3"]:
    styles[style_name].font.name = "Arial"
    styles[style_name].font.color.rgb = RGBColor(31, 78, 121)

# Portada
titulo = doc.add_paragraph()
titulo.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = titulo.add_run("\n\nDOCUMENTACIÓN TÉCNICA DE API")
run.bold = True
run.font.size = Pt(24)
run.font.color.rgb = RGBColor(31, 78, 121)

sub = doc.add_paragraph()
sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = sub.add_run("\nSISTEMA DE GESTIÓN DE INCIDENCIAS CIUDADANAS")
r.bold = True
r.font.size = Pt(15)

doc.add_paragraph("\nARQUITECTURA DE MICROSERVICIOS")
doc.add_paragraph("Proyecto: Incidencias Ciudadanas - Ayacucho")
doc.add_paragraph("Tecnologías: FastAPI, PostgreSQL, PostGIS y Docker")
doc.add_paragraph("Documentación generada a partir de las especificaciones OpenAPI.")

doc.add_page_break()

# Introducción
doc.add_heading("1. INTRODUCCIÓN", level=1)
doc.add_paragraph(
    "El presente documento describe la documentación técnica de las API "
    "del sistema de gestión de incidencias ciudadanas de Ayacucho. "
    "Se detallan los microservicios, endpoints, métodos HTTP, parámetros, "
    "esquemas de datos y respuestas definidos en las especificaciones OpenAPI."
)

doc.add_heading("2. ARQUITECTURA DE LOS MICROSERVICIOS", level=1)
doc.add_paragraph(
    "El sistema utiliza una arquitectura basada en microservicios, "
    "separando las funcionalidades de gestión de usuarios y gestión de incidencias."
)

# Procesar cada especificación OpenAPI
for nombre, archivo in ARCHIVOS:

    ruta = CARPETA / archivo

    if not ruta.exists():
        raise FileNotFoundError(f"No se encontró el archivo: {ruta}")

    with open(ruta, "r", encoding="utf-8") as f:
        api = json.load(f)

    doc.add_page_break()
    doc.add_heading(nombre, level=1)

    info = api.get("info", {})

    doc.add_paragraph(f"Nombre de API: {info.get('title', 'No especificado')}")
    doc.add_paragraph(f"Versión: {info.get('version', 'No especificada')}")
    doc.add_paragraph(
        f"Descripción: {info.get('description', 'No especificada')}"
    )

    servers = api.get("servers", [])

    if servers:
        doc.add_heading("Direcciones del servicio", level=2)
        for server in servers:
            doc.add_paragraph(server.get("url", "No especificada"), style="List Bullet")

    # Endpoints
    doc.add_heading("Endpoints disponibles", level=2)

    paths = api.get("paths", {})
    contador = 0

    for ruta_api, metodos in paths.items():

        for metodo, operacion in metodos.items():

            if metodo.lower() not in [
                "get", "post", "put", "patch", "delete", "options", "head"
            ]:
                continue

            contador += 1

            doc.add_heading(
                f"{contador}. {metodo.upper()} {ruta_api}",
                level=3
            )

            doc.add_paragraph(
                f"Resumen: {operacion.get('summary', 'No especificado')}"
            )

            doc.add_paragraph(
                f"Descripción: {operacion.get('description', 'No especificada')}"
            )

            tags = operacion.get("tags", [])
            if tags:
                doc.add_paragraph("Categoría: " + ", ".join(tags))

            if operacion.get("operationId"):
                doc.add_paragraph(
                    f"Identificador: {operacion['operationId']}"
                )

            # Parámetros
            parametros = operacion.get("parameters", [])

            if parametros:
                doc.add_heading("Parámetros", level=3)

                tabla = doc.add_table(rows=1, cols=4)
                tabla.style = "Light Shading Accent 1"

                encabezados = [
                    "Nombre", "Ubicación", "Obligatorio", "Tipo"
                ]

                for celda, texto in zip(tabla.rows[0].cells, encabezados):
                    celda.text = texto

                for p in parametros:
                    celdas = tabla.add_row().cells
                    celdas[0].text = str(p.get("name", ""))
                    celdas[1].text = str(p.get("in", ""))
                    celdas[2].text = str(p.get("required", False))
                    esquema = p.get("schema", {})
                    celdas[3].text = str(esquema.get("type", "object"))

            # Solicitud
            request_body = operacion.get("requestBody")

            if request_body:
                doc.add_heading("Cuerpo de solicitud", level=3)
                doc.add_paragraph(
                    "Obligatorio: " + str(request_body.get("required", False))
                )

                contenido = request_body.get("content", {})

                for tipo, detalle in contenido.items():
                    doc.add_paragraph(f"Formato: {tipo}")

                    esquema = detalle.get("schema", {})
                    doc.add_paragraph(
                        "Esquema: " +
                        json.dumps(esquema, ensure_ascii=False, indent=2)
                    )

            # Respuestas
            respuestas = operacion.get("responses", {})

            if respuestas:
                doc.add_heading("Respuestas HTTP", level=3)

                tabla = doc.add_table(rows=1, cols=2)
                tabla.style = "Light Shading Accent 1"

                tabla.rows[0].cells[0].text = "Código HTTP"
                tabla.rows[0].cells[1].text = "Descripción"

                for codigo, respuesta in respuestas.items():
                    celdas = tabla.add_row().cells
                    celdas[0].text = str(codigo)
                    celdas[1].text = str(
                        respuesta.get("description", "Sin descripción")
                    )

    if contador == 0:
        doc.add_paragraph("No se encontraron operaciones HTTP.")

    doc.add_paragraph(f"Total de operaciones documentadas: {contador}")

    # Modelos de datos
    esquemas = api.get("components", {}).get("schemas", {})

    doc.add_heading("Modelos y esquemas de datos", level=2)

    if esquemas:
        for nombre_esquema, esquema in esquemas.items():
            doc.add_heading(nombre_esquema, level=3)
            doc.add_paragraph(
                json.dumps(esquema, ensure_ascii=False, indent=2)
            )
    else:
        doc.add_paragraph("No se definieron esquemas en components/schemas.")

# Seguridad
doc.add_page_break()
doc.add_heading("5. SEGURIDAD Y AUTENTICACIÓN", level=1)

doc.add_paragraph(
    "La documentación OpenAPI puede definir mecanismos de autenticación "
    "y autorización para proteger los endpoints. Los mecanismos concretos "
    "se encuentran especificados en los esquemas de seguridad de cada API."
)

for nombre, archivo in ARCHIVOS:
    with open(CARPETA / archivo, "r", encoding="utf-8") as f:
        api = json.load(f)

    seguridad = api.get("components", {}).get("securitySchemes", {})

    doc.add_heading(nombre, level=2)

    if seguridad:
        for nombre_seguridad, detalle in seguridad.items():
            doc.add_paragraph(nombre_seguridad)
            doc.add_paragraph(
                json.dumps(detalle, ensure_ascii=False, indent=2)
            )
    else:
        doc.add_paragraph(
            "No se encontraron esquemas de seguridad declarados."
        )

# Pie de documento
for section in doc.sections:
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer.add_run(
        "Incidencias Ciudadanas - Ayacucho | Documentación API"
    )

# Guardar
salida = CARPETA / "documentacion-api.docx"
doc.save(salida)

print("\nDOCUMENTACIÓN GENERADA CORRECTAMENTE")
print(f"Archivo: {salida}")
print("Microservicios documentados: 2")
