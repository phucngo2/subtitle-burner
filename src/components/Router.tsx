import { Navigate, Route, Router } from "@solidjs/router";
import { HOME_PATH } from "@/config/routes.config";
import { Component, lazy } from "solid-js";
import Layout from "./Layout";

const Home = lazy(() => import("@/pages/Home"));

export const Routes: Component<{}> = () => {
  return (
    <Router root={Layout}>
      <Route path={HOME_PATH} component={Home} />
      <Route path="*404" component={NavigateToHome} />
    </Router>
  );
};

function NavigateToHome() {
  return <Navigate href="/" />;
}
