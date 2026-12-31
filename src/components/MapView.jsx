import { useEffect, useRef } from 'react';
import * as mapboxgl from 'mapbox-gl/esm';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const HCM = [106.7009, 10.7769];

function MapView({ onLocationChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: HCM,
      zoom: 11,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(HCM)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: 'Tìm địa điểm...',
    });
    map.addControl(geocoder, 'top-left');

    let lookupController = null;

    function selectSearchResult(event) {
      lookupController?.abort();
      lookupController = null;
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      map.flyTo({ center: [lng, lat], zoom: 14 });
      callbackRef.current?.({
        lng,
        lat,
        address: event.result.place_name || event.result.text || '',
        isResolvingAddress: false,
      });
    }

    async function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      lookupController?.abort();
      lookupController = new AbortController();
      const { signal } = lookupController;
      callbackRef.current?.({ lng, lat, address: '', isResolvingAddress: true });

      try {
        const params = new URLSearchParams({
          longitude: String(lng),
          latitude: String(lat),
          types: 'address,street',
          access_token: token,
        });
        const response = await fetch(`https://api.mapbox.com/search/geocode/v6/reverse?${params}`, { signal });
        if (!response.ok) {
          throw new Error(`Tra cứu địa chỉ thất bại (${response.status}).`);
        }

        const result = await response.json();
        const properties = result.features?.[0]?.properties;
        const address = properties?.full_address || properties?.name_preferred || properties?.name || '';
        callbackRef.current?.({
          lng,
          lat,
          address,
          isResolvingAddress: false,
          addressError: address ? '' : 'Không tìm thấy địa chỉ cụ thể tại vị trí này.',
        });
      } catch (error) {
        if (error.name === 'AbortError') return;
        callbackRef.current?.({
          lng,
          lat,
          address: '',
          isResolvingAddress: false,
          addressError: error.message,
        });
      }
    }
    geocoder.on('result', selectSearchResult);

    map.on('click', selectPoint);

    return () => {
      lookupController?.abort();
      geocoder.off('result', selectSearchResult);
      map.off('click', selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token]);

  if (!token) {
    return <p role="alert">Chưa cấu hình VITE_MAPBOX_TOKEN.</p>;
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
