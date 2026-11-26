var viewEl = null;
var currentRoute = "";
var homeChartMode = "gdp";
var homeSortKey = "gdp";
var homeSortDir = -1;
var homeQuery = "";
var comparePicked = ["usa", "chn", "ind"];
var compareIndicator = "gdp";
var indicatorKey = "gdp";
var indicatorSortKey = "value";
var indicatorSortDir = -1;
var countryChartMode = "growth";

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function setActiveNav(route) {
  var links = document.querySelectorAll(".nav a");
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute("href");
    var on = (route === "home" && href === "#/") ||
      (route === "compare" && href === "#/compare") ||
      (route === "indicators" && href === "#/indicators") ||
      (route === "about" && href === "#/about");
    if (on) links[i].classList.add("active");
    else links[i].classList.remove("active");
  }
}

function countryRows(list) {
  var out = "";
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    out += "<tr><td class=\"rank\">" + (i + 1) + "</td>" +
      "<td><a class=\"country-link\" href=\"#/country/" + c.code + "\">" + esc(c.name) + "</a><br><span class=\"small\">" + esc(c.region) + "</span></td>" +
      "<td class=\"num\">" + formatValue("population", c.population) + "</td>" +
      "<td class=\"num\">" + formatValue("gdp", c.gdp) + "</td>" +
      "<td class=\"num\">" + formatValue("gdpPerCapita", c.gdpPerCapita) + "</td>" +
      "<td class=\"num\">" + formatValue("growth", c.growth) + "</td>" +
      "<td class=\"num\">" + formatValue("unemployment", c.unemployment) + "</td>" +
      "<td class=\"num\">" + formatValue("inflation", c.inflation) + "</td></tr>";
  }
  return out;
}

function sortedCountries(key, dir) {
  var list = COUNTRIES.slice();
  list.sort(function (a, b) {
    if (key === "name") return dir * a.name.localeCompare(b.name);
    return dir * (a[key] - b[key]);
  });
  return list;
}

function homeTableHtml() {
  var list = sortedCountries(homeSortKey, homeSortDir);
  if (homeQuery) {
    var q = homeQuery.toLowerCase();
    list = list.filter(function (c) {
      return c.name.toLowerCase().indexOf(q) >= 0 || c.region.toLowerCase().indexOf(q) >= 0 || c.capital.toLowerCase().indexOf(q) >= 0;
    });
  }
  var arrow = homeSortDir === -1 ? " ▼" : " ▲";
  function th(key, label, num) {
    var cls = "sortable" + (num ? " num" : "");
    var mark = homeSortKey === key ? arrow : "";
    return "<th data-sort=\"" + key + "\" class=\"" + cls + "\">" + label + mark + "</th>";
  }
  var html = "<table><thead><tr><th>#</th>" + th("name", "Country") + th("population", "Population", true) + th("gdp", "GDP", true) + th("gdpPerCapita", "GDP per capita", true) + th("growth", "Growth 2024", true) + th("unemployment", "Unemployment", true) + th("inflation", "Inflation", true) + "</tr></thead><tbody>";
  if (list.length === 0) {
    html += "<tr><td colspan=\"8\">No country matches that search. Try another name or region.</td></tr>";
  } else {
    html += countryRows(list);
  }
  html += "</tbody></table>";
  return html;
}

function drawHomeChart() {
  var canvas = document.getElementById("homeChart");
  if (!canvas) return;
  var sorted = sortedCountries(homeChartMode, -1);
  var labels = sorted.map(function (c) { return c.name; });
  var values = sorted.map(function (c) { return c[homeChartMode]; });
  var fmt = homeChartMode === "gdp"
    ? function (v) { return "$" + Math.round(v).toLocaleString("en-US") + " bn"; }
    : function (v) { return v >= 1000 ? (v / 1000).toFixed(2) + " bn" : v.toFixed(1) + " m"; };
  var axis = homeChartMode === "gdp"
    ? function (v) { return "$" + (v / 1000).toFixed(0) + " tn"; }
    : function (v) { return (v / 1000).toFixed(2) + " bn"; };
  var title = homeChartMode === "gdp" ? "GDP, current US$ — 2024" : "Population — 2024";
  drawBarChart(canvas, labels, values, fmt, title, axis);
}

function renderHome() {
  var top = sortedCountries("gdp", -1)[0];
  var biggest = sortedCountries("population", -1)[0];
  var fastest = sortedCountries("growth", -1)[0];
  var richest = sortedCountries("gdpPerCapita", -1)[0];
  var html = "<p class=\"eyebrow\">National statistics · 2024</p>" +
    "<h1>Eight economies, one clear picture</h1>" +
    "<p class=\"lede\">Statline gathers the headline numbers for eight economies — population, output, growth, jobs, prices and how long people live — from the World Bank and national statistics offices, each figure labelled with its source and year.</p>" +
    "<div class=\"cards\">" +
    "<div class=\"card\"><p class=\"k\">World GDP, 2024</p><p class=\"v\">$111.7 tn</p><p class=\"s\">World Bank WDI</p></div>" +
    "<div class=\"card\"><p class=\"k\">World population, 2024</p><p class=\"v\">8.16 bn</p><p class=\"s\">World Bank WDI</p></div>" +
    "<div class=\"card\"><p class=\"k\">Largest economy</p><p class=\"v\">" + esc(top.name) + "</p><p class=\"s\">$" + (top.gdp / 1000).toFixed(2) + " trillion GDP</p></div>" +
    "<div class=\"card\"><p class=\"k\">Fastest growth, 2024</p><p class=\"v\">" + esc(fastest.name) + "</p><p class=\"s\">" + fastest.growth.toFixed(1) + "% real GDP growth</p></div>" +
    "</div>" +
    "<div class=\"panel\"><h2>Biggest economies</h2>" +
    "<div class=\"controls\"><button class=\"btn\" id=\"chartGdp\" type=\"button\">GDP</button><button class=\"btn\" id=\"chartPop\" type=\"button\">Population</button>" +
    "<span class=\"muted\">Ranked largest first. Switch to compare the same eight by people instead of money.</span></div>" +
    "<div class=\"chart-wrap\"><canvas id=\"homeChart\"></canvas></div></div>" +
    "<div class=\"panel\"><h2>All eight countries</h2>" +
    "<div class=\"controls\"><input type=\"search\" id=\"homeSearch\" placeholder=\"Search a country, region or capital\" aria-label=\"Search countries\" value=\"" + esc(homeQuery) + "\">" +
    "<button class=\"btn\" id=\"homeCsv\" type=\"button\">Download table as CSV</button>" +
    "<span class=\"muted\">Click a column heading to sort. Figures are 2024 unless stated.</span></div>" +
    "<div id=\"homeTable\">" + homeTableHtml() + "</div>" +
    "<p class=\"small\">Most populous: " + esc(biggest.name) + " (" + biggest.population.toFixed(2) + " million). Highest GDP per capita: " + esc(richest.name) + " ($" + richest.gdpPerCapita.toLocaleString("en-US") + "). Full sources are on the <a href=\"#/about\">Sources &amp; method</a> page.</p></div>";
  viewEl.innerHTML = html;
  var btnGdp = document.getElementById("chartGdp");
  var btnPop = document.getElementById("chartPop");
  btnGdp.classList.toggle("on", homeChartMode === "gdp");
  btnPop.classList.toggle("on", homeChartMode === "population");
  btnGdp.addEventListener("click", function () { homeChartMode = "gdp"; renderHome(); });
  btnPop.addEventListener("click", function () { homeChartMode = "population"; renderHome(); });
  drawHomeChart();
  var search = document.getElementById("homeSearch");
  search.addEventListener("input", function () {
    homeQuery = search.value;
    document.getElementById("homeTable").innerHTML = homeTableHtml();
    bindHomeSort();
  });
  bindHomeSort();
  document.getElementById("homeCsv").addEventListener("click", downloadHomeCsv);
  window.addEventListener("resize", drawHomeChart);
}

function bindHomeSort() {
  var heads = document.querySelectorAll("#homeTable th.sortable");
  for (var i = 0; i < heads.length; i++) {
    heads[i].addEventListener("click", function () {
      var key = this.getAttribute("data-sort");
      if (homeSortKey === key) homeSortDir = -homeSortDir;
      else { homeSortKey = key; homeSortDir = key === "name" ? 1 : -1; }
      document.getElementById("homeTable").innerHTML = homeTableHtml();
      bindHomeSort();
    });
  }
}

function downloadHomeCsv() {
  var lines = ["Country,Region,Capital,Population (million),GDP (US$ bn),GDP per capita (US$),Real GDP growth 2024 (%),Unemployment 2024 (%),CPI inflation 2024 (%),Life expectancy (years)"];
  var list = sortedCountries(homeSortKey, homeSortDir);
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    lines.push([c.name, c.region, c.capital, c.population, c.gdp, c.gdpPerCapita, c.growth, c.unemployment, c.inflation, c.lifeExpectancy].join(","));
  }
  var blob = new Blob([lines.join("\n")], { type: "text/csv" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "statline-countries-2024.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
}

function renderCountry(code) {
  var c = countryByCode(code);
  if (!c) { renderNotFound(); return; }
  var idx = COUNTRIES.indexOf(c);
  var prev = COUNTRIES[(idx - 1 + COUNTRIES.length) % COUNTRIES.length];
  var next = COUNTRIES[(idx + 1) % COUNTRIES.length];
  var gdpChange = ((c.gdp - c.gdp2020) / c.gdp2020 * 100).toFixed(1);
  var rows = "";
  for (var i = 0; i < INDICATORS.length; i++) {
    var ind = INDICATORS[i];
    var year = ind.key === "lifeExpectancy" ? "2023" : "2024";
    rows += "<tr><td>" + esc(ind.label) + "</td><td class=\"num\"><strong>" + formatValue(ind.key, c[ind.key]) + "</strong></td><td class=\"num\">" + year + "</td><td>" + esc(ind.source) + "</td></tr>";
  }
  var html = "<p class=\"eyebrow\">" + esc(c.region) + " · Country profile</p>" +
    "<h1>" + esc(c.name) + "</h1>" +
    "<p><span class=\"pill\">Capital: " + esc(c.capital) + "</span><span class=\"pill\">Currency: " + esc(c.currency) + "</span></p>" +
    "<p class=\"lede\">" + esc(c.blurb) + "</p>" +
    "<div class=\"statgrid\">" +
    "<div class=\"card\"><p class=\"k\">Population, 2024</p><p class=\"v\">" + c.population.toFixed(2) + " m</p><p class=\"s\">World Bank WDI</p></div>" +
    "<div class=\"card\"><p class=\"k\">GDP, 2024</p><p class=\"v\">$" + (c.gdp / 1000).toFixed(2) + " tn</p><p class=\"s\">" + gdpChange + "% since 2020</p></div>" +
    "<div class=\"card\"><p class=\"k\">GDP per capita, 2024</p><p class=\"v\">$" + c.gdpPerCapita.toLocaleString("en-US") + "</p><p class=\"s\">World Bank WDI</p></div>" +
    "<div class=\"card\"><p class=\"k\">Real GDP growth, 2024</p><p class=\"v\">" + c.growth.toFixed(1) + "%</p><p class=\"s\">World Bank WDI</p></div>" +
    "<div class=\"card\"><p class=\"k\">Unemployment, 2024</p><p class=\"v\">" + c.unemployment.toFixed(1) + "%</p><p class=\"s\">Modelled ILO estimates</p></div>" +
    "<div class=\"card\"><p class=\"k\">Inflation, 2024</p><p class=\"v\">" + c.inflation.toFixed(1) + "%</p><p class=\"s\">Consumer prices</p></div>" +
    "<div class=\"card\"><p class=\"k\">Life expectancy, 2023</p><p class=\"v\">" + c.lifeExpectancy.toFixed(1) + " yrs</p><p class=\"s\">World Bank WDI</p></div>" +
    "<div class=\"card\"><p class=\"k\">GDP in 2020</p><p class=\"v\">$" + (c.gdp2020 / 1000).toFixed(2) + " tn</p><p class=\"s\">World Bank WDI</p></div>" +
    "</div>" +
    "<div class=\"panel\"><h2>Growth and size</h2>" +
    "<div class=\"controls\"><button class=\"btn\" id=\"ctGrowth\" type=\"button\">Growth 2020–2024</button><button class=\"btn\" id=\"ctSize\" type=\"button\">GDP 2020 vs 2024</button></div>" +
    "<div class=\"chart-wrap\"><canvas id=\"countryChart\"></canvas></div>" +
    "<p class=\"small\" id=\"countryChartNote\"></p></div>" +
    "<div class=\"panel\"><h2>Every indicator, with its source</h2>" +
    "<table><thead><tr><th>Indicator</th><th class=\"num\">Value</th><th class=\"num\">Year</th><th>Source</th></tr></thead><tbody>" + rows + "</tbody></table>" +
    "<div class=\"source-note\">All figures are the latest published values at the time this site was compiled (November 2026). Hong Kong's unemployment and inflation come from its Census and Statistics Department; every other figure here is from the World Bank's World Development Indicators.</div></div>" +
    "<p><a href=\"#/country/" + prev.code + "\">← " + esc(prev.name) + "</a> &nbsp;·&nbsp; <a href=\"#/\">All countries</a> &nbsp;·&nbsp; <a href=\"#/country/" + next.code + "\">" + esc(next.name) + " →</a> &nbsp;·&nbsp; <a href=\"#/compare\">Compare " + esc(c.name) + " with others</a></p>";
  viewEl.innerHTML = html;
  var bGrowth = document.getElementById("ctGrowth");
  var bSize = document.getElementById("ctSize");
  bGrowth.classList.toggle("on", countryChartMode === "growth");
  bSize.classList.toggle("on", countryChartMode === "size");
  bGrowth.addEventListener("click", function () { countryChartMode = "growth"; renderCountry(code); });
  bSize.addEventListener("click", function () { countryChartMode = "size"; renderCountry(code); });
  drawCountryChart(c);
  window.addEventListener("resize", function () { drawCountryChart(c); });
}

function drawCountryChart(c) {
  var canvas = document.getElementById("countryChart");
  if (!canvas) return;
  var note = document.getElementById("countryChartNote");
  if (countryChartMode === "growth") {
    drawLineChart(canvas, YEARS, [{ name: c.name, values: c.growthSeries }], "Real GDP growth, % per year — " + c.name);
    note.textContent = "Annual real GDP growth, 2020–2024. Source: World Bank WDI, NY.GDP.MKTP.KD.ZG.";
  } else {
    drawChangeBars(canvas, [c.name], [c.gdp2020], [c.gdp], "GDP, current US$ — 2020 vs 2024");
    note.textContent = "Nominal GDP in current US dollars. Source: World Bank WDI, NY.GDP.MKTP.CD.";
  }
}

function renderCompare() {
  var checks = "";
  for (var i = 0; i < COUNTRIES.length; i++) {
    var c = COUNTRIES[i];
    var on = comparePicked.indexOf(c.code) >= 0;
    checks += "<label><input type=\"checkbox\" data-code=\"" + c.code + "\"" + (on ? " checked" : "") + "> " + esc(c.name) + "</label>";
  }
  var options = "";
  for (var j = 0; j < INDICATORS.length; j++) {
    options += "<option value=\"" + INDICATORS[j].key + "\"" + (INDICATORS[j].key === compareIndicator ? " selected" : "") + ">" + esc(INDICATORS[j].label) + "</option>";
  }
  var picked = COUNTRIES.filter(function (c) { return comparePicked.indexOf(c.code) >= 0; });
  var tableHead = "<tr><th>Indicator</th>";
  for (var p = 0; p < picked.length; p++) tableHead += "<th class=\"num\">" + esc(picked[p].name) + "</th>";
  tableHead += "</tr>";
  var tableBody = "";
  for (var k = 0; k < INDICATORS.length; k++) {
    var ind = INDICATORS[k];
    tableBody += "<tr><td>" + esc(ind.label) + " <span class=\"small\">(" + esc(ind.unit) + ")</span></td>";
    for (var m = 0; m < picked.length; m++) {
      tableBody += "<td class=\"num\">" + formatValue(ind.key, picked[m][ind.key]) + "</td>";
    }
    tableBody += "</tr>";
  }
  var ind = indicatorByKey(compareIndicator);
  var html = "<p class=\"eyebrow\">Compare</p>" +
    "<h1>Compare countries side by side</h1>" +
    "<p class=\"lede\">Pick two or three countries and one indicator. The chart and the table update together, so the same numbers are always shown both ways.</p>" +
    "<div class=\"panel\"><h2>Choose countries</h2><div class=\"checks\">" + checks + "</div>" +
    "<p class=\"muted\" id=\"compareHint\">" + picked.length + " selected. Pick 2 or 3 to compare.</p>" +
    "<div class=\"controls\"><label for=\"compareSelect\">Indicator</label><select id=\"compareSelect\">" + options + "</select></div>" +
    "<div class=\"chart-wrap\"><canvas id=\"compareChart\"></canvas></div>" +
    "<p class=\"small\">" + esc(ind.label) + ": " + esc(ind.note) + " Source: " + esc(ind.source) + ".</p></div>" +
    "<div class=\"panel\"><h2>Comparison table — 2024</h2><table><thead>" + tableHead + "</thead><tbody>" + tableBody + "</tbody></table>" +
    "<p class=\"small\">Life expectancy is 2023; every other indicator is 2024. Sources are listed per indicator on the <a href=\"#/about\">Sources &amp; method</a> page.</p></div>";
  viewEl.innerHTML = html;
  var boxes = document.querySelectorAll(".checks input[type=\"checkbox\"]");
  for (var b = 0; b < boxes.length; b++) {
    boxes[b].addEventListener("change", function () {
      var code = this.getAttribute("data-code");
      var at = comparePicked.indexOf(code);
      if (this.checked && at < 0) {
        if (comparePicked.length >= 3) {
          this.checked = false;
          document.getElementById("compareHint").textContent = "Three at most — uncheck one first.";
          return;
        }
        comparePicked.push(code);
      } else if (!this.checked && at >= 0) {
        comparePicked.splice(at, 1);
      }
      renderCompare();
    });
  }
  document.getElementById("compareSelect").addEventListener("change", function () {
    compareIndicator = this.value;
    renderCompare();
  });
  drawCompareChart(picked, ind);
  window.addEventListener("resize", function () { drawCompareChart(picked, ind); });
}

function drawCompareChart(picked, ind) {
  var canvas = document.getElementById("compareChart");
  if (!canvas) return;
  if (picked.length === 0) {
    var box = setupCanvas(canvas, 120);
    box.ctx.fillStyle = "#5a6b76";
    box.ctx.font = "15px system-ui, -apple-system, Segoe UI, sans-serif";
    box.ctx.fillText("Pick at least one country to draw the chart.", 8, 60);
    return;
  }
  var labels = picked.map(function (c) { return c.name; });
  var values = picked.map(function (c) { return c[ind.key]; });
  drawBarChart(canvas, labels, values, function (v) { return formatValue(ind.key, v); }, ind.label + " — 2024 (" + ind.unit + ")", function (v) {
    if (ind.key === "gdp") return "$" + (v / 1000).toFixed(0) + " tn";
    if (ind.key === "population") return (v / 1000).toFixed(2) + " bn";
    return formatShort(ind.key, v);
  });
}

function renderIndicators() {
  var options = "";
  for (var j = 0; j < INDICATORS.length; j++) {
    options += "<option value=\"" + INDICATORS[j].key + "\"" + (INDICATORS[j].key === indicatorKey ? " selected" : "") + ">" + esc(INDICATORS[j].label) + " — " + esc(INDICATORS[j].unit) + "</option>";
  }
  var ind = indicatorByKey(indicatorKey);
  var list = COUNTRIES.slice();
  list.sort(function (a, b) {
    if (indicatorSortKey === "name") return indicatorSortDir * a.name.localeCompare(b.name);
    return indicatorSortDir * (a[indicatorKey] - b[indicatorKey]);
  });
  var arrow = indicatorSortDir === -1 ? " ▼" : " ▲";
  var rows = "";
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    rows += "<tr><td class=\"rank\">" + (i + 1) + "</td><td><a class=\"country-link\" href=\"#/country/" + c.code + "\">" + esc(c.name) + "</a></td><td class=\"num\"><strong>" + formatValue(indicatorKey, c[indicatorKey]) + "</strong></td><td class=\"num\">" + (indicatorKey === "lifeExpectancy" ? "2023" : "2024") + "</td></tr>";
  }
  var html = "<p class=\"eyebrow\">Indicators</p>" +
    "<h1>One indicator, all eight countries</h1>" +
    "<p class=\"lede\">Choose an indicator to rank every country on it. The chart and the table show the same ranking, and every value carries its source and year.</p>" +
    "<div class=\"panel\"><div class=\"controls\"><label for=\"indicatorSelect\">Indicator</label><select id=\"indicatorSelect\">" + options + "</select></div>" +
    "<div class=\"chart-wrap\"><canvas id=\"indicatorChart\"></canvas></div>" +
    "<p class=\"small\">" + esc(ind.note) + " Source: " + esc(ind.source) + ".</p></div>" +
    "<div class=\"panel\"><h2>Ranked table — " + esc(ind.label) + "</h2>" +
    "<table><thead><tr><th>#</th><th data-isort=\"name\" class=\"sortable\">Country" + (indicatorSortKey === "name" ? arrow : "") + "</th><th data-isort=\"value\" class=\"sortable num\">Value" + (indicatorSortKey === "value" ? arrow : "") + "</th><th class=\"num\">Year</th></tr></thead><tbody>" + rows + "</tbody></table>" +
    "<p class=\"small\">Click a column heading to sort. Open a country to see all seven indicators for it.</p></div>";
  viewEl.innerHTML = html;
  document.getElementById("indicatorSelect").addEventListener("change", function () {
    indicatorKey = this.value;
    indicatorSortKey = "value";
    indicatorSortDir = -1;
    renderIndicators();
  });
  var heads = document.querySelectorAll("th.sortable");
  for (var h = 0; h < heads.length; h++) {
    heads[h].addEventListener("click", function () {
      var key = this.getAttribute("data-isort");
      if (indicatorSortKey === key) indicatorSortDir = -indicatorSortDir;
      else { indicatorSortKey = key; indicatorSortDir = key === "name" ? 1 : -1; }
      renderIndicators();
    });
  }
  var chartSorted = list.slice().sort(function (a, b) { return b[indicatorKey] - a[indicatorKey]; });
  function drawIndicatorChart() {
    var canvas = document.getElementById("indicatorChart");
    if (!canvas) return;
    drawBarChart(
      canvas,
      chartSorted.map(function (c) { return c.name; }),
      chartSorted.map(function (c) { return c[indicatorKey]; }),
      function (v) { return formatValue(indicatorKey, v); },
      ind.label + " — ranked, " + (indicatorKey === "lifeExpectancy" ? "2023" : "2024"),
      function (v) {
        if (indicatorKey === "gdp") return "$" + (v / 1000).toFixed(0) + " tn";
        if (indicatorKey === "population") return (v / 1000).toFixed(2) + " bn";
        return formatShort(indicatorKey, v);
      }
    );
  }
  drawIndicatorChart();
  window.addEventListener("resize", drawIndicatorChart);
}

function renderAbout() {
  var rows = "";
  for (var i = 0; i < INDICATORS.length; i++) {
    var ind = INDICATORS[i];
    rows += "<tr><td>" + esc(ind.label) + "</td><td>" + esc(ind.unit) + "</td><td>" + esc(ind.source) + "</td><td>" + esc(ind.note) + "</td></tr>";
  }
  var html = "<p class=\"eyebrow\">Sources &amp; method</p>" +
    "<h1>Where every number comes from</h1>" +
    "<p class=\"lede\">Statline is a reference site, not a news site. Every figure on it is a published statistic, labelled with its source and reference year, and nothing here is estimated by us or fetched live.</p>" +
    "<div class=\"panel\"><h2>Sources by indicator</h2>" +
    "<table><thead><tr><th>Indicator</th><th>Unit</th><th>Source</th><th>What it measures</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
    "<div class=\"panel\"><h2>How to read the figures</h2>" +
    "<dl class=\"keyfacts\">" +
    "<dt>Reference year</dt><dd>Most figures are 2024, the latest complete year published by the World Bank at compilation time (November 2026). Life expectancy is 2023, the latest year in that series.</dd>" +
    "<dt>Current US dollars</dt><dd>GDP is at current prices, converted at official exchange rates. A weaker currency can shrink a country's dollar GDP even when its real economy grew — Japan in 2024 is the clearest case here.</dd>" +
    "<dt>Real growth</dt><dd>Growth rates are at constant prices, so they show the change in volume, not prices. The 2020–2024 series on each country page uses the same World Bank series.</dd>" +
    "<dt>Unemployment</dt><dd>Modelled estimates from the International Labour Organization, as published by the World Bank. Definitions differ slightly by country; Hong Kong's figure is its Census and Statistics Department's annual average.</dd>" +
    "<dt>Hong Kong</dt><dd>Shown as Hong Kong SAR. Its GDP, population, growth and life expectancy are World Bank series; its unemployment and inflation are from the Census and Statistics Department.</dd>" +
    "<dt>Rounding</dt><dd>Figures are shown rounded — GDP to the nearest $10 billion, population to 0.01 million — so a per-capita figure worked out from the rounded numbers may differ by a few dollars from the published one.</dd>" +
    "</dl></div>" +
    "<div class=\"panel\"><h2>About Statline</h2>" +
    "<p>Statline was built as an original reference site: its design, text and charts are its own, and its numbers are public statistics credited to their publishers. It runs entirely from its own files — no live data feed, no tracking, no account — so every page works offline once loaded.</p>" +
    "<p>To cite a figure from this site, name the indicator, the country, the year and the source as shown beside it, for example: “GDP per capita, United States, 2024: $86,169 — World Bank WDI, NY.GDP.PCAP.CD.”</p>" +
    "<p><a href=\"#/\">Back to the overview</a></p></div>";
  viewEl.innerHTML = html;
}

function renderNotFound() {
  viewEl.innerHTML = "<h1>Page not found</h1><p class=\"lede\">That address is not one of Statline's pages. Try the overview, a country profile, the comparison or the indicator ranking.</p><p><a href=\"#/\">Back to the overview</a></p>";
}

function route() {
  var hash = location.hash || "#/";
  var parts = hash.replace(/^#\/?/, "").split("/");
  if (parts[0] === "" || parts.length === 1 && parts[0] === "") {
    currentRoute = "home";
    setActiveNav("home");
    renderHome();
  } else if (parts[0] === "country" && parts[1]) {
    currentRoute = "country";
    setActiveNav("");
    renderCountry(parts[1]);
  } else if (parts[0] === "compare") {
    currentRoute = "compare";
    setActiveNav("compare");
    renderCompare();
  } else if (parts[0] === "indicators") {
    currentRoute = "indicators";
    setActiveNav("indicators");
    renderIndicators();
  } else if (parts[0] === "about") {
    currentRoute = "about";
    setActiveNav("about");
    renderAbout();
  } else {
    currentRoute = "notfound";
    setActiveNav("");
    renderNotFound();
  }
  window.scrollTo(0, 0);
}
