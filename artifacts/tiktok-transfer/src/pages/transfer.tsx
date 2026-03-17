import { useState } from "react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { ChevronRight, Search, X, Loader2, Info } from "lucide-react";
import { useTikTokSearch } from "@/hooks/use-tiktok-search";
import { motion, AnimatePresence } from "framer-motion";

export default function Transfer() {
  const [isSearching, setIsSearching] = useState(false);
  const { username, setUsername, data: user, isLoading, isError, debouncedUsername } = useTikTokSearch("");
  
  const [amountInput, setAmountInput] = useState("");
  
  const maxLimit = 9700000;
  const serviceFee = 30;
  const numericAmount = parseFloat(amountInput) || 0;
  const estimatedReceive = Math.max(0, numericAmount - serviceFee);

  const handleAll = () => {
    setAmountInput(maxLimit.toString());
  };

  const showUserCard = !isLoading && !isError && user && debouncedUsername.length > 0;
  const showNotFound = !isLoading && isError && debouncedUsername.length > 0;

  return (
    <LayoutWrapper title="Transfer" showHelp bgWhite>
      <div className="px-5 pb-10 flex flex-col min-h-full">
        
        {/* Payment Method */}
        <div className="flex items-center justify-between py-4 border-b border-zinc-100">
          <span className="text-[15px] font-medium text-zinc-600">Payment method</span>
          <button className="text-[15px] font-semibold text-primary hover:text-primary/80 transition-colors">
            Manage
          </button>
        </div>

        {/* Recipient Selection */}
        <div className="py-6 border-b border-zinc-100">
          <AnimatePresence mode="wait">
            {!isSearching && !showUserCard ? (
              <motion.button 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSearching(true)}
                className="w-full bg-zinc-50 hover:bg-zinc-100 transition-colors rounded-2xl p-4 flex items-center justify-between border border-zinc-200/60"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 15.68a6.34 6.34 0 0 0 6.27 6.36 6.32 6.32 0 0 0 6.35-6.36V10.5a8.21 8.21 0 0 0 5.39 1.95V9a5 5 0 0 1-3.42-2.31Z"/>
                    </svg>
                  </div>
                  <span className="font-semibold text-zinc-800">Transfer name (Username Details)</span>
                </div>
                <ChevronRight className="w-5 h-5 text-zinc-400" />
              </motion.button>
            ) : (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-4"
              >
                <div className="flex items-center gap-3 bg-zinc-50 border border-primary/30 ring-4 ring-primary/5 rounded-2xl px-4 py-3">
                  <Search className="w-5 h-5 text-zinc-400" />
                  <input 
                    type="text"
                    autoFocus
                    placeholder="@username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none font-medium text-[15px] placeholder:text-zinc-400"
                  />
                  {username && (
                    <button onClick={() => { setUsername(""); setIsSearching(false); }} className="p-1">
                      <X className="w-4 h-4 text-zinc-400" />
                    </button>
                  )}
                </div>

                {isLoading && (
                  <div className="flex items-center gap-2 text-sm text-zinc-500 justify-center py-4">
                    <Loader2 className="w-4 h-4 animate-spin" /> Searching...
                  </div>
                )}

                {showNotFound && (
                  <div className="text-center py-4 text-sm text-destructive font-medium bg-destructive/10 rounded-xl">
                    User not found
                  </div>
                )}

                {showUserCard && user && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm flex items-center gap-4"
                  >
                    <img 
                      src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} 
                      alt={user.username}
                      className="w-14 h-14 rounded-full object-cover border border-zinc-100 bg-zinc-50"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-[15px] truncate">{user.nickname || user.username}</h4>
                        {user.verified && (
                          <div className="w-4 h-4 bg-sky-400 rounded-full flex items-center justify-center shrink-0">
                            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-2.5 h-2.5">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-zinc-500 truncate">@{user.username}</p>
                      <p className="text-xs font-medium text-zinc-600 mt-1">{user.followerCountFormatted} followers</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Transfer Limits info */}
        <div className="flex justify-between items-center py-4 text-sm">
          <span className="text-zinc-500 font-medium">Daily transfer limit</span>
          <span className="font-semibold text-zinc-800">9.7 / 10.0M</span>
        </div>

        {/* Amount Input */}
        <div className="mt-4">
          <label className="text-[15px] font-bold text-zinc-800">Transfer amount</label>
          
          <div className="flex items-center gap-3 mt-4 border-b-2 border-zinc-200 pb-2 focus-within:border-primary transition-colors relative">
            <span className="text-3xl font-bold text-zinc-800">USD</span>
            <input 
              type="number"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-4xl font-bold text-zinc-900 w-full"
              placeholder="0"
            />
            <button 
              onClick={handleAll}
              className="font-bold text-primary text-sm shrink-0 px-3 py-1.5 bg-primary/10 rounded-full hover:bg-primary/20 active:bg-primary/30 transition-colors"
            >
              All
            </button>
          </div>
        </div>

        {/* Breakdown */}
        <div className="mt-6 bg-zinc-50 rounded-2xl p-4 border border-zinc-100 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-zinc-500 font-medium">Estimated amount receive</span>
            <span className="font-bold text-[15px]">
              USD {estimatedReceive.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-sm text-zinc-500 font-medium">
              Service fee <Info className="w-4 h-4 text-zinc-400" />
            </div>
            <span className="font-bold text-[15px]">USD 30.00</span>
          </div>
        </div>

        {/* Spacer to push footer down */}
        <div className="flex-1" />

        {/* Footer & Action */}
        <div className="mt-8 space-y-5">
          <p className="text-xs text-zinc-500 text-center leading-relaxed px-4">
            TikTok <a href="#" className="text-primary font-medium hover:underline">Terms of Service</a> and <a href="#" className="text-primary font-medium hover:underline">Privacy Policy</a>. 
            Payment transactions are processed by <a href="#" className="text-primary font-medium hover:underline">PIPO</a>. <a href="#" className="text-primary font-medium hover:underline">PIPO Privacy Policy</a>
          </p>

          <button 
            disabled={numericAmount <= 0 || !user}
            className="w-full bg-primary text-white font-bold text-[17px] rounded-full py-4 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:shadow-none hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            Transfer
          </button>
        </div>

      </div>
    </LayoutWrapper>
  );
}
