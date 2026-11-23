import { createSlice } from "@reduxjs/toolkit";

const filterSlice = createSlice({
    name : "filters",
    initialState : {
        search : "",
        format : "",
        isPaid : "",
        category : ""
    },
    reducers : {
        setformat(state,action){
            state.format = action.payload
        }
    }
})

export const {setformat} = filterSlice.actions;

export default filterSlice.reducer;