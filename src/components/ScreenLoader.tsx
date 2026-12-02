/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen } from 'lucide-react';

interface ScreenLoaderProps {
  message?: string;
  submessage?: string;
}

export default function ScreenLoader({ 
  message = "Syncing MindMerge Workspace", 
  submessage = "Loading pedagogical materials & AI models..." 
}: ScreenLoaderProps) {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6 text-[#2C1A12] font-sans relative">
      {/* Background Soft Warm Sunlit Glows */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[30%] left-[20%] w-[35%] h-[35%] rounded-full bg-[#F5EFE6] blur-[100px] animate-pulse" />
        <div className="absolute bottom-[30%] right-[20%] w-[35%] h-[35%] rounded-full bg-[#E5DACB]/50 blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-md text-center bg-white border border-[#EDE4D8] rounded-3xl p-8 shadow-[0_12px_44px_rgba(44,26,18,0.06)]">
        {/* Animated Icon & Ring */}
        <div className="relative w-20 h-20 mx-auto mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-[#EDE4D8] border-t-[#C26D43] animate-spin" />
          <div className="w-10 h-10 rounded-2xl bg-[#F5EFE6] border border-[#E5DACB] flex items-center justify-center shadow-xs">
            <BookOpen className="w-5 h-5 text-[#C26D43]" />
          </div>
        </div>

        {/* Loading text */}
        <h2 className="font-serif text-xl font-bold text-[#2C1A12] mb-1.5">
          {message}
        </h2>

        <p className="text-[#8A7D73] text-xs font-semibold uppercase tracking-wider animate-pulse mb-6">
          {submessage}
        </p>

        {/* Skeleton lines */}
        <div className="space-y-2.5 max-w-xs mx-auto opacity-40">
          <div className="h-3 bg-[#EDE4D8] rounded-full w-3/4 mx-auto animate-pulse" />
          <div className="h-2.5 bg-[#EDE4D8] rounded-full w-1/2 mx-auto animate-pulse" style={{ animationDelay: '0.2s' }} />
        </div>
      </div>
    </div>
  );
}
