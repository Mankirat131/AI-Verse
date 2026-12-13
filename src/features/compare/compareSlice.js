import { createSlice } from "@reduxjs/toolkit";

// Load saved comparisons from localStorage
const loadSavedComparisons = () => {
    try {
        const saved = localStorage.getItem("savedComparisons");
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        return [];
    }
};

const compareSlice = createSlice({
    name: "compare",

    initialState: {
        savedComparisons: loadSavedComparisons(),
    },

    reducers: {
        saveComparison: (state, action) => {
            const comparison = action.payload;

            const alreadyExists = state.savedComparisons.some(
                (item) =>
                    (item.tool1Id === comparison.tool1Id &&
                    item.tool2Id === comparison.tool2Id) ||
                    (item.tool1Id === comparison.tool2Id &&
                    item.tool2Id === comparison.tool1Id)
            );

            if (!alreadyExists) {
                state.savedComparisons.push(comparison);
            }
        },

        removeComparison: (state, action) => {
            state.savedComparisons = state.savedComparisons.filter(
                (item) => item.id !== action.payload
            );
        },
    },
});

// Save Redux state to localStorage after every action
export const saveComparisonsToStorage = (store) => (next) => (action) => {
    const result = next(action);

    const savedComparisons = store.getState().compare.savedComparisons;

    localStorage.setItem(
        "savedComparisons",
        JSON.stringify(savedComparisons)
    );

    return result;
};

export const { saveComparison, removeComparison } =
    compareSlice.actions;

export default compareSlice.reducer;