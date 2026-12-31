import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PiggyBankSvg } from '../components/PiggyBankSvg'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="card-hero max-w-md space-y-4 rounded-3xl p-8">
        <PiggyBankSvg className="mx-auto h-24 w-28" mood="happy" />
        <h1 className="text-3xl font-black text-text">Oops! Page not found</h1>
        <p className="text-sm font-semibold text-text-muted">
          This corner of the savings jar is empty. Let&apos;s head back to your 2027 grid.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-text transition hover:bg-primary-hover"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Challenge</span>
        </Link>
      </div>
    </div>
  )
}
