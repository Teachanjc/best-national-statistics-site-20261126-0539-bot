var ChartPalette = ["#0b5e6e", "#c96a1e", "#2e7d5b", "#7a4a8f", "#b03a48", "#3a6ea5", "#8a7d1e", "#555f6b"];

function setupCanvas(canvas, height) {
  var ratio = window.devicePixelRatio || 1;
  var width = canvas.parentElement.clientWidth;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  var ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx: ctx, width: width, height: height };
}

function niceMax(value) {
  var pow = Math.pow(10, Math.floor(Math.log10(value)));
  var n = value / pow;
  var nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
}

function axisTicks(ctx, padLeft, plotW, width, padRight, padTop, max, axisFn) {
  var step = plotW / 4;
  var sparse = step < 90;
  ctx.fillStyle = "#5a6b76";
  ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
  for (var g = 0; g <= 4; g++) {
    if (sparse && g !== 0 && g !== 4) continue;
    var x = padLeft + step * g;
    ctx.textAlign = g === 0 ? "left" : g === 4 ? "right" : "center";
    ctx.fillText(axisFn((max * g) / 4), x, padTop - 10);
  }
  ctx.textAlign = "left";
}

function drawBarChart(canvas, labels, values, formatFn, title, axisFn) {
  var box = setupCanvas(canvas, 300);
  var ctx = box.ctx;
  var width = box.width;
  var height = box.height;
  var padLeft = 118;
  var padRight = 86;
  var padTop = 52;
  var padBottom = 30;
  var plotW = width - padLeft - padRight;
  var plotH = height - padTop - padBottom;
  var max = niceMax(Math.max.apply(null, values) * 1.05);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#10222e";
  ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, 4, 18);
  ctx.strokeStyle = "#d7dee3";
  ctx.lineWidth = 1;
  for (var g = 0; g <= 4; g++) {
    var gy = padTop + plotH - (plotH * g) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, gy);
    ctx.lineTo(width - padRight, gy);
    ctx.stroke();
  }
  axisTicks(ctx, padLeft, plotW, width, padRight, padTop, max, axisFn || formatFn);
  var slot = plotH / values.length;
  var barH = Math.min(30, slot * 0.62);
  ctx.textAlign = "left";
  for (var i = 0; i < values.length; i++) {
    var y = padTop + slot * i + (slot - barH) / 2;
    var w = (plotW * values[i]) / max;
    ctx.fillStyle = ChartPalette[i % ChartPalette.length];
    ctx.fillRect(padLeft, y, Math.max(2, w), barH);
    ctx.fillStyle = "#10222e";
    ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(labels[i], 4, y + barH / 2 + 4);
    ctx.font = "600 12px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(formatFn(values[i]), padLeft + w + 8, y + barH / 2 + 4);
  }
  ctx.fillStyle = "#5a6b76";
  ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Source: World Bank WDI, 2024", 4, height - 8);
}

function drawGroupedBars(canvas, groups, seriesNames, seriesValues, formatFn, title, axisFn) {
  var box = setupCanvas(canvas, 320);
  var ctx = box.ctx;
  var width = box.width;
  var height = box.height;
  var padLeft = 118;
  var padRight = 86;
  var padTop = 52;
  var padBottom = 52;
  var plotW = width - padLeft - padRight;
  var plotH = height - padTop - padBottom;
  var all = [];
  for (var s = 0; s < seriesValues.length; s++) {
    for (var k = 0; k < seriesValues[s].length; k++) all.push(seriesValues[s][k]);
  }
  var max = niceMax(Math.max.apply(null, all) * 1.08);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#10222e";
  ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, 4, 18);
  ctx.strokeStyle = "#d7dee3";
  for (var g = 0; g <= 4; g++) {
    var gy = padTop + plotH - (plotH * g) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, gy);
    ctx.lineTo(width - padRight, gy);
    ctx.stroke();
  }
  axisTicks(ctx, padLeft, plotW, width, padRight, padTop, max, axisFn || formatFn);
  var slot = plotH / groups.length;
  var barH = Math.min(16, (slot * 0.62) / seriesValues.length);
  ctx.textAlign = "left";
  for (var i = 0; i < groups.length; i++) {
    var y0 = padTop + slot * i + (slot - barH * seriesValues.length) / 2;
    ctx.fillStyle = "#10222e";
    ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(groups[i], 4, y0 + (barH * seriesValues.length) / 2 + 4);
    for (var j = 0; j < seriesValues.length; j++) {
      var y = y0 + j * barH;
      var w = (plotW * seriesValues[j][i]) / max;
      ctx.fillStyle = ChartPalette[j % ChartPalette.length];
      ctx.fillRect(padLeft, y, Math.max(2, w), barH - 2);
      ctx.fillStyle = "#33454f";
      ctx.font = "11px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(formatFn(seriesValues[j][i]), padLeft + w + 6, y + barH / 2 + 3);
    }
  }
  ctx.textAlign = "left";
  for (var m = 0; m < seriesNames.length; m++) {
    var lx = padLeft + m * 150;
    ctx.fillStyle = ChartPalette[m % ChartPalette.length];
    ctx.fillRect(lx, height - 24, 12, 12);
    ctx.fillStyle = "#10222e";
    ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(seriesNames[m], lx + 18, height - 14);
  }
  ctx.fillStyle = "#5a6b76";
  ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("Source: World Bank WDI, 2024", 4, height - 34);
}

function drawLineChart(canvas, years, seriesList, title) {
  var box = setupCanvas(canvas, 300);
  var ctx = box.ctx;
  var width = box.width;
  var height = box.height;
  var padLeft = 52;
  var padRight = 20;
  var padTop = 34;
  var padBottom = 52;
  var plotW = width - padLeft - padRight;
  var plotH = height - padTop - padBottom;
  var lo = 0;
  var hi = 0;
  for (var s = 0; s < seriesList.length; s++) {
    for (var k = 0; k < seriesList[s].values.length; k++) {
      lo = Math.min(lo, seriesList[s].values[k]);
      hi = Math.max(hi, seriesList[s].values[k]);
    }
  }
  lo = Math.floor(lo - 1);
  hi = Math.ceil(hi + 1);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#10222e";
  ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, 4, 18);
  ctx.strokeStyle = "#d7dee3";
  ctx.fillStyle = "#5a6b76";
  ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "right";
  var zeroY = padTop + plotH - ((0 - lo) / (hi - lo)) * plotH;
  for (var g = 0; g <= 4; g++) {
    var v = lo + ((hi - lo) * g) / 4;
    var gy = padTop + plotH - ((v - lo) / (hi - lo)) * plotH;
    ctx.beginPath();
    ctx.moveTo(padLeft, gy);
    ctx.lineTo(width - padRight, gy);
    ctx.stroke();
    ctx.fillText(v.toFixed(0) + "%", padLeft - 8, gy + 4);
  }
  ctx.strokeStyle = "#9aa9b2";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(padLeft, zeroY);
  ctx.lineTo(width - padRight, zeroY);
  ctx.stroke();
  ctx.setLineDash([]);
  function xAt(i) {
    return padLeft + (plotW * i) / (years.length - 1);
  }
  function yAt(v) {
    return padTop + plotH - ((v - lo) / (hi - lo)) * plotH;
  }
  for (var a = 0; a < seriesList.length; a++) {
    ctx.strokeStyle = ChartPalette[a % ChartPalette.length];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (var p = 0; p < years.length; p++) {
      if (p === 0) ctx.moveTo(xAt(p), yAt(seriesList[a].values[p]));
      else ctx.lineTo(xAt(p), yAt(seriesList[a].values[p]));
    }
    ctx.stroke();
    ctx.fillStyle = ChartPalette[a % ChartPalette.length];
    for (var q = 0; q < years.length; q++) {
      ctx.beginPath();
      ctx.arc(xAt(q), yAt(seriesList[a].values[q]), 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#5a6b76";
  ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  for (var y = 0; y < years.length; y++) {
    ctx.fillText(String(years[y]), xAt(y), height - 32);
  }
  ctx.textAlign = "left";
  for (var m = 0; m < seriesList.length; m++) {
    var lx = padLeft + m * 150;
    ctx.fillStyle = ChartPalette[m % ChartPalette.length];
    ctx.fillRect(lx, height - 24, 12, 12);
    ctx.fillStyle = "#10222e";
    ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(seriesList[m].name, lx + 18, height - 14);
  }
}

function drawChangeBars(canvas, labels, v2020, v2024, title) {
  var box = setupCanvas(canvas, 300);
  var ctx = box.ctx;
  var width = box.width;
  var height = box.height;
  var padLeft = 118;
  var padRight = 96;
  var padTop = 52;
  var padBottom = 30;
  var plotW = width - padLeft - padRight;
  var plotH = height - padTop - padBottom;
  var max = niceMax(Math.max.apply(null, v2024) * 1.05);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#10222e";
  ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, 4, 18);
  ctx.strokeStyle = "#d7dee3";
  for (var g = 0; g <= 4; g++) {
    var gy = padTop + plotH - (plotH * g) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, gy);
    ctx.lineTo(width - padRight, gy);
    ctx.stroke();
  }
  axisTicks(ctx, padLeft, plotW, width, padRight, padTop, max, function (v) { return "$" + (v / 1000).toFixed(0) + " tn"; });
  var slot = plotH / labels.length;
  var barH = Math.min(13, slot * 0.3);
  ctx.textAlign = "left";
  for (var i = 0; i < labels.length; i++) {
    var y0 = padTop + slot * i + (slot - barH * 2 - 4) / 2;
    ctx.fillStyle = "#10222e";
    ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(labels[i], 4, y0 + barH + 2);
    ctx.fillStyle = "#9aa9b2";
    ctx.fillRect(padLeft, y0, Math.max(2, (plotW * v2020[i]) / max), barH);
    ctx.fillStyle = ChartPalette[i % ChartPalette.length];
    ctx.fillRect(padLeft, y0 + barH + 4, Math.max(2, (plotW * v2024[i]) / max), barH);
    ctx.fillStyle = "#33454f";
    ctx.font = "11px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText("$" + (v2020[i] / 1000).toFixed(2) + " tn", padLeft + (plotW * v2020[i]) / max + 6, y0 + barH / 2 + 3);
    ctx.fillText("$" + (v2024[i] / 1000).toFixed(2) + " tn", padLeft + (plotW * v2024[i]) / max + 6, y0 + barH * 1.5 + 7);
  }
  ctx.fillStyle = "#9aa9b2";
  ctx.fillRect(padLeft, height - 24, 12, 12);
  ctx.fillStyle = "#10222e";
  ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("2020", padLeft + 18, height - 14);
  ctx.fillStyle = ChartPalette[0];
  ctx.fillRect(padLeft + 80, height - 24, 12, 12);
  ctx.fillStyle = "#10222e";
  ctx.fillText("2024", padLeft + 98, height - 14);
  ctx.fillStyle = "#5a6b76";
  ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("Source: World Bank WDI, 2020 and 2024", 4, height - 34);
}
