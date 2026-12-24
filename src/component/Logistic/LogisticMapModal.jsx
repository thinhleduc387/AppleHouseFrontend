import React, { useEffect, useRef, useState } from "react";

const MAPLIBRE_JS = "https://unpkg.com/maplibre-gl/dist/maplibre-gl.js";
const MAPLIBRE_CSS = "https://unpkg.com/maplibre-gl/dist/maplibre-gl.css";
const DEFAULT_CENTER = [106.660172, 10.762622]; // [lng, lat] fallback HCM

let maplibrePromise;

const loadMaplibre = () => {
  if (typeof window === "undefined") return Promise.reject();
  if (window.maplibregl) return Promise.resolve(window.maplibregl);

  if (!maplibrePromise) {
    if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = MAPLIBRE_CSS;
      document.head.appendChild(link);
    }
    maplibrePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = MAPLIBRE_JS;
      script.async = true;
      script.onload = () => resolve(window.maplibregl);
      script.onerror = reject;
      document.body.appendChild(script);
    });
  }
  return maplibrePromise;
};

const geocodeGoong = async (address, apiKey) => {
  if (!address || !apiKey) return null;
  const url = `https://rsapi.goong.io/geocode?address=${encodeURIComponent(
    address
  )}&api_key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const first = data?.results?.[0];
  const loc = first?.geometry?.location;
  if (!loc) return null;
  return {
    lng: Number(loc.lng),
    lat: Number(loc.lat),
    formatted: first.formatted_address || address,
  };
};

const decodePolyline = (polyline) => {
  if (!polyline) return [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  const coordinates = [];

  while (index < polyline.length) {
    let b;
    let shift = 0;
    let result = 0;

    do {
      b = polyline.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const deltaLat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += deltaLat;

    shift = 0;
    result = 0;
    do {
      b = polyline.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const deltaLng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += deltaLng;

    coordinates.push([lng / 1e5, lat / 1e5]);
  }

  return coordinates;
};

const fetchDrivingRoute = async (start, end, apiKey) => {
  if (!start || !end || !apiKey) return [];
  const params = new URLSearchParams({
    origin: `${start.lat},${start.lng}`,
    destination: `${end.lat},${end.lng}`,
    vehicle: "car",
    api_key: apiKey,
  });
  const res = await fetch(
    `https://rsapi.goong.io/Direction?${params.toString()}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  const polyline = data?.routes?.[0]?.overview_polyline?.points;
  return decodePolyline(polyline);
};

const LogisticMapModal = ({
  isOpen,
  onClose,
  startAddress,
  destinationAddress,
  trackingNumber,
  goongMapKey,
  goongApiKey,
}) => {
  console.log("🚀 ~ LogisticMapModal ~ startAddress:", startAddress);
  console.log(
    "🚀 ~ LogisticMapModal ~ destinationAddress:",
    destinationAddress
  );
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [error, setError] = useState("");

  const mapKey =
    goongMapKey ||
    import.meta.env.VITE_GOONG_MAP_KEY ||
    import.meta.env.VITE_GOONG_MAPKEY ||
    import.meta.env.VITE_GOONG_MAP_TOKEN;
  const apiKey =
    goongApiKey ||
    import.meta.env.VITE_GOONG_API_KEY ||
    import.meta.env.VITE_GOONG_KEY ||
    mapKey;

  useEffect(() => {
    if (!isOpen) return;
    let mapInstance;
    let cleanup = () => {};

    const initMap = async () => {
      try {
        const maplibre = await loadMaplibre();
        if (!mapKey) {
          setError("Thiếu Goong Map Key (VITE_GOONG_MAP_KEY).");
          return;
        }
        if (!mapContainerRef.current) return;

        mapInstance = new maplibre.Map({
          container: mapContainerRef.current,
          style: `https://tiles.goong.io/assets/goong_map_web.json?api_key=${
            mapKey || ""
          }`,
          center: DEFAULT_CENTER,
          zoom: 11,
        });
        mapRef.current = mapInstance;

        const [startPos, endPos] = await Promise.all([
          geocodeGoong(startAddress, apiKey),
          geocodeGoong(destinationAddress, apiKey),
        ]);

        if (!startPos && !endPos) {
          setError(
            "Không định vị được địa chỉ. Vui lòng kiểm tra lại hoặc thêm Goong API Key."
          );
          return;
        }
        setError("");

        const markers = [];
        const addMarker = (pos, label) => {
          if (!pos) return;
          const m = new maplibre.Marker({
            color: label === "Kho" ? "#1d4ed8" : "#16a34a",
          })
            .setLngLat([pos.lng, pos.lat])
            .setPopup(
              new maplibre.Popup().setHTML(
                `<strong>${label}</strong><br/>${pos.formatted || ""}`
              )
            )
            .addTo(mapInstance);
          markers.push(m);
        };

        addMarker(startPos, "Kho");
        addMarker(endPos, "Nhận");

        const coords = [];
        if (startPos) coords.push([startPos.lng, startPos.lat]);
        if (endPos) coords.push([endPos.lng, endPos.lat]);

        if (startPos && endPos) {
          const drivingRoute = await fetchDrivingRoute(
            startPos,
            endPos,
            apiKey
          );
          const straightLine = [
            [startPos.lng, startPos.lat],
            [endPos.lng, endPos.lat],
          ];
          const lineCoords =
            drivingRoute.length > 1 ? drivingRoute : straightLine;

          if (mapInstance.getSource("route")) {
            mapInstance.removeLayer("route");
            mapInstance.removeSource("route");
          }
          mapInstance.addSource("route", {
            type: "geojson",
            data: {
              type: "Feature",
              geometry: { type: "LineString", coordinates: lineCoords },
            },
          });
          mapInstance.addLayer({
            id: "route",
            type: "line",
            source: "route",
            layout: { "line-join": "round", "line-cap": "round" },
            paint: {
              "line-color": "#2563eb",
              "line-width": 5,
              "line-opacity": 0.9,
            },
          });

          const boundsCoords = drivingRoute.length > 1 ? drivingRoute : coords;
          if (boundsCoords.length) {
            const bounds = new maplibre.LngLatBounds(
              boundsCoords[0],
              boundsCoords[0]
            );
            boundsCoords.forEach((c) => bounds.extend(c));
            mapInstance.fitBounds(bounds, { padding: 50 });
          }
        } else if (coords.length) {
          const bounds = new maplibre.LngLatBounds(coords[0], coords[0]);
          coords.forEach((c) => bounds.extend(c));
          mapInstance.fitBounds(bounds, { padding: 50 });
        }

        cleanup = () => {
          markers.forEach((m) => m.remove());
          if (mapInstance?.getLayer("route")) mapInstance.removeLayer("route");
          if (mapInstance?.getSource("route"))
            mapInstance.removeSource("route");
          mapInstance?.remove();
        };
      } catch (err) {
        console.error("Load maplibre/goong failed", err);
        setError(
          "Không thể tải bản đồ. Vui lòng kiểm tra Goong key hoặc kết nối mạng."
        );
      }
    };

    initMap();
    return () => cleanup();
  }, [isOpen, startAddress, destinationAddress, mapKey, apiKey]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">
            Theo dõi đơn trên bản đồ
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Đóng bản đồ"
          >
            ✕
          </button>
        </div>
        <div className="h-[420px] relative">
          <div ref={mapContainerRef} className="w-full h-full" />
          {trackingNumber && (
            <div className="absolute top-4 left-4 bg-white shadow-md rounded-md px-3 py-2 text-sm font-semibold text-gray-800 border border-gray-200">
              Mã vận đơn: {trackingNumber}
            </div>
          )}
          {error && (
            <div className="absolute bottom-4 left-4 right-4 bg-white shadow-md rounded-md p-3 text-sm text-red-600 border border-red-200">
              {error}
            </div>
          )}
          {!mapKey && (
            <div className="absolute inset-x-4 bottom-16 bg-white shadow-md rounded-md p-3 text-xs text-gray-700 border border-gray-200">
              Chưa cấu hình Goong Map Key. Thêm VITE_GOONG_MAP_KEY và
              VITE_GOONG_API_KEY trong frontend/.env để hiển thị bản đồ và định
              tuyến.
            </div>
          )}
        </div>
        <div className="px-4 py-3 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-gray-100 text-gray-800 hover:bg-gray-200"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogisticMapModal;
