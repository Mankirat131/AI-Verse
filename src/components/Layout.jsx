import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

function Layout() {
  const { pathname } = useLocation();

  return (
    <>
      <Navbar />
      {/* key resets the error screen when the user navigates to another page */}
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<p style={{ padding: "120px 20px", textAlign: "center" }}>Loading...</p>}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}

export default Layout;