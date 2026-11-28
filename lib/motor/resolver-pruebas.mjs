/**
 * Solo para pruebas con `node --test`: el código del motor importa sin extensión ("./problemas"),
 * como pide el `tsconfig` del proyecto (Next resuelve igual). Node no adivina extensiones, así que
 * este gancho prueba "<ruta>.ts" y "<ruta>/index.ts" para importaciones relativas sin extensión.
 * Las pruebas lo importan primero y cargan el motor con `await import(...)` para que el gancho
 * ya esté registrado. Requiere Node >= 22.15 (module.registerHooks).
 */
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    const relativa = specifier.startsWith("./") || specifier.startsWith("../");
    if (relativa && !/\.[cm]?[jt]sx?$/.test(specifier)) {
      for (const candidata of [`${specifier}.ts`, `${specifier}/index.ts`]) {
        try {
          return nextResolve(candidata, context);
        } catch {
          // sigue con la siguiente candidata
        }
      }
    }
    return nextResolve(specifier, context);
  },
});
