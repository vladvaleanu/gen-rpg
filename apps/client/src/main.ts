import "./fonts";
import { mount } from "svelte";
import App from "./App.svelte";
import { applyTheme } from "./theme/apply";

applyTheme(document.documentElement);
document.body.style.margin = "0";
document.body.style.background = "var(--bg)";

const target = document.getElementById("app");
if (!target) throw new Error("missing #app");
mount(App, { target });
