```
/**
 * Renders a navigation bar container component with a sticky positioning and blur effect.
 * @param {React.ReactNode} children - The child components to be rendered inside the navigation bar.
 * @returns {JSX.Element} A JSX element representing the navigation bar container.
 */
```
export default function NavBarContainer({ children } : any) {
    return (
        <nav className="sticky top-0 left-0 z-50 w-full backdrop-blur-sm">
      <div className="container px-4 mx-auto">
        <div className="flex items-center h-24">
        {children}
        </div>
      </div>
    </nav>
    )
}