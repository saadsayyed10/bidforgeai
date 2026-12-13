"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUser } from "@/hooks/useUser";
import {
  ArrowLeft,
  BadgeCheck,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Loader2,
  LogOut,
  Pen,
  Trash,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  deleteContractorAccountAPI,
  resetContractorPasswordAPI,
} from "@/api/contractor.api";
import {
  deleteOfficerAccountAPI,
  resetOfficerPasswordAPI,
} from "@/api/officer.api";
import { toast } from "@/components/ui/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// one label/value row, styled like the auth pages' fields
const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex flex-col gap-y-1">
    <span className="text-neutral-400 uppercase lg:text-xs tracking-wide">
      {label}
    </span>
    <span className="text-neutral-200 font-medium wrap-break-word">
      {value}
    </span>
  </div>
);

// password field with the same eye toggle as sign-in / sign-up
const PasswordField = ({
  label,
  id,
  value,
  onChange,
  show,
  onToggle,
  autoComplete,
  disabled,
}: {
  label: string;
  id?: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  show: boolean;
  onToggle: () => void;
  autoComplete?: string;
  disabled?: boolean;
}) => (
  <div className="flex flex-col gap-y-2 w-full">
    <Label
      htmlFor={id}
      className="text-neutral-400 uppercase lg:text-xs tracking-wide"
    >
      {label}
    </Label>
    <div className="relative">
      <Input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        disabled={disabled}
        className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0 pr-10"
        placeholder="••••••••••••••••"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer transition-colors"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  </div>
);

const Settings = () => {
  const { token, logout } = useAuth();
  const {
    name,
    email,
    contact,
    profilePictureUrl,
    region,
    branch,
    agency,
    verification,
    type,
    createdAt,
    username,
    reset,
  } = useUser();

  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>("");

  const [openResetPasswordDialog, setOpenResetPasswordDialog] =
    useState<boolean>(false);
  const [openEditDialog, setOpenEditDialog] = useState<boolean>(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isReseting, setIsReseting] = useState<boolean>(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
    }, 1500);

    logout();
    reset();

    router.push("/authentication/sign-in");
  };

  // same motion language as the sign-in / sign-up pages
  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" as const },
    },
  };

  const panelVariants = {
    hidden: { opacity: 0, x: -20, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      x: 0,
      filter: "blur(0px)",
      transition: { duration: 0.4, ease: "easeOut" as const },
    },
  };

  const issuedOn = createdAt
    ? new Date(createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  const initials =
    name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

  const handleResetOfficerPassword = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.add({
        type: "error",
        description: "Please enter all the required fields to change password.",
      });

      setOpenResetPasswordDialog(false);
      return;
    }

    setIsReseting(true);
    try {
      await resetOfficerPasswordAPI(currentPassword, newPassword, token!)
        .then((res) => {
          toast.add({
            type: "success",
            description: res.data.message + ".",
          });

          setCurrentPassword("");
          setNewPassword("");
          setConfirmNewPassword("");
        })
        .catch((error) => {
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });
        });
    } catch (error: any) {
      console.log(error.message);
    } finally {
      setIsReseting(false);
      setOpenResetPasswordDialog(false);
    }
  };

  const handleResetContractorPassword = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.add({
        type: "error",
        description: "Please enter all the required fields to change password.",
      });

      setOpenResetPasswordDialog(false);
      return;
    }

    setIsReseting(true);
    try {
      await resetContractorPasswordAPI(currentPassword, newPassword, token!)
        .then((res) => {
          toast.add({
            type: "success",
            description: res.data.message + ".",
          });

          setCurrentPassword("");
          setNewPassword("");
          setConfirmNewPassword("");
        })
        .catch((error) => {
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });
        });
    } catch (error: any) {
      console.log(error.message);
    } finally {
      setOpenResetPasswordDialog(false);
      setIsReseting(false);
    }
  };

  const handleDeleteOfficerAccount = async () => {
    if (!token) {
      toast.add({
        type: "error",
        description: "You need to be authenticated to delete the account.",
      });

      return;
    }

    setIsDeleting(true);
    try {
      await deleteOfficerAccountAPI(token!)
        .then((res) => {
          toast.add({
            type: "success",
            description: res.data.message + ".",
          });

          reset();
          logout();

          router.push("/");
        })
        .catch((error) => {
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });
        });
    } catch (error: any) {
      console.log(error.message);
    } finally {
      setOpenDeleteDialog(false);
      setIsDeleting(false);
    }
  };

  const handleDeleteContractorAccount = async () => {
    if (!token) {
      toast.add({
        type: "error",
        description: "You need to be authenticated to delete the account.",
      });

      return;
    }

    setIsDeleting(true);
    try {
      await deleteContractorAccountAPI(token!)
        .then((res) => {
          toast.add({
            type: "success",
            description: res.data.message + ".",
          });

          reset();
          logout();

          router.push("/");
        })
        .catch((error) => {
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });
        });
    } catch (error: any) {
      console.log(error.message);
    } finally {
      setOpenDeleteDialog(false);
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex justify-center items-center w-full min-h-screen bg-neutral-950 text-neutral-200 flex-col">
      {/* Settings Navbar */}
      <div className="flex justify-between items-center w-full lg:py-4 lg:px-8 px-4 py-4 bg-black border-b border-neutral-400">
        <h5 className="uppercase tracking-wide text-neutral-200 lg:text-sm font-medium w-full">
          Terminal Settings &amp; Profile
        </h5>
        <div className="flex justify-end items-center w-full lg:gap-x-8 gap-x-4 text-neutral-400 font-medium lg:text-xs uppercase tracking-wide">
          <span className="hover:text-neutral-200 transition-colors cursor-pointer">
            Uploaded Tenders
          </span>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            disabled={loading}
            className="flex items-center gap-x-2 border border-neutral-400 bg-neutral-950 text-neutral-200 lg:px-4 lg:py-2 px-3 py-1.5 cursor-pointer transition-colors hover:border-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="animate-spin w-4 h-4" />
            ) : (
              <LogOut size={14} />
            )}
            Logout
          </motion.button>
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-4xl flex flex-col lg:gap-y-10 lg:px-24 lg:py-12 px-4 py-8"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="w-full">
          <motion.h4
            variants={itemVariants}
            className="lg:text-4xl font-medium w-full mb-4 text-center lg:text-left"
          >
            Identity &amp; Credential Settings
          </motion.h4>
          <motion.p
            variants={itemVariants}
            className="text-neutral-400 uppercase lg:text-sm text-center lg:text-left tracking-wide"
          >
            Sovereign Identity Registry &amp; personal terminal
          </motion.p>
        </motion.div>

        <div className="w-full flex flex-col gap-y-10">
          {/* User Identification */}
          <motion.div
            variants={panelVariants}
            className="w-full bg-neutral-800 border border-neutral-400 overflow-hidden"
          >
            {/* Section heading, same pattern as the officer notice on sign-up */}
            <div className="flex justify-start items-center w-full bg-neutral-800 gap-x-4 border-b border-neutral-400 lg:py-4 lg:px-6 px-4 py-4">
              <span className="shrink-0 p-2 bg-neutral-950 border border-neutral-400">
                <Fingerprint color="lightgray" size={20} />
              </span>
              <div className="flex justify-start items-start w-full flex-col lg:gap-y-1 lg:text-sm">
                <p className="font-medium uppercase tracking-wide text-neutral-200">
                  {type} Identity
                </p>
                <p className="text-neutral-400">
                  The credential tied to this terminal.
                </p>
              </div>
              {verification && (
                <span className="ml-auto shrink-0 flex items-center gap-x-1.5 border border-neutral-400 bg-neutral-950 text-neutral-300 px-2 py-0.5 lg:text-xs uppercase tracking-wide">
                  <BadgeCheck size={12} />
                  Verified
                </span>
              )}
            </div>

            <div className="flex flex-col lg:flex-row justify-start items-start w-full gap-x-6 gap-y-6 lg:px-6 lg:py-6 px-4 py-4">
              {/* Avatar — photo if we have one, initials if not */}
              <div className="shrink-0 flex flex-col items-center gap-y-3">
                {profilePictureUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- remote Supabase URL, same as before
                  <img
                    src={profilePictureUrl}
                    alt="Profile picture"
                    className="w-28 h-28 object-cover border border-neutral-400 bg-neutral-950"
                  />
                ) : (
                  <span className="w-28 h-28 flex items-center justify-center border border-neutral-400 bg-neutral-950 text-neutral-200 lg:text-3xl font-medium">
                    {initials}
                  </span>
                )}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="border border-neutral-400 bg-neutral-950 text-neutral-200 lg:px-4 lg:py-1.5 px-3 py-1 cursor-pointer flex items-center gap-x-2 text-sm transition-colors hover:border-neutral-300"
                  onClick={() => setOpenEditDialog(true)}
                >
                  <Pen size={14} /> Update
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="border border-neutral-400 bg-neutral-950 text-red-500 lg:px-4 lg:py-1.5 px-3 py-1 cursor-pointer flex items-center gap-x-2 text-sm transition-colors hover:border-neutral-300"
                  onClick={() => setOpenDeleteDialog(true)}
                >
                  <Trash size={14} color="red" /> Delete
                </motion.button>
              </div>

              {/* Identity details */}
              <div className="flex flex-col justify-start items-start w-full gap-y-5">
                <div>
                  <h4 className="lg:text-2xl font-medium tracking-wide text-neutral-200">
                    {name || "—"}
                  </h4>
                  <p className="text-neutral-400 lg:text-sm">
                    @{username || "—"}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-5 w-full lg:text-sm">
                  <InfoRow label="Official Email" value={email || "—"} />
                  <InfoRow
                    label="Contact Phone"
                    value={contact ? `+91 ${contact}` : "—"}
                  />
                  {branch && (
                    <InfoRow label="Government Branch" value={branch} />
                  )}
                  {region && <InfoRow label="Region" value={region} />}
                  {agency?.name && (
                    <InfoRow label="Agency" value={agency.name} />
                  )}
                  {agency?.location && (
                    <InfoRow label="Agency Location" value={agency.location} />
                  )}
                  {issuedOn && issuedOn !== "Invalid Date" && (
                    <InfoRow label="Credential Issued" value={issuedOn} />
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Reset Password */}
          <motion.div
            variants={panelVariants}
            className="w-full bg-neutral-800 border border-neutral-400 overflow-hidden"
          >
            <div className="flex justify-start items-center w-full bg-neutral-800 gap-x-4 border-b border-neutral-400 lg:py-4 lg:px-6 px-4 py-4">
              <span className="shrink-0 p-2 bg-neutral-950 border border-neutral-400">
                <KeyRound color="lightgray" size={20} />
              </span>
              <div className="flex justify-start items-start w-full flex-col lg:gap-y-1 lg:text-sm">
                <p className="font-medium uppercase tracking-wide text-neutral-200">
                  Reset Passphrase
                </p>
                <p className="text-neutral-400">
                  Rotate the passphrase protecting this credential.
                </p>
              </div>
            </div>

            <div className="flex flex-col w-full gap-y-6 lg:px-6 lg:py-6 px-4 py-4 lg:text-sm">
              <PasswordField
                id="current-password"
                label="Current Passphrase"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                show={showCurrentPassword}
                onToggle={() => setShowCurrentPassword((prev) => !prev)}
                autoComplete="current-password"
              />
              <PasswordField
                id="new-password"
                label="New Passphrase"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                show={showNewPassword}
                onToggle={() => setShowNewPassword((prev) => !prev)}
                autoComplete="new-password"
              />
              <PasswordField
                id="confirm-new-password"
                label="Confirm New Passphrase"
                value={confirmNewPassword}
                onChange={(event) => setConfirmNewPassword(event.target.value)}
                show={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((prev) => !prev)}
                autoComplete="new-password"
              />

              <div className="flex justify-end items-center w-full pt-2">
                <motion.button
                  type="button"
                  whileHover={{
                    scale: 1.02,
                    boxShadow:
                      "0 0 0 1px #a3a3a3, 0 8px 24px rgba(229, 229, 229, 0.4)",
                  }}
                  whileTap={{ scale: 0.98 }}
                  className="shrink-0 lg:py-3 lg:px-8 py-2.5 px-6 bg-neutral-200 text-black cursor-pointer font-medium tracking-wide uppercase lg:text-sm text-xs transition-all duration-200"
                  onClick={() => setOpenResetPasswordDialog(true)}
                >
                  Update Passphrase
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Back to feed */}
        <motion.div
          variants={itemVariants}
          className="flex justify-center items-center w-full lg:text-sm"
        >
          <button
            type="button"
            onClick={() => router.push("/feed")}
            className="flex items-center gap-x-2 text-neutral-400 hover:text-neutral-200 cursor-pointer transition-colors uppercase tracking-wide"
          >
            <ArrowLeft size={16} />
            Back to Feed
          </button>
        </motion.div>
      </motion.div>
      {/* Update user dialog */}
      <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
        <DialogContent className="bg-neutral-950 border border-neutral-600">
          <DialogHeader>
            <DialogTitle className="lg:text-xl text-neutral-200">
              Update your account
            </DialogTitle>
          </DialogHeader>
          <DialogClose className={"bg-neutral-200 cursor-pointer"}>
            Cancel
          </DialogClose>
        </DialogContent>
      </Dialog>

      {/* Delete user dialog */}
      <AlertDialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
        <AlertDialogContent
          className={"bg-neutral-900 border border-neutral-400 rounded-none"}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className={"text-neutral-200"}>
              Are you absolutely sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              account from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              className={"rounded-none cursor-pointer"}
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </AlertDialogAction>
            <AlertDialogAction
              className={
                "rounded-none bg-red-700 hover:bg-red-800 text-neutral-800 hover:text-neutral-800 cursor-pointer flex items-center lg:gap-x-2"
              }
              disabled={isDeleting}
              onClick={
                type === "officer"
                  ? handleDeleteOfficerAccount
                  : handleDeleteContractorAccount
              }
            >
              {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}{" "}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset user password dialog */}
      <AlertDialog
        open={openResetPasswordDialog}
        onOpenChange={setOpenResetPasswordDialog}
      >
        <AlertDialogContent
          className={"bg-neutral-900 border border-neutral-400 rounded-none"}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className={"text-neutral-200"}>
              Are you sure that you want to change your password?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Please remember your new password. This will permanently change
              your old password from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              className={"rounded-none cursor-pointer"}
              onClick={() => setOpenResetPasswordDialog(false)}
            >
              Cancel
            </AlertDialogAction>
            <AlertDialogAction
              className={
                "rounded-none bg-neutral-200 hover:bg-neutral-300 text-neutral-800 hover:text-neutral-800 cursor-pointer flex items-center lg:gap-x-2"
              }
              disabled={isReseting}
              onClick={
                type === "officer"
                  ? handleResetOfficerPassword
                  : handleResetContractorPassword
              }
            >
              {isReseting && <Loader2 className="w-4 h-4 animate-spin" />}{" "}
              Change Password
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Settings;
