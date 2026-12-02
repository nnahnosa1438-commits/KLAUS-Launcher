import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "./redux";
import {
  setHydraCloudModalVisible,
  setHydraCloudModalHidden,
} from "@renderer/features";
import { KlausCloudFeature } from "@types";

export function useSubscription() {
  const dispatch = useAppDispatch();

  const { isHydraCloudModalVisible, feature } = useAppSelector(
    (state) => state.subscription
  );

  const showHydraCloudModal = useCallback(
    (feature: KlausCloudFeature) => {
      dispatch(setHydraCloudModalVisible(feature));
    },
    [dispatch]
  );

  const hideHydraCloudModal = useCallback(() => {
    dispatch(setHydraCloudModalHidden());
  }, [dispatch]);

  return {
    isHydraCloudModalVisible,
    hydraCloudFeature: feature,
    showHydraCloudModal,
    hideHydraCloudModal,
  };
}
