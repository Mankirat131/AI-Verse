import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { lazy, Suspense, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import HomePage from "./components/home/HomePage.jsx";
import { finishToolVisit } from "./components/util/activityTracker";

// Each page is downloaded only when the user first opens it
const Search = lazy(() => import("./pages/Search.jsx"));
const Categories = lazy(() => import("./pages/Categories.jsx"));
const Compare = lazy(() => import("./pages/Compare.jsx"));
const Models = lazy(() => import("./pages/Models.jsx"));
const Recommendations = lazy(() => import("./pages/Recommendations.jsx"));
const ToolDetail = lazy(() => import("./pages/ToolDetail.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

function App() {
  // When the user returns from a tool's tab, record how long they were away (on any page)
  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === "visible") finishToolVisit();
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);
    return () => {
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <ErrorBoundary>
        <Suspense fallback={<p style={{ padding: "120px 20px", textAlign: "center" }}>Loading...</p>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<Search />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/tools/:toolId" element={<ToolDetail />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/models" element={<Models />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;