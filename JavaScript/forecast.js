const apiKey = '24737c843f659b0348f896ba788c9a9a';
const params = new URLSearchParams(window.location.search);

// let city =  'Uppsala'; // Du kan ändra till valfri stad
let city = params.get("city") || localStorage.getItem("city") || "Uppsala"; // Du kan ändra till valfri stad

let selectedCity = document.getElementById("searchbar");
let form = document.getElementById("weatherForm");


form.addEventListener("submit", function(event) {
    event.preventDefault();

    city = selectedCity.value.trim();
    localStorage.setItem("city", city);

    getWeather() 
});

function getWindDirection(deg) {
    const directions = ['↓', '↙', '←', '↖', '↑', '↗', '→', '↘'];
    return directions[Math.round(deg / 45) % 8];
}

function updateClockTime() {
    const now = new Date(); 
        document.getElementById('date').innerText = now.toLocaleDateString('en-EN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }
    ); 
} 

getWeather() 

updateClockTime(); 
setInterval(updateClockTime, 1000);


async function getWeather() {
    const responseWeather = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=en&appid=${apiKey}`);
    const weatherData = await responseWeather.json();

    const responseForecast = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=en&appid=${apiKey}`)
    const forecastData = await responseForecast.json();

    const today = new Date(); 
    
    document.getElementById('weekday').innerText = today.toLocaleDateString('en-EN', {weekday: 'long'}); 


    document.getElementById('city').innerText = weatherData.name;     
    document.getElementById('temp').innerText = `${Math.round(weatherData.main.temp)}°C`;

    document.getElementById('temp_feels-like').innerHTML = `Feels like: <span id="blue">${Math.round(weatherData.main.feels_like)}°C</span>`;
    
    document.getElementById('temp_max').innerText = `${Math.round(Math.max(...forecastData.list.map(x => x.main.temp)))}°C`;
    document.getElementById('temp_min').innerText = `${Math.round(Math.min(...forecastData.list.map(x => x.main.temp)))}°C`;

    document.getElementById('air_humidity').innerText = `${Math.round(weatherData.main.humidity)}%`;
    document.getElementById('air_pressure').innerText = `${Math.round(weatherData.main.pressure)}hPa`;
    document.getElementById('air_wind').innerHTML =  `<span id="blue">${getWindDirection(weatherData.wind.deg)}</span> ${Math.round(weatherData.wind.speed)}m/s`;

    const desc = weatherData.weather[0].description;
    document.getElementById('description').innerText = desc.charAt(0).toUpperCase() + desc.slice(1);

    const iconCode = weatherData.weather[0].icon;
    const iconElement = document.getElementById('weather-icon');
    if (iconElement) {
        iconElement.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    }

    localStorage.setItem("city", city);

    weekForecast()
    nextDay()
}

async function weekForecast() {
    const responseForecast = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=sv&appid=${apiKey}`);
    const forecastData = await responseForecast.json();

    const dailyForecast = forecastData.list.filter(item => item.dt_txt.includes("12:00:00"));

    const comingDays =
        dailyForecast.length > 0 &&
        dailyForecast[0].dt_txt.includes(new Date().toISOString().split('T')[0])
            ? dailyForecast.slice(0)
            : dailyForecast;

    for (let i = 0; i < comingDays.length; i++) {
        const day = comingDays[i];
        const dateObject = new Date(day.dt * 1000);
        const dayName = dateObject.toLocaleDateString('en-EN', {weekday: 'short'});
        const date = document.getElementById(`date_${i}`);
        const icon = document.getElementById(`week-icon_${i}`);

        if (date && icon) {
            date.innerText = dayName;

            document.getElementById(`week-forecast-temp_${i}`).innerText = `${Math.round(day.main.temp)}°C`;
            document.getElementById(`week-forecast-wind_${i}`).innerHTML = `<span id="blue">${getWindDirection(day.wind.deg)}</span> ${Math.round(day.wind.speed)} (${Math.round(day.wind.gust)})m/s`;
            document.getElementById(`week-forecast-humidity_${i}`).innerText = `${Math.round(day.main.humidity)}%`;

            icon.src =`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;
        }
    }
}

async function nextDay() {
    const responseForecast = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=sv&appid=${apiKey}`);
    const forecastData = await responseForecast.json();

    const allForecasts = forecastData.list;

    // Visa bara tiderna 00, 03, 06, 09 osv
    const filteredForecasts = allForecasts.filter(item => {
        const time = item.dt_txt.split(" ")[1];

        return [
            "00:00:00",
            "03:00:00",
            "06:00:00",
            "09:00:00",
            "12:00:00",
            "15:00:00",
            "18:00:00",
            "21:00:00"
        ].includes(time);
    });

    for (let index = 0; index < filteredForecasts.length; index++) {
        
        const weatherInformation = filteredForecasts[index];
        const dateObject = new Date(weatherInformation.dt * 1000);
      
        const showTime = dateObject.toLocaleTimeString('sv-SV', {
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23'
        });

        const timeField = document.getElementById(`hourly-time_${index}`);
        const forecastField = document.getElementById(`hourly-forecast_${index}`);
        const iconImage = document.getElementById(`hourly-icon_${index}`);

        if (timeField && forecastField && iconImage) {
            timeField.innerText = showTime;
            forecastField.innerText = `${Math.round(weatherInformation.main.temp)}°C`;
            iconImage.src = `https://openweathermap.org/img/wn/${weatherInformation.weather[0].icon}@2x.png`;
        }
    }
}