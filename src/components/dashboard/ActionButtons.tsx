"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "react-toastify";
import {
  acceptBookingAction, adminDeletePackageAction, adminUpdatePackageAction,
  advanceEventAction, cancelBookingAction, deleteCategoryAction,
  deletePackageAction, payNowAction, rejectBookingAction,
  setManagerActiveAction, updateUserRoleAction, type ActionResult,
} from "@/app/actions";
import { statusLabel } from "@/lib/format";
import type { Role } from "@/types";

/** Button with a confirmation dialog (delete / cancel / reject etc.). */
export function ConfirmButton({
  label, title, message, confirmLabel, className = "btn btn-outline btn-sm bg-white/60",
  confirmClassName = "btn btn-error", onConfirm,
}: {
  label: React.ReactNode;
  title: string;
  message: string;
  confirmLabel: string;
  className?: string;
  confirmClassName?: string;
  onConfirm: () => Promise<ActionResult>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const result = await onConfirm();
      dialogRef.current?.close();
      if (result.ok) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <>
      <button type="button" className={className} onClick={() => dialogRef.current?.showModal()}>
        {label}
      </button>
      <dialog ref={dialogRef} className="modal" aria-label={title}>
        <div className="modal-box card-paper">
          <h3>{title}</h3>
          <p className="py-3 text-sm leading-relaxed opacity-85">{message}</p>
          <p className="font-hand text-2xl text-primary">sure? no take-backs after this</p>
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={() => dialogRef.current?.close()} disabled={pending}>
              Keep it
            </button>
            <button type="button" className={confirmClassName} onClick={run} disabled={pending}>
              {pending && <span className="loading loading-spinner loading-sm" />}
              {confirmLabel}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit" aria-label="Close">close</button>
        </form>
      </dialog>
    </>
  );
}

function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const run = (fn: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  return { pending, run };
}

export function CancelBookingButton({ id, packageName }: { id: string; packageName: string }) {
  return (
    <ConfirmButton
      label="Cancel Booking"
      title="Cancel this booking?"
      message={`Your pending request for “${packageName}” will be cancelled. The caterer hasn’t confirmed yet, so no payment is involved.`}
      confirmLabel="Yes, Cancel It"
      onConfirm={() => cancelBookingAction(id)}
    />
  );
}

export function PayNowButton({ bookingId, amountLabel }: { bookingId: string; amountLabel: string }) {
  const [pending, startTransition] = useTransition();
  function pay() {
    startTransition(async () => {
      const result = await payNowAction(bookingId);
      if (result.ok && result.url) {
        toast.success(result.message);
        window.location.href = result.url;
      } else {
        toast.error(result.message);
      }
    });
  }
  return (
    <button type="button" onClick={pay} disabled={pending} className="btn btn-primary btn-sm">
      {pending && <span className="loading loading-spinner loading-sm" />}
      Pay Now · {amountLabel}
    </button>
  );
}

export function AcceptRejectButtons({ id, packageName }: { id: string; packageName: string }) {
  const { pending, run } = useAction();
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button" disabled={pending}
        onClick={() => run(() => acceptBookingAction(id))}
        className="btn btn-secondary btn-sm"
      >
        {pending && <span className="loading loading-spinner loading-sm" />}
        Accept
      </button>
      <ConfirmButton
        label="Reject"
        title="Reject this request?"
        message={`The customer asking for “${packageName}” will see the booking as rejected. They can always book another date.`}
        confirmLabel="Yes, Reject"
        className="btn btn-outline btn-error btn-sm bg-white/60"
        onConfirm={() => rejectBookingAction(id)}
      />
    </div>
  );
}

const NEXT_STEP: Record<string, { status: string; label: string }> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in-progress", label: "Start Event (In Progress)" },
  "in-progress": { status: "completed", label: "Mark Completed" },
};

export function AdvanceEventButton({ id, status }: { id: string; status: string }) {
  const { pending, run } = useAction();
  const next = NEXT_STEP[status];
  if (!next) {
    return <span className="text-sm font-semibold opacity-70">{statusLabel(status)} — done</span>;
  }
  return (
    <button
      type="button" disabled={pending}
      onClick={() => run(() => advanceEventAction(id, next.status))}
      className="btn btn-primary btn-sm"
    >
      {pending && <span className="loading loading-spinner loading-sm" />}
      {next.label}
    </button>
  );
}

export function DeletePackageButton({
  id, name, admin = false,
}: {
  id: string; name: string; admin?: boolean;
}) {
  return (
    <ConfirmButton
      label="Delete"
      title="Delete this package?"
      message={`“${name}” will be removed permanently. If bookings already exist for it, deletion is blocked — hide the package instead so history stays intact.`}
      confirmLabel="Yes, Delete"
      className="btn btn-outline btn-error btn-sm bg-white/60"
      onConfirm={() => (admin ? adminDeletePackageAction(id) : deletePackageAction(id))}
    />
  );
}

export function DeleteCategoryButton({ id, name }: { id: string; name: string }) {
  return (
    <ConfirmButton
      label="Delete"
      title="Delete this category?"
      message={`“${name}” will be removed from the menu board. If packages still use it, deletion is blocked until they move.`}
      confirmLabel="Yes, Delete"
      className="btn btn-outline btn-error btn-sm bg-white/60"
      onConfirm={() => deleteCategoryAction(id)}
    />
  );
}

export function ToggleButton({
  label, active, onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: (next: boolean) => Promise<ActionResult>;
}) {
  const { pending, run } = useAction();
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
      <input
        type="checkbox"
        className="toggle toggle-secondary toggle-sm"
        checked={active}
        disabled={pending}
        onChange={(e) => run(() => onToggle(e.target.checked))}
        aria-label={label}
      />
      {label}
    </label>
  );
}

export function ManagerActiveToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const { pending, run } = useAction();
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
      <input
        type="checkbox"
        className="toggle toggle-secondary toggle-sm"
        checked={isActive}
        disabled={pending}
        onChange={(e) => run(() => setManagerActiveAction(id, e.target.checked))}
        aria-label={isActive ? "Deactivate manager" : "Activate manager"}
      />
      {isActive ? "Active" : "Inactive"}
    </label>
  );
}

export function PackageFlagToggles({
  id, isVisible, featured,
}: {
  id: string; isVisible: boolean; featured: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <ToggleButton
        label={isVisible ? "Visible" : "Hidden"}
        active={isVisible}
        onToggle={(next) => adminUpdatePackageAction(id, { isVisible: next })}
      />
      <ToggleButton
        label={featured ? "Featured" : "Not featured"}
        active={featured}
        onToggle={(next) => adminUpdatePackageAction(id, { featured: next })}
      />
    </div>
  );
}

export function RoleSelect({ id, role, disabled }: { id: string; role: string; disabled?: boolean }) {
  const { pending, run } = useAction();
  const [value, setValue] = useState(role);
  return (
    <select
      value={value}
      disabled={pending || disabled}
      aria-label="Change user role"
      className="select select-bordered select-sm w-36"
      onChange={(e) => {
        const next = e.target.value as Role;
        setValue(next);
        run(() => updateUserRoleAction(id, next));
      }}
    >
      <option value="customer">Customer</option>
      <option value="manager">Manager</option>
      <option value="admin">Admin</option>
    </select>
  );
}
