import { createSlice } from "@reduxjs/toolkit";

// Load saved comparisons from localStorage
const loadSavedComparisons = () => {
    try {
        const saved = localStorage.getItem("savedComparisons");
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
};

// Same tools in any order = same comparison
const comparisonKey = (item) =>
    [...(item.toolIds || [item.tool1Id, item.tool2Id])].sort().join("|");

export const isSameComparison = (a, b) =>
    comparisonKey(a) === comparisonKey(b);

const compareSlice = createSlice({
    name: "compare",

    initialState: {
        savedComparisons: loadSavedComparisons(),
    },

    reducers: {
        saveComparison: (state, action) => {
            const comparison = action.payload;

            const alreadyExists = state.savedComparisons.some((item) =>
                isSameComparison(item, comparison)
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