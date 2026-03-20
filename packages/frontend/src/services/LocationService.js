export const LocationService = {
  getCurrentPosition: () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject("GPS_NOT_SUPPORTED");
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 7000,
      });
    });
  },

  resolveAddress: async (lat, lng) => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    try {
      const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`);
      const data = await res.json();

      if (data.status === 'OK' && data.results.length > 0) {
        const components = data.results[0].address_components;
        const find = (types) => components.find(c => types.some(t => c.types.includes(t)))?.long_name || '';

        return {
          pincode: find(['postal_code']),
          area: find(['sublocality_level_1', 'sublocality']),
          road_name: find(['route']),
          city_name: find(['locality']),
          state_name: find(['administrative_area_level_1']),
          landmark: find(['neighborhood', 'premise', 'point_of_interest'])
        };
      }
      return null;
    } catch (error) {
      throw error;
    }
  }
};