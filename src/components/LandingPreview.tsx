"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Lock, Unlock, FileArchive, FileText, RotateCcw } from "lucide-react";

export default function LandingPreview() {
  const [paid, setPaid] = useState(false);
  const [approved, setApproved] = useState(false);

  return (
    <div
      className="relative overflow-hidden rounded-[24px] border border-[#dce2dd] bg-[#fdfdfc] p-5 shadow-[0_1px_2px_rgba(19,26,21,0.04),0_14px_32px_-16px_rgba(19,26,21,0.12)] sm:p-6"
      aria-label="Interactive preview of Milestone's approval and payment gate"
    >
      {/* Top dark forest project header (matches dashboard hero card) */}
      <div
        className="relative overflow-hidden rounded-[18px] p-5 text-[#f1f8f3]"
        style={{
          background: "linear-gradient(135deg, #165736 0%, #0d3621 100%)",
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-[#b9e6cb]">
              Harbour Dental · Client portal view
            </p>
            <h2 className="mt-1 text-[20px] font-semibold leading-tight tracking-[-0.025em] text-[#f4faf6]">
              Website rebuild
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium text-[#eef6f1]">
            <span
              className={`h-2 w-2 rounded-full ${paid && approved ? "bg-[#6be09d]" : "bg-[#f5c26b]"}`}
            />
            {paid && approved ? "Ready for handoff" : "Waiting on client"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-3.5 text-[12px]">
          <div>
            <span className="block text-[#a8d8bc]">Design sign-off</span>
            <span className="mt-0.5 block font-semibold text-white">Done</span>
          </div>
          <div>
            <span className="block text-[#a8d8bc]">Build & content</span>
            <span className="mt-0.5 block font-semibold text-white">
              {approved ? "Approved" : "In review"}
            </span>
          </div>
          <div>
            <span className="block text-[#a8d8bc]">Launch target</span>
            <span className="mt-0.5 block font-mono font-medium text-white">
              20 Jan 2027
            </span>
          </div>
        </div>
      </div>

      {/* Deliverable rows */}
      <div className="mt-4 divide-y divide-[#e6ebe7]">
        {/* Row 1: Homepage design approval */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-[#f1f4f1] text-[#1d7347]">
              <FileText className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-semibold text-[#131a15]">
                Homepage layout v2
              </div>
              <div className="font-mono text-[12px] text-[#646d67]">
                homepage-design-v2.pdf · 1.8 MB
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setApproved((v) => !v)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border-0 px-3.5 text-[13px] font-semibold transition-colors ${
              approved
                ? "bg-[#e3f3ea] text-[#165736]"
                : "bg-[#f1f4f1] text-[#131a15] hover:bg-[#e5ece7]"
            }`}
          >
            {approved ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                Approved
              </>
            ) : (
              "Approve v2"
            )}
          </button>
        </div>

        {/* Row 2: Payment-gated final archive */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`grid h-10 w-10 flex-none place-items-center rounded-xl transition-colors duration-300 ${
                paid
                  ? "bg-[#e3f3ea] text-[#165736]"
                  : "bg-[#fdeceb] text-[#b8362a]"
              }`}
            >
              <FileArchive className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-semibold text-[#131a15]">
                Final website archive
              </div>
              <div className="font-mono text-[12px] text-[#646d67]">
                harbour-dental-site-final.zip · 9.0 MB
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {paid ? (
              <motion.span
                key="unlocked"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22 }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#e3f3ea] px-3.5 text-[13px] font-semibold text-[#165736]"
              >
                <Unlock className="h-3.5 w-3.5" strokeWidth={2.2} />
                Unlocked
              </motion.span>
            ) : (
              <motion.span
                key="locked"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22 }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#fdeceb] px-3.5 text-[13px] font-semibold text-[#b8362a]"
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
                Locked
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Linked invoice bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[#f5f6f5] px-4 py-3">
        <div>
          <div className="text-[12.5px] font-medium text-[#646d67]">
            Linked invoice <span className="font-mono text-[#131a15]">INV-1002</span>
          </div>
          <div className="font-mono text-[17px] font-semibold text-[#131a15]">
            £1,800.00
          </div>
        </div>

        <div className="flex items-center gap-2">
          {paid ? (
            <button
              type="button"
              onClick={() => setPaid(false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#cfd6d1] bg-white px-4 text-[13px] font-semibold text-[#131a15] transition-colors hover:bg-[#eef2ef]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset preview
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPaid(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border-0 px-4 text-[13px] font-semibold text-[#f2f8f4] transition-opacity hover:opacity-90"
              style={{
                background: "linear-gradient(180deg, #1d7347, #0e3d25)",
              }}
            >
              Simulate payment
            </button>
          )}
        </div>
      </div>

      <p className="mt-2.5 text-center text-[11.5px] text-[#6c756f]">
        Click the buttons above to test how approval and invoice unlocking behave.
      </p>
    </div>
  );
}
