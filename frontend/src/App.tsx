import type { ReactNode } from "react";
import {
  Outlet,
  ScrollRestoration,
  createBrowserRouter,
  useRouteError,
} from "react-router";
import { RouterProvider } from "react-router/dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeScreen from "./screens/HomeScreen";
import CharacterScreen from "./screens/CharacterScreen";
import TacticsScreen from "./screens/TacticsScreen";
import TacticScreen from "./screens/TacticScreen";
import CrisisCardsScreen from "./screens/CrisisCardsScreen";
import CrisisScreen from "./screens/CrisisScreen";
import BuilderScreen from "./screens/BuilderScreen";
import {
  builderLoader,
  charactersLoader,
  crisisLoader,
  tacticsLoader,
} from "./data";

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
      <div className="container">
        <div className="empty-state panel" style={{ marginTop: "2rem" }}>
          <h2>Signal lost</h2>
          <p>Could not load characters. Is the backend running on port 5000?</p>
        </div>
      </div>
    </Shell>
  );
};

// Shown in place of the Team Tactics page when its cards can't be loaded.
const TacticsError = () => {
  const error = useRouteError();
  console.error(error);
  return (
    <div className="container">
      <div className="empty-state panel" style={{ marginTop: "2rem" }}>
        <h2>Signal lost</h2>
        <p>Could not load the Team Tactic cards. Is the backend running?</p>
      </div>
    </div>
  );
};

// Shown in place of the Crisis Cards page when its cards can't be loaded.
const CrisisError = () => {
  const error = useRouteError();
  console.error(error);
  return (
    <div className="container">
      <div className="empty-state panel" style={{ marginTop: "2rem" }}>
        <h2>Signal lost</h2>
        <p>Could not load the Crisis Cards. Is the backend running?</p>
      </div>
    </div>
  );
};

const router = createBrowserRouter(
  [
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
        {
          path: "tactics",
          element: <TacticsScreen />,
          loader: tacticsLoader,
          errorElement: <TacticsError />,
        },
        {
          path: "tactics/:id",
          element: <TacticScreen />,
          loader: tacticsLoader,
          errorElement: <TacticsError />,
        },
        {
          path: "crisis",
          element: <CrisisCardsScreen />,
          loader: crisisLoader,
          errorElement: <CrisisError />,
        },
        {
          path: "builder",
          element: <BuilderScreen />,
          loader: builderLoader,
          errorElement: <CrisisError />,
        },
        {
          path: "crisis/:id",
          element: <CrisisScreen />,
          loader: crisisLoader,
          errorElement: <CrisisError />,
        },
      ],
    },
  ],
  {
    // "/crisis-protocol/" on GitHub Pages, "/" in development.
    basename: import.meta.env.BASE_URL,
  },
);

const App = () => <RouterProvider router={router} />;

export default App;
