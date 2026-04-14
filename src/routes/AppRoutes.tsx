import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { MainLayout } from '../layouts/MainLayout'
import { BrowseListingsPage } from '../pages/BrowseListingsPage'
import { CreateListingPage } from '../pages/CreateListingPage'
import { DashboardPage } from '../pages/DashboardPage'
import { DeleteListingPage } from '../pages/DeleteListingPage'
import { EditListingPage } from '../pages/EditListingPage'
import { HomePage } from '../pages/HomePage'
import { ListingDetailsPage } from '../pages/ListingDetailsPage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/listings" element={<BrowseListingsPage />} />
        <Route path="/listing/:id" element={<ListingDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/publish" element={<CreateListingPage />} />
          <Route path="/dashboard/edit/:id" element={<EditListingPage />} />
          <Route path="/dashboard/delete/:id" element={<DeleteListingPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
