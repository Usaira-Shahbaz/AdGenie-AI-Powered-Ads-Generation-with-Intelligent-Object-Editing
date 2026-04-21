import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch, FaTrash, FaEdit, FaToggleOn, FaToggleOff, FaTimes, FaCheck, FaShieldAlt, FaUser } from "react-icons/fa";
import { adminApi, SERVER } from "../adminApi";

const PRIMARY = "#5bf0a5";
const BORDER = "#1a1a1a";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await adminApi.getUsers({ page, limit: 15, search, role: roleFilter });
    if (r.success) { setUsers(r.data.users); setTotal(r.data.total); setPages(r.data.pages); }
    setLoading(false);
  }, [page, search, roleFilter]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (id) => {
    const r = await adminApi.toggleUserStatus(id);
    if (r.success) setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: r.isActive } : u));
  };

  const handleDelete = async () => {
    await adminApi.deleteUser(deleteId);
    setDeleteId(null);
    load();
  };

  const handleSave = async () => {
    setSaving(true);
    const r = await adminApi.updateUser(editUser._id, {
      name: editUser.name, email: editUser.email,
      role: editUser.role, isActive: editUser.isActive,
      bio: editUser.bio, company: editUser.company, location: editUser.location,
    });
    if (r.success) { setUsers(prev => prev.map(u => u._id === editUser._id ? r.data : u)); setEditUser(null); }
    setSaving(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-white/40 text-sm mt-1">{total} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-xs" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email…"
            className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none border"
            style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }} />
        </div>
        <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl text-sm text-white border focus:outline-none"
          style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }}>
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: BORDER }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-white/40 text-xs uppercase tracking-wider" style={{ backgroundColor: "#0a0a0a", borderColor: BORDER }}>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Ads</th>
                <th className="px-4 py-3 text-left">Chats</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-white/30 text-sm">Loading…</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-white/30 text-sm">No users found</td></tr>
              ) : users.map((u, i) => (
                <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b transition-colors hover:bg-white/[0.02]" style={{ borderColor: BORDER }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-black text-xs font-bold flex-shrink-0 overflow-hidden"
                        style={{ backgroundColor: PRIMARY }}>
                        {u.profileImage
                          ? <img src={`${SERVER}${u.profileImage}`} alt="" className="w-full h-full object-cover" />
                          : u.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-medium text-xs">{u.name}</p>
                        <p className="text-white/30 text-[10px]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${u.role === "admin" ? "text-black" : "text-white/60 border border-white/10"}`}
                      style={u.role === "admin" ? { backgroundColor: PRIMARY } : {}}>
                      {u.role === "admin" ? <><FaShieldAlt className="inline mr-1" />Admin</> : <><FaUser className="inline mr-1" />User</>}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs">{u.imageCount}</td>
                  <td className="px-4 py-3 text-white/60 text-xs">{u.chatCount}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggle(u._id)}
                      className={`text-lg transition-colors ${u.isActive ? "text-green-400" : "text-white/20"}`}>
                      {u.isActive ? <FaToggleOn /> : <FaToggleOff />}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setEditUser({ ...u })}
                        className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors">
                        <FaEdit size={12} />
                      </button>
                      <button onClick={() => setDeleteId(u._id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors">
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className="w-8 h-8 rounded-lg text-xs font-medium transition-colors"
              style={{ backgroundColor: p === page ? PRIMARY : "#0f0f0f", color: p === page ? "#000" : "rgba(255,255,255,0.4)", border: `1px solid ${BORDER}` }}>
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {editUser && (
          <Modal onClose={() => setEditUser(null)} title="Edit User">
            <div className="space-y-4">
              {[
                { label: "Name", key: "name" },
                { label: "Email", key: "email" },
                { label: "Company", key: "company" },
                { label: "Location", key: "location" },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="text-xs text-white/40 mb-1 block">{label}</label>
                  <input value={editUser[key] || ""} onChange={e => setEditUser(p => ({ ...p, [key]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-sm text-white border focus:outline-none"
                    style={{ backgroundColor: "#0a0a0a", borderColor: BORDER }} />
                </div>
              ))}
              <div>
                <label className="text-xs text-white/40 mb-1 block">Role</label>
                <select value={editUser.role} onChange={e => setEditUser(p => ({ ...p, role: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm text-white border focus:outline-none"
                  style={{ backgroundColor: "#0a0a0a", borderColor: BORDER }}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/40">Active</span>
                <button onClick={() => setEditUser(p => ({ ...p, isActive: !p.isActive }))}
                  className={`text-2xl transition-colors ${editUser.isActive ? "text-green-400" : "text-white/20"}`}>
                  {editUser.isActive ? <FaToggleOn /> : <FaToggleOff />}
                </button>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setEditUser(null)}
                  className="flex-1 py-2.5 rounded-xl border text-sm text-white/50 hover:bg-white/5 transition-colors"
                  style={{ borderColor: BORDER }}>Cancel</button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-black transition-colors"
                  style={{ backgroundColor: PRIMARY }}>
                  {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {deleteId && (
          <Modal onClose={() => setDeleteId(null)} title="Delete User">
            <p className="text-white/50 text-sm mb-6">This will permanently delete the user and all their chats, images, and models. This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl border text-sm text-white/50 hover:bg-white/5"
                style={{ borderColor: BORDER }}>Cancel</button>
              <button onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors">
                Delete
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function Modal({ children, title, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
        style={{ backgroundColor: "#0f0f0f", borderColor: "#1a1a1a" }}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold">{title}</h3>
          <button onClick={onClose} className="text-white/30 hover:text-white"><FaTimes size={14} /></button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
