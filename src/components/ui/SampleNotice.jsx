import { Info } from 'lucide-react'

function SampleNotice({ children }) {
  return (
    <div className="sample-notice">
      <Info aria-hidden="true" size={17} />
      <p>{children}</p>
    </div>
  )
}

export default SampleNotice
