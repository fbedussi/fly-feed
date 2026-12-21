import { Show, onSettled } from "solid-js";
import { Router } from "./router";
import "./poor-material.css";
import "./global.css";
import { initAuth } from "./backend/init";
import { setUser, user } from "./state";
import HomePage from "./routes";
import LoginPage from "./routes/login";
import LoadingPage from "./routes/Loading";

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

  return (
    <Router>
      {() => (
        <>
          <Show when={user()}>
            {user => <HomePage user={user()}/>}
          </Show>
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
