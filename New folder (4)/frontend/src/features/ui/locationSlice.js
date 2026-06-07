import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  address: null,
  lat: null,
  lng: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setLocation: (state, action) => {
      const { address, lat, lng } = action.payload;
      state.address = address;
      state.lat = lat;
      state.lng = lng;
    },
    clearLocation: (state) => {
      state.address = null;
      state.lat = null;
      state.lng = null;
    },
  },
});

export const { setLocation, clearLocation } = locationSlice.actions;
export default locationSlice.reducer;
