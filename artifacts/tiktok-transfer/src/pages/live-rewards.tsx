import { Link } from "wouter";
import { ShieldCheck, ChevronRight, ArrowRight, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { motion } from "framer-motion";

const TRANSACTIONS = [
  { id: 1, to: "@berminda", date: "03/17/2026, 06:20:44 PM", amount: "-USD350.00", type: "out" },
  { id: 2, to: "@solomoncen14", date: "03/17/2026, 06:20:18 PM", amount: "-USD2,000.00", type: "out" },
  { id: 3, to: "@solomon", date: "03/17/2026, 05:35:27 PM", amount: "-USD2,000.00", type: "out" },
  { id: 4, from: "LIVE Gift", date: "03/16/2026, 11:12:00 PM", amount: "+USD5,400.00", type: "in" },
];

export default function LiveRewards() {
  return (
    <LayoutWrapper title="LIVE rewards" showMenu>
      <div className="px-4 pb-8 space-y-6">
        
        {/* Identity Verified Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 rounded-2xl p-4 flex gap-3 shadow-sm border border-emerald-100/50"
        >
          <div className="mt-0.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 fill-emerald-100" />
          </div>
          <div>
            <h3 className="text-emerald-900 font-semibold text-sm">Identity verified</h3>
            <p className="text-emerald-700/80 text-xs mt-0.5 leading-snug">
              Your identity is verified. You can continue with transactions.
            </p>
          </div>
        </motion.div>

        {/* Rewards Section */}
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-border/50">
              <h4 className="text-muted-foreground text-xs font-medium mb-1">Available rewards</h4>
              <p className="font-bold text-sm">USD3,347,232.00</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-border/50 relative overflow-hidden">
              <div className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full bg-primary" />
              <h4 className="text-muted-foreground text-xs font-medium mb-1">Upcoming rewards</h4>
              <p className="font-bold text-sm">USD52,089.00</p>
            </div>
          </div>

          <div className="text-center pt-2">
            <h2 className="text-muted-foreground font-medium text-sm mb-2">Available rewards</h2>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-2xl font-bold text-foreground/80">USD</span>
              <span className="text-[2.75rem] leading-none font-display font-bold tracking-tight">3,347,232</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Link 
              href="/transfer" 
              className="flex-1 bg-primary text-white font-semibold rounded-xl py-3.5 flex items-center justify-center shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all"
            >
              Transfer
            </Link>
            <button className="flex-1 bg-white text-foreground font-semibold rounded-xl py-3.5 flex items-center justify-center border border-border/60 shadow-sm hover:bg-zinc-50 active:bg-zinc-100 transition-all">
              Exchange
            </button>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-border/50 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-foreground/80">Daily Transfer Limit</span>
              <span className="text-sm font-bold">$-3,271,974 / $10.0M</span>
            </div>
            <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
              <div className="h-full bg-foreground rounded-full w-[32%]" />
            </div>
            
            <div className="pt-2 flex items-center justify-between border-t border-border/50">
              <span className="text-sm text-muted-foreground">How to increase transfer limit?</span>
              <div className="flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-md">
                First Gift <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-border/50 min-h-[300px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">Transactions</h3>
            <button className="flex items-center gap-1 text-sm font-medium bg-zinc-100 px-3 py-1.5 rounded-full hover:bg-zinc-200 transition-colors">
              Mar 2026 <ChevronRight className="w-4 h-4 rotate-90" />
            </button>
          </div>

          <div className="space-y-6">
            {TRANSACTIONS.map((tx, i) => (
              <motion.div 
                key={tx.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${tx.type === 'out' ? 'bg-zinc-100 text-zinc-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  {tx.type === 'out' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-[15px] truncate">
                    {tx.type === 'out' ? `Transfer to ${tx.to}` : tx.from}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">{tx.date}</p>
                </div>
                <div className={`font-bold shrink-0 ${tx.type === 'out' ? 'text-foreground' : 'text-emerald-600'}`}>
                  {tx.amount}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </LayoutWrapper>
  );
}
