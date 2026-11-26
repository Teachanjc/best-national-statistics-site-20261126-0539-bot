var WORLD = {
  populationMillions: 8160,
  gdpTrillion: 111.7,
  year: 2024,
  source: "World Bank, World Development Indicators"
};

var INDICATORS = [
  { key: "population", label: "Population", unit: "million people", format: "millions", source: "World Bank WDI, SP.POP.TOTL, 2024", note: "Mid-year population estimate." },
  { key: "gdp", label: "GDP", unit: "US$ billion", format: "billions", source: "World Bank WDI, NY.GDP.MKTP.CD, 2024", note: "Gross domestic product at current prices, converted to US dollars." },
  { key: "gdpPerCapita", label: "GDP per capita", unit: "US$", format: "dollars", source: "World Bank WDI, NY.GDP.PCAP.CD, 2024", note: "GDP divided by mid-year population." },
  { key: "growth", label: "Real GDP growth", unit: "% per year", format: "percent", source: "World Bank WDI, NY.GDP.MKTP.KD.ZG, 2024", note: "Annual percentage growth of GDP at constant prices." },
  { key: "unemployment", label: "Unemployment rate", unit: "% of labour force", format: "percent", source: "World Bank WDI, SL.UEM.TOTL.ZS (modelled ILO estimates), 2024", note: "Share of the labour force without work but available for and seeking employment." },
  { key: "inflation", label: "Consumer price inflation", unit: "% per year", format: "percent", source: "World Bank WDI, FP.CPI.TOTL.ZG, 2024; Hong Kong: Census and Statistics Department, 2024", note: "Annual change in the consumer price index." },
  { key: "lifeExpectancy", label: "Life expectancy at birth", unit: "years", format: "years", source: "World Bank WDI, SP.DYN.LE00.IN, 2023", note: "Years a newborn would live if current mortality rates stayed the same." }
];

var COUNTRIES = [
  {
    code: "usa", name: "United States", region: "North America", capital: "Washington, D.C.", currency: "US dollar (USD)",
    population: 340.11, gdp: 29300, gdp2020: 21380, gdpPerCapita: 86169, growth: 2.8,
    unemployment: 4.0, inflation: 2.9, lifeExpectancy: 78.4,
    growthSeries: [-2.2, 6.1, 2.5, 2.9, 2.8],
    blurb: "The world's largest economy. Services make up about four fifths of output, and the country leads in technology, finance and higher education. Growth cooled to 2.8% in 2024 after the post-pandemic rebound."
  },
  {
    code: "chn", name: "China", region: "East Asia", capital: "Beijing", currency: "Renminbi (CNY)",
    population: 1408.98, gdp: 18730, gdp2020: 15000, gdpPerCapita: 13293, growth: 5.0,
    unemployment: 4.6, inflation: 0.2, lifeExpectancy: 78.6,
    growthSeries: [2.2, 8.6, 3.0, 5.2, 5.0],
    blurb: "The world's second-largest economy and the largest measured by purchasing power. Manufacturing and exports drive output, while consumer prices were almost flat in 2024 at 0.2% inflation."
  },
  {
    code: "ind", name: "India", region: "South Asia", capital: "New Delhi", currency: "Indian rupee (INR)",
    population: 1450.94, gdp: 3760, gdp2020: 2680, gdpPerCapita: 2591, growth: 6.5,
    unemployment: 4.2, inflation: 4.7, lifeExpectancy: 67.7,
    growthSeries: [-5.8, 9.7, 7.0, 7.8, 6.5],
    blurb: "The world's most populous country since 2023 and its fastest-growing large economy, at 6.5% in 2024. GDP per capita is still low at $2,591, so the same growth adds less income per person than in richer economies."
  },
  {
    code: "jpn", name: "Japan", region: "East Asia", capital: "Tokyo", currency: "Japanese yen (JPY)",
    population: 123.98, gdp: 4190, gdp2020: 5190, gdpPerCapita: 33797, growth: -0.2,
    unemployment: 2.5, inflation: 2.7, lifeExpectancy: 84.0,
    growthSeries: [-4.2, 2.7, 1.0, 1.7, -0.2],
    blurb: "The world's fourth-largest economy and its longest-lived population, at 84.0 years. Output shrank slightly in 2024 and the population keeps falling, yet unemployment stays among the lowest anywhere at 2.5%."
  },
  {
    code: "deu", name: "Germany", region: "Western Europe", capital: "Berlin", currency: "Euro (EUR)",
    population: 83.52, gdp: 4690, gdp2020: 3940, gdpPerCapita: 56103, growth: -0.5,
    unemployment: 3.4, inflation: 2.2, lifeExpectancy: 80.7,
    growthSeries: [-3.8, 3.2, 1.8, -0.3, -0.5],
    blurb: "Europe's largest economy, built on manufacturing and exports. Output contracted for a second year in 2024, down 0.5%, while inflation eased to 2.2% and unemployment held at 3.4%."
  },
  {
    code: "gbr", name: "United Kingdom", region: "Northern Europe", capital: "London", currency: "Pound sterling (GBP)",
    population: 69.23, gdp: 3700, gdp2020: 2720, gdpPerCapita: 53341, growth: 1.1,
    unemployment: 4.4, inflation: 2.5, lifeExpectancy: 79.6,
    growthSeries: [-10.3, 8.6, 4.8, 0.4, 1.1],
    blurb: "The world's sixth-largest economy and a global centre for finance and services. Growth returned to 1.1% in 2024 after a near-flat 2023, and inflation fell back to 2.5%."
  },
  {
    code: "bra", name: "Brazil", region: "South America", capital: "Brasilia", currency: "Brazilian real (BRL)",
    population: 212.0, gdp: 2170, gdp2020: 1450, gdpPerCapita: 10236, growth: 3.4,
    unemployment: 6.8, inflation: 4.4, lifeExpectancy: 76.3,
    growthSeries: [-3.3, 5.0, 3.0, 3.2, 3.4],
    blurb: "Latin America's largest economy, rich in agriculture, mining and energy. Unemployment fell to 6.8% in 2024, its lowest in a decade, and the economy grew 3.4%."
  },
  {
    code: "hkg", name: "Hong Kong SAR", region: "East Asia", capital: "Hong Kong", currency: "Hong Kong dollar (HKD)",
    population: 7.53, gdp: 407, gdp2020: 344, gdpPerCapita: 54050, growth: 2.5,
    unemployment: 3.0, inflation: 1.7, lifeExpectancy: 85.9,
    growthSeries: [-6.5, 6.4, -2.3, 3.3, 2.5],
    blurb: "A small, open economy and one of the world's leading financial centres. Life expectancy is the highest of the eight profiles here at 85.9 years, and GDP per capita of $54,050 sits above Japan's."
  }
];

var YEARS = [2020, 2021, 2022, 2023, 2024];

function countryByCode(code) {
  for (var i = 0; i < COUNTRIES.length; i++) {
    if (COUNTRIES[i].code === code) return COUNTRIES[i];
  }
  return null;
}

function indicatorByKey(key) {
  for (var i = 0; i < INDICATORS.length; i++) {
    if (INDICATORS[i].key === key) return INDICATORS[i];
  }
  return INDICATORS[0];
}

function formatValue(key, value) {
  if (key === "population") return value.toFixed(2) + " m";
  if (key === "gdp") return "$" + value.toLocaleString("en-US") + " bn";
  if (key === "gdpPerCapita") return "$" + value.toLocaleString("en-US");
  if (key === "growth" || key === "unemployment" || key === "inflation") return value.toFixed(1) + "%";
  if (key === "lifeExpectancy") return value.toFixed(1) + " yrs";
  return String(value);
}

function formatShort(key, value) {
  if (key === "population") return value >= 1000 ? (value / 1000).toFixed(2) + " bn" : value.toFixed(1) + " m";
  if (key === "gdp") return value >= 1000 ? "$" + (value / 1000).toFixed(2) + " tn" : "$" + value + " bn";
  if (key === "gdpPerCapita") return "$" + Math.round(value / 1000) + "k";
  if (key === "growth" || key === "unemployment" || key === "inflation") return value.toFixed(1) + "%";
  if (key === "lifeExpectancy") return value.toFixed(1);
  return String(value);
}
