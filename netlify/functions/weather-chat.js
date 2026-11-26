const GEMINI_MODEL = "gemini-3.8-flash";
async function gemini(prompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.2}})});
  const j=await res.json();
  if(!res.ok)throw new Error(j.error?.message||"Gemini API error");
  return j.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";
}
function jsonFromText(s){const m=s.match(/\{[\s\S]*\}/);if(!m)throw new Error("AI couldn't parse the request.");return JSON.parse(m[0]);}
async function weather(city,kind,key){
  const endpoint=kind==="forecast"?"forecast":"weather";
  const u=new URL(`https://api.openweathermap.org/data/2.5/${endpoint}`);
  u.searchParams.set("q",city);u.searchParams.set("appid",key);u.searchParams.set("units","metric");
  const r=await fetch(u);const j=await r.json();if(!r.ok)throw new Error(j.message||"Weather provider couldn't find that city.");
  if(kind==="current")return {type:"current",city:j.name,country:j.sys?.country,temperature:j.main?.temp,feels_like:j.main?.feels_like,humidity:j.main?.humidity,pressure:j.main?.pressure,condition:j.weather?.[0]?.description,wind_speed:j.wind?.speed,wind_direction:j.wind?.deg};
  return {type:"forecast",city:j.city.name,country:j.city.country,timezone_offset_seconds:j.city.timezone,items:j.list.map(x=>({time:x.dt_txt,temp:x.main.temp,feels_like:x.main.feels_like,humidity:x.main.humidity,condition:x.weather[0].description,rain_probability:x.pop,wind_speed:x.wind.speed}))};
}
exports.handler=async(event)=>{
 if(event.httpMethod!=="POST")return {statusCode:405,body:"Method not allowed"};
 try{
  const {message,history=[]}=JSON.parse(event.body||"{}");
  const gemKey=process.env.GEMINI_API_KEY,weatherKey=process.env.OPENWEATHER_API_KEY;
  if(!gemKey||!weatherKey)return {statusCode:500,body:JSON.stringify({error:"Set GEMINI_API_KEY and OPENWEATHER_API_KEY in Netlify environment variables."})};
  const parsePrompt=`You are a weather query parser. From the user's latest message and conversation, return ONLY valid JSON: {"city":"city name or null","kind":"current or forecast","date_hint":"today/tomorrow/weekday/unspecified","weather_question":"brief category"}.
Use context to resolve follow-up questions. If a city isn't mentioned or inferable, set null. Forecast kind if asking future weather or forecast; otherwise current. Conversation: ${JSON.stringify(history.slice(-8))}. Latest message: ${message}`;
  const parsed=jsonFromText(await gemini(parsePrompt,gemKey));
  if(!parsed.city){const reply=await gemini(`Respond briefly and naturally asking which city or location they want weather for. User: ${message}`,gemKey);return {statusCode:200,body:JSON.stringify({reply})};}
  const data=await weather(parsed.city,parsed.kind==="forecast"?"forecast":"current",weatherKey);
  let selected=data;
  if(data.type==="forecast"&&parsed.date_hint!=="unspecified"){
    // Forecast API provides up to 5 days in 3-hour intervals; send entries for conversational interpretation.
    selected={...data,requested_date:parsed.date_hint,forecast_entries:data.items};
  }
  const replyPrompt=`You are Atmos, a friendly conversational weather assistant. Answer the user using ONLY the weather data below; don't invent facts or claim unavailable forecast dates. For forecast entries, interpret requested date hint ${parsed.date_hint}; list useful conditions and temperatures. If date entries are not enough, be transparent. Explain rain probability if available. Units are Celsius and wind speed m/s. User message: ${message}\nParsed request: ${JSON.stringify(parsed)}\nWeather data: ${JSON.stringify(selected)}\nPrevious conversation: ${JSON.stringify(history.slice(-8))}`;
  const reply=await gemini(replyPrompt,gemKey);
  return {statusCode:200,headers:{"Content-Type":"application/json"},body:JSON.stringify({reply})};
 }catch(e){return {statusCode:500,headers:{"Content-Type":"application/json"},body:JSON.stringify({error:e.message||"Weather request failed."})};}
};
