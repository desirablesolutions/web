/**
 * Renders a layout component with a black background and full viewport height.
 * @param {Object} props - The component props.
 * @param {React.ReactNode} props.children - The child elements to be rendered within the layout.
 * @returns {JSX.Element} A main element containing the child components.
 */
export default function Layout({ children }: any) {
  return <main className="z-50 h-screen bg-black">{children}</main>;
}
