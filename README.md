# Atmos Weather AI — Groq Edition

Deploy on Netlify using GitHub integration. Environment variables required:
- `GROQ_API_KEY` — create at https://console.groq.com/keys
- `OPENWEATHER_API_KEY` — OpenWeather API key

Netlify uses `netlify/functions/weather-chat.js` for the server function. No API keys in browser code.

Steps: push/upload these project files to the repository, connect repository to Netlify, set the two variables under site environment variables, then redeploy. Build command can be empty; publish directory `.`; functions directory `netlify/functions`.

This chatbot uses Groq to interpret conversational intent and OpenWeather for actual current/forecast data. Forecast endpoint supplies 3-hour forecasts for up to about five days.
