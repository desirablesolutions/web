/**
 * Renders a Favicon component with a linked image
 * @returns {JSX.Element} A JSX element representing an anchor tag with an inline SVG image
 */
export default function Favicon() {
    return (
        <a className="inline-block" href="#">
        <img
          className="h-5"
          src="asitrastudio-assets/logos/logo-asi.svg"
          alt=""
        />
      </a>
    )
}