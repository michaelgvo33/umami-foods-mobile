import { useFocusEffect } from "@react-navigation/native";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback } from "react";

import colors from "../theme/colors";

export function useBarraDeStatusClara() {
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light", true);
      return () => setStatusBarStyle(colors.escuro ? "light" : "dark", true);
    }, []),
  );
}
