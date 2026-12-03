// Motor de reglas: cada regla declara cuándo aplica (`applies`) y qué mensaje emite (`message`).
// Para añadir una regla basta con añadir un objeto a la lista correspondiente; el motor no cambia.

export function evaluateRules(rules, context) {
  return rules
    .filter((rule) => rule.applies(context))
    .map((rule) => ({
      level: rule.level,
      code: rule.code,
      message: rule.message(context)
    }));
}
