import { createRouter } from "@solidjs/router";
import App from "./App";

const routes = [{ path: "/", component: App }];
export const Router = createRouter({ routes });

export const { paths } = Router;
