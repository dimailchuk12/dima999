import { ReactNode } from "react";

export function MobileContainer({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center sm:py-8 sm:px-4">
      <div className="w-full h-full min-h-screen sm:min-h-[932px] sm:max-h-[932px] sm:w-[430px] bg-background sm:rounded-[3rem] sm:shadow-2xl overflow-hidden relative flex flex-col border border-border shadow-black/5">
        {children}
      </div>
    </div>
  );
}
