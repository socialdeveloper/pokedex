// POC: consumo de PokeAPI con fetch() + .then() + .catch() (sin async/await).

const POKEAPI_BASE = "https://pokeapi.co/api/v2";
const POKEMON_OBJETIVO = "pikachu";
const POKEMON_INEXISTENTE = "pokemon-inexistente-999";

const campoPokemon = document.getElementById("pokemon");
const contenedor = document.getElementById("resultado");
const zonaMedia = document.getElementById("media");

campoPokemon.value = POKEMON_OBJETIVO;

function construirUrl(identificador) {
  const id = encodeURIComponent(identificador.trim().toLowerCase());
  return `${POKEAPI_BASE}/pokemon/${id}`;
}

// Arte oficial y, si es null, sprite frontal.
function extraerImagen(datos) {
  const sprites = datos.sprites || {};
  const otros = sprites.other || {};
  const artwork = otros["official-artwork"] ? otros["official-artwork"].front_default : null;
  return artwork || sprites.front_default || null;
}

// cries.latest y, si es null, cries.legacy.
function extraerSonido(datos) {
  const gritos = datos.cries || {};
  return gritos.latest || gritos.legacy || null;
}

// PokeAPI devuelve el JSON completo; se extraen solo los campos que se muestran.
function extraerDatos(datos) {
  return {
    id: datos.id,
    name: datos.name,
    height: datos.height,
    weight: datos.weight,
    types: datos.types.map((t) => t.type.name),
    abilities: datos.abilities.map((a) => a.ability.name),
    image: extraerImagen(datos),
    cry: extraerSonido(datos),
  };
}

function mostrar(texto, esError) {
  contenedor.textContent = texto; // textContent evita inyectar HTML
  contenedor.className = esError ? "error" : "";
}

function crearAviso(texto) {
  const p = document.createElement("p");
  p.className = "aviso";
  p.textContent = texto;
  return p;
}

// Muestra imagen y audio. Ambos campos pueden ser null en PokeAPI (p. ej. formas
// especiales), así que se muestra un aviso en lugar de un elemento roto.
function mostrarMedia(pokemon) {
  zonaMedia.replaceChildren();

  if (pokemon.image) {
    const img = document.createElement("img");
    img.alt = `Imagen de ${pokemon.name}`;
    img.addEventListener("error", () => {
      img.replaceWith(crearAviso("No se pudo cargar la imagen."));
    });
    img.src = pokemon.image;
    zonaMedia.appendChild(img);
  } else {
    zonaMedia.appendChild(crearAviso("Sin imagen disponible para este Pokémon."));
  }

  if (pokemon.cry) {
    const audio = document.createElement("audio");
    audio.controls = true; // sin autoplay: los navegadores lo bloquean y el usuario decide
    audio.preload = "none";
    audio.src = pokemon.cry;
    zonaMedia.appendChild(audio);
  } else {
    zonaMedia.appendChild(crearAviso("Sin sonido disponible para este Pokémon."));
  }
}

function consultarPokemon(identificador) {
  const url = construirUrl(identificador);
  console.log(`[POC] Consultando: ${url}`);
  zonaMedia.replaceChildren();
  mostrar("Consultando...", false);

  // Cadena de promesas:
  // 1) fetch() se resuelve al recibir cabeceras, aunque el estado sea 404/500.
  //    Por eso se valida response.ok y se lanza un Error: así el flujo pasa al .catch().
  // 2) response.json() también devuelve una promesa; se retorna para encadenarla.
  // 3) El último .then() recibe el JSON ya parseado y lo muestra.
  // 4) .catch() recibe tanto los Error lanzados arriba como los fallos de red (TypeError).
  fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status} al consultar '${identificador}'`);
      }
      return response.json();
    })
    .then((datos) => {
      const pokemon = extraerDatos(datos);
      console.log("[POC] Datos recibidos:", pokemon);
      mostrarMedia(pokemon);
      mostrar(
        [
          `ID: ${pokemon.id}`,
          `Nombre: ${pokemon.name}`,
          `Altura: ${pokemon.height}`,
          `Peso: ${pokemon.weight}`,
          `Tipos: ${pokemon.types.join(", ")}`,
          `Habilidades: ${pokemon.abilities.join(", ")}`,
        ].join("\n"),
        false
      );
    })
    .catch((error) => {
      console.error("[POC] Falló la consulta:", error);
      zonaMedia.replaceChildren();
      mostrar(`No se pudo completar la consulta: ${error.message}`, true);
    });
}

document.getElementById("btn-consultar").addEventListener("click", () => {
  consultarPokemon(campoPokemon.value);
});

document.getElementById("btn-error").addEventListener("click", () => {
  campoPokemon.value = POKEMON_INEXISTENTE;
  consultarPokemon(POKEMON_INEXISTENTE);
});