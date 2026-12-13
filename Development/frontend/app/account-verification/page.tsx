"use client";

import { Hourglass, HourglassCog, ShieldCheck, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { deleteContractorAccountAPI } from "@/api/contractor.api";
import { toast } from "@/components/ui/toast";
import { deleteOfficerAccountAPI } from "@/api/officer.api";

const AccountVerification = () => {
  const { logout, token } = useAuth();
  const { type, reset } = useUser();

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const router = useRouter();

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

  const handleLogout = async () => {
    setIsSigningOut(true);

    setTimeout(() => {
      setIsSigningOut(false);
    }, 3000);

    reset();
    logout();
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
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex justify-center items-center w-full min-h-screen bg-neutral-950 px-4 py-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-2xl"
      >
        <motion.div
          variants={itemVariants}
          className="flex justify-center items-center w-full flex-col lg:gap-y-6 border border-neutral-400 bg-neutral-800 lg:p-6"
        >
          {/* Clearance Pipeline and Status */}
          <motion.div
            variants={itemVariants}
            className="flex justify-between items-center w-full border-b border-neutral-400 lg:pb-6"
          >
            <div className="flex justify-start items-center w-full lg:gap-x-4">
              <motion.span
                whileHover={{ scale: 1.05 }}
                className="shrink-0 p-2 bg-neutral-950 border border-neutral-400"
              >
                <HourglassCog
                  className="animate-pulse"
                  size={26}
                  color="lightgray"
                />
              </motion.span>
              <div className="flex justify-start items-start w-full flex-col lg:gap-y-2">
                <p className="text-xs text-neutral-400 font-medium uppercase">
                  Clearance Pipeline
                </p>
                <div className="flex justify-start items-center lg:gap-x-2">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
                    className="lg:w-6 w-4 h-1 bg-neutral-200 origin-left"
                  />
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.4, duration: 0.5, ease: "easeOut" }}
                    className="lg:w-6 w-4 h-1 bg-neutral-200 origin-left"
                  />
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5, duration: 0.5, ease: "easeOut" }}
                    className="lg:w-6 w-4 h-1 bg-neutral-600 origin-left"
                  />
                </div>
              </div>
            </div>

            <motion.span
              variants={itemVariants}
              className="lg:text-base w-full text-neutral-200 font-medium flex justify-end items-center"
            >
              STAGE 2 of 3
            </motion.span>
          </motion.div>

          {/* Account Pending Notice */}
          <motion.div
            variants={itemVariants}
            className="flex justify-start items-start flex-col lg:gap-y-2 w-full"
          >
            <motion.h6
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="lg:text-2xl text-neutral-200 font-semibold"
            >
              Account Pending Authorization
            </motion.h6>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-neutral-400 lg:text-sm lg:pr-2"
            >
              Your federal procurement credentials are undergoing multi-tier
              verification by the Application Management Team and Municipal
              Oversight. Standard clearance adjudication completes within 12-24
              business hours.
            </motion.p>
          </motion.div>

          {/* Notice */}
          <motion.div
            variants={itemVariants}
            className="flex justify-start items-start w-full bg-neutral-800 gap-x-3 border border-neutral-400 lg:py-4 lg:px-6 mt-6"
          >
            <motion.span
              animate={{ rotate: [0, 2, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="shrink-0"
            >
              <ShieldCheck color="lightgray" size={22} />
            </motion.span>
            <div className="flex justify-start items-start w-full flex-col lg:gap-y-2 lg:text-sm">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.5 }}
                className="font-medium uppercase tracking-wide text-neutral-200"
              >
                Hardware secure enclave notice
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.6 }}
                className="text-neutral-400"
              >
                Session telemetry and PIV/CAC attestation keys are bound to this
                hardware enclave. Do not clear local cryptography storage while
                clearance is in triage.
              </motion.p>
            </div>
          </motion.div>

          {/* Buttons to Sign out and Delete Account */}
          <motion.div
            variants={itemVariants}
            className="flex justify-center items-center w-full lg:gap-x-4 lg:mt-6"
          >
            <motion.button
              whileHover={{
                scale: 1.02,
              }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              disabled={isSigningOut}
              className="shrink-0 lg:py-3 lg:px-8 bg-neutral-200 text-black cursor-pointer font-medium tracking-wide uppercase lg:text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed lg:w-60 w-full sm:w-auto"
            >
              {isSigningOut ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing Out...
                </span>
              ) : (
                "Sign Out"
              )}
            </motion.button>

            <motion.button
              whileHover={{
                scale: 1.02,
              }}
              whileTap={{ scale: 0.98 }}
              className="shrink-0 lg:py-3 lg:px-8 bg-transparent text-red-700 cursor-pointer font-medium tracking-wide uppercase lg:text-sm transition-all duration-200 border border-red-400 hover:border-red-300 lg:w-60 w-full sm:w-auto"
              disabled={isDeleting}
              onClick={
                type === "contractor"
                  ? handleDeleteContractorAccount
                  : handleDeleteOfficerAccount
              }
            >
              {isDeleting ? (
                <Loader2 className="w-4 h-4 animate-spin" color="red" />
              ) : (
                "Delete Account"
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AccountVerification;
