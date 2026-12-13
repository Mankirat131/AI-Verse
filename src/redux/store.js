import { configureStore } from "@reduxjs/toolkit";
import compareReducer, {
    saveComparisonsToStorage,
} from "../features/compare/compareSlice";

export const store = configureStore({
    reducer: {
        compare: compareReducer,
    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(saveComparisonsToStorage),
});