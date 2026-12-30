import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import { render } from "solid-js/web";
import App from "./App";
import "./styles.css";
import "./selects.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");
render(() => <App />, root);
