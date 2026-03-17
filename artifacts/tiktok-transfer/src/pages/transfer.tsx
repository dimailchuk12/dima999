import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, HelpCircle, ChevronRight, CheckCircle2, Loader2 } from "lucide-react";
import { useSearchTikTokUser, useCreateTransfer, useGetAccountInfo } from "@workspace/api-client-react";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, cn } from "@/lib/utils";

function GreenDotsSpinner() {
  const dots = Array.from({ length: 12 });
  return (
    <div className="relative w-16 h-16">
      {dots.map((_, i) => {
        const angle = (i / 12) * 360;
        const rad = (angle * Math.PI) / 180;
        const x = 50 + 38 * Math.sin(rad);
        const y = 50 - 38 * Math.cos(rad);
        return (
          <motion.span
            key={i}
            className="absolute rounded-full bg-green-500"
            style={{
              width: 7,
              height: 7,
              left: `${x}%`,
              top: `${y}%`,
              transform: "translate(-50%, -50%)",
            }}
            animate={{ opacity: [0.15, 1, 0.15] }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: (i / 12) * 1.2,
              ease: "easeInOut",
            }}
          />
        );
      })}
    </div>
  );
}

export default function Transfer() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const debouncedUsername = useDebounce(username, 500);
  const [amountStr, setAmountStr] = useState("");

  const amount = parseFloat(amountStr) || 0;
  const FEE = 30.00;
  const netAmount = Math.max(0, amount - FEE);

  const { data: accountInfo } = useGetAccountInfo();

  const { data: searchResult, isLoading: isSearching } = useSearchTikTokUser(
    { username: debouncedUsername },
    { query: { enabled: debouncedUsername.replace(/^@/, "").length > 2, retry: false } }
  );

  const createTransfer = useCreateTransfer();

  const handleTransfer = () => {
    const resolvedUsername = searchResult?.user?.username || username.replace(/^@/, "").trim();
    if (!resolvedUsername || amount <= 0) return;

    createTransfer.mutate(
      {
        data: {
          toUsername: resolvedUsername,
          amount: amount,
          avatarUrl: searchResult?.user?.avatarUrl ?? "",
        },
      },
      {
        onSuccess: (result) => {
          sessionStorage.setItem("lastTransfer", JSON.stringify(result));
          setLocation("/transfer-details");
        },
      }
    );
  };

  const isUserFound = searchResult?.found && searchResult?.user;
  const typedUsername = username.replace(/^@/, "").trim();
  const canTransfer = typedUsername.length > 0 && amount > 0 && amount <= (accountInfo?.availableRewards || 0);
  const user = searchResult?.user;
  const isPending = createTransfer.isPending;

  return (
    <div className="relative flex flex-col h-full w-full">
      {/* Processing overlay */}
      <AnimatePresence>
        {isPending && (
          <motion.div
            key="processing-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center gap-6"
          >
            <GreenDotsSpinner />
            <div className="flex flex-col items-center gap-1.5 text-center">
              <p className="text-[17px] font-bold text-foreground">Processing your transfer...</p>
              <p className="text-sm text-muted-foreground">Please wait, do not close this page</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page content */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="flex flex-col flex-1 w-full"
      >
        {/* Header */}
        <header className="flex items-center justify-between px-4 h-14 shrink-0 border-b border-border/50 bg-background sticky top-0 z-10">
          <button
            onClick={() => setLocation("/")}
            className="p-2 -ml-2 hover:bg-muted rounded-full transition-colors active:scale-95"
          >
            <ChevronLeft className="w-6 h-6 text-foreground" />
          </button>
          <h1 className="text-lg font-semibold">Transfer</h1>
          <button className="p-2 -mr-2 hover:bg-muted rounded-full transition-colors active:scale-95">
            <HelpCircle className="w-5 h-5 text-muted-foreground" />
          </button>
        </header>

        <div className="flex-1 flex flex-col px-5 overflow-y-auto no-scrollbar">
          {/* Payment Method */}
          <div className="flex items-center justify-between py-4 border-b border-border/60">
            <span className="text-[14px] font-medium text-muted-foreground">Payment method</span>
            <button className="text-[14px] font-bold text-primary">Manage</button>
          </div>

          {/* Recipient Section */}
          <div className="py-5 border-b border-border/60">
            <div
              className="flex items-center gap-3 bg-muted rounded-2xl px-4 py-3 cursor-text"
              onClick={() => document.getElementById("username-input")?.focus()}
            >
              <div className="w-9 h-9 bg-black rounded-full flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 15.68a6.34 6.34 0 0 0 6.27 6.36 6.32 6.32 0 0 0 6.35-6.36V10.5a8.21 8.21 0 0 0 5.39 1.95V9a5 5 0 0 1-3.42-2.31Z"/>
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-[11px] text-muted-foreground font-medium mb-0.5">Transfer name</p>
                <input
                  id="username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="@username"
                  className="w-full bg-transparent border-none outline-none text-[15px] font-medium text-foreground placeholder:text-muted-foreground/60"
                />
              </div>
              {isSearching && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground shrink-0" />}
              {!isSearching && <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />}
            </div>

            {/* Search Result Card */}
            <AnimatePresence>
              {isUserFound && user && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mt-3 bg-white border border-border shadow-sm rounded-2xl p-4 flex items-center gap-4"
                >
                  <div className="relative shrink-0">
                    <img
                      src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                      alt={user.username}
                      className="w-14 h-14 rounded-full object-cover bg-muted"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`;
                      }}
                    />
                    {user.verified && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-[#20D5EC]" fill="#20D5EC" stroke="white" strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground text-[15px] truncate">{user.nickname}</h3>
                    <p className="text-[13px] text-muted-foreground truncate mb-1">
                      @{user.username} · {user.followerCount}
                    </p>
                    {user.bio && (
                      <p className="text-[12px] text-muted-foreground/80 line-clamp-2 leading-relaxed">
                        {user.bio}
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Daily Limit */}
          <div className="flex items-center justify-between py-5 border-b border-border/60">
            <span className="text-sm text-foreground font-medium">Daily transfer limit (Remain/Total)</span>
            <span className="text-sm font-semibold text-foreground">
              {accountInfo ? `${(accountInfo.dailyLimitRemaining / 1000000).toFixed(1)} / ${(accountInfo.dailyLimitTotal / 1000000).toFixed(1)}M` : "9.7 / 10.0M"}
            </span>
          </div>

          {/* Amount Input */}
          <div className="pt-6 pb-4 border-b border-border/60">
            <h2 className="text-[15px] font-semibold text-foreground mb-4">Transfer amount</h2>
            <div className="flex items-end border-b-2 border-border pb-2 focus-within:border-primary transition-colors">
              <span className="text-xl font-bold text-foreground mb-2 mr-2">USD</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0"
                className="flex-1 text-5xl font-extrabold bg-transparent outline-none p-0 text-foreground placeholder:text-muted-foreground/30"
              />
              <button
                onClick={() => {
                  if (accountInfo) setAmountStr(accountInfo.availableRewards.toString());
                }}
                className="text-[15px] font-bold text-primary hover:text-primary/80 mb-2 ml-2"
              >
                All
              </button>
            </div>
            {accountInfo && amount > accountInfo.availableRewards && (
              <p className="text-sm text-destructive mt-2 font-medium">Exceeds available balance</p>
            )}
          </div>

          {/* Estimates */}
          <div className="py-5 space-y-4 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                Estimated amount you receive
                <HelpCircle className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-bold text-foreground">
                USD {formatCurrency(netAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                Service fee
                <HelpCircle className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-bold text-foreground">USD 30.00</span>
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Footer */}
          <div className="pt-4 pb-6">
            <p className="text-[11px] text-muted-foreground text-center leading-relaxed mb-5 px-2">
              TikTok{" "}
              <a href="#" className="text-primary">Terms of Service</a>
              {" "}and{" "}
              <a href="#" className="text-primary">Privacy Policy</a>.
              Payment transactions are processed by{" "}
              <a href="#" className="text-primary">PIPO</a>.{" "}
              <a href="#" className="text-primary">PIPO Privacy Policy</a>
            </p>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleTransfer}
              disabled={!canTransfer || isPending}
              className={cn(
                "w-full py-4 rounded-full font-bold text-[17px] transition-all shadow-lg",
                canTransfer
                  ? "bg-primary text-white shadow-primary/25 hover:bg-primary/90"
                  : "bg-muted text-muted-foreground shadow-none cursor-not-allowed"
              )}
            >
              Transfer
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
