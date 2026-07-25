export function LoadingScreen({ message = 'Caricamento...' }: { message?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl animate-spin">⭐</div>
        <p className="mt-4 text-gray-500 font-body">{message}</p>
      </div>
    </div>
  )
}

export function ErrorScreen({ title = 'Ops!', message }: { title?: string; message: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-sm w-full text-center">
        <div className="text-5xl mb-4">😔</div>
        <h2 className="text-2xl font-display text-xmas-red mb-2">{title}</h2>
        <p className="text-gray-500 text-sm">{message}</p>
      </div>
    </div>
  )
}
