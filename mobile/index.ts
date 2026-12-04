import "react-native-gesture-handler";
import { registerRootComponent } from "expo";
import { LogBox } from "react-native";
import App from "./App";

LogBox.ignoreLogs(["API error", "API request failed"]);
console.log("LogBox ignoring API error banners");

registerRootComponent(App);
