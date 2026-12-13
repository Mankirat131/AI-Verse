import { createContext, useContext } from "react";

export const ToolContext = createContext();

export function useTools() {
  const context = useContext(ToolContext);

  if (!context) {
    throw new Error("useTools must be used inside ToolProvider");
  }

  return context;
}
