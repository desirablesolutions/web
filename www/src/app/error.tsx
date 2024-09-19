'use client' // Error components must be Client Components
 
import { useEffect } from 'react'
 
/**
 * Error component for handling and displaying error states
 * @param {Object} props - The component props
 * @param {Error} props.error - The error object to be handled
 * @param {() => void} props.reset - Function to reset the error state and attempt recovery
 * @returns {JSX.Element} A div containing an error message and a retry button
 */
export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  ```
  /**
   * React hook that logs an error to the console whenever the error state changes
   * @param {Error|null} error - The error object to be logged
   * @returns {void} This hook doesn't return anything
   */
  ```
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])
 
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button
        onClick={
          // Attempt to recover by trying to re-render the segment
          () => reset()
        }
      >
        Try again
      </button>
    </div>
  )
}