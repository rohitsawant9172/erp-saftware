import { useAuth } from '@/context/AuthContext';

/**
 * Role-based permission hook.
 * viewer  → read-only
 * staff   → can create & edit, cannot delete users or manage roles
 * admin   → full access
 */
export function useRole() {
    const { user } = useAuth();
    const role = user?.role ?? 'viewer';

    return {
        role,
        isAdmin: role === 'admin',
        isStaff: role === 'staff',
        isViewer: role === 'viewer',
        /** Can create / edit / delete records */
        canWrite: role === 'admin' || role === 'staff',
        /** Only admin can manage users & roles */
        canManageUsers: role === 'admin',
    };
}
