import React, { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth";
import { Plus, User, Shield, Loader2, Edit, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";

const ROLE_COLORS: Record<string, string> = {
  super_admin: "bg-red-100 text-[#E7000B]",
  admin: "bg-orange-100 text-orange-700",
  manager: "bg-blue-100 text-blue-700",
  coach: "bg-green-100 text-green-700",
  staff: "bg-gray-100 text-gray-700",
};

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  manager: "Manager",
  coach: "Coach",
  staff: "Staff",
};

function UserModal({
  user,
  permissionsList,
  rolePermissions,
  onClose,
  onSave,
}: {
  user?: any;
  permissionsList: string[];
  rolePermissions: Record<string, string[]>;
  onClose: () => void;
  onSave: () => void;
}) {
  const [form, setForm] = useState<{
    name: string;
    email: string;
    password: string;
    role: string;
    isActive: boolean;
    permissions: string[];
  }>({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    role: user?.role || "staff",
    isActive: user?.isActive ?? true,
    permissions: user?.permissions || rolePermissions[user?.role || "staff"] || [],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (user?.id) {
        const data: any = { name: form.name, email: form.email, role: form.role, isActive: form.isActive, permissions: form.permissions };
        if (form.password) data.password = form.password;
        await adminApi.adminUsers.update(user.id, data);
      } else {
        await adminApi.adminUsers.create(form);
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-black text-[#101828]">{user?.id ? "Edit Admin User" : "Add Admin User"}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>
        {error && <div className="bg-red-50 text-red-600 rounded-lg p-3 text-sm mb-4">{error}</div>}
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]"
              required
              placeholder="Admin Name"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">{user?.id ? "New Password (leave blank to keep)" : "Password *"}</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]"
              required={!user?.id}
              minLength={6}
              placeholder="Min 6 characters"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Role *</label>
            <select
              value={form.role}
              onChange={e => setForm(f => ({ ...f, role: e.target.value, permissions: rolePermissions[e.target.value] || [] }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]"
            >
              <option value="super_admin">Super Admin (Full Access)</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="coach">Coach</option>
              <option value="staff">Staff</option>
            </select>
          </div>
          {form.role !== "super_admin" && (
            <fieldset className="rounded-xl border border-gray-200 p-4">
              <legend className="px-1 text-xs font-bold uppercase tracking-wide text-gray-500">Individual permissions</legend>
              <p className="mb-3 text-xs text-gray-500">The selected role sets the defaults. Adjust access by area below.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {Object.entries(
                  permissionsList.reduce<Record<string, string[]>>((groups, permission) => {
                    const group = permission.split(":")[0];
                    (groups[group] ||= []).push(permission);
                    return groups;
                  }, {}),
                ).map(([group, permissions]) => (
                  <div key={group} className="rounded-lg bg-gray-50 p-3">
                    <h4 className="mb-2 text-xs font-black uppercase tracking-wide text-[#101828]">{group}</h4>
                    <div className="space-y-2">
                      {permissions.map(permission => (
                        <label key={permission} className="flex items-center gap-2 text-xs text-gray-600">
                          <input
                            type="checkbox"
                            checked={form.permissions.includes(permission)}
                            onChange={event => setForm(f => ({
                              ...f,
                              permissions: event.target.checked
                                ? [...new Set([...f.permissions, permission])]
                                : f.permissions.filter(item => item !== permission),
                            }))}
                          />
                          {permission.split(":")[1]}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          )}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="isActive" className="text-sm font-semibold text-gray-700">Account Active</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#E7000B] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#c5000a] disabled:opacity-60">
              {saving ? "Saving..." : user?.id ? "Update" : "Add User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { user: currentUser, isSuper } = useAdminAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; user?: any }>({ open: false });
  const [permissionsList, setPermissionsList] = useState<string[]>([]);
  const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
  const [loadError, setLoadError] = useState("");

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [data, roles] = await Promise.all([adminApi.adminUsers.list(), adminApi.adminUsers.roles()]);
      setUsers(data);
      setPermissionsList(roles.permissions);
      setRolePermissions(roles.rolePermissions);
    } catch (error: any) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const deleteUser = async (id: number) => {
    if (id === currentUser?.id) {
      alert("You cannot delete your own account");
      return;
    }
    if (!confirm("Delete this admin user?")) return;
    try {
      await adminApi.adminUsers.delete(id);
      await load();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <AdminLayout>
      {modal.open && (
        <UserModal
          user={modal.user}
          permissionsList={permissionsList}
          rolePermissions={rolePermissions}
          onClose={() => setModal({ open: false })}
          onSave={load}
        />
      )}

      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#101828]">Admin Users</h1>
          <p className="text-gray-500 text-sm mt-1">Manage admin accounts and their permissions</p>
        </div>
        {isSuper && (
          <button
            onClick={() => setModal({ open: true })}
            className="flex items-center gap-2 bg-[#E7000B] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#c5000a]"
            data-testid="button-add-user"
          >
            <Plus size={16} /> Add Admin User
          </button>
        )}
      </div>

      {/* Role Legend */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
        <h3 className="text-sm font-bold text-[#101828] mb-3 uppercase tracking-wide">Role Permissions</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {[
            { role: "super_admin", desc: "System owner with every permission" },
            { role: "admin", desc: "Operational access, excluding user control" },
            { role: "manager", desc: "CRM, players, gym, sales, and WhatsApp" },
            { role: "coach", desc: "Players, attendance, courses, enrollments" },
            { role: "staff", desc: "Read access based on assigned permissions" },
          ].map(r => (
            <div key={r.role} className="text-center p-3 bg-gray-50 rounded-xl">
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold mb-2 ${ROLE_COLORS[r.role]}`}>
                {ROLE_LABELS[r.role]}
              </span>
              <p className="text-xs text-gray-500">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 className="animate-spin text-[#E7000B]" size={28} />
          </div>
        ) : loadError ? (
          <div className="p-8 text-center text-sm font-semibold text-red-600">{loadError}</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-6 py-3">User</th>
                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-6 py-3">Role</th>
                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-6 py-3">Status</th>
                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-6 py-3">Last Login</th>
                <th className="text-right text-xs font-bold uppercase tracking-wider text-gray-500 px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#101828] flex items-center justify-center text-white font-black text-sm">
                        {u.name[0]}
                      </div>
                      <div>
                        <div className="font-bold text-[#101828] text-sm flex items-center gap-1">
                          {u.name}
                          {u.id === currentUser?.id && <span className="text-xs text-gray-400">(you)</span>}
                        </div>
                        <div className="text-xs text-gray-400">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${ROLE_COLORS[u.role] || "bg-gray-100 text-gray-600"}`}>
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${u.isActive ? "text-green-600" : "text-gray-400"}`}>
                      {u.isActive ? <Check size={12} /> : <X size={12} />}
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-gray-400">
                      {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : "Never"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {isSuper && (
                        <>
                          <button
                            onClick={() => setModal({ open: true, user: u })}
                            className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-[#101828] transition-colors"
                            title="Edit"
                          >
                            <Edit size={14} />
                          </button>
                          {u.id !== currentUser?.id && (
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-[#E7000B] transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
