// Styles
import '../../styles/header/header.css';
import '@fontsource/inter/400.css'; // normal
import '@fontsource/inter/500.css'; // medium
import '@fontsource/inter/700.css'; // bold

// Components
import { Navbar } from './navbar';
import { AccountTab } from './account_tab';

// Types
import type { User } from '../../types/account';

// React
import { useNavigate, Link, useLocation } from 'react-router';

// Navigation structure
const navItems = [
    { path: '/pantry', label: 'Pantry', title: 'My Pantry' },
    { path: '/recipes', label: 'Recipes', title: 'My Cookbook' },
    { path: '/groceries', label: 'Groceries', title: 'My Grocery List' }, // For the future!
];

interface HeaderProps {
    date: Date;
    user: User | null;
    onLogout: () => void;
}

const Header = ({ date, user, onLogout }: HeaderProps) => {
    const navigate = useNavigate();

    const location = useLocation();

    // Find which nav item matches the current path, default to first item if no match
    const currentNavItemIndex = navItems.findIndex((item) =>
        location.pathname.startsWith(item.path)
    );

    const currentTitle = navItems[currentNavItemIndex]?.title || 'My Pantry';

    return (
        <div id="header-background">
            <div id="header-left">
                <div id="header-icon"></div>
                <div id="header-title">{currentTitle}</div>
            </div>
            <div id="header-middle">
                <Navbar
                    navItems={navItems}
                    currentNavItemIndex={currentNavItemIndex}
                />
            </div>
            <div id="header-right">
                <div id="header-date">
                    {date.toLocaleDateString('en-AU', {
                        dateStyle: 'short',
                    })}
                </div>
                <div id="header-profile">
                    <AccountTab
                        user={user}
                        onRegister={() => {
                            navigate('/register');
                        }}
                        onLogin={() => {
                            navigate('/login');
                        }}
                        onLogout={() => {
                            onLogout();
                        }}
                    ></AccountTab>
                </div>
            </div>
        </div>
    );
};

export { Header };
