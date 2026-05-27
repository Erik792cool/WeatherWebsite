const apiKey = '24737c843f659b0348f896ba788c9a9a';
const params = new URLSearchParams(window.location.search);

// let city = params.get("city"); // Du kan ändra till valfri stad
let city = params.get("city") || localStorage.getItem("city") || "Uppsala";

let map;
let marker;

let selectedCity = document.getElementById("searchbar");
let form = document.getElementById("weatherForm");


form.addEventListener("submit", function(event) {
    event.preventDefault();

    city = selectedCity.value.trim();
    localStorage.setItem("city", city);

    getLocation() 
});

getLocation() 


async function getLocation() {
    const responseWeather = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=en&appid=${apiKey}`);
    const weatherData = await responseWeather.json();

    initMap(weatherData.coord.lat, weatherData.coord.lon);
}


function initMap(lat, lon) {
    // Definiera olika väderlager
    const tempLayer = L.tileLayer(`https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${apiKey}`);
    const rainLayer = L.tileLayer(`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${apiKey}`);
    const cloudLayer = L.tileLayer(`https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${apiKey}`);
    const pressureLayer = L.tileLayer(`https://tile.openweathermap.org/map/pressure_new/{z}/{x}/{y}.png?appid=${apiKey}`);
    const windLayer = L.tileLayer(`https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=${apiKey}`);

    // Skapar knappen för "lager väljare"
    const weatherMapsList = [tempLayer, rainLayer, cloudLayer, pressureLayer, windLayer]

    const weatherMaps = {
        "Temprature": tempLayer,
        "Rain": rainLayer,
        "Clouds": cloudLayer,
        "Pressure": pressureLayer,
        "Wind": windLayer,
    };

    if (!map) {        
        // L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        //                 attribution: '© OpenStreetMap & CartoDB'
        // }).addTo(map);

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        map = L.map("map").setView([lat, lon], 7);

        let mapLayer;

        function setMapTheme(isDark) {

            if (mapLayer) {
                map.removeLayer(mapLayer)
            }

            if (isDark) {
                mapLayer = L.tileLayer(
                    'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
                    {
                        attribution: '© OpenStreetMap & CartoDB'
                    }
                )
            } 
            
            else {
                mapLayer = L.tileLayer(
                    'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
                    {
                        attribution: '© OpenStreetMap & CartoDB'
                    }
                )
            }

            mapLayer.addTo(map)
        }

        // Initial theme
        setMapTheme(mediaQuery.matches);

        // Listen for changes
        mediaQuery.addEventListener('change', event => {
            setMapTheme(event.matches);
        });



        marker = L.marker([lat, lon]).addTo(map).bindPopup(city).openPopup();

        L.control.layers(null, weatherMaps).addTo(map);

        map.on("overlayadd", function (e) {
            setTimeout(() => {
                weatherMapsList.forEach(layer => {
                    if (layer !== e.layer) {
                        if (map.hasLayer(layer)) {
                            map.removeLayer(layer);
                        }
                    }
                });
            }, 0);
        });
    }

    else {
        map.setView([lat, lon], 7);
        marker.setLatLng([lat, lon]).bindPopup(city).openPopup();
    }
}