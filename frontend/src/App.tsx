import type { ReactNode } from "react";
import {
  Outlet,
  ScrollRestoration,
  createBrowserRouter,
  useRouteError,
} from "react-router";
import { RouterProvider } from "react-router/dom";
import { Container } from "react-bootstrap";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeScreen from "./screens/HomeScreen";
import CharacterScreen from "./screens/CharacterScreen";
import { charactersLoader } from "./data";

// Header and footer around every page.
const Shell = ({ children }: { children: ReactNode }) => (
  <>
    <Header />
    <main className="py-3">{children}</main>
    <Footer />
  </>
);

const Layout = () => (
  <Shell>
    <Outlet />
    {/* Back and forward return to the previous scroll position; new pages start at the top. */}
    <ScrollRestoration />
  </Shell>
);

// Shown while the character list loads for the first time.
const Loading = () => (
  <Shell>
    <div className="loading">Assembling the roster…</div>
  </Shell>
);

// Shown when the character list can't be loaded.
const LoadError = () => {
  const error = useRouteError();
  console.error(error);
  return (
    <Shell>
      <Container>
        <div className="empty-state panel" style={{ marginTop: "2rem" }}>
          <h2>Signal lost</h2>
          <p>Could not load characters. Is the backend running on port 5000?</p>
        </div>
      </Container>
    </Shell>
  );
};

const router = createBrowserRouter([
  {
    id: "root",
    path: "/",
    element: <Layout />,
    loader: charactersLoader,
    // The list never changes while the app is open, so don't reload it on every navigation.
    shouldRevalidate: () => false,
    hydrateFallbackElement: <Loading />,
    errorElement: <LoadError />,
    children: [
      { index: true, element: <HomeScreen /> },
      { path: "character/:id", element: <CharacterScreen /> },
    ],
  },
]);

const App = () => <RouterProvider router={router} />;

export default App;
