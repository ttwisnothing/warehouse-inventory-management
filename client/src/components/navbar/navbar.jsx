import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import 'font-awesome/css/font-awesome.min.css'
import './navbar.css'

const Navbar = () => {
  const [user, setUser] = useState(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  // เพิ่ม useEffect นี้
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
    }
  }, [navigate])

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        setUser(JSON.parse(userData))
      } catch {
        setUser(null)
      }
    }
  }, [])

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setShowDropdown(false)
    navigate('/login')
  }
  
  let displayName = ''
  if (user?.firstName) {
    displayName = user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName
  }

  const isLoggedIn = !!user

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="navbar-logo" onClick={() => navigate('/')}>
          <i className="fa fa-cube logo-icon"></i>
          <span className="logo-text">Warehouse</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-user" ref={dropdownRef}>
          <button
            className="user-btn"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <i className="fa fa-user-circle user-icon"></i>
            <span className="user-name">{displayName}</span>
            <i className={`fa fa-chevron-${showDropdown ? 'up' : 'down'} chevron-icon`}></i>
          </button>

          {showDropdown && (
            <div className="navbar-dropdown">
              {isLoggedIn ? (
                <>
                  <div className="dropdown-header">
                    <img
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=3b82f6&color=fff`}
                      alt="Profile"
                      className="dropdown-avatar"
                    />
                    <div>
                      <p className="dropdown-name">{displayName}</p>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button onClick={handleLogout} className="navbar-dropdown-item logout">
                    <i className="fa fa-sign-out"></i>
                    <span>ออกจากระบบ</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="navbar-dropdown-item"
                    onClick={() => { setShowDropdown(false); navigate('/login') }}
                  >
                    <i className="fa fa-sign-in"></i>
                    <span>เข้าสู่ระบบ</span>
                  </button>
                  <button
                    className="navbar-dropdown-item"
                    onClick={() => { setShowDropdown(false); navigate('/register') }}
                  >
                    <i className="fa fa-user-plus"></i>
                    <span>สมัครสมาชิก</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar