"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Loader2, Lock, AtSign, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { loginOfficerAccountAPI } from "@/api/officer.api";
import { useAuth } from "@/hooks/useAuth";
import { loginContractorAccountAPI } from "@/api/contractor.api";

const SignIn = () => {
  const [cred, setCred] = useState<string>("");

  const [email, setEmail] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  const { setToken } = useAuth();

  const [activeRole, setActiveRole] = useState<"officer" | "contractor">(
    "officer",
  );
  const [loading, setLoading] = useState(false);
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

  const formVariants = {
    hidden: { opacity: 0, x: 20, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      x: 0,
      filter: "blur(0px)",
      transition: { duration: 0.4, ease: "easeOut" as const },
    },
    exit: {
      opacity: 0,
      x: -20,
      filter: "blur(4px)",
      transition: { duration: 0.3, ease: "easeIn" as const },
    },
  };

  const buttonVariants = {
    active: {
      backgroundColor: "#e5e5e5",
      color: "#000",
      boxShadow: "0 0 0 1px #a3a3a3, 0 4px 12px rgba(229, 229, 229, 0.3)",
      scale: 1,
    },
    inactive: {
      backgroundColor: "#000",
      color: "#e5e5e5",
      boxShadow: "0 0 0 1px #525252",
      scale: 1,
    },
    hover: {
      boxShadow: "0 0 0 1px #a3a3a3, 0 8px 24px rgba(229, 229, 229, 0.4)",
    },
    tap: { scale: 0.98 },
  };

  const RoleButton = ({
    label,
    role,
    icon,
    description,
  }: {
    label: string;
    role: "officer" | "contractor";
    icon: React.ReactNode;
    description: string;
  }) => {
    const isActive = activeRole === role;

    return (
      <motion.button
        variants={buttonVariants}
        initial="inactive"
        animate={isActive ? "active" : "inactive"}
        whileHover="hover"
        whileTap="tap"
        onClick={() => setActiveRole(role)}
        className="relative flex flex-row items-center gap-3 py-3 px-4 text-left w-full transition-all duration-300 cursor-pointer"
        style={{
          border: "1px solid #525252",
        }}
      >
        <span className="shrink-0 text-neutral-400">{icon}</span>
        <div className="flex flex-col lg:gap-0.5">
          <span
            className={`font-medium tracking-wide ${
              isActive ? "text-black" : "text-neutral-200"
            } lg:text-sm`}
          >
            {label}
          </span>
          <span
            className={`uppercase text-[10px] lg:text-xs tracking-wider ${
              isActive ? "text-neutral-600" : "text-neutral-500"
            }`}
          >
            {description}
          </span>
        </div>
        {isActive && (
          <motion.div
            layoutId="activeIndicator"
            className="absolute inset-0 bg-neutral-200/20 pointer-events-none"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
      </motion.button>
    );
  };

  useEffect(() => {
    if (cred.includes("@")) {
      setEmail(cred);
    } else {
      setEmail("");
    }

    if (!cred.includes("@")) {
      setUsername(cred);
    } else {
      setUsername("");
    }
  }, [cred, setEmail, setUsername]);

  const handleLoginOfficer = async () => {
    if (!cred || !password) {
      toast.add({
        type: "error",
        description:
          "Please enter your credentials to login to the application.",
      });

      return;
    }

    const data = { email, username, password };
    setLoading(true);
    try {
      await loginOfficerAccountAPI(data)
        .then((res) => {
          console.log(res.data);

          setCred("");
          setEmail("");
          setUsername("");
          setPassword("");

          setToken(res.data.token);
          router.push("/sso-callback/officer");
        })
        .catch((error) => {
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });

          setPassword("");
        });
    } catch (error: any) {
      toast.add({
        type: "error",
        description: error.message,
      });

      setPassword("");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginContractor = async () => {
    if (!cred || !password) {
      toast.add({
        type: "error",
        description:
          "Please enter your credentials to login to the application.",
      });

      return;
    }

    const data = { email, username, password };
    setLoading(true);
    try {
      await loginContractorAccountAPI(data)
        .then((res) => {
          console.log(res.data);

          setCred("");
          setEmail("");
          setUsername("");
          setPassword("");

          setToken(res.data.token);
          router.push("/sso-callback/contractor");
        })
        .catch((error) => {
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });
        });
    } catch (error: any) {
      toast.add({
        type: "error",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Enter in either field acts like clicking "Sign In" for the active role.
  // The INPUT check keeps Enter on buttons behaving normally instead.
  const handleEnterSubmit = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    if ((e.target as HTMLElement).tagName !== "INPUT") return;

    e.preventDefault();
    if (loading) return;

    if (activeRole === "officer") {
      void handleLoginOfficer();
    } else {
      void handleLoginContractor();
    }
  };

  return (
    <div className="flex justify-center items-center w-full min-h-screen bg-neutral-950 text-neutral-200 flex-col lg:px-24 lg:py-12 px-4 py-8">
      {/* Header with Role Selection */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        <motion.h4
          variants={itemVariants}
          className="lg:text-4xl font-medium w-full mb-8 text-center lg:text-left"
        >
          Role-based Sign In
        </motion.h4>

        {/* Role Toggle Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col lg:flex-row gap-3 w-full"
          role="radiogroup"
          aria-label="Select sign in role"
        >
          <RoleButton
            label="Procurement Officer"
            role="officer"
            icon={<ShieldCheck className="w-5 h-5" />}
            description=""
          />
          <RoleButton
            label="Contractor"
            role="contractor"
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            }
            description=""
          />
        </motion.div>
      </motion.div>

      {/* Form Container */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md mt-6"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRole}
            variants={formVariants}
            initial="hidden"
            animate="visible"
            onKeyDown={handleEnterSubmit}
            className="w-full bg-neutral-800 border border-neutral-400 overflow-hidden"
          >
            {/* Form Fields */}
            <div className="lg:px-6 lg:pt-8 px-4 py-4 space-y-6">
              {/* Email / Username */}
              <div className="flex flex-col gap-y-2 w-full">
                <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                  Email or Username
                </Label>
                <div className="relative">
                  <Input
                    className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0 pl-10"
                    placeholder="saad.sayyed"
                    value={cred}
                    onChange={(e) => setCred(e.target.value)}
                  />
                  <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500 pointer-events-none" />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-y-2 w-full">
                <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                  Access Passphrase
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0 pl-10 pr-10"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                whileHover={{
                  scale: 1.02,
                  boxShadow:
                    "0 0 0 1px #a3a3a3, 0 8px 24px rgba(229, 229, 229, 0.4)",
                }}
                whileTap={{ scale: 0.98 }}
                onClick={
                  activeRole === "officer"
                    ? handleLoginOfficer
                    : handleLoginContractor
                }
                disabled={loading}
                className="w-full lg:py-3 lg:px-8 bg-neutral-200 text-black cursor-pointer font-medium tracking-wide uppercase lg:text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Sign Up Link */}
        <motion.div
          variants={itemVariants}
          className="flex justify-center items-center w-full lg:gap-x-1 text-neutral-400 lg:text-sm mt-8"
        >
          <span>Require a verified credential?</span>
          <span
            onClick={() => router.replace("/authentication/sign-up")}
            className="border-b border-neutral-200 text-neutral-200 font-medium cursor-pointer transition-colors hover:text-neutral-100 ml-1"
          >
            Sign Up
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default SignIn;
