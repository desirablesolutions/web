/**
 * Layout component that wraps the entire application
 * @param {object} props - The component props
 * @param {React.ReactNode} props.children - The child components to be rendered within the layout
 * @param {object} props.sx - Custom styles to be applied to the body element
 * @returns {JSX.Element} A React component representing the basic HTML structure with lang and body className
 */
export default function Layout({ children, sx }: any) {
  return (
    <html lang="en">
      <body className="sx">{children}</body>
    </html>
  );
}
