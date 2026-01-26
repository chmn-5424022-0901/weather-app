import { useState } from "react";
import TempChart from "./TempChart";
import MapPicker from "./components/MapPicker";

export default function Main() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const LS_RECENT = "weather_recent_v1";
  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_RECENT) || "[]");
    } catch {
      return [];
    }
  });
  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
  function summarizeForecast(list) {
    const byDay = new Map();
    for (const item of list) {
      const day = item.dt_txt.slice(0, 10); // "YYYY-MM-DD"
      const temp = item.main.temp;
      if (!byDay.has(day)) {
        byDay.set(day, {
          day,
          min: temp,
          max: temp,
          icon: item.weather?.[0]?.icon,
          desc: item.weather?.[0]?.description,
          bestHourDiff: Math.abs(Number(item.dt_txt.slice(11, 13)) - 12),
        });
      } else {
        const d = byDay.get(day);
        d.min = Math.min(d.min, temp);
        d.max = Math.max(d.max, temp);
        const hour = Number(item.dt_txt.slice(11, 13));
        const diff = Math.abs(hour - 12);
        if (diff < d.bestHourDiff) {
          d.bestHourDiff = diff;
          d.icon = item.weather?.[0]?.icon;
          d.desc = item.weather?.[0]?.description;
        }
      }
    }
    return Array.from(byDay.values()).slice(0, 5);
  }
  const pushRecent = (name) => {
    setRecent((prev) => {
      const next = [name, ...prev.filter((x) => x !== name)].slice(0, 5);
      localStorage.setItem(LS_RECENT, JSON.stringify(next));
      return next;
    });
  };
  const fetchForecastByCity = async (cityName) => {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric&lang=ja`
    );
    if (!res.ok) throw new Error("予報を取得できません");
    const data = await res.json();
    setForecast(summarizeForecast(data.list || []));
  };
  const fetchForecastByGeo = async (lat, lon) => {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ja`
    );
    if (!res.ok) throw new Error("予報を取得できません");
    const data = await res.json();
    setForecast(summarizeForecast(data.list || []));
  };
  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=ja`
      );
      if (!res.ok) throw new Error("天気情報を取得できません");
      const data = await res.json();
      setWeather(data);
      pushRecent(data.name);
      await fetchForecastByCity(data.name);
    } catch (err) {
      setError(err.message || "不明なエラー");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };
  const fetchWeatherByGeo = async () => {
    if (!navigator.geolocation) {
      setError("このブラウザは位置情報に対応していません");
      return;
    }
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ja`
          );
          if (!res.ok) throw new Error("現在地の天気情報を取得できません");
          const data = await res.json();
          setWeather(data);
          pushRecent(data.name);
          await fetchForecastByGeo(lat, lon);
        } catch (err) {
          setError(err.message || "不明なエラー");
          setWeather(null);
          setForecast([]);
        } finally {
          setLoading(false);
        }
      },
      (geoErr) => {
        const msg =
          geoErr.code === 1
            ? "位置情報の許可が必要です（ブラウザの許可をONにしてね）"
            : "位置情報を取得できませんでした";
        setError(msg);
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };
  const fetchWeatherByLatLon = async (lat, lon) => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ja`
      );
      if (!res.ok) throw new Error("天気を取得できません");

      const data = await res.json();
      setWeather(data);
      pushRecent(data.name);
      await fetchForecastByGeo(lat, lon);
    } catch (err) {
      setError(err.message || "不明なエラー");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <section className="card">
        <header className="cardHeader">
          <h1 className="cardTitle">
            {weather ? weather.weather[0].description : "Weather App"}
          </h1>
          <p className="cardSub">都市名で現在の天気を検索できます</p>
        </header>
        <div className="searchRow">
          <input
            className="input"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchWeather()}
            placeholder="都市名を入力（例：Tokyo）"
          />
          <button className="btn" onClick={fetchWeather} disabled={!city || loading}>
            {loading ? "取得中..." : "検索"}
          </button>
          <button
            className="btnSecondary"
            onClick={fetchWeatherByGeo}
            disabled={loading}
            title="現在地の天気を取得"
          >
            現在地
          </button>
        </div>
        <div className="mapBox">
          <p className="mapTitle">地図をクリックして都市を選択</p>
          <MapPicker
            onSelect={({ lat, lng }) => {
              fetchWeatherByLatLon(lat, lng);
            }}
          />
        </div>

        {error ? <p className="error">{error}</p> : null}
        {weather ? (
          <div className="weather">
            <div className="weatherTop">
              <div>
                <h3 className="city">{weather.name}</h3>
                <p className="desc">{weather.weather[0].description}</p>
              </div>
              <img
                className="icon"
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
              />
            </div>
            <div className="tempRow">
              <div className="temp">{Math.round(weather.main.temp)}℃</div>
              <div className="chips">
                <span className="chip">湿度 {weather.main.humidity}%</span>
                <span className="chip">体感 {Math.round(weather.main.feels_like)}℃</span>
              </div>
            </div>
            {forecast.length > 0 ? (
              <div className="forecast">
                <p className="forecastTitle">5日間予報</p>
                {forecast.length > 0 && (
                  <div className="chartBox">
                  <p className="forecastTitle">気温の推移</p>
                  <TempChart forecast={forecast} />
                  </div>
                )}

                <div className="forecastRow">
                  {forecast.map((d) => (
                    <div className="forecastCard" key={d.day}>
                      <div className="forecastDay">
                        {new Date(d.day).toLocaleDateString("ja-JP", {
                          month: "numeric",
                          day: "numeric",
                        })}
                      </div>
                      {d.icon ? (
                        <img
                          className="forecastIcon"
                          src={`https://openweathermap.org/img/wn/${d.icon}@2x.png`}
                          alt={d.desc || "forecast"}
                        />
                      ) : null}
                      <div className="forecastTemps">
                        <span>↑{Math.round(d.max)}℃</span>
                        <span>↓{Math.round(d.min)}℃</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="empty">
            <p>上の入力欄に都市名を入れて検索してみてね。</p>
            <div className="examples">
              <button className="ghost" onClick={() => setCity("Tokyo")}>
                Tokyo
              </button>
              <button className="ghost" onClick={() => setCity("Sapporo")}>
                Sapporo
              </button>
              <button className="ghost" onClick={() => setCity("Osaka")}>
                Osaka
              </button>
            </div>
          </div>
        )}
      </section>
      {recent.length > 0 ? (
        <div className="recentBox">
          <p className="recentTitle">最近検索した都市</p>
          <div className="recentRow">
            {recent.map((c) => (
              <button
                key={c}
                className="ghost"
                onClick={() => {
                  setCity(c);
                  setTimeout(fetchWeather, 0);
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </main>
  );
}