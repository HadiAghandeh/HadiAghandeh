import { useInView } from '../hooks.js'

/** Section title whose letters widen as it scrolls into view. */
export default function Heading({ children }) {
  const { ref, seen } = useInView(0.6)
  return <h2 ref={ref} className={seen ? 'title wide' : 'title'}>{children}</h2>
}
