const path = require('path');
const express = require('express');
const cors = require('cors');
//const fetch = require('node-fetch');

const app = express();
const PORT = 8002;

app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

// Simple health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// GET /api/weather?city=CityName
app.get('/api/weather', async (req, res) => {
  try {
    const cityName = String(req.query.city || '').trim();
    if (!cityName) {
      return res.status(400).json({ error: 'Missing required query parameter: city' });
    }

    // 1) Geocode city -> latitude/longitude
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`; 
    const geoResp = await fetch(geoUrl);
    if (!geoResp.ok) {
      return res.status(502).json({ error: 'Failed to lookup location' });
    }
    const geoData = await geoResp.json();
    if (!geoData || !geoData.results || geoData.results.length === 0) {
      return res.status(404).json({ error: 'City not found' });
    }
    const place = geoData.results[0];
    const latitude = place.latitude;
    const longitude = place.longitude;

    // 2) Fetch current weather for the coordinates
    // Using the "current" fields from Open-Meteo
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
    const weatherResp = await fetch(weatherUrl);
    if (!weatherResp.ok) {
      return res.status(502).json({ error: 'Failed to fetch weather' });
    }
    const weatherData = await weatherResp.json();

    const responsePayload = {
      city: place.name,
      country: place.country,
      latitude,
      longitude,
      current: weatherData.current || null,
      units: weatherData.current_units || null
    };

    res.json(responsePayload);
  } catch (error) {
    console.error('Weather API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fallback to index.html for root
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Weather app server running on http://localhost:${PORT}`);
});



