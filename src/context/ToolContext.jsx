import {
    createContext,
    useContext,
    useState,
    useEffect,
    } from "react";

    const ToolContext = createContext();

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

    const [savedIds, setSavedIds] = useState(() => {
        try {
        const savedItems = localStorage.getItem("savedIds");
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
        "savedIds",
        JSON.stringify(savedIds)
        );
    }, [savedIds]);

    // Toggle Favourite
    function toggleSave(id) {
        setSavedIds((previous) =>
        previous.includes(id)
            ? previous.filter((item) => item !== id)
            : [...previous, id]
        );
    }

    // Add or Remove Comparison Tool
    function toggleCompare(tool) {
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
    }

    // Remove Tool from Comparison Cart
    function removeFromCompare(id) {
        setCompareTools((previous) =>
        previous.filter((tool) => tool.id !== id)
        );
    }

    return (
        <ToolContext.Provider
        value={{
            savedIds,
            compareIds,
            compareTools,
            toggleSave,
            toggleCompare,
            removeFromCompare,
            MAX_COMPARE,
        }}
        >
        {children}
        </ToolContext.Provider>
    );
    }

    export function useTools() {

    const context = useContext(ToolContext);

    if (!context) {
        throw new Error(
        "useTools must be used inside ToolProvider"
        );
    }

    return context;
    }