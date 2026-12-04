import React from "react";
import IconDarkMode from "@theme/Icon/DarkMode";
import IconLightMode from "@theme/Icon/LightMode";

// Docusaurus sets data-theme before hydration, including in system mode.
export default function SystemColorMode(props) {
  return (
    <>
      <IconDarkMode {...props} data-system-icon="dark" />
      <IconLightMode {...props} data-system-icon="light" />
    </>
  );
}
