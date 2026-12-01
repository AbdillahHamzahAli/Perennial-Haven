import { Link } from 'react-router-dom';
import './Footer.css';
import { container } from '../../styles/ui';

export function Footer() {
  return (
    <footer className="footer">
      <div className={`${container} footer__inner`}>
        <div className="footer__identity">
          <p className="footer__brand">PerennialHaven</p>
          <p className="footer__note">Digital flower catalogue for browsing collections and 3D bouquet views.</p>
        </div>

        <nav className="footer__nav" aria-label="Footer navigation">
          <ul className="footer__list">
            <li>
              <Link to="/" className="footer__link">
                Home
              </Link>
            </li>
            <li>
              <Link to="/collections" className="footer__link">
                Collections
              </Link>
            </li>
            <li>
              <Link to="/3d" className="footer__link">
                3D Experience
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="footer__link">
                Gallery
              </Link>
            </li>
            <li>
              <Link to="/about" className="footer__link">
                About
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
