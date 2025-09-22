// 模擬巴士沿路線移動
let busSimulationIndex = 0;
let busTimer;

async function loadKMB(route) {
  clearMarkers();

  const res = await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/route-stop/${route}/outbound/1`);
  const data = await res.json();

  let stops = [];
  document.getElementById('stopList').innerHTML = "";
  for (let stop of data.data) {
    const stopInfo = await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/stop/${stop.stop}`);
    const stopData = await stopInfo.json();

    const li = document.createElement("li");
    li.textContent = stopData.data.name_tc + " (" + stopData.data.name_en + ")";
    document.getElementById('stopList').appendChild(li);

    let marker = L.marker([stopData.data.lat, stopData.data.long]).addTo(map)
      .bindPopup(stopData.data.name_en);
    stopMarkers.push(marker);

    stops.push([stopData.data.lat, stopData.data.long]);
  }

  simulateBus(stops, route);
}

// 模擬巴士行駛
function simulateBus(stops, route) {
  if (busTimer) clearInterval(busTimer);
  busMarkers.forEach(m => map.removeLayer(m));
  busMarkers = [];

  let busMarker = L.marker(stops[0], { icon: busIcon }).addTo(map)
    .bindPopup(`巴士 ${route}<br>模擬位置`);
  busMarkers.push(busMarker);

  busSimulationIndex = 0;

  busTimer = setInterval(() => {
    if (busSimulationIndex < stops.length - 1) {
      busSimulationIndex++;
      busMarker.setLatLng(stops[busSimulationIndex]);
    } else {
      busSimulationIndex = 0; // 重新循環（模擬新一班車）
    }
  }, 5000); // 每 5 秒跳去下一個站
}
