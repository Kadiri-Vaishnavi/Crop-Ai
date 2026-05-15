/**
 * SCRIPT.JS
 * UI Orchestration and Chart Initialization
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Page Loader Logic
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => loader.remove(), 500);
        }, 1000);
    }

    // 3. Form Submission Handling
    const form = document.getElementById('recommendForm');
    const predictBtn = document.getElementById('predictBtn');
    const resultDiv = document.getElementById('result');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Ensure database is loaded
        if (!IS_DATABASE_LOADED) {
            alert("🌱 Still loading agricultural dataset. Please wait a moment...");
            return;
        }

        // UI Loading State
        predictBtn.disabled = true;
        predictBtn.classList.add('loading');
        predictBtn.querySelector('.btn-text').textContent = 'Analyzing Soil Profiles...';
        resultDiv.style.display = 'none';

        // Extract values
        const input = {
            N: parseFloat(document.getElementById('n').value),
            P: parseFloat(document.getElementById('p').value),
            K: parseFloat(document.getElementById('k').value),
            temperature: parseFloat(document.getElementById('temp').value),
            humidity: parseFloat(document.getElementById('hum').value),
            ph: parseFloat(document.getElementById('ph').value),
            rainfall: parseFloat(document.getElementById('rain').value)
        };

        // Simulate Neural Network Latency
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Execute Ensemble Logic (from ml-algorithms.js)
        try {
            const prediction = ensemblePredict(input);
            // Update UI with results
            displayResult(prediction);

            // Save to history if logged in
            const token = localStorage.getItem('cropai_token') || sessionStorage.getItem('cropai_token');
            if (token) {
                const historyData = {
                    recommendedCrop: prediction.primary,
                    nitrogen: input.N,
                    phosphorus: input.P,
                    potassium: input.K,
                    temperature: input.temperature,
                    humidity: input.humidity,
                    ph: input.ph,
                    rainfall: input.rainfall
                };
                
                fetch('/api/history', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(historyData)
                }).catch(err => console.error('Failed to save history', err));
            }
        } catch (err) {
            console.error(err);
            alert("❌ An error occurred while generating the prediction.");
        }

        // Reset Button
        predictBtn.disabled = false;
        predictBtn.classList.remove('loading');
        predictBtn.querySelector('.btn-text').textContent = 'Execute Ensemble Prediction';
    });

    // 4. Location Auto-fill Logic
    const detectBtn = document.getElementById('detectLocationBtn');
    const locationStatus = document.getElementById('locationStatus');

    if (detectBtn) {
        detectBtn.addEventListener('click', () => {
            const lang = localStorage.getItem('cropai_lang') || 'en';
            const dict = translations[lang] || translations['en'];

            if (!navigator.geolocation) {
                locationStatus.textContent = dict['location_error'];
                locationStatus.style.display = 'block';
                return;
            }

            detectBtn.disabled = true;
            locationStatus.textContent = dict['location_detecting'];
            locationStatus.style.display = 'block';
            locationStatus.style.color = 'var(--primary)';

            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                
                try {
                    // 1. Fetch Location Name (Reverse Geocoding)
                    const geoResponse = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
                    const geoData = await geoResponse.json();
                    const locationName = geoData.city || geoData.locality || geoData.principalSubdivision || "Unknown Location";

                    // 2. Fetch real-time weather from Open-Meteo
                    // Added daily precipitation_sum for better "rainfall" estimation
                    const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation&daily=precipitation_sum&timezone=auto`);
                    const weatherData = await weatherResponse.json();

                    if (weatherData.current) {
                        const temp = weatherData.current.temperature_2m;
                        const hum = weatherData.current.relative_humidity_2m;
                        
                        // For rainfall, we use daily sum if available, otherwise current precipitation
                        let rain = weatherData.daily ? weatherData.daily.precipitation_sum[0] : weatherData.current.precipitation;
                        
                        // Dataset Rainfall (mm) usually represents monthly/seasonal averages. 
                        // If it's 0 (not raining today), we provide a neutral base value to keep prediction sensible
                        // but if it is raining, we use the actual value.
                        if (rain === 0) rain = 25; // A neutral base rainfall for the model

                        // Fill the form fields
                        document.getElementById('temp').value = temp.toFixed(1);
                        document.getElementById('hum').value = hum.toFixed(0);
                        document.getElementById('rain').value = rain.toFixed(1);

                        locationStatus.textContent = `${dict['location_success']} (${locationName})`;
                        locationStatus.style.color = '#10b981';
                        
                        // Highlight the updated fields briefly
                        ['temp', 'hum', 'rain'].forEach(id => {
                            const el = document.getElementById(id);
                            el.style.borderColor = 'var(--primary)';
                            el.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                            setTimeout(() => {
                                el.style.borderColor = '';
                                el.style.backgroundColor = '';
                            }, 2000);
                        });
                    }
                } catch (err) {
                    console.error('Weather/Location Fetch Error:', err);
                    locationStatus.textContent = dict['location_error'];
                    locationStatus.style.color = '#ef4444';
                } finally {
                    detectBtn.disabled = false;
                }
            }, (err) => {
                console.error('Geolocation Error:', err);
                locationStatus.textContent = dict['location_error'];
                locationStatus.style.color = '#ef4444';
                detectBtn.disabled = false;
            }, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            });
        });
    }

    // 5. Quick Presets Logic
    const CROP_PRESETS = {
        rice: { n: 80, p: 40, k: 40, temp: 23.6, hum: 82.3, ph: 6.5, rain: 230.5 },
        maize: { n: 70, p: 45, k: 20, temp: 22.4, hum: 65.1, ph: 6.2, rain: 75.8 },
        mango: { n: 20, p: 25, k: 30, temp: 27.8, hum: 50.3, ph: 6.0, rain: 95.2 },
        cotton: { n: 120, p: 40, k: 20, temp: 24.0, hum: 75.2, ph: 7.5, rain: 80.4 },
        coffee: { n: 101, p: 28, k: 34, temp: 25.5, hum: 55.4, ph: 6.8, rain: 151.2 },
        banana: { n: 100, p: 75, k: 50, temp: 28.2, hum: 80.5, ph: 6.5, rain: 252.3 }
    };

    const presetButtons = document.querySelectorAll('.preset-btn');
    presetButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const crop = btn.getAttribute('data-crop');
            const data = CROP_PRESETS[crop];

            if (data) {
                // Populate fields
                document.getElementById('n').value = data.n;
                document.getElementById('p').value = data.p;
                document.getElementById('k').value = data.k;
                document.getElementById('temp').value = data.temp;
                document.getElementById('hum').value = data.hum;
                document.getElementById('ph').value = data.ph;
                document.getElementById('rain').value = data.rain;

                // Visual feedback: highlight fields
                const fields = ['n', 'p', 'k', 'temp', 'hum', 'ph', 'rain'];
                fields.forEach(id => {
                    const el = document.getElementById(id);
                    el.style.borderColor = 'var(--primary)';
                    el.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                    el.style.transform = 'scale(1.02)';
                    setTimeout(() => {
                        el.style.borderColor = '';
                        el.style.backgroundColor = '';
                        el.style.transform = '';
                    }, 800);
                });

                // Scroll to the top of the form so the user can see the auto-filled values
                const formElement = document.getElementById('recommendForm');
                const yOffset = -180; // Offset for the fixed header
                const y = formElement.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({ top: y, behavior: 'smooth' });
            }
        });
    });
});

/**
 * Updates the UI with prediction results
 */
function displayResult(res) {
    const resultDiv = document.getElementById('result');
    const cropText = document.getElementById('cropResult');
    const confText = document.getElementById('confidenceText');
    const confFill = document.getElementById('confidenceFill');

    resultDiv.style.display = 'block';

    // Capitalize and format
    const formattedCrop = res.primary.charAt(0).toUpperCase() + res.primary.slice(1);
    cropText.textContent = formattedCrop;
    confText.textContent = `${res.confidence}%`;

    // Reset bar before animating
    confFill.style.width = '0%';

    // Smooth scroll to result with offset for header
    setTimeout(() => {
        confFill.style.width = `${res.confidence}%`;
        const yOffset = -150;
        const y = resultDiv.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
    }, 300);
}
