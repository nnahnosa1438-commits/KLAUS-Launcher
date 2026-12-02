import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { KlausCloudFeature } from "@types";

export interface SubscriptionState {
  isHydraCloudModalVisible: boolean;
  feature: KlausCloudFeature | "";
}

const initialState: SubscriptionState = {
  isHydraCloudModalVisible: false,
  feature: "",
};

export const subscriptionSlice = createSlice({
  name: "subscription",
  initialState,
  reducers: {
    setHydraCloudModalVisible: (
      state,
      action: PayloadAction<KlausCloudFeature>
    ) => {
      state.isHydraCloudModalVisible = true;
      state.feature = action.payload;
    },
    setHydraCloudModalHidden: (state) => {
      state.isHydraCloudModalVisible = false;
    },
  },
});

export const { setHydraCloudModalVisible, setHydraCloudModalHidden } =
  subscriptionSlice.actions;
