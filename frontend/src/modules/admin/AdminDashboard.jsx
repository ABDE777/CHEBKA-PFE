import { useState, useEffect } from 'react';
import {
    UsersIcon,
    BuildingOfficeIcon,
    BriefcaseIcon,
    DocumentTextIcon,
    ChartBarIcon,
    MagnifyingGlassIcon,
    ArrowPathIcon,
    CheckCircleIcon,
    XCircleIcon,
    ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

/**
 * Admin Dashboard - User & Content Management
 * - User statistics and management
 * - Company approvals
 * - Content moderation
 * - Platform analytics
 */
export const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [activeTab, setActiveTab] = useState('overview');

    // Fetch dashboard data
    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');

            // Fetch stats
            const statsRes = await fetch('http://localhost:3000/api/v1/admin/stats', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (statsRes.ok) {
                const statsData = await statsRes.json();
                setStats(statsData);
            }

            // Fetch users
            const usersRes = await fetch('http://localhost:3000/api/v1/admin/users?page=1&limit=50', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (usersRes.ok) {
                const usersData = await usersRes.json();
                setUsers(usersData.users || usersData);
            }

            // Fetch companies
            const companiesRes = await fetch('http://localhost:3000/api/v1/admin/companies?page=1&limit=50', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (companiesRes.ok) {
                const companiesData = await companiesRes.json();
                setCompanies(companiesData.companies || companiesData);
            }
        } catch (error) {
            console.error('Error fetching admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Update user role
    const updateUserRole = async (userId, newRole) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/v1/admin/users/${userId}/role`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ role: newRole }),
            });

            if (response.ok) {
                // Update local state
                setUsers((prev) =>
                    prev.map((u) => (u.id === userId ? { ...u, global_role: newRole } : u))
                );
                alert('User role updated successfully');
            }
        } catch (error) {
            console.error('Error updating user role:', error);
            alert('Failed to update user role');
        }
    };

    // Verify company
    const verifyCompany = async (companyId, verified) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/v1/admin/companies/${companyId}/verify`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ verified }),
            });

            if (response.ok) {
                setCompanies((prev) =>
                    prev.map((c) =>
                        c.id === companyId ? { ...c, is_verified: verified, verified_at: new Date().toISOString() } : c
                    )
                );
                alert(`Company ${verified ? 'verified' : 'unverified'} successfully`);
            }
        } catch (error) {
            console.error('Error verifying company:', error);
            alert('Failed to verify company');
        }
    };

    // Filter users
    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.username?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'all' || user.global_role === roleFilter;
        return matchesSearch && matchesRole;
    });

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-6">
                    <div className="grid grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-32 bg-slate-200 rounded-xl" />
                        ))}
                    </div>
                    <div className="h-96 bg-slate-200 rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage users, companies, and platform content</p>
                    </div>
                    <button
                        onClick={fetchDashboardData}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <ArrowPathIcon className="h-4 w-4" />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="px-6 py-4 border-b border-slate-200 bg-white">
                <div className="flex gap-4">
                    {[
                        { id: 'overview', label: 'Overview', icon: ChartBarIcon },
                        { id: 'users', label: 'Users', icon: UsersIcon },
                        { id: 'companies', label: 'Companies', icon: BuildingOfficeIcon },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === tab.id
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            <tab.icon className="h-5 w-5" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatCard
                                icon={UsersIcon}
                                label="Total Users"
                                value={stats?.totalUsers || users.length}
                                color="blue"
                            />
                            <StatCard
                                icon={BuildingOfficeIcon}
                                label="Companies"
                                value={stats?.totalCompanies || companies.length}
                                color="purple"
                            />
                            <StatCard
                                icon={BriefcaseIcon}
                                label="Job Offers"
                                value={stats?.totalJobs || 0}
                                color="green"
                            />
                            <StatCard
                                icon={DocumentTextIcon}
                                label="Documents"
                                value={stats?.totalDocuments || 0}
                                color="orange"
                            />
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6">
                            <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Users</h2>
                            <div className="space-y-3">
                                {users.slice(0, 5).map((user) => (
                                    <div key={user.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-semibold">
                                                    {user.username?.charAt(0).toUpperCase() || 'U'}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900">{user.username || user.email}</p>
                                                <p className="text-sm text-slate-500">{user.email}</p>
                                            </div>
                                        </div>
                                        <span className="text-sm text-slate-400">{formatDate(user.created_at)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div className="bg-white rounded-xl border border-slate-200">
                        {/* Filters */}
                        <div className="p-4 border-b border-slate-200 flex gap-3">
                            <div className="flex-1 relative">
                                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search users..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">All Roles</option>
                                <option value="student">Student</option>
                                <option value="recruiter">Recruiter</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        {/* Users Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">User</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Joined</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                        <span className="text-blue-600 font-semibold">
                                                            {user.username?.charAt(0).toUpperCase() || 'U'}
                                                        </span>
                                                    </div>
                                                    <span className="font-medium text-slate-900">{user.username}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">{user.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.global_role === 'admin' ? 'bg-red-100 text-red-700' :
                                                    user.global_role === 'recruiter' ? 'bg-purple-100 text-purple-700' :
                                                        'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {user.global_role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="flex items-center gap-1 text-green-600 text-sm">
                                                    <CheckCircleIcon className="h-4 w-4" />
                                                    Active
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{formatDate(user.created_at)}</td>
                                            <td className="px-6 py-4">
                                                <select
                                                    value={user.global_role}
                                                    onChange={(e) => updateUserRole(user.id, e.target.value)}
                                                    className="px-3 py-1 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                                                >
                                                    <option value="student">Student</option>
                                                    <option value="recruiter">Recruiter</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Companies Tab */}
                {activeTab === 'companies' && (
                    <div className="bg-white rounded-xl border border-slate-200">
                        <div className="p-6 border-b border-slate-200">
                            <h2 className="text-lg font-semibold text-slate-900">Companies</h2>
                            <p className="text-sm text-slate-500 mt-1">Manage and verify company accounts</p>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {companies.map((company) => (
                                <div key={company.id} className="p-6 hover:bg-slate-50">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4">
                                            <div className="h-16 w-16 bg-slate-200 rounded-lg flex items-center justify-center">
                                                <BuildingOfficeIcon className="h-8 w-8 text-slate-400" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-slate-900">{company.name}</h3>
                                                <p className="text-sm text-slate-500 mt-1">{company.description}</p>
                                                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                                                    {company.website && <span>🌐 {company.website}</span>}
                                                    {company.email && <span>📧 {company.email}</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {company.is_verified ? (
                                                <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                                    <CheckCircleIcon className="h-4 w-4" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                                                    <ExclamationTriangleIcon className="h-4 w-4" />
                                                    Pending
                                                </span>
                                            )}
                                            <button
                                                onClick={() => verifyCompany(company.id, !company.is_verified)}
                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${company.is_verified
                                                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                    : 'bg-green-600 text-white hover:bg-green-700'
                                                    }`}
                                            >
                                                {company.is_verified ? 'Unverify' : 'Verify'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color }) => {
    const colors = {
        blue: 'bg-blue-100 text-blue-600',
        purple: 'bg-purple-100 text-purple-600',
        green: 'bg-green-100 text-green-600',
        orange: 'bg-orange-100 text-orange-600',
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{value || 0}</p>
                </div>
                <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${colors[color]}`}>
                    <Icon className="h-6 w-6" />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
