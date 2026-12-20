import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { interactionApi } from "../../api/interaction.api";
import { getErrorMessage } from "../../utils/format";

export default function SubscribeButton({
  channelId,
  initialSubscribed = false,
  onSubscriptionChange,
  className = "",
}) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [subscribed, setSubscribed] = useState(initialSubscribed);
  const [busy, setBusy] = useState(false);

  // Sync if prop changes when navigating between channels/videos
  if (user?._id === channelId) {
    return null;
  }

  const handleToggle = async () => {
    if (!isAuthenticated) {
      toast.info("Sign in to subscribe to channels");
      navigate("/login");
      return;
    }

    setBusy(true);
    try {
      if (subscribed) {
        await interactionApi.unsubscribe(channelId);
        setSubscribed(false);
        onSubscriptionChange?.(false);
        toast.info("Unsubscribed");
      } else {
        await interactionApi.subscribe(channelId);
        setSubscribed(true);
        onSubscriptionChange?.(true);
        toast.success("Subscribed to channel");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Subscription update failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
        subscribed
          ? "border border-[rgba(255,255,255,0.12)] bg-[#15151B] text-[#F5F5F7] hover:border-rose-400/40 hover:text-rose-300"
          : "btn-violet-gradient text-white shadow-sm"
      } ${className}`}
    >
      {subscribed ? (
        <>
          <Check className="h-4 w-4 text-[#C084FC]" />
          <span>Subscribed</span>
        </>
      ) : (
        <>
          <Bell className="h-4 w-4" />
          <span>Subscribe</span>
        </>
      )}
    </button>
  );
}
