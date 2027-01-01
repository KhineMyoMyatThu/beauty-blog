import React, { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from '../assets/images/logo.png';
import { Search, Menu, X, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../context/authContext.jsx';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const navLinkClass = ({ isActive }) =>
    `${isActive ? 'text-pink-500' : 'text-gray-700'} hover:text-pink-500`;

  const { currentUser, logout } = useContext(AuthContext);

  useEffect(() => {
    axios.get('/api/categories')
      .then(({ data }) => setCategories(data))
      .catch((error) => console.error('Could not load categories:', error));
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const value = search.trim();
    navigate(value ? `/?search=${encodeURIComponent(value)}` : '/');
    setIsMenuOpen(false);
  };


  return (
    <div className="bg-white shadow-md relative">
      <div className="flex items-center justify-between p-3 max-w-6xl mx-auto">
        <div className="flex items-center space-x-4">
          <img src={logo} alt="Logo" className="h-10" />
          <h2 className="text-xl font-bold text-pink-500">BeautyBlog</h2>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <nav className="md:flex gap-6">
            <NavLink to="/" end className={navLinkClass}>Home</NavLink>
            <NavLink to="/about" className={navLinkClass}>About</NavLink>
            <NavLink to="/write" className={navLinkClass}>Write</NavLink>
            <div className="relative">
              <button type="button" onClick={() => setIsCategoryOpen((open) => !open)}
                className="flex items-center gap-1 text-gray-700 hover:text-pink-500"
                aria-expanded={isCategoryOpen}>
                Categories <ChevronDown className="h-4 w-4" />
              </button>
              {isCategoryOpen && <div className="absolute left-0 top-full z-20 mt-2 min-w-44 rounded-md border border-gray-100 bg-white py-1 shadow-lg">
                <Link to="/" onClick={() => setIsCategoryOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-500">All posts</Link>
                {categories.map((category) => <Link key={category.id} to={`/?category=${encodeURIComponent(category.slug)}`} onClick={() => setIsCategoryOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-500">{category.name}</Link>)}
              </div>}
            </div>
          </nav>
          <form onSubmit={handleSearch} className="flex items-center rounded-md px-2 py-1 border-2 border-pink-300">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="bg-transparent outline-none text-sm w-40 md:w-40"
            />
            <button type="submit" aria-label="Search posts" className="ml-2 text-sm text-gray-600 hover:text-pink-500">
              <Search className="w-4 h-4" />
            </button>
          </form>
          {currentUser ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">{currentUser.username}</span>
              <button onClick={handleLogout} className="text-sm bg-pink-500 text-white px-3 py-1 rounded-md hover:bg-pink-600">Logout</button>
            </div>
          ) : (
            <Link to="/login" className="text-sm bg-pink-500 text-white px-3 py-1 rounded-md hover:bg-pink-600">Login</Link>
          )}
        </div>

        <button type="button" onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 rounded-md text-gray-700 hover:bg-gray-100"
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}>
          {isMenuOpen ? 
          <X className="w-5 h-5" /> : 
          <Menu className="w-5 h-5" />}
        </button>

      </div>
      <div className={`${isMenuOpen ? 'block' : 'hidden'} md:hidden border-t border-gray-200 bg-white`}>
        <nav className="flex flex-col gap-2 p-4">
          <NavLink to="/" end className={navLinkClass} onClick={() => setIsMenuOpen(false)}>Home</NavLink>
          <NavLink to="/about" className={navLinkClass} onClick={() => setIsMenuOpen(false)}>About</NavLink>
          <NavLink to="/write" className={navLinkClass} onClick={() => setIsMenuOpen(false)}>Write</NavLink>
          <button type="button" onClick={() => setIsCategoryOpen((open) => !open)}
            className="flex items-center justify-between text-left text-gray-700 hover:text-pink-500"
            aria-expanded={isCategoryOpen}>
            Categories <ChevronDown className="h-4 w-4" />
          </button>
          {isCategoryOpen && <div className="flex flex-col border-l-2 border-pink-200 pl-3">
            <Link to="/" onClick={() => { setIsMenuOpen(false); setIsCategoryOpen(false); }} className="py-1 text-sm text-gray-700">All posts</Link>
            {categories.map((category) => <Link key={category.id} to={`/?category=${encodeURIComponent(category.slug)}`} onClick={() => { setIsMenuOpen(false); setIsCategoryOpen(false); }} className="py-1 text-sm text-gray-700">{category.name}</Link>)}
          </div>}
      

          {/* for search bar */}
          <form onSubmit={handleSearch} className="flex items-center rounded-md border border-pink-200 bg-gray-50 px-3 py-2 mt-2">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="bg-transparent outline-none text-sm w-full"
            />
            <button type="submit" aria-label="Search posts" className="ml-2 text-gray-600 hover:text-pink-500">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* context for user login and logout */}
          {currentUser && <span className="text-gray-700">{currentUser.username}</span>}

          { currentUser ? 
           <button onClick={handleLogout} className="w-full text-left text-sm bg-pink-500 text-white px-3 py-2 rounded-md hover:bg-pink-600 mt-2">
            Logout
          </button> :
          <Link to="/login" className="w-full text-left text-sm bg-pink-500 text-white px-3 py-2 rounded-md hover:bg-pink-600 mt-2">
            Login
          </Link>
          }
        </nav>
      </div>
    </div>
  );
};

export default Navbar;
