const cities = [
    { name: "New Delhi", lat: 28.6139, lon: 77.2090 },
    { name: "New York", lat: 40.7128, lon: -74.0060 },
    { name: "London", lat: 51.5074, lon: -0.1278 }
];

// Helper to map Open-Meteo codes to readable info
function getWeatherInfo(code) {
    const mapping = {
        0: ["Clear", "☀️"],
        1: ["Mainly Clear", "🌤"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        61: ["Slight Rain", "🌧"],
        95: ["Thunderstorm", "⛈"]
    };
    return mapping[code] || ["Cloudy", "☁️"];
}

async function fetchWeatherData() {
    const grid = document.getElementById('weather-grid');
    const loader = document.getElementById('loader');
    const errorCont = document.getElementById('error-container');

    // Show loading, hide old data/errors
    grid.innerHTML = '';
    errorCont.style.display = 'none';
    loader.style.display = 'block';

    try {
        // Create an array of fetch promises
        const fetchPromises = cities.map(city => 
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`)
            .then(res => {
                if (!res.ok) throw new Error(`Could not fetch data for ${city.name}`);
                return res.json();
            })
        );

        // Execute all fetches in parallel
        const results = await Promise.all(fetchPromises);

        // Display results
        results.forEach((data, index) => {
            const { temperature, weathercode } = data.current_weather;
            const [description, emoji] = getWeatherInfo(weathercode);
            
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="emoji">${emoji}</div>
                <div class="city-name">${cities[index].name}</div>
                <div class="temp">${Math.round(temperature)}°C</div>
                <div class="desc">${description}</div>
            `;
            grid.appendChild(card);
        });

    } catch (error) {
        errorCont.innerText = "Error: " + error.message;
        errorCont.style.display = 'block';
    } finally {
        loader.style.display = 'none';
    }
}

// Initial fetch
fetchWeatherData();