/* Las verdades de «Regala una estrella» (1 ene 2027). Son frases de los devocionales de enero ya aprobadas por Juan.
   La persona escoge cómo está el otro; nunca redacta. Lo único que escribe es un nombre (Juan: nadie pone su propia
   interpretación con el sello de STARS). Solo se agregan al final: el orden viaja en los enlaces ya enviados. */
window.STARS_VERDADES = {
  lista: [
    ['Puedes tener miedo y correr hacia Dios al mismo tiempo.', 'Salmo 91:1–2'],
    ['Puedes cerrar los ojos. Dios se queda contigo.', 'Salmo 4:8'],
    ['Haz hoy lo que te toca. Dios se queda cuidando lo que tú no alcanzas.', 'Salmo 127:1–2'],
    ['Cuando no das más, Dios te lleva adonde tú no alcanzas a subir.', 'Salmo 61:1–4'],
    ['El que conoce cada estrella por su nombre también sabe dónde te duele.', 'Salmo 147:3–5'],
    ['Cuando ya no puedes levantar la cara, Dios te la levanta con cariño.', 'Salmo 3:3–5'],
    ['Dios no espera a que dejes de llorar para acercarse.', 'Salmo 34:17–18'],
    ['No hay hoyo tan hondo que Dios no alcance a oírte.', 'Salmo 40:1–3'],
    ['Dios ya sabe lo que escondes, y te está esperando para perdonarte.', 'Salmo 32:1–5'],
    ['Te volviste a caer, y Dios no te ha soltado.', 'Salmo 145:14–16'],
    ['Todavía es de noche, y Dios ya está contigo esperando la mañana.', 'Salmo 130:5–6'],
    ['No tienes que ver todo el camino. Vas con el que lo conoce.', 'Salmo 25:4–7'],
    ['Hoy no es un día más. Dios lo hizo, y te espera en él.', 'Salmo 118:24'],
    ['El que hizo el mar y los montes te lleva de Su mano.', 'Salmo 95:6–7'],
    ['Hasta aquí Dios te ha ayudado, y no te va a soltar ahora.', '1 Samuel 7:12'],
    ['Dios estuvo en tus primeros años y va a estar en tus canas.', 'Salmo 71:17–18']
  ],
  como: [['Con miedo', [0, 1]], ['Con cansancio', [2, 3]], ['Con una herida', [4, 5]], ['Con tristeza', [6, 7]], ['Con culpa', [8, 9]], ['En espera', [10, 11]], ['Con alegría', [12, 13]], ['Con gratitud', [14, 15]]],
  colores: ['#6CC0C4', '#A3CC74', '#E6B24C', '#98A3E6', '#FF7F57'],
  // Un nombre: máximo dos palabras, solo letras. Así no cabe una frase.
  nombre: function (t) { return String(t || '').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' -]/g, '').replace(/\s+/g, ' ').replace(/^ /, '').split(' ').slice(0, 2).join(' ').slice(0, 18); },
  tras: function (t) { return /^Dios\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
};
