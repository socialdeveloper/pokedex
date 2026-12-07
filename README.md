# POC PokeAPI

Página web que busca un Pokémon por nombre o número y muestra su imagen, su sonido y sus datos básicos. Sirve como práctica de cómo un programa pide información a un servicio externo y maneja los errores cuando algo falla.

## ¿Cómo funciona?

Piensa en un restaurante: tú haces el pedido, el mesero lo lleva a la cocina y te trae el plato.

1. **Entrada:** escribes el nombre o el número de un Pokémon (por ejemplo, `pikachu` o `25`) y pulsas **Consultar**.
2. **Proceso:** el navegador le pide la información a [PokeAPI](https://pokeapi.co/), un servicio público y gratuito que guarda los datos de todos los Pokémon. Un programa en Python (Flask) entrega la página al navegador.
3. **Salida:** la página muestra la imagen, un reproductor con el grito del Pokémon y sus datos. Si el Pokémon no existe o no hay conexión, muestra un mensaje de error en rojo.

## Características principales

- **Búsqueda por nombre o ID:** funciona con `pikachu` o con `25`.
- **Imagen:** muestra el arte oficial y, si no existe, el sprite frontal.
- **Sonido:** reproductor con el grito del Pokémon (no suena solo; lo activas tú).
- **Datos:** número (ID), nombre, altura, peso, tipos y habilidades.
- **Manejo de errores:** un botón de prueba muestra qué pasa cuando el Pokémon no existe (error 404).
- **Avisos claros:** si PokeAPI no tiene imagen o sonido para un Pokémon, la página lo indica.
- **Backend con endpoints propios:** el servidor Python incluye `/health` y `/api/pokemon/<nombre_o_id>` (un *endpoint* es una dirección a la que se le puede pedir información). La página actual no los usa; se prueban con `curl` o desde el navegador.

## Requisitos previos

- **Python 3.10 o superior** (con `pip`, que viene incluido).
- **Conexión a internet:** los datos, las imágenes y los audios se cargan desde PokeAPI y GitHub.
- **Un navegador web actualizado.**
- No se necesitan claves de API ni variables de entorno.

## Instalación y configuración

1. Descarga o clona el proyecto y entra a la carpeta:

   ```bash
   git clone [COMPLETAR: url-del-repositorio]
   cd poke_claude
   ```

2. Crea un entorno virtual (una carpeta aislada para las librerías del proyecto):

   ```bash
   python -m venv .venv
   ```

3. Actívalo:

   ```bash
   # Windows (CMD o PowerShell)
   .venv\Scripts\activate

   # Windows (Git Bash)
   source .venv/Scripts/activate

   # macOS / Linux
   source .venv/bin/activate
   ```

4. Instala las librerías necesarias (Flask y requests):

   ```bash
   pip install -r requirements.txt
   ```

## Guía de uso rápido

1. Inicia el servidor:

   ```bash
   python app.py
   ```

   En Windows también puedes usar `py app.py`. Verás que el servidor queda escuchando en `http://127.0.0.1:8000`.

2. Abre `http://localhost:8000` en el navegador.

3. Con `pikachu` en la caja de texto, pulsa **Consultar**. Resultado esperado:

   ```text
   ID: 25
   Nombre: pikachu
   Altura: 4
   Peso: 60
   Tipos: electric
   Habilidades: static, lightning-rod
   ```

   Sobre los datos aparecen la imagen y el reproductor de sonido.

4. Pulsa **Probar error (404)**. La página consulta un Pokémon que no existe y muestra:

   ```text
   No se pudo completar la consulta: Error HTTP 404 al consultar 'pokemon-inexistente-999'
   ```

5. Para detener el servidor, presiona `Ctrl + C` en la terminal.

### Probar el backend directamente

Con el servidor encendido, en otra terminal:

```bash
curl http://localhost:8000/health
curl http://localhost:8000/api/pokemon/pikachu
curl -i http://localhost:8000/api/pokemon/pokemon-inexistente-999
curl -i http://localhost:8000/api/pokemon/pika.chu
```

| Caso | Código |
|---|---|
| Consulta correcta | 200 |
| Identificador inválido (solo se permiten minúsculas, números y guion) | 400 |
| El Pokémon no existe | 404 |
| PokeAPI no responde, falla la conexión o devuelve algo inesperado | 502 |

## Estructura del proyecto

```text
poke_claude/
├── app.py            # Servidor Flask: entrega la página y expone /health y /api/pokemon/<nombre_o_id>
├── app.js            # Pide los datos a PokeAPI con fetch().then().catch() y dibuja el resultado
├── index.html        # Estructura y estilos de la página
├── requirements.txt  # Librerías de Python: Flask y requests
└── README.md         # Este documento
```

## Licencia

[COMPLETAR: licencia]