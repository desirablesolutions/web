/**
 * Renders the left-side navigation links for the navbar
 * @returns {JSX.Element} A div containing 'About' and 'Services' links
 */
export default function NavBarLeftLinks() {
    return (
        <div className="items-center hidden xl:flex">
            <a className="inline-block mr-10 hover:underline" href="#">
              About
            </a>
            <a className="inline-block mr-10 hover:underline" href="#">
              Services
            </a>
          </div>
    )
}