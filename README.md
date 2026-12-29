## Weather CLI APP

Aplicación de consola en Bun + TypeScript para consultar el clima actual por ciudad.

### Opciones (menú)

- 1. Clima de ciudad default
- 2. Clima de todas las ciudades (n)
- 3. Buscar y agregar ciudad
- 4. Eliminar ciudad
- 5. Establecer ciudad default
- 6. Ajustes (°C/°F)
- 7. Salir

## Stack

- Bun.js
- TypeScript
- Open-Meteo (sin API key)

## APIs

1. Geocoding (obtener coordenadas):
2. Forecast (clima actual):

```text
https://geocoding-api.open-meteo.com/v1/search?name=Ottawa&count=1&language=es&format=json
https://api.open-meteo.com/v1/forecast?latitude=45.41117&longitude=-75.69812&current=temperature_2m&temperature_unit=celsius
```

## Persistencia

Los datos locales se guardan en `weather-data.json` (raíz del proyecto, ignorado por git):

```json
{
  "defaultCity": null,
  "cities": [],
  "unit": "celsius"
}
```

## Comandos

```bash
bun install
bun run index.ts      # ejecutar
bun run typecheck     # verificar tipos
bun run build         # generar binario ./weather
```

### Ejemplo del menú

```bash
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
  1. Clima de ciudad default
  2. Clima de todas las ciudades (0)
  3. Buscar y agregar ciudad
  4. Eliminar ciudad
  5. Establecer ciudad default
  6. Ajustes (°C)
  7. Salir
════════════════════════════════════════
  Selecciona una opción:
```
