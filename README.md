# SInapsis — un gimnasio para la mente

**SI for the Real World.** El aula física entra a Sinapsis por dos lados:

- 🎙 **Voz.** El celular del maestro escucha la clase. Detecta qué se vio y las dudas del grupo, y atribuye cada participación por el nombre que dice el maestro, sin huella de voz.
- 📄 **Papel.** Fotos de las hojas escritas a mano. Sinapsis califica y detecta el *tipo* de error.

De ahí salen tres cosas:

- **Voz × Papel.** Cruce por alumno: domina, callado pero bien, parece que entiende y rezago oculto.
- **Misiones fuera de la pantalla.** Se arman con los intereses de cada niño: dinosaurios, futbol, planetas…
- **Papeleo listo.** Planeación semanal y reporte de rezago en Word, para que el maestro los revise y firme.

## Correr

```bash
npm install
cp .env.example .env.local   # pon ANTHROPIC_API_KEY y GEMINI_API_KEY
npm run dev
```

Páginas: `/` (panel), `/clase` (micrófono), `/revision` (hojas). Lee `AGENTS.md` antes de programar.
