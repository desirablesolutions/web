import OffsetLinesSVG from "@components/OffsetLinesSVG";

/**
 * Renders a navigation bar burger button component for mobile view
 * @returns {JSX.Element} A button element with an OffsetLinesSVG icon
 */
export default function NavBarBurger() {
  return (
    <button className="py-1 ml-auto xl:hidden navbar-burger">
    <OffsetLinesSVG/>
        </button>
  );
}
