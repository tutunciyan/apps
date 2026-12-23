// weather-station-card — Home Assistant Lovelace custom card
// Reads live data from HA sensor entities; forecast from a weather.* entity.
// Register in Lovelace resources as type: module, url: /local/weather-station-card.js

(function () {
  'use strict';

  // ── HA condition → icon ───────────────────────────────────────────────────
  const HA_ICONS = {
    'clear-night':     '🌙',
    'cloudy':          '☁️',
    'exceptional':     '⚡',
    'fog':             '🌫️',
    'hail':            '🌨',
    'lightning':       '⚡',
    'lightning-rainy': '⛈',
    'partlycloudy':    '⛅',
    'pouring':         '🌧',
    'rainy':           '🌦',
    'snowy':           '❄️',
    'snowy-rainy':     '🌨',
    'sunny':           '☀️',
    'windy':           '💨',
    'windy-variant':   '💨',
  };

  // ── Translations ──────────────────────────────────────────────────────────
  const I18N = {
    en: {
      locale:       'en-US',
      // Tile labels
      tHumidity:    'Humidity',
      tWind:        'Wind',
      tPressure:    'Pressure',
      tPrecip:      'Precipitation',
      tUvIndex:     'UV Index',
      tSolar:       'Solar',
      // Sub-labels
      slDewPoint:   'Dew Point',
      slGusts:      'Gusts',
      slPeak:       'Peak',
      slTrend:      'Trend',
      sl3hr:        '3-HR Δ',
      slRate:       'Rate',
      sl7Day:       '7-Day',
      slProtection: 'Protection',
      slPeakToday:  'Peak Today',
      slToday:      'Today',
      // Temp panel
      feelsLike:    'Feels Like',
      low:          'LOW',
      high:         'HIGH',
      // Status
      connected:    'CONNECTED',
      // Pressure trend keys
      pRising:  'Rising',
      pFalling: 'Falling',
      pSteady:  'Steady',
      // UV levels
      uvExtreme:  'Extreme',
      uvVeryHigh: 'Very High',
      uvHigh:     'High',
      uvModerate: 'Moderate',
      uvLow:      'Low',
      uvNone:     'None',
      // UV protection
      uvPrExtreme:  'SPF 50+, avoid sun',
      uvPrVeryHigh: 'SPF 50+, avoid 10am–4pm',
      uvPrHigh:     'SPF 30+, seek shade',
      uvPrModerate: 'SPF 15+ recommended',
      uvPrLow:      'No protection needed',
      uvPrNone:     'No protection needed',
      // Forecast
      fTitle:  n  => `${n}-Day Forecast`,
      fToday:  'TODAY',
      // Time-ago
      justNow: 'just now',
      secAgo:  s  => `${s} sec ago`,
      minAgo:  m  => `${m} min ago`,
      hAgo:    h  => `${h}h ago`,
      // Error
      unavailable: e => `⚠ Unavailable: ${e}`,
      // Conditions
      conditions: {
        'clear-night':     'Clear Night',
        'cloudy':          'Cloudy',
        'exceptional':     'Exceptional',
        'fog':             'Fog',
        'hail':            'Hail',
        'lightning':       'Lightning',
        'lightning-rainy': 'Thunderstorm',
        'partlycloudy':    'Partly Cloudy',
        'pouring':         'Heavy Rain',
        'rainy':           'Rainy',
        'snowy':           'Snowy',
        'snowy-rainy':     'Sleet',
        'sunny':           'Sunny',
        'windy':           'Windy',
        'windy-variant':   'Windy',
      },
    },
    nl: {
      locale:       'nl-NL',
      tHumidity:    'Vochtigheid',
      tWind:        'Wind',
      tPressure:    'Luchtdruk',
      tPrecip:      'Neerslag',
      tUvIndex:     'UV Index',
      tSolar:       'Straling',
      slDewPoint:   'Dauwpunt',
      slGusts:      'Windstoten',
      slPeak:       'Piek',
      slTrend:      'Trend',
      sl3hr:        '3-UUR Δ',
      slRate:       'Intensiteit',
      sl7Day:       '7-Daags',
      slProtection: 'Bescherming',
      slPeakToday:  'Piek vandaag',
      slToday:      'Vandaag',
      feelsLike:    'Voelt als',
      low:          'MIN',
      high:         'MAX',
      connected:    'VERBONDEN',
      pRising:  'Stijgend',
      pFalling: 'Dalend',
      pSteady:  'Stabiel',
      uvExtreme:  'Extreem',
      uvVeryHigh: 'Zeer Hoog',
      uvHigh:     'Hoog',
      uvModerate: 'Matig',
      uvLow:      'Laag',
      uvNone:     'Geen',
      uvPrExtreme:  'Factor 50+, vermijd zon',
      uvPrVeryHigh: 'Factor 50+, vermijd 10u–16u',
      uvPrHigh:     'Factor 30+, zoek schaduw',
      uvPrModerate: 'Factor 15+ aanbevolen',
      uvPrLow:      'Geen bescherming nodig',
      uvPrNone:     'Geen bescherming nodig',
      fTitle:  n  => `${n}-Daagse Verwachting`,
      fToday:  'VANDAAG',
      justNow: 'zojuist',
      secAgo:  s  => `${s} sec geleden`,
      minAgo:  m  => `${m} min geleden`,
      hAgo:    h  => `${h}u geleden`,
      unavailable: e => `⚠ Niet beschikbaar: ${e}`,
      conditions: {
        'clear-night':     'Heldere nacht',
        'cloudy':          'Bewolkt',
        'exceptional':     'Exceptioneel',
        'fog':             'Mist',
        'hail':            'Hagel',
        'lightning':       'Onweer',
        'lightning-rainy': 'Onweer met regen',
        'partlycloudy':    'Gedeeltelijk bewolkt',
        'pouring':         'Zware regen',
        'rainy':           'Regenachtig',
        'snowy':           'Sneeuw',
        'snowy-rainy':     'IJzel',
        'sunny':           'Zonnig',
        'windy':           'Winderig',
        'windy-variant':   'Winderig',
      },
    },
  };

  // ── Entity field descriptors (used by the visual editor) ──────────────────
  const ENTITY_FIELDS = [
    { key: 'temperature',        label: 'Temperature',          required: true },
    { key: 'humidity',           label: 'Humidity',             required: true },
    { key: 'dew_point',          label: 'Dew Point'                           },
    { key: 'wind_speed',         label: 'Wind Speed',           required: true },
    { key: 'wind_bearing',       label: 'Wind Bearing (°)'                    },
    { key: 'wind_gust',          label: 'Wind Gust'                           },
    { key: 'pressure',           label: 'Pressure',             required: true },
    { key: 'precipitation',      label: 'Precipitation Today'                 },
    { key: 'precipitation_rate', label: 'Precipitation Rate'                  },
    { key: 'uv_index',           label: 'UV Index'                            },
    { key: 'solar_radiation',    label: 'Solar Radiation'                     },
    { key: 'feels_like',         label: 'Feels Like'                          },
  ];

  // Keys for the 6 toggleable metric tiles
  const TILE_KEYS = ['humidity', 'wind', 'pressure', 'precipitation', 'uv_index', 'solar_radiation'];
  const TILE_LABELS = {
    humidity:        'Humidity',
    wind:            'Wind',
    pressure:        'Pressure',
    precipitation:   'Precipitation',
    uv_index:        'UV Index',
    solar_radiation: 'Solar Radiation',
  };

  // ── Helpers ───────────────────────────────────────────────────────────────

  function autoName(hass, config) {
    const tempId = config?.entities?.temperature;
    if (!tempId || !hass) return 'Weather Station';
    const prefix       = tempId.replace(/_[^_]+$/, '');
    const stationId    = hass.states[`${prefix}_station_id`]?.state;
    const neighborhood = hass.states[`${prefix}_neighborhood`]?.state;
    if (stationId && neighborhood) return `${stationId} ${neighborhood}`;
    if (stationId) return stationId;
    return 'Weather Station';
  }

  const DIRS = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  const dirOf = d => DIRS[Math.round(d / 22.5) % 16];
  const f1    = v => (v != null && !isNaN(+v)) ? (+v).toFixed(1)           : '—';
  const f0    = v => (v != null && !isNaN(+v)) ? Math.round(+v).toString() : '—';

  function uvInfo(u) {
    if (u >= 11) return { lvKey: 'uvExtreme',  col: '#c040c0', prKey: 'uvPrExtreme' };
    if (u >=  8) return { lvKey: 'uvVeryHigh', col: '#c040c0', prKey: 'uvPrVeryHigh' };
    if (u >=  6) return { lvKey: 'uvHigh',     col: '#f06030', prKey: 'uvPrHigh' };
    if (u >=  3) return { lvKey: 'uvModerate', col: '#f0c030', prKey: 'uvPrModerate' };
    if (u >=  1) return { lvKey: 'uvLow',      col: 'var(--green)', prKey: 'uvPrLow' };
    return             { lvKey: 'uvNone',      col: 'var(--green)', prKey: 'uvPrNone' };
  }

  function presAngle(p, isM) {
    const lo = isM ? 960 : 28.4, hi = isM ? 1060 : 31.3;
    return Math.max(-90, Math.min(90, (p - lo) / (hi - lo) * 180 - 90));
  }
  const presLabels = isM => isM ? ['960', '1060'] : ['28.4', '31.3'];

  // ── Shadow DOM styles ─────────────────────────────────────────────────────
  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;700&display=swap');

    :host {
      --bg:     var(--ha-card-background, var(--card-background-color, #141418));
      --card:   var(--secondary-background-color, #1c1c22);
      --fg:     var(--primary-text-color, #e2e2ec);
      --muted:  var(--secondary-text-color, #80809a);
      --dim:    var(--disabled-text-color, #48485a);
      --border: var(--divider-color, #28283a);
      --amber:  var(--warning-color, #e8a030);
      --blue:   var(--info-color, #4ab4da);
      --green:  var(--success-color, #42c842);
      --red:    var(--error-color, #e84848);
      display: block;
      background: var(--bg);
      color: var(--fg);
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 12px;
      line-height: 1.35;
      border-radius: var(--ha-card-border-radius, 10px);
      padding: 8px 10px 10px;
      container-type: inline-size;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    /* HEADER */
    .hdr { display:flex; align-items:center; gap:10px; padding-block:7px; border-bottom:1px solid var(--border); flex-wrap:wrap; }
    .logo { display:flex; align-items:center; gap:7px; flex-shrink:0; }
    .lmark { width:30px; height:30px; border-radius:7px; background:linear-gradient(135deg,#1a6fa8,#2a9fd8); display:flex; align-items:center; justify-content:center; font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:13px; color:#fff; }
    .lname .w { font-family:'Space Grotesk',sans-serif; font-size:14px; font-weight:700; letter-spacing:-.3px; }
    .lname .s { font-size:8px; font-weight:500; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
    .stn { flex:1; min-width:0; }
    .stn-id { font-family:'Space Grotesk',sans-serif; font-size:17px; font-weight:600; display:flex; align-items:center; gap:5px; }
    .stn-meta { display:flex; gap:8px; align-items:center; flex-wrap:wrap; font-size:10px; color:var(--muted); margin-top:1px; }
    .dot { width:6px; height:6px; border-radius:50%; flex-shrink:0; }
    .dot.on  { background:var(--green); box-shadow:0 0 4px var(--green); }
    .dot.off { background:var(--dim); }
    .hdr-r { display:flex; align-items:center; gap:8px; flex-shrink:0; }
    .clock { font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:300; font-variant-numeric:tabular-nums; letter-spacing:-.5px; text-align:right; }
    .clock sup { font-size:10px; font-weight:500; vertical-align:super; letter-spacing:0; }
    .cdate { font-size:10px; color:var(--muted); text-align:right; margin-top:1px; }

    /* ERROR BAR */
    .errbar { display:none; background:rgba(232,72,72,.1); border:1px solid rgba(232,72,72,.25); border-radius:5px; padding:5px 10px; font-size:11px; color:#f09090; margin-block:5px; }

    /* MAIN */
    .main { display:flex; gap:7px; padding-block:7px; align-items:start; }

    /* Temp panel */
    .tp { flex:0 0 210px; }
    .tdisp { display:flex; align-items:flex-start; }
    .tint { font-family:'Space Grotesk',sans-serif; font-size:88px; font-weight:700; line-height:.88; color:var(--amber); font-variant-numeric:tabular-nums; letter-spacing:-4px; }
    .tsuf { display:flex; flex-direction:column; padding-top:4px; min-height:76px; }
    .tunit { font-family:'Space Grotesk',sans-serif; font-size:20px; font-weight:300; color:var(--fg); margin-left:2px; }
    .tspc { flex:1; }
    .tdec { font-family:'Space Grotesk',sans-serif; font-size:36px; font-weight:700; color:var(--amber); font-variant-numeric:tabular-nums; letter-spacing:-1px; line-height:1; }
    .tfl { font-size:11px; color:var(--muted); margin-top:5px; }
    .cond { display:flex; align-items:center; gap:7px; margin-top:9px; }
    .cicon { font-size:30px; flex-shrink:0; line-height:1; }
    .cname { font-family:'Space Grotesk',sans-serif; font-size:15px; font-weight:500; }
    .cdesc { font-size:11px; color:var(--muted); line-height:1.4; margin-top:2px; max-width:140px; }
    .lohi { margin-top:12px; }
    .lohi-lbl { display:flex; justify-content:space-between; font-size:10px; color:var(--muted); margin-bottom:5px; }
    .lohi-lbl strong { color:var(--fg); font-weight:600; }
    .sltrack { height:5px; border-radius:3px; background:linear-gradient(to right,#3878d8 0%,#4ab4da 22%,#42c842 44%,#d8a030 68%,#e05828 100%); position:relative; }
    .slthumb { width:11px; height:11px; background:var(--amber); border-radius:50%; position:absolute; top:50%; transform:translate(-50%,-50%); border:2px solid var(--bg); box-shadow:0 0 5px rgba(232,160,48,.5); }

    /* Metric grid */
    .mgrid { flex:1; min-width:0; display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:5px; overflow:hidden; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:7px; padding:9px 10px; }
    .clabel { font-size:9px; font-weight:600; letter-spacing:.1em; color:var(--muted); text-transform:uppercase; margin-bottom:6px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .bval { font-family:'Space Grotesk',sans-serif; font-size:34px; font-weight:700; line-height:1; font-variant-numeric:tabular-nums; }
    .bunit { font-size:13px; font-weight:300; color:var(--muted); }
    .sl { font-size:9px; text-transform:uppercase; letter-spacing:.07em; color:var(--muted); margin-top:6px; margin-bottom:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .sv { font-family:'Space Grotesk',sans-serif; font-size:14px; font-variant-numeric:tabular-nums; }
    .sv small { font-size:10px; color:var(--muted); white-space:nowrap; }
    .r2 { display:flex; justify-content:space-between; gap:5px; margin-top:6px; }
    .ci { display:flex; align-items:flex-start; justify-content:space-between; gap:6px; overflow:hidden; }
    .ci > div { flex:1; min-width:0; overflow:hidden; }
    .ci > svg { flex-shrink:0; }

    /* FORECAST */
    .fcast { border-top:1px solid var(--border); padding-block:8px; margin-bottom:4px; }
    .ftitle { font-size:9px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); margin-bottom:7px; }
    .frow { display:grid; grid-template-columns:repeat(auto-fill,minmax(58px,1fr)); gap:4px; }
    .fc { background:var(--card); border:1px solid var(--border); border-radius:6px; padding:6px 5px; text-align:center; }
    .fc.td { border-color:var(--blue); background:rgba(74,180,218,.07); }
    .fcd { font-size:9px; font-weight:700; text-transform:uppercase; letter-spacing:.04em; color:var(--blue); }
    .fcdt { font-size:9px; color:var(--muted); }
    .fcic { font-size:20px; margin:3px 0 2px; line-height:1; }
    .fct { font-size:11px; font-variant-numeric:tabular-nums; }
    .fchi { color:var(--fg); font-weight:500; }
    .fclo { color:var(--muted); }
    .fcp { font-size:9px; color:var(--blue); margin-top:2px; }
    .fcbar { height:2px; background:var(--border); border-radius:1px; margin-top:3px; overflow:hidden; }
    .fcbf { height:100%; background:var(--blue); border-radius:1px; }

    @container (max-width:720px) {
      .main { flex-direction:column; }
      .tp { flex:none; width:100%; display:grid; grid-template-columns:auto 1fr; column-gap:14px; }
      .tdisp { grid-column:1; grid-row:1; }
      .tfl   { grid-column:1; grid-row:2; align-self:start; }
      .cond  { grid-column:2; grid-row:1 / span 2; align-self:center; }
      .lohi  { grid-column:1 / -1; grid-row:3; }
      .mgrid { grid-template-columns:repeat(4,minmax(0,1fr)); }
    }
    @container (max-width:560px) {
      .mgrid { grid-template-columns:repeat(3,minmax(0,1fr)); }
    }
    @container (max-width:460px) {
      .mgrid { grid-template-columns:repeat(2,minmax(0,1fr)); }
      .tint { font-size:72px; }
    }
    .h { display:none !important; }

    [data-hist] { cursor:pointer; }
    [data-hist]:hover { opacity:.72; transition:opacity .12s; }
  `;

  // ── HTML template (language-aware) ────────────────────────────────────────
  function buildTemplate(tr) {
    return `
    <div class="hdr">
      <div class="logo">
        <div class="lmark">ws</div>
        <div class="lname">
          <div class="w" id="stnId">Weather Station</div>
        </div>
      </div>
      <div class="stn">
        <div class="stn-meta">
          <span class="dot off" id="connDot"></span>
          <span id="connTxt">—</span>
          <span id="obsAgo"></span>
        </div>
      </div>
      <div class="hdr-r">
        <div>
          <div class="clock" id="clock"></div>
          <div class="cdate" id="cdate"></div>
        </div>
      </div>
    </div>

    <div class="errbar" id="errBar"></div>

    <div id="dash">
      <div class="main">

        <!-- Temp panel -->
        <div class="tp">
          <div class="tdisp" data-hist="temperature">
            <div class="tint" id="tInt">—</div>
            <div class="tsuf">
              <div class="tunit" id="tUnit">°C</div>
              <div class="tspc"></div>
              <div class="tdec" id="tDec"></div>
            </div>
          </div>
          <div class="tfl" data-hist="feels_like">${tr.feelsLike} <span id="tFl">—</span>°</div>
          <div class="cond">
            <div class="cicon" id="cIcon">🌡️</div>
            <div>
              <div class="cname" id="cName">—</div>
              <div class="cdesc" id="cDesc"></div>
            </div>
          </div>
          <div class="lohi">
            <div class="lohi-lbl">
              <span>${tr.low} <strong id="tLo">—</strong></span>
              <span>${tr.high} <strong id="tHi">—</strong></span>
            </div>
            <div class="sltrack"><div class="slthumb" id="thumb" style="left:50%"></div></div>
          </div>
        </div>

        <!-- Metrics grid -->
        <div class="mgrid">

          <div class="card" id="tile-humidity">
            <div class="clabel">${tr.tHumidity}</div>
            <div class="ci">
              <div>
                <div class="bval" data-hist="humidity"><span id="vHum">—</span><span class="bunit">%</span></div>
                <div class="sl">${tr.slDewPoint}</div>
                <div class="sv" data-hist="dew_point"><span id="vDew">—</span>°</div>
              </div>
              <svg width="48" height="48" viewBox="0 0 68 68" aria-hidden="true">
                <circle cx="34" cy="34" r="27" fill="none" stroke="#24243a" stroke-width="6"/>
                <circle id="hArc" cx="34" cy="34" r="27" fill="none" stroke="var(--blue)" stroke-width="6"
                  stroke-linecap="round" transform="rotate(-90 34 34)"
                  stroke-dasharray="169.6" stroke-dashoffset="169.6"/>
              </svg>
            </div>
          </div>

          <div class="card" id="tile-wind">
            <div class="clabel">${tr.tWind}</div>
            <div class="ci">
              <div>
                <div class="bval" style="font-size:28px" data-hist="wind_speed">
                  <span id="vWind">—</span><span class="bunit" style="font-size:11px" id="vWindU"> km/h</span>
                </div>
                <div style="font-size:10px;color:var(--muted);margin-top:1px">
                  <span id="vWDir">—</span> · <span id="vWDeg">—</span>°
                </div>
                <div class="r2">
                  <div>
                    <div class="sl">${tr.slGusts}</div>
                    <div class="sv" data-hist="wind_gust"><span id="vGust">—</span><small id="vGustU"> km/h</small></div>
                  </div>
                  <div>
                    <div class="sl">${tr.slPeak}</div>
                    <div class="sv"><span id="vWPk">—</span><small id="vWPkU"> km/h</small></div>
                  </div>
                </div>
              </div>
              <svg width="48" height="48" viewBox="0 0 68 68" aria-hidden="true">
                <circle cx="34" cy="34" r="30" fill="#18181f" stroke="#24243a" stroke-width="1.5"/>
                <circle cx="34" cy="34" r="21" fill="none" stroke="#20202e" stroke-width="1"/>
                <text x="34" y="11" text-anchor="middle" fill="var(--dim)" font-size="8.5" font-family="Inter,sans-serif">N</text>
                <text x="34" y="61" text-anchor="middle" fill="var(--dim)" font-size="8.5" font-family="Inter,sans-serif">S</text>
                <text x="8"  y="37" text-anchor="middle" fill="var(--dim)" font-size="8.5" font-family="Inter,sans-serif">W</text>
                <text x="60" y="37" text-anchor="middle" fill="var(--dim)" font-size="8.5" font-family="Inter,sans-serif">E</text>
                <g id="wNeedle" transform="rotate(0 34 34)">
                  <polygon points="34,7 30,30 34,27 38,30" fill="var(--amber)"/>
                  <polygon points="34,61 30,38 34,41 38,38" fill="#404050"/>
                </g>
              </svg>
            </div>
          </div>

          <div class="card" id="tile-pressure">
            <div class="clabel">${tr.tPressure}</div>
            <div class="ci" style="align-items:start">
              <div style="flex:1">
                <div class="bval" style="font-size:26px" data-hist="pressure">
                  <span id="vPres">—</span><span class="bunit" style="font-size:11px" id="vPresU"> hPa</span>
                </div>
                <div class="r2" style="margin-top:8px">
                  <div>
                    <div class="sl">${tr.slTrend}</div>
                    <div class="sv" style="font-size:13px;display:flex;align-items:center;gap:2px">
                      <span id="vPArrow" style="color:var(--blue)">—</span><span id="vPTrend">—</span>
                    </div>
                  </div>
                  <div>
                    <div class="sl">${tr.sl3hr}</div>
                    <div class="sv" style="font-size:12px"><span id="vPCh">—</span><small id="vPChU"> hPa</small></div>
                  </div>
                </div>
              </div>
              <svg width="50" height="38" viewBox="0 0 66 50" aria-hidden="true">
                <path d="M5,44 A28,28 0 0,1 61,44" fill="none" stroke="#24243a" stroke-width="5" stroke-linecap="round"/>
                <path d="M5,44 A28,28 0 0,1 61,44" fill="none" stroke="#d05830" stroke-width="5" stroke-linecap="round" stroke-dasharray="88" stroke-dashoffset="20"/>
                <line id="pNeedle" x1="33" y1="44" x2="33" y2="18" stroke="#f04030" stroke-width="2.5" stroke-linecap="round" transform="rotate(0 33 44)"/>
                <circle cx="33" cy="44" r="3" fill="#888"/>
                <text id="pLo" x="3"  y="50" fill="var(--dim)" font-size="7" font-family="Inter,sans-serif">960</text>
                <text id="pHi" x="51" y="50" fill="var(--dim)" font-size="7" font-family="Inter,sans-serif">1060</text>
              </svg>
            </div>
          </div>

          <div class="card" id="tile-precipitation">
            <div class="clabel">${tr.tPrecip}</div>
            <div class="ci">
              <div>
                <div class="bval" data-hist="precipitation"><span id="vPrec">—</span><span class="bunit" id="vPrecU">mm</span></div>
                <div style="font-size:10px;color:var(--muted);margin-top:1px">${tr.slToday}</div>
                <div class="r2">
                  <div>
                    <div class="sl">${tr.slRate}</div>
                    <div class="sv" data-hist="precipitation_rate"><span id="vRate">—</span><small id="vRateU"> mm/hr</small></div>
                  </div>
                  <div>
                    <div class="sl">${tr.sl7Day}</div>
                    <div class="sv"><span id="v7d">—</span><small id="v7dU"> mm</small></div>
                  </div>
                </div>
              </div>
              <svg width="26" height="58" viewBox="0 0 36 78" aria-hidden="true">
                <rect x="10" y="6" width="16" height="56" rx="2" fill="none" stroke="#303048" stroke-width="1.5"/>
                <rect id="rCol" x="12" y="61" width="12" height="0" fill="var(--blue)" rx="1"/>
                <line x1="10" y1="62" x2="26" y2="62" stroke="#303048" stroke-width="1"/>
                <line x1="10" y1="48" x2="18" y2="48" stroke="#303048" stroke-width="1"/>
                <line x1="10" y1="34" x2="18" y2="34" stroke="#303048" stroke-width="1"/>
                <line x1="10" y1="20" x2="26" y2="20" stroke="#303048" stroke-width="1"/>
              </svg>
            </div>
          </div>

          <div class="card" id="tile-uv-index">
            <div class="clabel">${tr.tUvIndex}</div>
            <div class="ci">
              <div>
                <div class="bval" data-hist="uv_index"><span id="vUV">—</span></div>
                <div id="vUVLv" style="font-size:12px;font-weight:500;color:var(--green);margin-top:2px">—</div>
                <div class="sl" style="margin-top:7px">${tr.slProtection}</div>
                <div id="vUVPr" style="font-size:10px;color:var(--muted);white-space:nowrap">—</div>
              </div>
              <svg width="42" height="50" viewBox="0 0 58 68" aria-hidden="true">
                <polygon points="29,5 1,63 57,63" fill="#1a1a26" stroke="#28283a" stroke-width="1.5"/>
                <polygon id="uvL"  points="1,63  57,63 41,51 17,51" fill="#42c842" opacity="0"/>
                <polygon id="uvM"  points="17,51 41,51 37,39 21,39" fill="#f0c030" opacity="0"/>
                <polygon id="uvH"  points="21,39 37,39 33,27 25,27" fill="#f06030" opacity="0"/>
                <polygon id="uvVH" points="25,27 33,27 31,16 27,16" fill="#c040c0" opacity="0"/>
                <polygon id="uvX"  points="27,16 31,16 29,5"         fill="#c040c0" opacity="0"/>
                <polygon points="29,5 1,63 57,63" fill="none" stroke="#28283a" stroke-width="1.5"/>
              </svg>
            </div>
          </div>

          <div class="card" id="tile-solar-radiation">
            <div class="clabel">${tr.tSolar}</div>
            <div class="ci">
              <div>
                <div class="bval" style="font-size:26px" data-hist="solar_radiation">
                  <span id="vSol">—</span><span class="bunit" style="font-size:10px"> W/m²</span>
                </div>
                <div class="sl" style="margin-top:8px">${tr.slPeakToday}</div>
                <div class="sv"><span id="vSolPk">—</span><small> W/m²</small></div>
              </div>
              <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true">
                <g id="sRays" stroke="#888" stroke-width="2.5" stroke-linecap="round" opacity="0.25">
                  <line x1="32" y1="4"  x2="32" y2="11"/>
                  <line x1="32" y1="53" x2="32" y2="60"/>
                  <line x1="4"  y1="32" x2="11" y2="32"/>
                  <line x1="53" y1="32" x2="60" y2="32"/>
                  <line x1="12" y1="12" x2="17" y2="17"/>
                  <line x1="47" y1="47" x2="52" y2="52"/>
                  <line x1="52" y1="12" x2="47" y2="17"/>
                  <line x1="17" y1="47" x2="12" y2="52"/>
                </g>
                <circle id="sDisc" cx="32" cy="32" r="16" fill="#888" opacity="0.25"/>
              </svg>
            </div>
          </div>

        </div><!-- /mgrid -->
      </div><!-- /main -->

      <div class="fcast h" id="fcastEl">
        <div class="ftitle" id="fcastTitle">Forecast</div>
        <div class="frow" id="fRow"></div>
      </div>
    </div><!-- /dash -->`;
  }

  // ── Card class ────────────────────────────────────────────────────────────
  class WeatherStationCard extends HTMLElement {
    static getConfigElement() {
      return document.createElement('weather-station-card-editor');
    }
    static getStubConfig() {
      return { name: '', entities: {}, weather: '', forecast_days: 10, language: 'en', tiles: {} };
    }
    static getGridOptions() {
      return { columns: 4, rows: 9, min_rows: 7, min_columns: 4 };
    }

    constructor() {
      super();
      this._hass                 = null;
      this._config               = null;
      this._forecast             = null;
      this._forecastUnsub        = null;
      this._pressureTrend        = { key: 'pSteady', ch: null };
      this._pressureHistFetchedAt = 0;
      this._pressureHistFetching  = false;
      this._clockTimer           = null;
      this._peakWind             = 0;
      this._peakSolar            = 0;
      this._peakDate             = '';
    }

    // ── HA lifecycle ──────────────────────────────────────────────────────

    setConfig(config) {
      if (!config.entities) throw new Error('weather-station-card: "entities" is required');
      const prevLang    = this._config?.language ?? 'en';
      const prevWeather = this._config?.weather;
      this._config = { forecast_days: 10, language: 'en', tiles: {}, ...config };
      const newLang = this._config.language;

      if (this._forecastUnsub && prevWeather !== this._config.weather) {
        this._forecastUnsub();
        this._forecastUnsub = null;
        this._forecast = null;
      }

      const tr = I18N[newLang] ?? I18N.en;
      if (!this.shadowRoot) {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `<style>${STYLES}</style>${buildTemplate(tr)}`;
        this._startClock();
        this.shadowRoot.addEventListener('click', e => {
          const el = e.target.closest('[data-hist]');
          if (!el) return;
          const entityId = this._config?.entities?.[el.dataset.hist];
          if (!entityId) return;
          this.dispatchEvent(new CustomEvent('hass-more-info', {
            detail: { entityId },
            bubbles: true,
            composed: true,
          }));
        });
      } else if (prevLang !== newLang) {
        clearInterval(this._clockTimer);
        this.shadowRoot.innerHTML = `<style>${STYLES}</style>${buildTemplate(tr)}`;
        this._startClock();
        if (this._forecast) this._renderForecast(this._forecast);
      }
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._config) return;
      this._render();
      this._maybeFetchForecast();
      this._maybeFetchPressureHistory();
    }

    getCardSize() { return 6; }

    disconnectedCallback() {
      clearInterval(this._clockTimer);
      if (this._forecastUnsub) { this._forecastUnsub(); this._forecastUnsub = null; }
    }

    // ── DOM helpers ───────────────────────────────────────────────────────

    _$(id)       { return this.shadowRoot?.getElementById(id); }
    _st(id, v)   { const e = this._$(id); if (e) e.textContent = v; }
    _t(key)      { const l = this._config?.language ?? 'en'; return (I18N[l] ?? I18N.en)[key] ?? I18N.en[key]; }

    _sval(key) {
      const id = this._config?.entities?.[key];
      if (!id) return null;
      const v = this._hass?.states[id]?.state;
      return (v == null || v === 'unavailable' || v === 'unknown') ? null : parseFloat(v);
    }

    _uom(key) {
      const id = this._config?.entities?.[key];
      return id ? (this._hass?.states[id]?.attributes?.unit_of_measurement ?? null) : null;
    }

    _isMetric() {
      const uom = this._uom('pressure') ?? this._uom('temperature');
      if (uom) return !['inHg', '°F', 'mph', 'in'].includes(uom);
      return this._config?.units !== 'imperial';
    }

    // ── Main render ───────────────────────────────────────────────────────

    _render() {
      if (!this._hass || !this._config || !this.shadowRoot) return;
      const isM = this._isMetric();

      // Station name
      this._st('stnId', this._config.name || autoName(this._hass, this._config));

      // Tile visibility
      const tiles = this._config.tiles ?? {};
      TILE_KEYS.forEach(k => {
        const el = this._$('tile-' + k.replace(/_/g, '-'));
        if (el) el.style.display = tiles[k] === false ? 'none' : '';
      });

      // ── Temperature ──
      const temp = this._sval('temperature');
      if (temp != null) {
        const tInt = Math.trunc(temp), tDec = Math.abs(Math.round((temp - tInt) * 10));
        this._st('tInt', tInt.toString());
        this._st('tDec', '.' + tDec);
      } else {
        this._st('tInt', '—'); this._st('tDec', '');
      }
      this._st('tUnit', isM ? '°C' : '°F');
      this._st('tFl', f1(this._sval('feels_like')));

      // ── Condition ──
      const weatherId = this._config.weather;
      const condStr   = weatherId ? (this._hass?.states[weatherId]?.state ?? '') : '';
      const condIcon  = HA_ICONS[condStr] ?? '🌡️';
      const condName  = this._t('conditions')[condStr] ?? condStr;
      const iconEl = this._$('cIcon'); if (iconEl) iconEl.textContent = condIcon;
      this._st('cName', condName);

      // ── Lo / Hi from cached forecast day 0 ──
      const fc0 = this._forecast?.[0];
      const tlo = fc0?.templow, thi = fc0?.temperature;
      this._st('tLo', tlo != null ? f0(tlo) + '°' : '—');
      this._st('tHi', thi != null ? f0(thi) + '°' : '—');
      if (tlo != null && thi != null && thi > tlo && temp != null) {
        const pct = Math.max(2, Math.min(98, (temp - tlo) / (thi - tlo) * 100));
        const thumb = this._$('thumb'); if (thumb) thumb.style.left = pct + '%';
      }

      // ── Humidity ──
      const hum = this._sval('humidity') ?? 0;
      this._st('vHum', f0(hum));
      this._st('vDew', f1(this._sval('dew_point')));
      const hArc = this._$('hArc');
      if (hArc) hArc.setAttribute('stroke-dashoffset', (169.6 * (1 - hum / 100)).toFixed(1));

      // ── Wind ──
      const wind    = this._sval('wind_speed');
      const bearing = this._sval('wind_bearing') ?? 0;
      const gust    = this._sval('wind_gust');
      const wUnit   = isM ? ' km/h' : ' mph';
      this._st('vWind', f1(wind));
      const vWindU = this._$('vWindU'); if (vWindU) vWindU.textContent = wUnit;
      this._st('vWDir', dirOf(bearing));
      this._st('vWDeg', Math.round(bearing));
      this._st('vGust', f1(gust));
      const vGustU = this._$('vGustU'); if (vGustU) vGustU.textContent = wUnit;
      const today = new Date().toDateString();
      if (today !== this._peakDate) { this._peakWind = 0; this._peakSolar = 0; this._peakDate = today; }
      if (wind != null) this._peakWind = Math.max(this._peakWind, wind);
      this._st('vWPk', f1(this._peakWind));
      const vWPkU = this._$('vWPkU'); if (vWPkU) vWPkU.textContent = wUnit;
      const wNeedle = this._$('wNeedle');
      if (wNeedle) wNeedle.setAttribute('transform', `rotate(${bearing} 34 34)`);

      // ── Pressure ──
      const pres  = this._sval('pressure') ?? 0;
      const pUnit = isM ? ' hPa' : ' inHg';
      this._st('vPres', isM ? f0(pres) : f1(pres));
      const vPresU = this._$('vPresU'); if (vPresU) vPresU.textContent = pUnit;
      this._updatePressureTrend();
      const vPChU = this._$('vPChU'); if (vPChU) vPChU.textContent = pUnit;
      const pNeedle = this._$('pNeedle');
      if (pNeedle) pNeedle.setAttribute('transform', `rotate(${presAngle(pres, isM).toFixed(1)} 33 44)`);
      const [plo, phi] = presLabels(isM);
      this._st('pLo', plo); this._st('pHi', phi);

      // ── Precipitation ──
      const prec     = this._sval('precipitation') ?? 0;
      const rate     = this._sval('precipitation_rate') ?? 0;
      const precUnit = isM ? 'mm' : 'in';
      this._st('vPrec', f1(prec));
      const vPrecU = this._$('vPrecU'); if (vPrecU) vPrecU.textContent = precUnit;
      this._st('vRate', f1(rate));
      const vRateU = this._$('vRateU'); if (vRateU) vRateU.textContent = isM ? ' mm/hr' : ' in/hr';
      const v7dU = this._$('v7dU'); if (v7dU) v7dU.textContent = ' ' + precUnit;
      const maxP = isM ? 50 : 2;
      const rh   = Math.min(42, prec / maxP * 42);
      const rCol = this._$('rCol');
      if (rCol) { rCol.setAttribute('y', 62 - rh); rCol.setAttribute('height', rh); }

      // ── UV ──
      const uv = this._sval('uv_index') ?? 0;
      const ui = uvInfo(uv);
      this._st('vUV', uv);
      const uvLv = this._$('vUVLv');
      if (uvLv) { uvLv.textContent = this._t(ui.lvKey); uvLv.style.color = ui.col; }
      this._st('vUVPr', this._t(ui.prKey));
      [['uvL', 1], ['uvM', 3], ['uvH', 6], ['uvVH', 8], ['uvX', 11]].forEach(([id, th]) => {
        const el = this._$(id); if (el) el.style.opacity = uv >= th ? '0.8' : '0';
      });

      // ── Solar ──
      const sol = this._sval('solar_radiation') ?? 0;
      if (sol != null) this._peakSolar = Math.max(this._peakSolar, sol);
      this._st('vSol', f1(sol));
      this._st('vSolPk', f0(this._peakSolar));
      const frac = this._peakSolar > 0 ? Math.min(1, sol / this._peakSolar) : sol > 0 ? 0.5 : 0;
      const rc = Math.round(100 + frac * 155), gc = Math.round(80 + frac * 110);
      const col = `rgb(${rc},${gc},40)`;
      const sDisc = this._$('sDisc');
      if (sDisc) { sDisc.setAttribute('fill', col); sDisc.setAttribute('opacity', (0.18 + frac * 0.72).toFixed(2)); }
      const sRays = this._$('sRays');
      if (sRays) { sRays.setAttribute('stroke', col); sRays.setAttribute('opacity', (0.18 + frac * 0.62).toFixed(2)); }

      // ── Status ──
      const tempId = this._config.entities?.temperature;
      const lastChanged = tempId ? this._hass?.states[tempId]?.last_changed : null;
      if (lastChanged) this._st('obsAgo', this._fmtAgo(new Date(lastChanged).getTime()));
      const dot = this._$('connDot');
      if (dot) dot.className = 'dot on';
      this._st('connTxt', this._t('connected'));

      // ── Unavailable entity warning ──
      const unavail = Object.entries(this._config.entities ?? {}).filter(([, id]) => {
        const s = this._hass?.states[id];
        return !s || s.state === 'unavailable';
      }).map(([k]) => k);
      const errBar = this._$('errBar');
      if (errBar) {
        errBar.style.display = unavail.length ? 'block' : 'none';
        if (unavail.length) errBar.textContent = this._t('unavailable')(unavail.join(', '));
      }
    }

    // ── Pressure trend display ────────────────────────────────────────────

    _updatePressureTrend() {
      const pt  = this._pressureTrend;
      const isM = this._isMetric();
      this._st('vPTrend', this._t(pt.key ?? 'pSteady'));
      const arrow = this._$('vPArrow');
      if (arrow) arrow.textContent = pt.ch == null ? '—' : pt.ch > 0 ? '▲' : '▼';
      if (pt.ch != null) {
        const abs = Math.abs(pt.ch).toFixed(isM ? 2 : 3);
        this._st('vPCh', (pt.ch >= 0 ? '+' : '−') + abs);
      } else {
        this._st('vPCh', '—');
      }
    }

    // ── Forecast rendering ────────────────────────────────────────────────

    _renderForecast(fc) {
      const row = this._$('fRow'); if (!row) return;
      row.innerHTML = '';
      const days = this._config.forecast_days ?? 10;
      if (!days) return;
      const n   = Math.min(days, fc.length);
      const tr  = I18N[this._config?.language ?? 'en'] ?? I18N.en;
      const fcastEl = this._$('fcastEl');
      if (fcastEl) fcastEl.classList.toggle('h', n === 0);
      this._st('fcastTitle', tr.fTitle(n));
      for (let i = 0; i < n; i++) {
        const item = fc[i];
        const d    = new Date(item.datetime);
        const dow  = d.toLocaleDateString(tr.locale, { weekday: 'short' }).toUpperCase();
        const day  = i === 0 ? tr.fToday : dow;
        const dt   = d.toLocaleDateString(tr.locale, { month: 'short', day: 'numeric' });
        const icon = HA_ICONS[item.condition] ?? '🌤️';
        const hi   = item.temperature, lo = item.templow;
        const pct  = item.precipitation_probability ?? 0;
        const c = document.createElement('div');
        c.className = 'fc' + (i === 0 ? ' td' : '');
        c.innerHTML =
          `<div class="fcd">${day}</div><div class="fcdt">${dt}</div>` +
          `<div class="fcic">${icon}</div>` +
          `<div class="fct"><span class="fchi">${hi != null ? Math.round(hi) + '°' : '—'}</span> ` +
          `<span class="fclo">${lo != null ? Math.round(lo) + '°' : '—'}</span></div>` +
          `<div class="fcp">💧 ${pct}%</div>` +
          `<div class="fcbar"><div class="fcbf" style="width:${pct}%"></div></div>`;
        row.appendChild(c);
      }
    }

    // ── Async data fetches ────────────────────────────────────────────────

    async _maybeFetchForecast() {
      const weather = this._config.weather;
      const days    = this._config.forecast_days ?? 10;
      if (!weather || !days || this._forecastUnsub) return;
      try {
        this._forecastUnsub = await this._hass.connection.subscribeMessage(
          (msg) => {
            const fc = msg.forecast;
            if (fc?.length) {
              this._forecast = fc;
              this._renderForecast(fc);
            }
          },
          { type: 'weather/subscribe_forecast', entity_id: weather, forecast_type: 'daily' }
        );
      } catch (_) {
        // allow retry next hass update
      }
    }

    async _maybeFetchPressureHistory() {
      const pressId = this._config.entities?.pressure;
      if (!pressId || this._pressureHistFetching) return;
      if (Date.now() - this._pressureHistFetchedAt < 15 * 60 * 1000) return;
      this._pressureHistFetching  = true;
      this._pressureHistFetchedAt = Date.now();
      try {
        const result = await this._hass.callWS({
          type: 'history/history_during_period',
          entity_ids: [pressId],
          start_time: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
          minimal_response: true,
          no_attributes: true,
        });
        const history = result[pressId];
        if (history?.length) {
          const target = Date.now() - 3 * 3600 * 1000;
          const old = [...history]
            .filter(r  => new Date(r.last_changed).getTime() <= target)
            .sort((a, b) => new Date(b.last_changed) - new Date(a.last_changed))[0];
          const curPres = this._sval('pressure') ?? 0;
          if (old) {
            const d = curPres - parseFloat(old.state);
            this._pressureTrend = {
              key: d > 0.3 ? 'pRising' : d < -0.3 ? 'pFalling' : 'pSteady',
              ch:  d,
            };
            this._updatePressureTrend();
          }
        }
      } catch (_) {
        this._pressureHistFetchedAt = 0;
      } finally {
        this._pressureHistFetching = false;
      }
    }

    // ── Clock ─────────────────────────────────────────────────────────────

    _startClock() {
      const tick = () => {
        const now = new Date();
        const h = now.getHours(), m = now.getMinutes().toString().padStart(2, '0');
        const ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
        const clockEl = this._$('clock');
        if (clockEl) clockEl.innerHTML = `${h12}:${m}<sup>${ap}</sup>`;
        const tr = I18N[this._config?.language ?? 'en'] ?? I18N.en;
        this._st('cdate', now.toLocaleDateString(tr.locale, { weekday: 'long', month: 'long', day: 'numeric' }));
      };
      tick();
      this._clockTimer = setInterval(tick, 1000);
    }

    // ── Utilities ─────────────────────────────────────────────────────────

    _fmtAgo(ts) {
      const s = Math.round((Date.now() - ts) / 1000);
      if (s < 30)   return this._t('justNow');
      if (s < 90)   return this._t('secAgo')(s);
      if (s < 3600) return this._t('minAgo')(Math.round(s / 60));
      return this._t('hAgo')(Math.floor(s / 3600));
    }
  }

  customElements.define('weather-station-card', WeatherStationCard);

  // ── Visual editor ─────────────────────────────────────────────────────────
  class WeatherStationCardEditor extends HTMLElement {
    constructor() {
      super();
      this._config = {};
      this._hass   = null;
      this.attachShadow({ mode: 'open' });
    }

    setConfig(config) {
      this._config = {
        forecast_days: 10,
        language: 'en',
        tiles: {},
        ...config,
        entities: { ...(config.entities ?? {}) },
      };
      this._render();
    }

    set hass(h) {
      this._hass = h;
      this.shadowRoot.querySelectorAll('ha-entity-picker').forEach(p => { p.hass = h; });
    }

    _render() {
      const c = this._config;
      this.shadowRoot.innerHTML = `
        <style>
          :host { display: block; }
          .sec {
            font-size: 11px; font-weight: 600; letter-spacing: .08em;
            text-transform: uppercase; color: var(--secondary-text-color);
            padding: 16px 0 4px;
          }
          .sec.first { padding-top: 0; }
          ha-entity-picker, ha-textfield { display: block; margin-bottom: 8px; }
          select {
            display: block; width: 100%; margin-bottom: 8px;
            padding: 10px 12px; font-size: 14px; font-family: inherit;
            background: var(--secondary-background-color); color: var(--primary-text-color);
            border: 1px solid var(--divider-color); border-radius: 4px; cursor: pointer;
          }
          .tile-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4px 16px;
            margin-bottom: 8px;
          }
          .tile-row { display: flex; align-items: center; gap: 10px; padding: 4px 0; cursor: pointer; }
          .tile-row span { font-size: 14px; color: var(--primary-text-color); }
        </style>

        <div class="sec first">Card</div>
        <ha-textfield id="f-name" label="Station name"></ha-textfield>
        <select id="f-lang">
          <option value="en" ${(c.language ?? 'en') === 'en' ? 'selected' : ''}>English</option>
          <option value="nl" ${c.language === 'nl' ? 'selected' : ''}>Nederlands</option>
        </select>

        <div class="sec">Forecast</div>
        <label class="tile-row" for="ts-forecast">
          <ha-switch id="ts-forecast"></ha-switch>
          <span>Show forecast</span>
        </label>
        <ha-entity-picker id="f-weather" label="Weather entity" allow-custom-entity></ha-entity-picker>
        <ha-textfield id="f-days" label="Forecast days" type="number" min="1" max="10"></ha-textfield>

        <div class="sec">Sensors</div>
        ${ENTITY_FIELDS.map(f =>
          `<ha-entity-picker id="f-${f.key}" label="${f.label}${f.required ? ' *' : ''}" allow-custom-entity></ha-entity-picker>`
        ).join('')}

        <div class="sec">Tiles</div>
        <div class="tile-grid">
          ${TILE_KEYS.map(k =>
            `<label class="tile-row" for="ts-${k}">
               <ha-switch id="ts-${k}"></ha-switch>
               <span>${TILE_LABELS[k]}</span>
             </label>`
          ).join('')}
        </div>
      `;

      const q = id => this.shadowRoot.getElementById(id);

      // Station name
      const nameEl = q('f-name');
      nameEl.value = c.name ?? '';
      nameEl.placeholder = autoName(this._hass, c);
      nameEl.addEventListener('change', e => this._emit({ name: e.target.value }));

      // Language
      q('f-lang').addEventListener('change', e => this._emit({ language: e.target.value }));

      // Weather entity
      const weatherEl = q('f-weather');
      weatherEl.value          = c.weather ?? '';
      weatherEl.includeDomains = ['weather'];
      if (this._hass) weatherEl.hass = this._hass;
      weatherEl.addEventListener('value-changed', e => this._emit({ weather: e.detail.value }));

      // Forecast toggle
      const fToggle = q('ts-forecast');
      fToggle.checked = (c.forecast_days ?? 10) > 0;
      fToggle.addEventListener('change', e =>
        this._emit({ forecast_days: e.target.checked ? (parseInt(q('f-days').value, 10) || 5) : 0 })
      );

      // Forecast days
      const daysEl = q('f-days');
      daysEl.value = String(c.forecast_days > 0 ? c.forecast_days : 5);
      daysEl.addEventListener('change', e => {
        if (!fToggle.checked) return;
        this._emit({ forecast_days: Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 5)) });
      });

      // Sensor entity pickers
      ENTITY_FIELDS.forEach(f => {
        const p = q(`f-${f.key}`);
        p.value          = c.entities?.[f.key] ?? '';
        p.includeDomains = ['sensor'];
        if (this._hass) p.hass = this._hass;
        p.addEventListener('value-changed', e =>
          this._emit({ entities: { ...this._config.entities, [f.key]: e.detail.value } })
        );
      });

      // Tile toggles
      TILE_KEYS.forEach(k => {
        const sw = q(`ts-${k}`);
        sw.checked = c.tiles?.[k] !== false;
        sw.addEventListener('change', e => {
          const tiles = { ...(this._config.tiles ?? {}) };
          tiles[k] = e.target.checked;
          this._emit({ tiles });
        });
      });
    }

    _emit(patch) {
      this.dispatchEvent(new CustomEvent('config-changed', {
        detail: { config: { ...this._config, ...patch } },
        bubbles: true,
        composed: true,
      }));
    }
  }

  customElements.define('weather-station-card-editor', WeatherStationCardEditor);
})();
