import { Route, Routes } from 'react-router-dom'
import GuestRoute from './components/GuestRoute'
import MascoteEsnupi from './components/MascoteEsnupi'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './layout/AppLayout'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import PetDetailPage from './pages/PetDetailPage'
import PetFormPage from './pages/PetFormPage'
import PetsPage from './pages/PetsPage'
import RegisterPage from './pages/RegisterPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="pets" element={<PetsPage />} />
            <Route path="pets/novo" element={<PetFormPage />} />
            <Route path="pets/:petId" element={<PetDetailPage />} />
            <Route path="pets/:petId/editar" element={<PetFormPage />} />
            <Route path="configuracoes" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
      <MascoteEsnupi />
    </>
  )
}
