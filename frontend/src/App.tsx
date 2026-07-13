import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Join from './pages/Join'
import Me from './pages/Me'
import Host from './pages/Host'
import Snow from './components/Snow'

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Snow />
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/join/:joinToken" element={<Join />} />
          <Route path="/me/:participantToken" element={<Me />} />
          <Route path="/host/:hostToken" element={<Host />} />
        </Routes>
      </div>
    </div>
  )
}
