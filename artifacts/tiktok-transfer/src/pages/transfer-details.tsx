import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, CheckCircle2, HelpCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface TransferResult {
  success: boolean;
  transactionId: string;
  newBalance: number;
  fee: number;
  netAmount: number;
  toUsername: string;
  amount: number;
  formattedDate: string;
}

export default function TransferDetails() {
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<TransferResult | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("lastTransfer");
    if (stored) {
      try {
        setResult(JSON.parse(stored));
      } catch {
        setLocation("/");
      }
    } else {
      setLocation("/");
    }
  }, [setLocation]);

  if (!result) return null;

  const rows: { label: string; value: React.ReactNode; hint?: boolean }[] = [
    {
      label: "Status",
      value: (
        <span className="text-green-600 font-semibold flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          Withdrawal complete
        </span>
      ),
    },
    {
      label: "Payment method",
      value: (
        <span className="font-semibold text-foreground">
          TikTok(@{result.toUsername})
        </span>
      ),
    },
    {
      label: "Service fee",
      hint: true,
      value: (
        <span className="font-semibold text-foreground">
          {formatCurrency(result.fee)} USD
        </span>
      ),
    },
    {
      label: "Estimated amount you receive",
      hint: true,
      value: (
        <span className="font-semibold text-foreground">
          {formatCurrency(result.netAmount)} USD
        </span>
      ),
    },
    {
      label: "Transfer time",
      value: (
        <span className="font-semibold text-foreground">{result.formattedDate}</span>
      ),
    },
    {
      label: "Arrival time",
      value: (
        <span className="font-semibold text-foreground">30 Minutes in arrival</span>
      ),
    },
    {
      label: "Transaction ID",
      value: (
        <span className="font-semibold text-foreground font-mono text-[13px]">
          {result.transactionId}
        </span>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full w-full bg-[#f5f5f5] overflow-y-auto no-scrollbar"
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 h-14 shrink-0 bg-white border-b border-border/40 sticky top-0 z-10">
        <button
          onClick={() => setLocation("/")}
          className="p-2 -ml-2 hover:bg-muted rounded-full transition-colors active:scale-95"
        >
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </button>
        <h1 className="text-lg font-semibold">Transfer details</h1>
        <div className="w-10" />
      </header>

      <div className="flex-1 flex flex-col p-4 gap-4">
        {/* Amount Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-2xl p-6 flex flex-col items-center shadow-sm"
        >
          <p className="text-sm text-muted-foreground mb-2 font-medium">
            LIVE rewards transfer to TikTok
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">USD</span>
            <span className="text-5xl font-extrabold text-foreground tracking-tight">
              {formatCurrency(result.amount)}
            </span>
          </div>
        </motion.div>

        {/* Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-sm overflow-hidden"
        >
          {rows.map((row, i) => (
            <div
              key={i}
              className={`flex items-center justify-between px-4 py-4 ${
                i < rows.length - 1 ? "border-b border-border/40" : ""
              }`}
            >
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                {row.label}
                {row.hint && <HelpCircle className="w-3.5 h-3.5 text-muted-foreground/60" />}
              </span>
              <div className="text-right max-w-[55%]">{row.value}</div>
            </div>
          ))}
        </motion.div>

        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setLocation("/")}
          className="w-full bg-primary text-primary-foreground py-4 rounded-full font-bold text-[15px] shadow-lg shadow-primary/25 hover:bg-primary/90 transition-colors"
        >
          Back to Rewards
        </motion.button>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors text-center"
        >
          Need help? &rsaquo;
        </motion.button>
      </div>
    </motion.div>
  );
}
