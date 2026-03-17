import { Link } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, MoreHorizontal, ShieldCheck, ChevronRight, HelpCircle, AlertCircle } from "lucide-react";
import { useGetAccountInfo, useGetTransactions } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: accountInfo, isLoading: isLoadingAccount, isError: isAccountError } = useGetAccountInfo();
  const { data: transactionsData, isLoading: isLoadingTx } = useGetTransactions();

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex flex-col h-full w-full bg-background no-scrollbar overflow-y-auto"
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 h-14 shrink-0 border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <button className="p-2 -ml-2 hover:bg-muted rounded-full transition-colors active:scale-95">
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </button>
        <h1 className="text-lg font-semibold">LIVE rewards</h1>
        <button className="p-2 -mr-2 hover:bg-muted rounded-full transition-colors active:scale-95">
          <MoreHorizontal className="w-6 h-6 text-foreground" />
        </button>
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col pb-8">

        {/* Verification Banner */}
        {isLoadingAccount ? (
          <Skeleton className="w-full h-10 rounded-none" />
        ) : accountInfo?.identityVerified && (
          <div className="bg-emerald-50 text-emerald-700 flex items-center gap-2 py-2.5 px-4 text-xs font-semibold border-b border-emerald-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Identity verified
            <span className="font-normal text-emerald-600/80 ml-1">· Your identity is verified. You can continue with transactions.</span>
          </div>
        )}

        {isAccountError ? (
          <div className="p-6 m-4 bg-red-50 border border-red-100 rounded-2xl flex flex-col items-center text-center">
            <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
            <h3 className="font-semibold text-red-800">Failed to load account</h3>
            <p className="text-sm text-red-600 mt-1">Make sure the API server is running.</p>
          </div>
        ) : (
          <div className="px-4 pt-6 flex flex-col">

            {/* Top Stat Cards */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              <div className="bg-muted p-4 rounded-2xl">
                <p className="text-xs text-muted-foreground font-medium mb-1">Available rewards</p>
                {isLoadingAccount ? (
                  <Skeleton className="h-6 w-24" />
                ) : (
                  <p className="font-bold text-foreground text-sm">
                    USD{formatCurrency(accountInfo!.availableRewards)}
                  </p>
                )}
              </div>
              <div className="bg-muted p-4 rounded-2xl">
                <p className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1">
                  Upcoming rewards
                  <HelpCircle className="w-3 h-3 text-muted-foreground/70" />
                </p>
                {isLoadingAccount ? (
                  <Skeleton className="h-6 w-24" />
                ) : (
                  <p className="font-bold text-primary flex items-center gap-1 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    USD{formatCurrency(accountInfo!.upcomingRewards)}
                  </p>
                )}
              </div>
            </div>

            {/* Main Balance */}
            <div className="flex flex-col items-center justify-center mb-10">
              <p className="text-sm text-muted-foreground font-medium mb-2">Available rewards</p>
              {isLoadingAccount ? (
                <Skeleton className="h-16 w-48" />
              ) : (
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-foreground/70">USD</span>
                  <span className="text-5xl font-extrabold text-foreground tracking-tight">
                    {new Intl.NumberFormat("en-US").format(accountInfo!.availableRewards)}
                  </span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-8">
              <Link
                href="/transfer"
                className="flex-1 bg-primary text-white font-bold rounded-full py-3.5 flex items-center justify-center shadow-lg shadow-primary/25 hover:bg-primary/90 active:scale-[0.98] transition-all text-[15px]"
              >
                Transfer
              </Link>
              <button className="flex-1 bg-background border border-border font-bold rounded-full py-3.5 flex items-center justify-center hover:bg-muted active:scale-[0.98] transition-all text-[15px]">
                Exchange
              </button>
            </div>

            {/* Transfer Limit */}
            {isLoadingAccount ? (
              <Skeleton className="h-16 rounded-2xl mb-8" />
            ) : accountInfo && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-muted-foreground font-medium">Daily Transfer Limit (Remain/Total)</span>
                  <span className="text-sm font-semibold text-foreground">
                    ${(accountInfo.dailyLimitRemaining / 1000000).toFixed(1)}/${(accountInfo.dailyLimitTotal / 1000000).toFixed(1)}M
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-muted-foreground">How to increase transfer limit?</span>
                  <button className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full flex items-center gap-0.5 hover:bg-primary/20 transition-colors">
                    First Gift <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* Transactions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-foreground">Transactions</h2>
                <button className="text-sm font-medium text-muted-foreground flex items-center gap-0.5 hover:text-foreground transition-colors">
                  Mar 2026 <ChevronRight className="w-4 h-4 rotate-90" />
                </button>
              </div>

              {isLoadingTx ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-5">
                  {(transactionsData?.transactions ?? []).map((tx, i) => (
                    <motion.div
                      key={tx.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                        {tx.avatarUrl ? (
                          <img src={tx.avatarUrl} alt={tx.toUsername} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        ) : (
                          <span className="text-xs font-bold text-muted-foreground uppercase">
                            {tx.toUsername.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-foreground truncate">
                          Transfer to @{tx.toUsername}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">{tx.formattedDate}</p>
                      </div>
                      <span className="font-bold text-[14px] text-foreground shrink-0">
                        -USD{formatCurrency(tx.amount)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
