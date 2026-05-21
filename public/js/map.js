// async function getCoordinates() {

//     const response = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${locationName}`
//     );

//     const data = await response.json();

//     if (data.length === 0) {
//         return null;
//     }

//     return {
//         lat: data[0].lat,
//         lng: data[0].lon
//     };
// }

async function initMap() {

    // let obj = await getCoordinates();

    // if (!obj) {
    //     alert("Location not found");
    //     return;
    // }

    var map = L.map('map', {
        center: [lat, lng],
        zoom: 13
    });

    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap & CARTO'
      }
    ).addTo(map);

    L.marker([lat, lng])
        .addTo(map)
        .bindPopup("Exact location will be provided after booking.")
        .openPopup();
}

initMap();