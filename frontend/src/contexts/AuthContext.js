import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for saved token and user data on mount
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        
        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (token, userData) => {
        // Store token and user data
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        // Clear stored data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const isAdmin = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        return user && user.role && user.role.toLowerCase() === 'admin';
    };

    const isStudent = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        return user && user.role && user.role.toLowerCase() === 'student';
    };

    const value = {
        user,
        loading,
        login,
        logout,
        isAdmin,
        isStudent,
        isAuthenticated: !!localStorage.getItem('token'),
        token: localStorage.getItem('token')
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}; 