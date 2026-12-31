import MapView from '../components/MapView.jsx'

export default function MapPage({ selectedLocation, attachedLocation, onChooseLocation, onAttachLocation }) {
  return (
    <section className="map-panel">
      <h1>Bản đồ cộng đồng</h1>
      <MapView onLocationChange={onChooseLocation} />
      {selectedLocation ? (
        <>
          <p className="selected-address">
            {selectedLocation.isResolvingAddress
              ? 'Đang tìm địa chỉ...'
              : selectedLocation.address
                ? `Đã chọn: ${selectedLocation.address}`
                : `Đã chọn tọa độ: ${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`}
          </p>
          {selectedLocation.addressError && <p role="status">{selectedLocation.addressError}</p>}
          <button type="button" className="button" disabled={selectedLocation.isResolvingAddress} onClick={() => onAttachLocation(selectedLocation)}>
            Sử dụng vị trí này cho bài đăng
          </button>
          {attachedLocation && <p className="location-attached" role="status">Vị trí đã được đính kèm vào bài đăng mới.</p>}
        </>
      ) : (
        <p>Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí.</p>
      )}
    </section>
  )
}
