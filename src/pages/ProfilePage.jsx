import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Image as ImageIcon, KeyRound, Save, Trash2, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { authApi } from "../api/auth.api";
import { clearStoredTokens } from "../api/axios";
import { formatDate, getErrorMessage } from "../utils/format";

export default function ProfilePage() {
  const { user, updateUserState, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [savingAccount, setSavingAccount] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [deletePassword, setDeletePassword] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const res = await authApi.updateAccount({
        fullName: fullName.trim(),
        email: email.trim(),
      });
      updateUserState(res.data.data);
      toast.success("Account details updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update account details"));
    } finally {
      setSavingAccount(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.changePassword({ oldPassword, newPassword });
      setOldPassword("");
      setNewPassword("");
      toast.success("Password updated successfully");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to change password"));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleMediaUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append(type === "avatar" ? "avatar" : "coverImage", file);

    setUploadingMedia(true);
    try {
      const res =
        type === "avatar"
          ? await authApi.updateAvatar(formData)
          : await authApi.updateCoverImage(formData);
      updateUserState(res.data.data);
      toast.success(
        type === "avatar" ? "Avatar updated" : "Cover image updated"
      );
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to upload image"));
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error("Enter your password to confirm account deletion");
      return;
    }
    setDeletingAccount(true);
    try {
      await authApi.deleteAccount(deletePassword);
      clearStoredTokens();
      await logout();
      toast.info("Your account has been permanently deleted");
      navigate("/");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete account"));
    } finally {
      setDeletingAccount(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
          Profile & Account Settings
        </h1>
        <p className="mt-1 text-sm text-[#A6A0B5]">
          Manage your channel identity, images, and security settings
        </p>
      </div>

      {/* Cover & Avatar Card */}
      <div className="overflow-hidden rounded-2xl border border-[#A78BFA]/15 bg-[#171521]">
        <div className="relative h-44 bg-gradient-to-r from-[#201B2B] via-[#171521] to-[#201B2B]">
          {user.coverImage && (
            <img
              src={user.coverImage}
              alt="Channel cover"
              className="h-full w-full object-cover"
            />
          )}
          <label className="glass-surface absolute right-4 bottom-4 inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#F5F3FA] transition hover:border-[#9B5CFF]">
            <ImageIcon className="h-4 w-4 text-[#C084FC]" />
            <span>{uploadingMedia ? "Uploading..." : "Update Cover"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleMediaUpload(e, "cover")}
              disabled={uploadingMedia}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <div className="relative -mt-12 h-24 w-24 shrink-0">
            <img
              src={user.avatar}
              alt={user.fullName}
              className="h-24 w-24 rounded-full border-4 border-[#171521] object-cover shadow-xl"
            />
            <label className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#9B5CFF] text-white shadow-lg transition hover:bg-[#C084FC]">
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleMediaUpload(e, "avatar")}
                disabled={uploadingMedia}
                className="hidden"
              />
            </label>
          </div>
          <div className="flex-1 pt-2">
            <h2 className="font-display text-xl font-bold text-[#F5F3FA]">
              {user.fullName}
            </h2>
            <p className="text-sm text-[#A6A0B5]">
              @{user.username} · Joined {formatDate(user.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Account Details Form */}
      <form
        onSubmit={handleUpdateAccount}
        className="rounded-2xl border border-[#A78BFA]/15 bg-[#171521] p-6"
      >
        <div className="mb-4 flex items-center gap-2.5">
          <User className="h-5 w-5 text-[#C084FC]" />
          <h2 className="font-display text-lg font-semibold text-[#F5F3FA]">
            Personal Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={savingAccount}
            className="btn-violet-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingAccount ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl border border-[#A78BFA]/15 bg-[#171521] p-6"
      >
        <div className="mb-4 flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-[#C084FC]" />
          <h2 className="font-display text-lg font-semibold text-[#F5F3FA]">
            Change Password
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Current Password
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-xl bg-[#201B2B] px-4 py-2 text-sm font-semibold text-[#F5F3FA] transition hover:bg-[#9B5CFF]/25 hover:text-[#C084FC] disabled:opacity-60"
          >
            {savingPassword ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <form
        onSubmit={handleDeleteAccount}
        className="rounded-2xl border border-rose-500/25 bg-[#171521] p-6"
      >
        <div className="mb-2 flex items-center gap-2.5 text-rose-400">
          <Trash2 className="h-5 w-5" />
          <h2 className="font-display text-lg font-semibold">Danger Zone</h2>
        </div>
        <p className="mb-4 text-sm text-[#A6A0B5]">
          Permanently delete your account, videos, playlists, and comments. This
          action cannot be undone.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Confirm with your password"
            className="flex-1 rounded-xl border border-rose-500/25 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 focus:border-rose-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={deletingAccount}
            className="rounded-xl bg-rose-500/20 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/30 disabled:opacity-60"
          >
            {deletingAccount ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </form>
    </div>
  );
}
