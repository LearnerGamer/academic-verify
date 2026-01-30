import Navbar from './Navbar.jsx'

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container-page py-10">
        <div className="mx-auto w-full max-w-md">{children}</div>
      </div>
    </div>
  )
}

