const map = L.map("map").setView([22.3193, 114.1694], 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors",
}).addTo(map);

let markers = [];
let busMarkers = [];

document.getElementById("loadRoute").addEventListener("click", async () => {
  const company = document.getElementById("company").value;
  const route = document.getElementById("route").value.trim().toUpperCase();
  if (!route) {
    alert("請輸入路線號碼！");
    return;
  }

  loadRouteData(company, route);
});

async function loadRouteData(company, route) {
  clearMap();

  // API URL
  let stopApi, etaApi;
  if (company === "kmb") {
    stopApi = `https://data.etabus.gov.hk/v1/transport/kmb/route-stop/${route}/inbound/1`;
    etaApi = `https://data.etabus.gov.hk/v1/transport/kmb/eta/${route}`;
  } else {
    stopApi = `https://rt.data.gov.hk/v1/transport/citybus-nwfb/route-stop/${company}/${route}/inbound`;
    etaApi = `https://rt.data.gov.hk/v1/transport/citybus-nwfb/eta/${company}/${route}`;
  }

  try {
    // 取得途經站
    const stopRes = await fetch(stopApi);
    const stopData = await stopRes.json();

    const stopList = document.getElementById("stopList");
    stopList.innerHTML = "";

    for (let stop of stopData.data.slice(0, 30)) {
      const li = document.createElement("li");
      li.textContent = stop.stop + " (" + stop.seq + ")";
      stopList.appendChild(li);

      if (stop.lat && stop.long) {
        const marker = L.marker([stop.lat, stop.long]).addTo(map);
        markers.push(marker);
      }
    }

    // 取得 ETA 和車牌
    const etaRes = await fetch(etaApi);
    const etaData = await etaRes.json();

    for (let bus of etaData.data) {
      if (bus.lat && bus.long) {
        const busMarker = L.marker([bus.lat, bus.long], {
          icon: L.icon({
            iconUrl: "assets/bus-icon.png",
            iconSize: [30, 30],
          }),
        }).addTo(map);
        busMarker.bindPopup(
          `🚍 車牌: ${bus.plate || "未知"}<br>⏱️ 到站: ${bus.eta || "未知"}`
        );
        busMarkers.push(busMarker);
      }
    }
  } catch (err) {
    console.error("API 錯誤:", err);
    alert("無法取得巴士資料，請檢查路線/公司是否正確！");
  }
}

function clearMap() {
  markers.forEach((m) => map.removeLayer(m));
  busMarkers.forEach((m) => map.removeLayer(m));
  markers = [];
  busMarkers = [];
}
