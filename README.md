# Atmos Live Weather AI (Netlify)

## Features
- Conversational weather questions using Gemini to interpret user requests and follow-ups.
- Real live weather data from OpenWeather current-weather and 5-day/3-hour forecast API.
- City clarification when the location isn't clear.

## Deploy
1. Unzip this project.
2. Create a Netlify site by connecting this folder to a Git repository, or use Netlify CLI.
3. In Netlify Site configuration / Environment variables, set:
   - `GEMINI_API_KEY`: your Gemini API key
   - `OPENWEATHER_API_KEY`: your OpenWeather API key
4. Deploy/redeploy.

### Netlify CLI
Install Node.js, then:
```bash
npm install -g netlify-cli
cd AtmosLiveWeather
netlify login
netlify init
netlify deploy --build
netlify deploy --build --prod
```

For the initial setup, choose to create/link a Netlify site. Keep API keys in Netlify environment variables; don't place keys in the browser code or commit them to Git.

## Notes
- Forecast API returns 3-hour intervals for up to 5 days, not a precise full-day forecast.
- The assistant is instructed to answer only from the returned weather data.
- NLTK is not used in the hosted UI: Gemini performs conversational language understanding.
