import AsyncStorage from "@react-native-async-storage/async-storage";

import type { HomeStockRepository } from "./repository";
import { createSampleRepository } from "./sample/sampleRepository";

const KEY = "homestock.sample.v1";

/** The one place that decides where data comes from. Swap this for the Supabase implementation. */
export const repository: HomeStockRepository = createSampleRepository({
  read: () => AsyncStorage.getItem(KEY),
  write: (value) => AsyncStorage.setItem(KEY, value),
});
