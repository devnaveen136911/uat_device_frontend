import { NavLink } from 'react-router-dom';
import { Folder, Home, Menu, Plus, Smartphone } from 'lucide-react';

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <NavLink
        to="/home"
        className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}
      >
        <Home size={20} />
        <span className="bottom-nav__label">Home</span>
      </NavLink>

      <NavLink
        to="/files"
        className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}
      >
        <Folder size={20} />
        <span className="bottom-nav__label">Files</span>
      </NavLink>

      <NavLink to="/loan/new" className="bottom-nav__item bottom-nav__item--fab">
        <span className="bottom-nav__fab" aria-hidden="true">
          <Plus size={24} strokeWidth={2.5} />
        </span>
        <span className="bottom-nav__label">New Finance</span>
      </NavLink>

      <NavLink
        to="/products"
        className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}
      >
        <Smartphone size={20} />
        <span className="bottom-nav__label">Products</span>
      </NavLink>

      <NavLink
        to="/menu"
        className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}
      >
        <Menu size={20} />
        <span className="bottom-nav__label">Menu</span>
      </NavLink>
    </nav>
  );
}
