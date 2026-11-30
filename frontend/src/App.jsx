import React from 'react'
import {Navigate, Route, Routes} from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProtectedRoute from './shared/ProtectedRoute';
import AdminLayout from './admin/AdminLayout';
import AdminDashboardPage from './admin/AdminDashboardPage';
import AdminBookPage from './admin/AdminBookPage';
import AdminUserspage from './admin/AdminUserspage';
import AdminFinePage from './admin/AdminFinePage';
import UserLayout from './user/UserLayout';
import UserDashboardPage from './user/UserDashboardPage';
import UserBooksPage from './user/UserBooksPage';
import UserEditProfilePage from './user/userEditProfilePage';


function App() {
  return (
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/login' element={<Login/>}/>
      <Route path='/signup' element={<Signup/>}/>

      {/* Protected Routes */}
      {/* ADMIN */}
      <Route element={<ProtectedRoute allowedRole="admin"/>}>
        <Route path="/admin" element={<AdminLayout/>}>
          <Route index element={<Navigate to='/admin/dashboard' replace/>}/>
          <Route path="dashboard" element={<AdminDashboardPage/>}/>
          <Route path="books" element={<AdminBookPage/>}/>
          <Route path="users" element={<AdminUserspage/>}/>
          <Route path="fines" element={<AdminFinePage/>}/>
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRole="user"/>}>
        <Route path='/user' element={<UserLayout/>}>
          <Route index element={<Navigate to="/user/dashboard" replace/>}/>
          <Route path="dashboard" element={<UserDashboardPage/>}/>
          <Route path="books" element={<UserBooksPage/>}/>
          <Route path="profile" element={<UserEditProfilePage/>}/>
        </Route>        
      </Route>

      <Route path="*" element={<Navigate to='/' replace/>}/>
    </Routes>
  )
}

export default App
