import { useState, useEffect, useCallback } from "react";
import { ToolContext } from "./useTools";
    export function ToolProvider({ children }) {

    // Load comparison cart from localStorage
    const [compareTools, setCompareTools] = useState(() => {
        try {
        const savedTools = localStorage.getItem("compareTools");
        return savedTools ? JSON.parse(savedTools) : [];
        } catch (error) {
        console.error("Error loading comparison tools:", error);
        return [];
        }
    });

    const [savedNames, setSavedNames] = useState(() => {
        try {
        const savedItems = localStorage.getItem("aiverse_saved");
        return savedItems ? JSON.parse(savedItems) : [];
        } catch (error) {
        console.error("Error loading saved tools:", error);
        return [];
        }
    });

    const MAX_COMPARE = 3;

    const compareIds = compareTools.map((tool) => tool.id);

    // Save comparison cart whenever it changes
    useEffect(() => {
        localStorage.setItem(
        "compareTools",
        JSON.stringify(compareTools)
        );
    }, [compareTools]);

    // Save favourite tools whenever they change
    useEffect(() => {
        localStorage.setItem(
        "aiverse_saved",
        JSON.stringify(savedNames)
        );
    }, [savedNames]);

    // Toggle Favourite
    const toggleSave = useCallback((name) => {
        setSavedNames((previous) =>
        previous.includes(name)
            ? previous.filter((item) => item !== name)
            : [...previous, name]
        );
    }, []);

    function clearSaved() {
        setSavedNames([]);
    }

    // Add or Remove Comparison Tool
    const toggleCompare = useCallback((tool) => {
        setCompareTools((previous) => {

        const exists = previous.some(
            (item) => item.id === tool.id
        );

        if (exists) {
            return previous.filter(
            (item) => item.id !== tool.id
            );
        }

        if (previous.length < MAX_COMPARE) {
            return [...previous, tool];
        }

        return previous;
        });
    }, []);

    // Remove Tool from Comparison Cart
    function removeFromCompare(id) {
        setCompareTools((previous) =>
        previous.filter((tool) => tool.id !== id)
        );
    }

    return (
        <ToolContext.Provider
        value={{
            savedNames,
            compareIds,
            compareTools,
            toggleSave,
            clearSaved,
            toggleCompare,
            removeFromCompare,
            MAX_COMPARE,
        }}
        >
        {children}
        </ToolContext.Provider>
    );
    }
