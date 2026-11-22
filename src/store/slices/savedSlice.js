import { createSlice } from "@reduxjs/toolkit";


const savedSlice = createSlice({
    name : "saved",
    initialState : {
        items : JSON.parse(localStorage.getItem("eventsphere-favorites")) || [],
    },
    reducers : {
        //reducer functions updates the state of its slice
        toggleSaved(state, action){
            const event = action.payload;
            const existingEvent = state.items.find((e) => (e.id || e._id) === (event.id || event._id));
            if(!existingEvent) state.items.push(action.payload);
            else state.items = state.items.filter((e) => {
                return(
                    (e.id || e._id) !== (event.id || event._id)
                )
            })
            localStorage.setItem("eventsphere-favorites",JSON.stringify(state.items))
        },
        removeSaved(state){

        },
        clearSaved(state){
            state.items = [];
            localStorage.clear("eventsphere-favorites")
        }
    }
});

export const {toggleSaved, removeSaved, clearSaved} = savedSlice.actions

export default savedSlice.reducer