import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Join from './pages/Join'
import Me from './pages/Me'
import Host from './pages/Host'
import NotFound from './pages/NotFound'
import Backdrop from './components/Backdrop'
import Snow from './components/Snow'
import { ToastProvider } from './components/Toast'

export default function App() {
  return (
    <ToastProvider>
      <div className="relative min-h-screen overflow-x-hidden">
        <Backdrop />
        <Snow />
        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/join/:joinToken" element={<Join />} />
            <Route path="/me/:participantToken" element={<Me />} />
            <Route path="/host/:hostToken" element={<Host />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    </ToastProvider>
  )
}
