/**
 * Renders a navigation bar container with a sticky positioning and blur effect.
 * @param {React.ReactNode} children - The content to be rendered inside the navigation bar.
 * @param {object} sx - Additional styles to be applied to the container (not used in the current implementation).
 * @returns {JSX.Element} A section element containing the navigation bar structure.
 */
export default function NavBarContainer({ children, sx}: any) {
    return (
      <section className="sticky top-0 left-0 z-50 w-full backdrop-blur-sm">
      <nav>
        <div className="container px-4 mx-auto">
          <div className="relative flex items-center h-24">
      {children}
          </div>
        </div>
      </nav>
  
    </section>
    
    )
}