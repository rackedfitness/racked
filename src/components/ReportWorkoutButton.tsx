"use client";

import { useState } from "react";
import ReportModal from "@/components/ReportModal";

// Small "Report" link for a workout, a single comment, or a gym review.
export default function ReportWorkoutButton({
  workoutId,
  commentId,
  gymReviewId,
  className = "text-sm text-muted",
}: {
  workoutId?: string;
  commentId?: string;
  gymReviewId?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        Report
      </button>
      {open && (
        <ReportModal
          workoutId={workoutId}
          commentId={commentId}
          gymReviewId={gymReviewId}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
