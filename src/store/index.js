import { configureStore } from "@reduxjs/toolkit";
import savedSliceReducer from './slices/savedSlice'
import filterSliceReducer from './slices/filterSlice'

export const store = configureStore({
    reducer : {
        saved : savedSliceReducer,
        filters : filterSliceReducer
    },
});