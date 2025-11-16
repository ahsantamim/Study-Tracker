"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LucideIcon } from "lucide-react";

interface ProgressCardProps {
  title: string;
  progress: number;
  subtitle?: string;
  icon?: LucideIcon;
}

export function ProgressCard({
  title,
  progress,
  subtitle,
  icon: Icon,
}: ProgressCardProps) {
  return (
    <div className="h-full">
      <Card className="glass-strong premium-shadow overflow-hidden border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50 min-h-[280px] h-full flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg md:text-xl font-bold tracking-tight text-[#FAF9F6]">
              {title}
            </CardTitle>
            {Icon && (
              <div className="p-2 rounded-lg bg-[#023020]/30 border border-[#023020]/50">
                <Icon className="h-5 w-5 md:h-6 md:w-6 text-[#023020]" />
              </div>
            )}
          </div>
          {subtitle && (
            <p className="text-sm md:text-base text-[#FAF9F6]/70 mt-2 font-medium tracking-tight">
              {subtitle}
            </p>
          )}
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-center">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm md:text-base">
              <span className="text-[#FAF9F6]/70 font-medium">Progress</span>
              <span className="font-bold text-[#023020] text-lg md:text-xl">
                {progress}%
              </span>
            </div>
            <Progress value={progress} className="h-2.5 md:h-3" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
