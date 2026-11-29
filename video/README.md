# Video demo de Sinapsis

Pipeline determinista: `comp3/vision.html` define `renderAt(t)` (resortes de forma cerrada, sin timers); Playwright toma cada frame a 30 fps y ffmpeg los une.

```bash
cd video && npm install && npx playwright install chromium
node render6.mjs video video6_mudo.mp4        # imagen, ~4 min
python3 mezcla6.py                            # voz + música + efectos -> audio/mezcla6.wav
ffmpeg -i video6_mudo.mp4 -i audio/mezcla6.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -pix_fmt yuv420p -c:a aac -shortest sinapsis-vision.mp4
```

- Guion: `narracion6.json`. Voz ElevenLabs `CFNUvNr80GexCH1pyfTY` (`gen_voz6.py`; cambia la ruta de la llave por `ELEVENLABS_API_KEY`).
- Voz ya generada en `voz6/`, música y efectos en `audio/`.
- `render6.mjs` apunta a una ruta absoluta de Fedora: ajústala al clonar.
