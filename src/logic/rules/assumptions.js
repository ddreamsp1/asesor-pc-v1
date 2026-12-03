// Suposiciones que la app hace cuando el usuario no ha indicado un dato.

const ASSUMPTIONS = [
  {
    field: "goal",
    text: "No se indicó uso principal: se asume ofimática como base mínima."
  },
  {
    field: "wants_upgradable",
    text: "No se indicó si quieres ampliar en el futuro: se deja una base con ranuras libres."
  }
];

export function assumptionsFor(missing) {
  return ASSUMPTIONS.filter((assumption) => missing.includes(assumption.field)).map(
    (assumption) => assumption.text
  );
}
