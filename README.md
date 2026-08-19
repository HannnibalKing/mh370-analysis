# MH370 Analysis Model

A transparent, deterministic hypothesis API for comparing evidence-weighted route candidates and testing physical assumptions. This project does not claim to identify a definitive crash location; it provides a reproducible framework for falsifiable comparisons.

```bash
npm test
npm start
```

Endpoints:

- `GET /health`
- `GET /api/hypotheses`
- `GET /api/hypotheses/:id`
- `GET /api/model`
- `GET /api/model/distance?lat1=...&lon1=...&lat2=...&lon2=...`
- `GET /api/model/density?salinity=35&temperature=20`
- `GET /api/model/buoyancy?volume=0.01&salinity=35&temperature=20&mass=5`
- `GET /api/model/drift?currentX=1&currentY=2&windX=10&windY=-10`
- `GET /api/model/tide?hours=12`

## Model layers

- **Spherical geometry:** Haversine great-circle distance for coordinate comparisons.
- **Buoyancy:** Archimedes' principle, $F_b = rho g V$, with a clearly labeled linearized seawater-density approximation.
- **Ocean drift:** vector sum of modeled current, windage, and Stokes-drift terms: $v = u_{current} + alpha u_{wind} + u_{Stokes}$.
- **Tides:** a harmonic constituent model, $eta(t) = sum A_i cos(omega_i t + phi_i)$; tides modify sea level and can contribute to local currents, but are not a complete ocean circulation model.
- **Evidence weighting:** Bayesian-style prior/likelihood updating is available as a pure function; results must retain assumptions and source provenance.

Historical mathematical context is included for continuity, not authority: Archimedes' third-century BCE buoyancy principle and ancient spherical-coordinate/geodesic traditions are useful conceptual ancestors, while modern ocean and weather data are required for credible drift modeling.

Chemical information is limited to physically relevant quantities such as salinity, temperature, density, corrosion/material assumptions, and buoyancy. Chemical formulas alone cannot infer an aircraft route or wreck location.

## Research sources

- NOAA/NOS ocean and tide education: https://oceanservice.noaa.gov/education/
- NOAA NCEI space-weather data archive: https://www.ncei.noaa.gov/products/space-weather
- IMO AIS carriage and operational guidance: https://www.imo.org/en/OurWork/Safety/Pages/AIS.aspx
- UK Met Office ocean forecasting: https://weather.metoffice.gov.uk/specialist-forecasts/coast-and-sea/ocean-forecasting
- ATSB MH370 investigation reports: https://www.atsb.gov.au/mh370

Replace the in-memory hypotheses with versioned evidence adapters for satellite data, ocean currents, tides, winds, drift experiments, and analyst annotations. Every future result should retain source timestamps, uncertainty intervals, confidence assumptions, coordinate reference systems, and model version.
