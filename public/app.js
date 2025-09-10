(function () {
  const form = document.getElementById('search-form');
  const input = document.getElementById('city-input');
  const result = document.getElementById('result');

  function show(messageHtml) {
    result.classList.remove('hidden');
    result.innerHTML = messageHtml;
  }

  async function getWeather(city) {
    const url = `/api/weather?city=${encodeURIComponent(city)}`;
    const resp = await fetch(url);
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to fetch');
    }
    return resp.json();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const city = (input.value || '').trim();
    if (!city) {
      show('<p>Please enter a city name.</p>');
      return;
    }

    show('<p class="muted">Loading…</p>');
    getWeather(city)
      .then((data) => {
        const current = data.current || {};
        const units = data.units || {};

        const temperature = current.temperature_2m != null ? `${current.temperature_2m} ${units.temperature_2m || '°C'}` : 'N/A';
        const wind = current.wind_speed_10m != null ? `${current.wind_speed_10m} ${units.wind_speed_10m || 'km/h'}` : 'N/A';
        const humidity = current.relative_humidity_2m != null ? `${current.relative_humidity_2m} ${units.relative_humidity_2m || '%'}` : 'N/A';

        const html = `
          <div class="row" style="justify-content: space-between; align-items: center;">
            <div>
              <h2 style="margin: 0 0 4px;">${data.city}, ${data.country}</h2>
              <div class="muted">${data.latitude.toFixed(2)}, ${data.longitude.toFixed(2)}</div>
            </div>
            <div class="badge">Now</div>
          </div>
          <div style="margin-top: 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px;">
            <div class="card">
              <div class="muted">Temperature</div>
              <div style="font-size: 20px;">${temperature}</div>
            </div>
            <div class="card">
              <div class="muted">Wind</div>
              <div style="font-size: 20px;">${wind}</div>
            </div>
            <div class="card">
              <div class="muted">Humidity</div>
              <div style="font-size: 20px;">${humidity}</div>
            </div>
          </div>
        `;
        show(html);
      })
      .catch((err) => {
        show(`<p>Could not load weather for "${city}". ${err.message}</p>`);
      });
  });
})();



