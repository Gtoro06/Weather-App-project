// ===== DOM Elements =====
// Get references to all HTML elements we need to update
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const cityName = document.getElementById('city-name');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const visibility = document.getElementById('visibility');
const pressure = document.getElementById('pressure');
const weatherIcon = document.getElementById('weather-icon');

// ===== API Key =====
// Sign up for free at: https://openweathermap.org/api
// Replace 'YOUR_API_KEY_HERE' with your actual API key
const API_KEY = '916c92524e1ce325f936cc6ad2f55c2c';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_API_URL = 'https://api.openweathermap.org/data/2.5/forecast';


// auto-load weather for a default city (optional)
window.addEventListener('load', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            fetchWeatherByCoords(lat, lon);
        },
        (error) => {
            console.log('Location access denied or unavailable, loading default city.');
            fetchWeather('New York'); // Default city if geolocation fails
        }
    );
    }
});

function fetchforecastByCoords(lat, lon) {
    const url =`${FORECAST_API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=imperial`;
    fetch(url)
        .then(response => response.json())
        .then(data => updateForecastUI(data))
        .catch(error => console.error('Error fetching forecast by coordinates:', error));
}

// ===== Event Listeners =====
// Listen for click on the search button
searchBtn.addEventListener('click', handleSearch);

// Also allow pressing Enter in the input field
cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        handleSearch();
    }
});

// ===== Main Search Function =====
function handleSearch() {
    const city = cityInput.value.trim();
    
    // Check if user entered a city name
    if (!city) {
        alert('Please enter a city name');
        return;
    }
    
    // Fetch weather data from the API
    fetchWeather(city);
}

// ===== Fetch Weather Data =====
function fetchWeather(city) {
    // Build the API request URL with the city and API key
    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=imperial`;
    
    // Make the API call
    fetch(url)
        .then(response => {
            // Check if the response is successful
            if (!response.ok) {
                throw new Error('City not found');
            }
            // Convert response to JSON
            return response.json();
        })
        .then(data => {
            // Update the UI with the weather data
            updateWeatherUI(data);
            // Fetch and update the forecast
            fetchForecast(city);
        })
        .catch(error => {
            // Show error message if something goes wrong
            alert('Error: ' + error.message);
            console.error('Error fetching weather:', error);
        });
}

// ===== Fetch Forecast Data =====
function fetchForecast(city) {
    const url = `${FORECAST_API_URL}?q=${city}&appid=${API_KEY}&units=imperial`;
    
    fetch(url)
        .then(response => response.json())
        .then(data => updateForecastUI(data))
        .catch(error => console.error('Error fetching forecast:', error));
}

// ===== Update Weather UI =====
function updateWeatherUI(data) {
    // Extract data from the API response
    const city = data.name;
    const temp = Math.round(data.main.temp);
    const desc = data.weather[0].main;
    const hum = data.main.humidity;
    const wind = data.wind.speed;
    const vis = (data.visibility / 1000).toFixed(1); // Convert meters to km
    const press = data.main.pressure;
    const weatherCondition = data.weather[0].main;
    
    // Update all the HTML elements with the new data
    cityName.textContent = city;
    temperature.textContent = `${temp}°F`;
    description.textContent = desc;
    humidity.textContent = `${hum}%`;
    windSpeed.textContent = `${wind} mph`;
    visibility.textContent = `${vis} km`;
    pressure.textContent = `${press} mb`;
    
    // Update the weather icon based on condition
    updateWeatherIcon(weatherCondition);
    
    // Clear the input field for the next search
    cityInput.value = '';
}

// ===== Icon Mapping =====
const iconMap = {
    'Clear': 'fas fa-sun',
    'Clouds': 'fas fa-cloud',
    'Rainy': 'fas fa-cloud-rain',
    'Rain': 'fas fa-cloud-showers-heavy',
    'Drizzle': 'fas fa-cloud-rain',
    'Thunderstorm': 'fas fa-bolt',
    'Snow': 'fas fa-snowflake',
    'Mist': 'fas fa-smog',
    'Smoke': 'fas fa-smog',
    'Haze': 'fas fa-smog',
    'Dust': 'fas fa-smog',
    'Fog': 'fas fa-smog',
    'Sand': 'fas fa-smog',
    'Ash': 'fas fa-smog',
    'Squall': 'fas fa-wind',
    'Tornado': 'fas fa-tornado'
};

// ===== Update Weather Icon =====
function updateWeatherIcon(condition) {
    // Get the appropriate icon class, default to cloud-sun if condition not found
    const iconClass = iconMap[condition] || 'fas fa-cloud-sun';
    
    // Update the weather icon element
    weatherIcon.className = iconClass;
}

// ===== Get Icon Class for Forecast =====
function getIconClass(condition) {
    return iconMap[condition] || 'fas fa-cloud-sun';
}

function fetchWeatherByCoords(lat, lon) {
    const url =`${API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=imperial`;

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error('Unable to fetch weather for your location');
            return response.json();
        })
        .then(data => {
            updateWeatherUI(data);
            // Fetch forecast by coordinates
            fetchforecastByCoords(lat, lon);
        })
        .catch(error => {
            console.error('Error fetching weather by coordinates:', error);
        });
}

function updateForecastUI(data) {
    const forecastContainer = document.getElementById('forecast');
    forecastContainer.innerHTML = ''; // Clear old cards
    
    // Get forecasts for the next 5 days (pick every 8th entry for daily forecasts)
    const dailyForecasts = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
    
    dailyForecasts.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        const temp = Math.round(forecast.main.temp);
        const condition = forecast.weather[0].main;
        
        // Create a forecast card
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <p class="forecast-day">${day}</p>
            <i class="forecast-icon ${getIconClass(condition)}"></i>
            <p class="forecast-temp">${temp}°F</p>
        `;
        
        forecastContainer.appendChild(card);
    });
}