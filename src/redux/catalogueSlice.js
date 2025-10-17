import { createSlice } from "@reduxjs/toolkit";
import { cloneDeep } from "lodash";

import { CATALOGUE_QUESTIONS } from "../utils/constants/catalogue";
import { FIELD_TYPES } from "../utils/constants/login";

const initialState = {
    postCatalogueData: cloneDeep(CATALOGUE_QUESTIONS),
    catalogueList: [],
    catalogueDetails: {},
    catalogueResponse: null,
};

export const catalogueSlice = createSlice({
    name: "catalogue",
    initialState,
    reducers: {
        setPostCatalogueData: (state, action) => {
            state.postCatalogueData = action.payload;
        },

        setPostCatalogueDataValue: (state, action) => {
            // payload may include: { id, value, options }
            const { id, value, options } = action.payload;
            const updatedData = cloneDeep(state.postCatalogueData);
            const fieldIndex = updatedData.findIndex((el) => el.id === id);

            if (fieldIndex !== -1) {
                // If options array is provided, update the field options
                if (options !== undefined) {
                    updatedData[fieldIndex].options = options;
                }

                // Update the field value (special-case upload which may pass a function)
                if (value !== undefined) {
                    if (updatedData[fieldIndex].type === FIELD_TYPES.upload) {
                        updatedData[fieldIndex].value =
                            typeof value === "function"
                                ? value(state.postCatalogueData[fieldIndex].value)
                                : value;
                    } else {
                        updatedData[fieldIndex].value = value;
                    }
                }
            }

            state.postCatalogueData = updatedData;
        },

        setCatalogueList: (state, action) => {
            state.catalogueList = action.payload;
        },

        setCatalogueDetails: (state, action) => {
            state.catalogueDetails = action.payload;
        },

        setCatalogueResponse: (state, action) => {
            state.catalogueResponse = action.payload;
        },
    },
});

export const {
    setPostCatalogueData,
    setPostCatalogueDataValue,
    setCatalogueList,
    setCatalogueDetails,
    setCatalogueResponse,
} = catalogueSlice.actions;

export default catalogueSlice.reducer;
