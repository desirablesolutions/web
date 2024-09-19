/**
 * Renders a component with right-aligned navigation links
 * @returns {JSX.Element} A div containing two anchor tags for "Projects" and "Contact us"
 */
export default function RightLinks() {
    return (
        <div className="items-center hidden ml-auto mr-12 xl:flex">
        <a className="inline-block mr-10 hover:underline" href="#">
          Projects
        </a>
        <a className="inline-block hover:underline" href="#">
          Contact us
        </a>
      </div>
    )
}