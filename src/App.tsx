import { Show, onSettled } from "solid-js";
import { Router } from "./router";
import "./poor-material.css";
import "./global.css";
import { initAuth } from "./backend/init";
import { setUser, user } from "./state";
import HomePage from "./pages/Home";
import LoginPage from "./pages/login";
import LoadingPage from "./pages/Loading";

function fetchUser() {
  initAuth
    .then((auth) => {
      if (auth.currentUser) {
        const user = {
          id: auth.currentUser.uid,
          username: auth.currentUser.providerData[0].uid,
        };
        setUser(user);
        return user;
      } else {
        setUser(null);
        return null;
      }
    })
    .catch(() => {
      setUser(null);
      return null;
    });
}

export default function App() {
  onSettled(fetchUser);
  onSettled(() => {
    // Register only in production builds; a dev server service worker
    // would serve stale assets while developing.
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register("/sw.js");
    }
  });

  return (
    <Router>
      {() => (
        <>
          <Show when={user()}>{(user) => <HomePage user={user()} />}</Show>
          <Show when={user() === undefined}>
            <LoadingPage />
          </Show>
          <Show when={user() === null}>
            <LoginPage />
          </Show>
        </>
      )}
    </Router>
  );
}
