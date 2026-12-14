import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App.jsx";
import { store } from "./redux/store.js";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ActivityProvider } from "./context/ActivityContext.jsx";
import { ToolProvider } from "./context/ToolContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <ActivityProvider>
          <ToolProvider>
            <App />
          </ToolProvider>
        </ActivityProvider>
      </AuthProvider>
    </Provider>
  </React.StrictMode>
);
