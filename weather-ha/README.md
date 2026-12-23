# Weather Station Card

A Home Assistant Lovelace custom card that renders live personal weather station data — temperature, humidity, wind, pressure, precipitation, UV and solar radiation — in a compact, information-dense dashboard widget.

`HA Lovelace` · `Custom Card` · `EN · NL` · `Metric · Imperial`

---

## Features

| Feature | Description |
|---|---|
| 🌡️ Temperature panel | Large current reading with decimal, feels-like, condition icon, and a day low/high slider bar |
| 📊 Six metric tiles | Humidity, wind, pressure, precipitation, UV index, and solar radiation — each toggleable independently |
| 📈 Click to history | Tap any value to open HA's built-in 24-hour history graph for that entity |
| 🌤️ Forecast strip | Up to 10-day daily forecast with condition icon, high/low, and precipitation probability bar |
| 📉 Pressure trend | Automatically fetches 3-hour pressure history from HA to compute rising/falling/steady trend |
| 🏷️ Auto station name | Derives display name from sibling `_station_id` and `_neighborhood` sensors when `name` is omitted |
| 🖊️ Visual editor | Full Lovelace UI editor with entity pickers, tile toggles, language selector, and forecast controls |
| 📐 Responsive layout | Tile columns adapt automatically — 4 → 3 → 2 — as the card narrows, with a stacked temperature panel on mobile |
| 🌍 Multilingual | English and Dutch out of the box. All labels, condition names, and time-ago strings translate |
| 🔢 Metric & imperial | Auto-detected from entity `unit_of_measurement`. Switches pressure gauge scale and all unit labels |

---

## Requirements

- Home Assistant **2023.4** or later (uses `weather/subscribe_forecast` and `history/history_during_period` WebSocket APIs).
- At least the four **required** sensor entities: temperature, humidity, wind speed, and pressure.
- A `weather.*` entity for condition icons, day forecast, and low/high values (optional but recommended).
- No external dependencies — the card is a single self-contained `.js` file.

---

## Installation

**1. Copy the file** to your HA config's `www` folder:

```
config/www/weather-station-card.js
```

This makes the file available at `/local/weather-station-card.js`.

**2. Register as a Lovelace resource.** Go to *Settings → Dashboards → Resources* and add:

```
URL:  /local/weather-station-card.js
Type: JavaScript module
```

Or add it directly in `ui-lovelace.yaml`:

```yaml
resources:
  - url: /local/weather-station-card.js
    type: module
```

**3. Reload the browser** (hard refresh, Ctrl+Shift+R) so the new resource is picked up.

**4. Add the card** to a dashboard. In the UI editor, choose *Manual card* and paste your config, or use the visual editor which appears automatically.

> **Note:** After updating the `.js` file, always hard-refresh the browser. HA caches resources aggressively and a normal reload is not enough.

---

## Configuration

### Minimal example

Only the four required sensors are needed to get started:

```yaml
type: custom:weather-station-card
entities:
  temperature:  sensor.my_station_temperature
  humidity:     sensor.my_station_humidity
  wind_speed:   sensor.my_station_wind_speed
  pressure:     sensor.my_station_pressure
```

The card will display whatever it can from those four sensors. All other tiles that have no entity configured are hidden automatically.

### Full example

```yaml
type: custom:weather-station-card
name: IFREIL9 Freila          # omit to auto-derive from sibling sensors
language: nl                  # en | nl
weather: weather.ifreil9      # weather entity for condition + forecast
forecast_days: 5              # 0 = hide forecast, 1-10

entities:
  # Required
  temperature:        sensor.ifreil9_temperature
  humidity:           sensor.ifreil9_humidity
  wind_speed:         sensor.ifreil9_wind_speed
  pressure:           sensor.ifreil9_pressure
  # Optional
  dew_point:          sensor.ifreil9_dew_point
  wind_bearing:       sensor.ifreil9_wind_bearing
  wind_gust:          sensor.ifreil9_wind_gust
  precipitation:      sensor.ifreil9_precipitation
  precipitation_rate: sensor.ifreil9_precipitation_rate
  uv_index:           sensor.ifreil9_uv_index
  solar_radiation:    sensor.ifreil9_solar_radiation
  feels_like:         sensor.ifreil9_feels_like

tiles:
  humidity:        true
  wind:            true
  pressure:        true
  precipitation:   true
  uv_index:        true
  solar_radiation: false  # hide this tile
```

### Top-level options

| Key | Type | Default | Description |
|---|---|---|---|
| `name` | string | *auto* | Display name shown in the header. When omitted, auto-derived from sibling sensors — see [Station name](#station-name). |
| `language` | string | `en` | Interface language. Accepted values: `en` (English), `nl` (Dutch/Nederlands). |
| `weather` | entity id | — | A `weather.*` entity. Used for the condition icon and name, the daily forecast strip, and the day low/high temperature slider. |
| `forecast_days` | integer | `10` | Number of forecast days to show (1–10). Set to `0` to hide the forecast strip entirely. Has no effect if `weather` is not set. |
| `entities` | map | — | Map of sensor entity IDs — see [Entities](#entities). |
| `tiles` | map | all `true` | Per-tile visibility overrides — see [Tile visibility](#tile-visibility). |

### Entities

All keys go under the `entities:` map. The four **Required** entries must be present; everything else is optional — missing entities hide the corresponding value or sub-label in the card.

| Key | | Shown in | Notes |
|---|---|---|---|
| `temperature` | **Required** | Main temperature panel | Unit auto-detected (`°C` or `°F`). Also used to derive the station name and to read `last_changed` for the connection timestamp. |
| `humidity` | **Required** | Humidity tile | Drives the arc gauge. Expected unit: `%`. |
| `wind_speed` | **Required** | Wind tile — main value | Unit auto-detected (`km/h` or `mph`). |
| `pressure` | **Required** | Pressure tile — main value | Unit auto-detected (`hPa` or `inHg`). Also drives the needle gauge and 3-hour trend history fetch. |
| `dew_point` | Optional | Humidity tile — sub-label | |
| `wind_bearing` | Optional | Wind tile — compass needle + direction label | Expected unit: degrees (°). Without this, the compass needle stays at north and no direction label is shown. |
| `wind_gust` | Optional | Wind tile — Gusts sub-label | |
| `precipitation` | Optional | Precipitation tile — main value | Accumulated today. Unit: `mm` or `in`. |
| `precipitation_rate` | Optional | Precipitation tile — Rate sub-label | Unit: `mm/hr` or `in/hr`. |
| `uv_index` | Optional | UV Index tile | Drives the triangle visualization, level label, and protection advice. |
| `solar_radiation` | Optional | Solar tile — main value | Unit: `W/m²`. The sun icon brightness scales with current vs. peak-today radiation. |
| `feels_like` | Optional | Temperature panel — Feels like | |

### Tile visibility

The six metric tiles can be shown or hidden individually via the `tiles:` map. All tiles are visible by default; set a key to `false` to hide it.

```yaml
tiles:
  humidity:        true   # default
  wind:            true
  pressure:        true
  precipitation:   false  # hidden
  uv_index:        true
  solar_radiation: true
```

Tile visibility can also be toggled in the visual editor without editing YAML.

---

## Station name

The header displays the value of the `name` config key. When `name` is omitted or left blank, the card derives a name automatically by reading two sibling sensor entities.

Given a temperature entity of `sensor.ifreil9_temperature`, the card strips the last `_word` segment to form a prefix: `sensor.ifreil9`. It then reads:

| Entity | Example state | Used as |
|---|---|---|
| `{prefix}_station_id` | `IFREIL9` | Station identifier (first part of display name) |
| `{prefix}_neighborhood` | `Freila` | Location name (second part of display name) |

The resulting display name becomes **IFREIL9 Freila**. If either sensor is missing, only the available part is used. If neither exists, the card falls back to *Weather Station*.

> The visual editor's *Station name* field shows the auto-derived name as placeholder text, so you can see what will be used without setting it explicitly.

---

## Visual editor

The card ships a full `getConfigElement()` editor that appears automatically in the Lovelace UI editor. No YAML required for initial setup.

The editor exposes:

- **Station name** — free-text, placeholder shows the auto-derived name
- **Language** — dropdown: English / Nederlands
- **Forecast toggle** — show/hide the forecast strip
- **Weather entity** — filtered picker (`weather.*` domain)
- **Forecast days** — numeric field (1–10)
- **Sensor pickers** — one `ha-entity-picker` per entity key, filtered to `sensor.*` domain, required fields marked with \*
- **Tile toggles** — `ha-switch` for each of the six metric tiles

Every change fires a `config-changed` event immediately — the preview updates live as you type or pick.

---

## Click to history

Every primary value and most sub-values are interactive. Clicking them fires a `hass-more-info` event, which opens HA's native history dialog showing the last 24 hours for that sensor.

Clickable elements get a pointer cursor and a subtle opacity dip on hover. If the corresponding entity is not configured, the click does nothing.

| Element | Entity opened |
|---|---|
| Temperature digits | `entities.temperature` |
| Feels like | `entities.feels_like` |
| Humidity % | `entities.humidity` |
| Dew point | `entities.dew_point` |
| Wind speed | `entities.wind_speed` |
| Gusts | `entities.wind_gust` |
| Pressure | `entities.pressure` |
| Precipitation total | `entities.precipitation` |
| Precipitation rate | `entities.precipitation_rate` |
| UV index | `entities.uv_index` |
| Solar radiation | `entities.solar_radiation` |

---

## Forecast

When a `weather` entity is configured and `forecast_days` is greater than 0, the card subscribes to the `weather/subscribe_forecast` WebSocket message (*daily* type) and renders a horizontal strip of day cards below the metric grid.

Each forecast card shows:

- Day abbreviation (or *TODAY* for the first entry)
- Short date (e.g. *24 dec*)
- Condition icon (emoji)
- High / low temperatures
- Precipitation probability percentage with a small bar

The first entry (today) is highlighted with a blue border. Set `forecast_days: 0` or toggle the switch in the visual editor to hide the strip.

> **Note:** The `weather/subscribe_forecast` API was introduced in HA 2023.3. On older installations the forecast strip will simply not appear.

---

## Pressure trend

The pressure tile shows a rising ▲ / falling ▼ / steady trend label alongside a 3-hour delta value. This is computed by the card itself, not read from a sensor:

1. On each `hass` update, if more than 15 minutes have passed since the last fetch, the card calls `history/history_during_period` for the pressure entity, requesting the last 4 hours.
2. It finds the reading closest to exactly 3 hours ago.
3. It subtracts that value from the current reading. A delta > 0.3 is *Rising*, < −0.3 is *Falling*, otherwise *Steady*.

The needle on the semicircular gauge rotates between the low and high ends of the scale (960–1060 hPa / 28.4–31.3 inHg).

---

## Units

The card auto-detects metric vs imperial from the `unit_of_measurement` attribute of the pressure or temperature entity. No manual configuration is needed.

| Measurement | Metric | Imperial |
|---|---|---|
| Temperature | °C | °F |
| Wind speed | km/h | mph |
| Pressure | hPa · scale 960–1060 | inHg · scale 28.4–31.3 |
| Precipitation | mm · mm/hr | in · in/hr |

---

## Languages

Set `language: nl` for Dutch. The default is `en` (English). Changing the language in the visual editor rebuilds the shadow DOM and re-renders the full card.

Translated strings include: all tile labels, sub-labels, condition names, pressure trend words, UV level names, UV protection advice, the forecast title and "TODAY" label, and time-ago strings (*just now*, *X min ago*, *Xh ago*).

| Code | Language | Locale used for dates |
|---|---|---|
| `en` | English | `en-US` |
| `nl` | Nederlands (Dutch) | `nl-NL` |

---

## Responsive layout

The card uses `container-type: inline-size` so breakpoints respond to the card's own width, not the browser viewport.

| Card width | Temperature panel | Metric grid |
|---|---|---|
| > 720px | Fixed 210px column, side by side with the grid | `auto-fill`, min 130px per tile |
| 560 – 720px | Full width, temperature left / condition right | 4 equal columns |
| 460 – 560px | Full width, temperature left / condition right | 3 equal columns |
| < 460px | Full width, temperature left / condition right | 2 equal columns · temperature font reduced |

The default Lovelace grid size is set to **4 columns × 9 rows** (`min_rows: 7, min_columns: 4`), but the card works at any size the dashboard grid allows.
