import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import AuthAction from "../Auth/AuthAction";
import CartAction from "../Cart/CartAction";
import MarketSelector from "../Localisation/MarketSelector";

function Header() {
  const { user } = useAuth();
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-background text-primary"
        : "text-foreground/90 hover:bg-background hover:text-primary"
    } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`;

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-surface/85 backdrop-blur-md shadow-sm shadow-stone-900/5">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:h-[4.25rem]">
        <NavLink to="/" className="font-display text-xl font-semibold tracking-tight text-primary transition hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:text-2xl">
          SavoryStream
        </NavLink>
        <nav className="flex items-end gap-1 sm:gap-2" aria-label="Navigation principale">
          <NavLink to="/" className={navLinkClass}>
            Accueil
          </NavLink>
          <MarketSelector />
          <CartAction navLinkClass={navLinkClass} />
          {user?.role === 'admin' ? (
            <NavLink to="/dashboard" className={navLinkClass}>
              Dashboard
            </NavLink>
          ) : null}
          <AuthAction user={user} />
        </nav>
      </div>
    </header>
  );
}

export default Header;
