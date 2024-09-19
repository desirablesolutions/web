import { default as Burger } from "./Burger";
import { default as CallToAction } from "./CallToAction";
import { default as Container } from "./Container";
import { default as Favicon } from "./Favicon";
import { default as LeftLinks } from "./LeftLinks";
import { default as RightLinks } from "./RightLinks";
import type { NavBarProps } from "@/models/typings";

/**
 * Returns the default properties for the NavBar component.
 * @returns {NavBarProps} An object containing default values for NavBar properties.
 */
export function defaultProps(): NavBarProps {
  return {
    container: 1,
  leftLinks: 1,
  favicon: 1,
  burger: 1,
  rightLinks: 1,
  /**
   * Renders a navigation bar component
   * @param {Object} navBar - Optional properties for the navigation bar
   * @param {NavBarProps} [navBar.navBar] - Additional properties for customizing the navigation bar
   * @returns {JSX.Element} A React component representing the navigation bar
   */
  cta: 1
  };
}

export default function NavBar({ navBar }: {navBar?: NavBarProps}) {
  return (
    <Container>
      <LeftLinks />
      <Favicon />
      <Burger />
      <RightLinks />
      <CallToAction />
    </Container>
  );
}
