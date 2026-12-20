import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  Zap,
  Users,
  Tv,
  History,
  Clock,
  ThumbsUp,
  Flame,
  Compass,
  Music,
  Gamepad2,
  Cpu,
  X,
  Play,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { interactionApi } from "../../api/interaction.api";

function SidebarItem({
  to,
  icon: Icon,
  label,
  collapsed,
  onClick,
  isActiveCustom,
}) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) => {
        const active = isActiveCustom !== undefined ? isActiveCustom : isActive;
        return `group relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
          active
            ? "text-[#F5F5F7]"
            : "text-[#A1A1AA] hover:bg-[#101014] hover:text-[#F5F5F7]"
        } ${collapsed ? "justify-center px-2.5" : ""}`;
      }}
      title={collapsed ? label : undefined}
    >
      {({ isActive }) => {
        const active = isActiveCustom !== undefined ? isActiveCustom : isActive;
        return (
          <>
            {active && (
              <motion.span
                layoutId="sidebarActivePill"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-lg border border-[#8B5CF6]/30 bg-gradient-to-r from-[#5B21B6]/90 to-[#6D28D9]/90 shadow-sm shadow-[#5B21B6]/20"
              />
            )}
            <Icon
              className={`relative z-10 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                active
                  ? "text-white"
                  : "text-[#A1A1AA] group-hover:text-[#C084FC]"
              }`}
            />
            {!collapsed && (
              <span className="relative z-10 truncate">{label}</span>
            )}
          </>
        );
      }}
    </NavLink>
  );
}

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const currentFull = `${location.pathname}${location.search}`;
  const [following, setFollowing] = useState([]);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      setFollowing([]);
      return;
    }
    let active = true;
    interactionApi
      .getSubscribedChannels(user._id, { page: 1, limit: 6 })
      .then((res) => {
        if (active) {
          setFollowing(res.data?.data?.channels || []);
        }
      })
      .catch(() => {
        if (active) setFollowing([]);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?._id]);

  const primaryLinks = [
    { to: "/", icon: Home, label: "Home", exact: true },
    { to: "/trending", icon: Flame, label: "Trending" },
    { to: "/shorts", icon: Zap, label: "Shorts" },
    {
      to: "/library?tab=subscriptions",
      icon: Users,
      label: "Subscriptions",
    },
  ];

  const personalLinks = [
    {
      to: isAuthenticated && user ? `/channel/${user.username}` : "/login",
      icon: Tv,
      label: "Your Channel",
    },
    { to: "/library?tab=history", icon: History, label: "History" },
    { to: "/library?tab=watch-later", icon: Clock, label: "Watch Later" },
    { to: "/library?tab=liked", icon: ThumbsUp, label: "Liked Videos" },
  ];

  const exploreLinks = [
    { to: "/search", icon: Compass, label: "Explore" },
    { to: "/search?q=music", icon: Music, label: "Music" },
    { to: "/search?q=gaming", icon: Gamepad2, label: "Gaming" },
    { to: "/search?q=technology", icon: Cpu, label: "Technology" },
  ];

  const renderNavContent = (isMobile = false) => {
    const isCollapsed = isMobile ? false : collapsed;

    return (
      <div className="flex h-full flex-col overflow-y-auto px-3.5 py-5">
        {/* Brand Header */}
        <div
          className={`mb-6 flex items-center ${
            isCollapsed ? "justify-center" : "justify-between px-2"
          }`}
        >
          <Link
            to="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="group flex items-center"
          >
            {isCollapsed ? (
              <span className="font-brand text-xl font-bold tracking-wider text-[#F5F5F7]">
                S<span className="text-[#A78BFA]">.</span>
              </span>
            ) : (
              <span className="font-brand text-xl font-bold tracking-wider text-[#F5F5F7]">
                S<span className="text-[#A78BFA]">App</span>
              </span>
            )}
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#15151B] hover:text-[#F5F5F7]"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Primary Nav */}
        <div className="space-y-1">
          {primaryLinks.map((item) => (
            <SidebarItem
              key={item.label}
              to={item.to}
              icon={item.icon}
              label={item.label}
              collapsed={isCollapsed}
              onClick={isMobile ? onCloseMobile : undefined}
              isActiveCustom={
                item.exact
                  ? location.pathname === "/"
                  : currentFull === item.to || location.pathname === item.to
              }
            />
          ))}
        </div>

        {/* Personal Nav */}
        <div className="mt-4 border-t border-[rgba(255,255,255,0.06)] pt-4">
          <div className="space-y-1">
            {personalLinks.map((item) => (
              <SidebarItem
                key={item.label}
                to={item.to}
                icon={item.icon}
                label={item.label}
                collapsed={isCollapsed}
                onClick={isMobile ? onCloseMobile : undefined}
                isActiveCustom={currentFull === item.to}
              />
            ))}
          </div>
        </div>

        {/* Discover Nav */}
        <div className="mt-4 border-t border-[rgba(255,255,255,0.06)] pt-4">
          <div className="space-y-1">
            {exploreLinks.map((item) => (
              <SidebarItem
                key={item.label}
                to={item.to}
                icon={item.icon}
                label={item.label}
                collapsed={isCollapsed}
                onClick={isMobile ? onCloseMobile : undefined}
                isActiveCustom={currentFull === item.to}
              />
            ))}
          </div>
        </div>

        {/* Following Section */}
        {!isCollapsed && (
          <div className="mt-5 border-t border-[rgba(255,255,255,0.06)] pt-4">
            <p className="mb-2.5 px-2 text-xs font-semibold tracking-wide text-[#71717A] uppercase">
              Following
            </p>
            {following.length > 0 ? (
              <div className="space-y-1">
                {following.map((ch) => (
                  <Link
                    key={ch._id}
                    to={`/channel/${ch.username}`}
                    onClick={isMobile ? onCloseMobile : undefined}
                    className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-xs font-medium text-[#F5F5F7]/90 transition hover:bg-[#101014] hover:text-[#C084FC]"
                  >
                    <img
                      src={ch.avatar}
                      alt={ch.fullName}
                      className="h-6 w-6 shrink-0 rounded-full border border-[rgba(255,255,255,0.1)] object-cover"
                    />
                    <span className="truncate">{ch.fullName}</span>
                  </Link>
                ))}
                <Link
                  to="/library?tab=subscriptions"
                  onClick={isMobile ? onCloseMobile : undefined}
                  className="mt-1 flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-[#A1A1AA] transition hover:text-[#C084FC]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#15151B] text-[#C084FC]">
                    <ChevronDown className="h-3.5 w-3.5" />
                  </span>
                  <span>View all</span>
                </Link>
              </div>
            ) : (
              <Link
                to={isAuthenticated ? "/search" : "/login"}
                onClick={isMobile ? onCloseMobile : undefined}
                className="block rounded-xl bg-[#101014] px-3 py-2.5 text-xs text-[#A1A1AA] transition hover:bg-[#15151B] hover:text-[#F5F5F7]"
              >
                {isAuthenticated
                  ? "Subscribe to creators to see them here."
                  : "Sign in to see followed channels."}
              </Link>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-[rgba(255,255,255,0.06)] bg-[#08080B] transition-[width] duration-200 ease-out lg:block ${
          collapsed ? "w-[78px]" : "w-[236px]"
        }`}
      >
        <div className="h-full">
          {renderNavContent(false)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-[rgba(255,255,255,0.08)] bg-[#08080B] shadow-2xl"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
