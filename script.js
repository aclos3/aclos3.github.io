//  Author:  Andrew Clos
//  Originally written 11/20/2019 for my CS 290 final project; updated 2026.
//  Description: Current weather from OpenWeatherMap for a US zip code
//               (defaults to Newport, on the Oregon Coast).

(function () {
  var API_KEY = "bf08546c47c5648f711263e65706b5a9";
  var DEFAULT_ZIP = "97365";

  var form = document.getElementById("wx-form");
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };

  function toF(kelvin) { return ((kelvin - 273.15) * 9 / 5 + 32).toFixed(0) + "°"; }
  function inches(mm) { return mm ? (mm / 25.4).toFixed(2) + " in" : "0 in"; }
  function localTime(unix, offsetSeconds) {
    // show sunrise/sunset in the *location's* local time, not the visitor's
    var d = new Date((unix + offsetSeconds) * 1000);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  }

  function load(zip) {
    $("wx-error").hidden = true;
    fetch("https://api.openweathermap.org/data/2.5/weather?zip=" + encodeURIComponent(zip) + ",us&appid=" + API_KEY)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (w) {
        $("wx-place").textContent = w.name;
        $("wx-desc").textContent = w.weather && w.weather[0] ? w.weather[0].description : "";
        $("wx-temp").textContent = toF(w.main.temp);
        $("wx-high").textContent = toF(w.main.temp_max);
        $("wx-low").textContent = toF(w.main.temp_min);
        $("wx-humid").textContent = w.main.humidity + "%";
        $("wx-wind").textContent = (w.wind.speed * 2.237).toFixed(0) + " mph";
        $("wx-rain").textContent = inches(w.rain && (w.rain["1h"] || w.rain["3h"]));
        $("wx-sunrise").textContent = localTime(w.sys.sunrise, w.timezone);
        $("wx-sunset").textContent = localTime(w.sys.sunset, w.timezone);
      })
      .catch(function () {
        $("wx-error").textContent = "Couldn't find weather for " + zip + ". Check the zip code and try again.";
        $("wx-error").hidden = false;
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var zip = $("wx-zip").value.trim();
    if (/^\d{5}$/.test(zip)) {
      load(zip);
    } else {
      $("wx-error").textContent = "Please enter a 5-digit US zip code.";
      $("wx-error").hidden = false;
    }
  });

  load(DEFAULT_ZIP);
})();
