// This is going to change in size depending on the number of pages

import { Link } from 'react-router';

interface NavbarProps {
    navItems: { path: string; label: string }[];
    currentNavItemIndex: number;
}

const Navbar = ({ navItems, currentNavItemIndex }: NavbarProps) => {
    return (
        <nav className="nav-container">
            <div className="nav-bar">
                {/* The Sliding Bubble */}
                <div
                    className="active-bubble"
                    style={{
                        transform: `translateX(${currentNavItemIndex * 50}%)`,
                    }}
                />

                {/* The Clickable Tabs */}
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-tab ${location.pathname.startsWith(item.path) ? 'active' : ''}`}
                    >
                        {item.label}
                    </Link>
                ))}
            </div>
        </nav>
    );
};

export { Navbar };
